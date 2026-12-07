import { PDFDocument, degrees } from 'pdf-lib'
import * as pdfjs from 'pdfjs-dist'
import { Document, Packer, Paragraph, TextRun } from 'docx'
import mammoth from 'mammoth'
import { jsPDF } from 'jspdf'
import JSZip from 'jszip'

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString()

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function getStem(fileName) {
  const dotIndex = fileName.lastIndexOf('.')
  return dotIndex === -1 ? fileName : fileName.slice(0, dotIndex)
}

async function loadPdfJsDoc(file) {
  const data = await file.arrayBuffer()
  return pdfjs.getDocument({ data: data.slice(0) }).promise
}

async function renderPageToCanvas(page, scale = 1.5) {
  const viewport = page.getViewport({ scale })
  const canvas = document.createElement('canvas')
  canvas.width = viewport.width
  canvas.height = viewport.height
  const context = canvas.getContext('2d')
  await page.render({ canvasContext: context, viewport, canvas }).promise
  return canvas
}

async function savePdf(pdf) {
  const result = await pdf.save()
  return new Blob([result], { type: 'application/pdf' })
}

export async function pdfToWord(file) {
  const pdf = await loadPdfJsDoc(file)
  const paragraphs = []

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber)
    const content = await page.getTextContent()
    const text = content.items.map((item) => item.str).join(' ').trim()
    paragraphs.push(
      new Paragraph({
        children: [new TextRun({ text: `Page ${pageNumber}`, bold: true })],
      }),
    )
    paragraphs.push(
      new Paragraph({
        children: [new TextRun(text || '[No extractable text on this page]')],
        spacing: { after: 240 },
      }),
    )
  }

  const doc = new Document({
    sections: [{ children: paragraphs }],
  })
  return Packer.toBlob(doc)
}

export async function wordToPdf(file) {
  const arrayBuffer = await file.arrayBuffer()
  const result = await mammoth.extractRawText({ arrayBuffer })
  const text = result.value || ''
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' })
  const margin = 40
  const pageWidth = pdf.internal.pageSize.getWidth() - margin * 2
  const lines = pdf.splitTextToSize(text || 'Empty document', pageWidth)
  let y = margin
  const lineHeight = 14

  lines.forEach((line) => {
    if (y > pdf.internal.pageSize.getHeight() - margin) {
      pdf.addPage()
      y = margin
    }
    pdf.text(line, margin, y)
    y += lineHeight
  })

  return pdf.output('blob')
}

export async function compressPdf(file, quality = 0.6, scale = 1.2) {
  const source = await loadPdfJsDoc(file)
  const out = await PDFDocument.create()

  for (let pageNumber = 1; pageNumber <= source.numPages; pageNumber += 1) {
    const page = await source.getPage(pageNumber)
    const canvas = await renderPageToCanvas(page, scale)
    const jpegDataUrl = canvas.toDataURL('image/jpeg', quality)
    const jpegBytes = await fetch(jpegDataUrl).then((response) => response.arrayBuffer())
    const image = await out.embedJpg(jpegBytes)
    const embeddedPage = out.addPage([image.width, image.height])
    embeddedPage.drawImage(image, {
      x: 0,
      y: 0,
      width: image.width,
      height: image.height,
    })
  }

  return savePdf(out)
}

export async function mergePdfs(files) {
  const out = await PDFDocument.create()
  for (const file of files) {
    const bytes = await file.arrayBuffer()
    const pdf = await PDFDocument.load(bytes)
    const pages = await out.copyPages(pdf, pdf.getPageIndices())
    pages.forEach((page) => out.addPage(page))
  }
  return savePdf(out)
}

export async function splitPdf(file, startPage, endPage) {
  const bytes = await file.arrayBuffer()
  const pdf = await PDFDocument.load(bytes)
  const total = pdf.getPageCount()
  const start = Math.max(1, Math.min(startPage, total))
  const end = Math.max(start, Math.min(endPage, total))
  const out = await PDFDocument.create()
  const indices = []
  for (let page = start - 1; page <= end - 1; page += 1) indices.push(page)
  const pages = await out.copyPages(pdf, indices)
  pages.forEach((page) => out.addPage(page))
  return savePdf(out)
}

export async function pdfToJpg(file, scale = 1.5) {
  const pdf = await loadPdfJsDoc(file)
  const zip = new JSZip()

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber)
    const canvas = await renderPageToCanvas(page, scale)
    const blob = await new Promise((resolve) => {
      canvas.toBlob((result) => resolve(result), 'image/jpeg', 0.92)
    })
    zip.file(`page-${pageNumber}.jpg`, blob)
  }

  return zip.generateAsync({ type: 'blob' })
}

export async function imagesToPdf(files) {
  const out = await PDFDocument.create()
  for (const file of files) {
    const bytes = await file.arrayBuffer()
    const lower = file.name.toLowerCase()
    const image = lower.endsWith('.png')
      ? await out.embedPng(bytes)
      : await out.embedJpg(bytes)
    const page = out.addPage([image.width, image.height])
    page.drawImage(image, {
      x: 0,
      y: 0,
      width: image.width,
      height: image.height,
    })
  }
  return savePdf(out)
}

export async function rotatePdfPages(file, rotation = 90, pageSelection = 'all') {
  const bytes = await file.arrayBuffer()
  const pdf = await PDFDocument.load(bytes)
  const pages = pdf.getPages()
  const selected =
    pageSelection === 'all'
      ? null
      : new Set(
          pageSelection
            .split(',')
            .map((value) => Number(value.trim()))
            .filter((value) => Number.isFinite(value)),
        )

  pages.forEach((page, index) => {
    const pageNumber = index + 1
    if (selected && !selected.has(pageNumber)) return
    const current = page.getRotation().angle || 0
    page.setRotation(degrees((current + Number(rotation)) % 360))
  })

  return savePdf(pdf)
}

export async function deletePdfPages(file, pagesToDelete) {
  const numbers = pagesToDelete
    .split(',')
    .map((value) => Number(value.trim()))
    .filter((value) => Number.isFinite(value) && value > 0)

  if (!numbers.length) {
    throw new Error('Enter page numbers to delete, separated by commas (e.g. 2,4,5).')
  }

  const bytes = await file.arrayBuffer()
  const pdf = await PDFDocument.load(bytes)
  const total = pdf.getPageCount()
  const deleteSet = new Set(numbers.filter((value) => value <= total))
  if (!deleteSet.size) {
    throw new Error('No valid page numbers to delete.')
  }
  if (deleteSet.size >= total) {
    throw new Error('Cannot delete every page. Keep at least one page.')
  }

  const out = await PDFDocument.create()
  const keep = []
  for (let index = 0; index < total; index += 1) {
    if (!deleteSet.has(index + 1)) keep.push(index)
  }
  const pages = await out.copyPages(pdf, keep)
  pages.forEach((page) => out.addPage(page))
  return savePdf(out)
}

export async function getPdfPageCount(file) {
  const bytes = await file.arrayBuffer()
  const pdf = await PDFDocument.load(bytes)
  return pdf.getPageCount()
}
