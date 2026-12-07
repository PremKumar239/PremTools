import { useEffect, useState } from 'react'
import Button from './Button'
import UploadArea from './UploadArea'

const OUTPUT_FORMATS = [
  { id: 'png', label: 'PNG', mime: 'image/png', extension: 'png' },
  { id: 'jpeg', label: 'JPG', mime: 'image/jpeg', extension: 'jpg' },
  { id: 'webp', label: 'WebP', mime: 'image/webp', extension: 'webp' },
]

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
  'image/bmp',
  'image/gif',
]
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.svg', '.bmp', '.gif']

function isValidImageFile(file) {
  const extension = file.name.toLowerCase().slice(file.name.lastIndexOf('.'))
  return ALLOWED_TYPES.includes(file.type) || ALLOWED_EXTENSIONS.includes(extension)
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Unable to load this image for conversion.'))
    image.src = src
  })
}

function getStem(fileName) {
  const dotIndex = fileName.lastIndexOf('.')
  return dotIndex === -1 ? fileName : fileName.slice(0, dotIndex)
}

function FormatConverter({ sharedImageUrl = null, sharedFileName = 'image.png' }) {
  const [localFile, setLocalFile] = useState(null)
  const [localUrl, setLocalUrl] = useState(null)
  const [useShared, setUseShared] = useState(Boolean(sharedImageUrl))
  const [outputFormat, setOutputFormat] = useState('png')
  const [quality, setQuality] = useState(92)
  const [naturalSize, setNaturalSize] = useState(null)
  const [convertedUrl, setConvertedUrl] = useState(null)
  const [convertedSize, setConvertedSize] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [isConverting, setIsConverting] = useState(false)

  const activeUrl = useShared && sharedImageUrl ? sharedImageUrl : localUrl
  const selectedFormat =
    OUTPUT_FORMATS.find((format) => format.id === outputFormat) || OUTPUT_FORMATS[0]
  const needsQuality = selectedFormat.id === 'jpeg' || selectedFormat.id === 'webp'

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
      if (convertedUrl) URL.revokeObjectURL(convertedUrl)
    }
  }, [convertedUrl])

  useEffect(() => {
    setConvertedUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous)
      return null
    })
    setConvertedSize(null)
    setNaturalSize(null)
    setErrorMessage('')

    if (!activeUrl) return undefined

    let cancelled = false
    loadImage(activeUrl)
      .then((image) => {
        if (!cancelled) {
          setNaturalSize({
            width: image.naturalWidth,
            height: image.naturalHeight,
          })
        }
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMessage('Unable to load the selected image.')
        }
      })

    return () => {
      cancelled = true
    }
  }, [activeUrl])

  useEffect(() => {
    setConvertedUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous)
      return null
    })
    setConvertedSize(null)
  }, [outputFormat, quality])

  const handleLocalSelect = (file) => {
    if (!file) return
    if (!isValidImageFile(file)) {
      setErrorMessage('Unsupported file. Use JPG, PNG, WebP, SVG, BMP, or GIF.')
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
    setConvertedUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous)
      return null
    })
    setConvertedSize(null)
  }

  const convertImage = async () => {
    if (!activeUrl) {
      setErrorMessage('Upload an image first.')
      return
    }

    setIsConverting(true)
    setErrorMessage('')

    try {
      const image = await loadImage(activeUrl)
      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth || image.width
      canvas.height = image.naturalHeight || image.height

      if (canvas.width < 1 || canvas.height < 1) {
        throw new Error('This image has invalid dimensions.')
      }

      const context = canvas.getContext('2d')
      if (!context) {
        throw new Error('Unable to convert this image in the browser.')
      }

      if (selectedFormat.id === 'jpeg') {
        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, canvas.width, canvas.height)
      }

      context.drawImage(image, 0, 0)

      const qualityValue = needsQuality ? Math.min(1, Math.max(0.1, quality / 100)) : undefined
      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (result) => {
            if (result) resolve(result)
            else reject(new Error('Conversion failed. Try another format.'))
          },
          selectedFormat.mime,
          qualityValue,
        )
      })

      const url = URL.createObjectURL(blob)
      setConvertedUrl((previous) => {
        if (previous) URL.revokeObjectURL(previous)
        return url
      })
      setConvertedSize({
        width: canvas.width,
        height: canvas.height,
        bytes: blob.size,
      })
      setNaturalSize({
        width: canvas.width,
        height: canvas.height,
      })
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to convert this image.',
      )
    } finally {
      setIsConverting(false)
    }
  }

  const handleDownload = () => {
    if (!convertedUrl) {
      setErrorMessage('Convert the image first, then download.')
      return
    }

    const baseName = useShared
      ? sharedFileName
      : localFile?.name || 'image.png'
    const link = document.createElement('a')
    link.href = convertedUrl
    link.download = `${getStem(baseName)}.${selectedFormat.extension}`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <section id="convert-format" className="scroll-mt-24 space-y-6">
      <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 px-5 py-6 text-white shadow-sm sm:px-7 sm:py-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-2 shadow-lg">
            <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-slate-100 px-2 text-center">
              <div className="mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-sky-500 text-[10px] font-bold text-white">
                ↑
              </div>
              <p className="text-[9px] font-semibold leading-tight text-slate-700">
                JPG PNG
              </p>
              <p className="text-[8px] text-slate-500">WebP SVG</p>
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Image Format Converter</h2>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              Convert JPG, PNG, WebP, SVG, and other formats.
            </p>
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
            Upload for conversion
          </Button>
        </div>

        {!useShared ? (
          <UploadArea
            onImageSelect={handleLocalSelect}
            accept=".jpg,.jpeg,.png,.webp,.svg,.bmp,.gif,image/jpeg,image/png,image/webp,image/svg+xml,image/bmp,image/gif"
          />
        ) : (
          <div className="rounded-2xl border border-dashed border-indigo-200 bg-indigo-50 px-4 py-6 text-sm text-indigo-900">
            {sharedImageUrl
              ? 'Using the current image from the Enhance workspace.'
              : 'No shared image yet. Enhance a photo above, or switch to upload.'}
          </div>
        )}

        <p className="mt-3 text-sm text-slate-500">
          Supported input: JPG, PNG, WebP, SVG, BMP, GIF
        </p>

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
            Source preview
            {naturalSize ? (
              <span className="ml-2 font-normal text-slate-500">
                {naturalSize.width} × {naturalSize.height}
              </span>
            ) : null}
          </p>
          {activeUrl ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
              <img
                src={activeUrl}
                alt="Format converter source"
                className="max-h-96 w-full object-contain"
              />
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 sm:h-80">
              <p className="px-4 text-center text-sm text-slate-500">
                Upload an image to convert its format
              </p>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-slate-700">
            Converted result
            {convertedSize ? (
              <span className="ml-2 font-normal text-slate-500">
                {convertedSize.width} × {convertedSize.height}
                {convertedSize.bytes
                  ? ` · ${(convertedSize.bytes / 1024).toFixed(1)} KB`
                  : ''}
              </span>
            ) : null}
          </p>
          {convertedUrl ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
              <img
                src={convertedUrl}
                alt="Converted image"
                className="max-h-96 w-full object-contain"
              />
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 sm:h-80">
              <p className="px-4 text-center text-sm text-slate-500">
                Choose an output format and click Convert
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

        {needsQuality ? (
          <label className="block text-sm font-medium text-slate-700">
            Quality: {quality}%
            <input
              type="range"
              min="40"
              max="100"
              value={quality}
              onChange={(event) => setQuality(Number(event.target.value))}
              className="mt-2 w-full accent-indigo-600"
            />
          </label>
        ) : (
          <p className="text-sm text-slate-500">
            PNG keeps transparency and uses lossless quality.
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <Button variant="ghost" onClick={clearLocal} disabled={!localFile && !convertedUrl}>
            Clear
          </Button>
          <Button onClick={convertImage} disabled={!activeUrl || isConverting}>
            {isConverting ? 'Converting...' : 'Convert format'}
          </Button>
          <Button variant="secondary" onClick={handleDownload} disabled={!convertedUrl}>
            Download converted image
          </Button>
        </div>
      </div>
    </section>
  )
}

export default FormatConverter
