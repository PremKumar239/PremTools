import { useEffect, useState } from 'react'
import Button from './Button'
import UploadArea from './UploadArea'

const OUTPUT_FORMATS = [
  { id: 'jpeg', label: 'JPG', mime: 'image/jpeg', extension: 'jpg' },
  { id: 'webp', label: 'WebP', mime: 'image/webp', extension: 'webp' },
  { id: 'png', label: 'PNG', mime: 'image/png', extension: 'png' },
]

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/bmp']
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.bmp']

function isValidImageFile(file) {
  const extension = file.name.toLowerCase().slice(file.name.lastIndexOf('.'))
  return ALLOWED_TYPES.includes(file.type) || ALLOWED_EXTENSIONS.includes(extension)
}

function getStem(fileName) {
  const dotIndex = fileName.lastIndexOf('.')
  return dotIndex === -1 ? fileName : fileName.slice(0, dotIndex)
}

function formatBytes(size) {
  if (!size && size !== 0) return ''
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / (1024 * 1024)).toFixed(2)} MB`
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Unable to load this image for compression.'))
    image.src = src
  })
}

async function fetchSourceBytes(url) {
  const response = await fetch(url)
  const blob = await response.blob()
  return blob.size
}

function ImageCompressor({ sharedImageUrl = null, sharedFileName = 'image.png' }) {
  const [localFile, setLocalFile] = useState(null)
  const [localUrl, setLocalUrl] = useState(null)
  const [useShared, setUseShared] = useState(Boolean(sharedImageUrl))
  const [outputFormat, setOutputFormat] = useState('jpeg')
  const [quality, setQuality] = useState(75)
  const [maxWidth, setMaxWidth] = useState(1920)
  const [originalBytes, setOriginalBytes] = useState(null)
  const [naturalSize, setNaturalSize] = useState(null)
  const [compressedUrl, setCompressedUrl] = useState(null)
  const [compressedMeta, setCompressedMeta] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [isCompressing, setIsCompressing] = useState(false)

  const activeUrl = useShared && sharedImageUrl ? sharedImageUrl : localUrl
  const selectedFormat =
    OUTPUT_FORMATS.find((format) => format.id === outputFormat) || OUTPUT_FORMATS[0]
  const needsQuality = selectedFormat.id === 'jpeg' || selectedFormat.id === 'webp'

  const savingsPercent =
    originalBytes && compressedMeta?.bytes
      ? Math.max(0, Math.round((1 - compressedMeta.bytes / originalBytes) * 100))
      : null

  useEffect(() => {
    if (sharedImageUrl) setUseShared(true)
  }, [sharedImageUrl])

  useEffect(() => {
    if (!localFile) {
      setLocalUrl(null)
      return
    }
    const url = URL.createObjectURL(localFile)
    setLocalUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [localFile])

  useEffect(() => {
    return () => {
      if (compressedUrl) URL.revokeObjectURL(compressedUrl)
    }
  }, [compressedUrl])

  useEffect(() => {
    setCompressedUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous)
      return null
    })
    setCompressedMeta(null)
    setNaturalSize(null)
    setOriginalBytes(null)
    setErrorMessage('')

    if (!activeUrl) return undefined

    let cancelled = false

    async function prepareSource() {
      try {
        const [image, bytes] = await Promise.all([
          loadImage(activeUrl),
          localFile && !useShared
            ? Promise.resolve(localFile.size)
            : fetchSourceBytes(activeUrl),
        ])
        if (cancelled) return
        setNaturalSize({
          width: image.naturalWidth,
          height: image.naturalHeight,
        })
        setOriginalBytes(bytes)
      } catch {
        if (!cancelled) {
          setErrorMessage('Unable to load the selected image.')
        }
      }
    }

    prepareSource()
    return () => {
      cancelled = true
    }
  }, [activeUrl, localFile, useShared])

  useEffect(() => {
    setCompressedUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous)
      return null
    })
    setCompressedMeta(null)
  }, [outputFormat, quality, maxWidth])

  const handleLocalSelect = (file) => {
    if (!file) return
    if (!isValidImageFile(file)) {
      setErrorMessage('Unsupported file. Use JPG, PNG, WebP, or BMP.')
      return
    }
    setErrorMessage('')
    setUseShared(false)
    setLocalFile(file)
  }

  const clearLocal = () => {
    setLocalFile(null)
    setUseShared(Boolean(sharedImageUrl))
    setErrorMessage('')
    setCompressedUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous)
      return null
    })
    setCompressedMeta(null)
  }

  const compressImage = async () => {
    if (!activeUrl) {
      setErrorMessage('Upload an image first.')
      return
    }

    setIsCompressing(true)
    setErrorMessage('')

    try {
      const image = await loadImage(activeUrl)
      const sourceWidth = image.naturalWidth || image.width
      const sourceHeight = image.naturalHeight || image.height

      const scale =
        maxWidth > 0 && sourceWidth > maxWidth ? maxWidth / sourceWidth : 1
      const targetWidth = Math.max(1, Math.round(sourceWidth * scale))
      const targetHeight = Math.max(1, Math.round(sourceHeight * scale))

      const canvas = document.createElement('canvas')
      canvas.width = targetWidth
      canvas.height = targetHeight
      const context = canvas.getContext('2d')
      if (!context) {
        throw new Error('Unable to compress this image in the browser.')
      }

      if (selectedFormat.id === 'jpeg') {
        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, targetWidth, targetHeight)
      }

      context.drawImage(image, 0, 0, targetWidth, targetHeight)

      const qualityValue = needsQuality
        ? Math.min(1, Math.max(0.1, quality / 100))
        : undefined

      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (result) => {
            if (result) resolve(result)
            else reject(new Error('Compression failed. Try another format or quality.'))
          },
          selectedFormat.mime,
          qualityValue,
        )
      })

      const url = URL.createObjectURL(blob)
      setCompressedUrl((previous) => {
        if (previous) URL.revokeObjectURL(previous)
        return url
      })
      setCompressedMeta({
        width: targetWidth,
        height: targetHeight,
        bytes: blob.size,
      })
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to compress this image.',
      )
    } finally {
      setIsCompressing(false)
    }
  }

  const handleDownload = () => {
    if (!compressedUrl) {
      setErrorMessage('Compress the image first, then download.')
      return
    }

    const baseName = useShared
      ? sharedFileName
      : localFile?.name || 'image.png'
    const link = document.createElement('a')
    link.href = compressedUrl
    link.download = `${getStem(baseName)}_compressed.${selectedFormat.extension}`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <section id="image-compressor" className="scroll-mt-24 space-y-6">
      <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 px-5 py-6 text-white shadow-sm sm:px-7 sm:py-7">
        <div className="mb-3">
          <span className="inline-flex rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/40">
            Highly recommended
          </span>
        </div>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-2 shadow-lg">
            <div className="relative h-full w-full rounded-xl bg-sky-50">
              <div className="absolute left-1 top-1 rounded bg-slate-900 px-1 text-[8px] font-semibold text-white">
                5.8 MB
              </div>
              <div className="absolute bottom-1 right-1 rounded bg-slate-900 px-1 text-[8px] font-semibold text-white">
                220 KB
              </div>
              <div className="absolute inset-0 flex items-center justify-center text-lg text-emerald-600">
                →
              </div>
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Image Compressor</h2>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              Reduce image size without losing much quality.
            </p>
            <p className="mt-2 text-xs font-semibold text-emerald-400">High demand</p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap gap-3">
          <Button
            variant={useShared && sharedImageUrl ? 'primary' : 'secondary'}
            onClick={() => {
              if (!sharedImageUrl) {
                setErrorMessage('Enhance an image first, or upload one below.')
                return
              }
              setErrorMessage('')
              setUseShared(true)
            }}
            disabled={!sharedImageUrl}
          >
            Use enhanced / uploaded image
          </Button>
          <Button
            variant={!useShared ? 'primary' : 'secondary'}
            onClick={() => {
              setErrorMessage('')
              setUseShared(false)
            }}
          >
            Upload for compression
          </Button>
        </div>

        {!useShared ? (
          <UploadArea
            onImageSelect={handleLocalSelect}
            accept=".jpg,.jpeg,.png,.webp,.bmp,image/jpeg,image/png,image/webp,image/bmp"
            disabled={isCompressing}
          />
        ) : (
          <div className="rounded-2xl border border-dashed border-indigo-200 bg-indigo-50 px-4 py-6 text-sm text-indigo-900">
            {sharedImageUrl
              ? 'Using the current image from the Enhance workspace.'
              : 'No shared image yet. Enhance a photo above, or switch to upload.'}
          </div>
        )}

        {errorMessage ? (
          <p
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            role="alert"
          >
            {errorMessage}
          </p>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <p className="text-sm font-semibold text-slate-700">
            Original
            {naturalSize ? (
              <span className="ml-2 font-normal text-slate-500">
                {naturalSize.width} × {naturalSize.height}
              </span>
            ) : null}
            {originalBytes != null ? (
              <span className="ml-2 font-normal text-slate-500">
                · {formatBytes(originalBytes)}
              </span>
            ) : null}
          </p>
          {activeUrl ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
              <img
                src={activeUrl}
                alt="Compressor source"
                className="max-h-96 w-full object-contain"
              />
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 sm:h-80">
              <p className="px-4 text-center text-sm text-slate-500">
                Upload an image to compress
              </p>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-slate-700">
            Compressed result
            {compressedMeta ? (
              <span className="ml-2 font-normal text-slate-500">
                {compressedMeta.width} × {compressedMeta.height} ·{' '}
                {formatBytes(compressedMeta.bytes)}
                {savingsPercent != null ? ` · ${savingsPercent}% smaller` : ''}
              </span>
            ) : null}
          </p>
          {compressedUrl ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
              <img
                src={compressedUrl}
                alt="Compressed image"
                className="max-h-96 w-full object-contain"
              />
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 sm:h-80">
              <p className="px-4 text-center text-sm text-slate-500">
                Adjust settings and click Compress image
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div>
          <p className="mb-3 text-sm font-semibold text-slate-700">Output format</p>
          <div className="flex flex-wrap gap-2">
            {OUTPUT_FORMATS.map((format) => (
              <button
                key={format.id}
                type="button"
                onClick={() => {
                  setOutputFormat(format.id)
                  setErrorMessage('')
                }}
                className={`rounded-xl px-3 py-2 text-sm font-medium transition ${
                  outputFormat === format.id
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {format.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {needsQuality ? (
            <label className="text-sm font-medium text-slate-700">
              Quality: {quality}%
              <input
                type="range"
                min="20"
                max="95"
                value={quality}
                onChange={(event) => setQuality(Number(event.target.value))}
                className="mt-2 w-full accent-indigo-600"
              />
              <span className="mt-1 block text-xs font-normal text-slate-500">
                Lower quality = smaller file
              </span>
            </label>
          ) : (
            <p className="text-sm text-slate-500">
              PNG is lossless. For smaller files, use JPG or WebP.
            </p>
          )}

          <label className="text-sm font-medium text-slate-700">
            Max width (px)
            <input
              type="number"
              min="100"
              max="8000"
              step="10"
              value={maxWidth}
              onChange={(event) => setMaxWidth(Number(event.target.value) || 1920)}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <span className="mt-1 block text-xs font-normal text-slate-500">
              Images wider than this are resized down
            </span>
          </label>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            variant="ghost"
            onClick={clearLocal}
            disabled={(!localFile && !compressedUrl) || isCompressing}
          >
            Clear
          </Button>
          <Button onClick={compressImage} disabled={!activeUrl || isCompressing}>
            {isCompressing ? 'Compressing...' : 'Compress image'}
          </Button>
          <Button
            variant="secondary"
            onClick={handleDownload}
            disabled={!compressedUrl || isCompressing}
          >
            Download compressed image
          </Button>
        </div>
      </div>
    </section>
  )
}

export default ImageCompressor
