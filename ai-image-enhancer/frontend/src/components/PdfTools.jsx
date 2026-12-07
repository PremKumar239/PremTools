import { useState } from 'react'
import Button from './Button'
import { lockPdfFile, unlockPdfFile } from '../services/api'
import {
  compressPdf,
  deletePdfPages,
  downloadBlob,
  getStem,
  imagesToPdf,
  mergePdfs,
  pdfToJpg,
  pdfToWord,
  rotatePdfPages,
  splitPdf,
  wordToPdf,
} from '../pdf/pdfUtils'

const PDF_TOOLS = [
  { id: 'pdf-to-word', title: 'PDF to Word', function: 'Convert PDF into DOCX' },
  { id: 'word-to-pdf', title: 'Word to PDF', function: 'Convert DOCX into PDF' },
  { id: 'pdf-compressor', title: 'PDF Compressor', function: 'Reduce PDF file size' },
  { id: 'pdf-merger', title: 'PDF Merger', function: 'Combine multiple PDFs' },
  { id: 'pdf-splitter', title: 'PDF Splitter', function: 'Extract selected pages' },
  { id: 'pdf-to-jpg', title: 'PDF to JPG', function: 'Convert pages into images' },
  { id: 'jpg-to-pdf', title: 'JPG to PDF', function: 'Convert images into PDF' },
  { id: 'pdf-rotator', title: 'PDF Page Rotator', function: 'Rotate PDF pages' },
  { id: 'pdf-lock', title: 'PDF Lock/Unlock', function: 'Add or remove PDF passwords' },
  { id: 'pdf-deleter', title: 'PDF Page Deleter', function: 'Remove unwanted pages' },
]

function FilePicker({ accept, multiple = false, onFiles, label = 'Choose file' }) {
  return (
    <label className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50">
      {label}
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(event) => {
          const files = Array.from(event.target.files || [])
          onFiles(multiple ? files : files[0] || null)
          event.target.value = ''
        }}
      />
    </label>
  )
}

function PdfTools() {
  const [activeTool, setActiveTool] = useState('pdf-to-word')
  const [status, setStatus] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isWorking, setIsWorking] = useState(false)

  const [singleFile, setSingleFile] = useState(null)
  const [multiFiles, setMultiFiles] = useState([])
  const [startPage, setStartPage] = useState(1)
  const [endPage, setEndPage] = useState(1)
  const [rotateDegrees, setRotateDegrees] = useState(90)
  const [rotatePages, setRotatePages] = useState('all')
  const [deletePages, setDeletePages] = useState('1')
  const [compressQuality, setCompressQuality] = useState(60)
  const [password, setPassword] = useState('')
  const [lockMode, setLockMode] = useState('lock')

  const resetMessages = () => {
    setErrorMessage('')
    setStatus('')
  }

  const runTool = async () => {
    resetMessages()
    setIsWorking(true)

    try {
      let blob
      let filename

      switch (activeTool) {
        case 'pdf-to-word': {
          if (!singleFile) throw new Error('Choose a PDF file.')
          blob = await pdfToWord(singleFile)
          filename = `${getStem(singleFile.name)}.docx`
          break
        }
        case 'word-to-pdf': {
          if (!singleFile) throw new Error('Choose a Word (.docx) file.')
          blob = await wordToPdf(singleFile)
          filename = `${getStem(singleFile.name)}.pdf`
          break
        }
        case 'pdf-compressor': {
          if (!singleFile) throw new Error('Choose a PDF file.')
          blob = await compressPdf(singleFile, compressQuality / 100, 1.2)
          filename = `${getStem(singleFile.name)}_compressed.pdf`
          break
        }
        case 'pdf-merger': {
          if (multiFiles.length < 2) throw new Error('Choose at least 2 PDF files to merge.')
          blob = await mergePdfs(multiFiles)
          filename = 'merged.pdf'
          break
        }
        case 'pdf-splitter': {
          if (!singleFile) throw new Error('Choose a PDF file.')
          blob = await splitPdf(singleFile, Number(startPage), Number(endPage))
          filename = `${getStem(singleFile.name)}_p${startPage}-${endPage}.pdf`
          break
        }
        case 'pdf-to-jpg': {
          if (!singleFile) throw new Error('Choose a PDF file.')
          blob = await pdfToJpg(singleFile)
          filename = `${getStem(singleFile.name)}_pages.zip`
          break
        }
        case 'jpg-to-pdf': {
          if (!multiFiles.length) throw new Error('Choose one or more JPG/PNG images.')
          blob = await imagesToPdf(multiFiles)
          filename = 'images.pdf'
          break
        }
        case 'pdf-rotator': {
          if (!singleFile) throw new Error('Choose a PDF file.')
          blob = await rotatePdfPages(singleFile, Number(rotateDegrees), rotatePages)
          filename = `${getStem(singleFile.name)}_rotated.pdf`
          break
        }
        case 'pdf-lock': {
          if (!singleFile) throw new Error('Choose a PDF file.')
          if (!password) throw new Error('Enter a password.')
          blob =
            lockMode === 'lock'
              ? await lockPdfFile(singleFile, password)
              : await unlockPdfFile(singleFile, password)
          filename = `${getStem(singleFile.name)}_${lockMode === 'lock' ? 'locked' : 'unlocked'}.pdf`
          break
        }
        case 'pdf-deleter': {
          if (!singleFile) throw new Error('Choose a PDF file.')
          blob = await deletePdfPages(singleFile, deletePages)
          filename = `${getStem(singleFile.name)}_edited.pdf`
          break
        }
        default:
          throw new Error('Unknown PDF tool.')
      }

      downloadBlob(blob, filename)
      setStatus(`Done — downloaded ${filename}`)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'PDF tool failed.')
    } finally {
      setIsWorking(false)
    }
  }

  const activeMeta = PDF_TOOLS.find((tool) => tool.id === activeTool)

  return (
    <section id="pdf-tools" className="scroll-mt-24 space-y-6">
      <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 px-5 py-6 text-white shadow-sm sm:px-7 sm:py-7">
        <div className="mb-3">
          <span className="inline-flex rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/40">
            Highly recommended
          </span>
        </div>
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-300">
          2. PDF tools
        </p>
        <h2 className="mt-2 text-2xl font-bold sm:text-3xl">PDF Tools</h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
          Convert, compress, merge, split, rotate, lock, and edit PDF files.
        </p>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 sm:px-6">
          <span>Tool</span>
          <span>Function</span>
        </div>
        {PDF_TOOLS.map((tool) => (
          <button
            key={tool.id}
            type="button"
            onClick={() => {
              setActiveTool(tool.id)
              resetMessages()
              setSingleFile(null)
              setMultiFiles([])
            }}
            className={`grid w-full grid-cols-2 border-b border-slate-100 px-4 py-3 text-left text-sm transition last:border-b-0 sm:px-6 ${
              activeTool === tool.id
                ? 'bg-indigo-50 text-indigo-900'
                : 'bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span className="font-semibold">{tool.title}</span>
            <span className="text-slate-500">{tool.function}</span>
          </button>
        ))}
      </div>

      <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{activeMeta?.title}</h3>
          <p className="mt-1 text-sm text-slate-500">{activeMeta?.function}</p>
        </div>

        {['pdf-merger', 'jpg-to-pdf'].includes(activeTool) ? (
          <div className="space-y-2">
            <FilePicker
              accept={
                activeTool === 'jpg-to-pdf'
                  ? '.jpg,.jpeg,.png,image/jpeg,image/png'
                  : '.pdf,application/pdf'
              }
              multiple
              label={
                activeTool === 'jpg-to-pdf'
                  ? 'Choose images'
                  : 'Choose PDF files'
              }
              onFiles={(files) => {
                setMultiFiles(files)
                resetMessages()
              }}
            />
            <p className="text-sm text-slate-500">
              {multiFiles.length
                ? `${multiFiles.length} file(s) selected`
                : 'No files selected'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <FilePicker
              accept={
                activeTool === 'word-to-pdf'
                  ? '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
                  : '.pdf,application/pdf'
              }
              label={
                activeTool === 'word-to-pdf' ? 'Choose Word file' : 'Choose PDF file'
              }
              onFiles={(file) => {
                setSingleFile(file)
                resetMessages()
              }}
            />
            <p className="text-sm text-slate-500">
              {singleFile ? singleFile.name : 'No file selected'}
            </p>
          </div>
        )}

        {activeTool === 'pdf-splitter' ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Start page
              <input
                type="number"
                min="1"
                value={startPage}
                onChange={(event) => setStartPage(Number(event.target.value))}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              End page
              <input
                type="number"
                min="1"
                value={endPage}
                onChange={(event) => setEndPage(Number(event.target.value))}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
          </div>
        ) : null}

        {activeTool === 'pdf-compressor' ? (
          <label className="block text-sm font-medium text-slate-700">
            Quality: {compressQuality}%
            <input
              type="range"
              min="30"
              max="90"
              value={compressQuality}
              onChange={(event) => setCompressQuality(Number(event.target.value))}
              className="mt-2 w-full accent-indigo-600"
            />
          </label>
        ) : null}

        {activeTool === 'pdf-rotator' ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Rotation
              <select
                value={rotateDegrees}
                onChange={(event) => setRotateDegrees(Number(event.target.value))}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value={90}>90°</option>
                <option value={180}>180°</option>
                <option value={270}>270°</option>
              </select>
            </label>
            <label className="text-sm font-medium text-slate-700">
              Pages (all or 1,3,5)
              <input
                type="text"
                value={rotatePages}
                onChange={(event) => setRotatePages(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
          </div>
        ) : null}

        {activeTool === 'pdf-lock' ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Mode
              <select
                value={lockMode}
                onChange={(event) => setLockMode(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="lock">Lock (add password)</option>
                <option value="unlock">Unlock (remove password)</option>
              </select>
            </label>
            <label className="text-sm font-medium text-slate-700">
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                placeholder="Enter password"
              />
            </label>
            <p className="sm:col-span-2 text-sm text-slate-500">
              Lock/Unlock uses the backend on port 8001.
            </p>
          </div>
        ) : null}

        {activeTool === 'pdf-deleter' ? (
          <label className="block text-sm font-medium text-slate-700">
            Pages to delete (e.g. 2,4,5)
            <input
              type="text"
              value={deletePages}
              onChange={(event) => setDeletePages(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
        ) : null}

        {errorMessage ? (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
            {errorMessage}
          </p>
        ) : null}
        {status ? (
          <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {status}
          </p>
        ) : null}

        <Button onClick={runTool} disabled={isWorking}>
          {isWorking ? 'Working...' : `Run ${activeMeta?.title || 'tool'}`}
        </Button>
      </div>
    </section>
  )
}

export default PdfTools
