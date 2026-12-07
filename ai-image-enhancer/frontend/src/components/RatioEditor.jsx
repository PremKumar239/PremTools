import { useEffect, useMemo, useState } from 'react'
import Button from './Button'
import UploadArea from './UploadArea'

const RATIO_OPTIONS = [
  { id: 'original', label: 'Original', value: null },
  { id: '1:1', label: '1:1 · Square', value: [1, 1] },
  { id: '4:3', label: '4:3', value: [4, 3] },
  { id: '3:4', label: '3:4 · Portrait', value: [3, 4] },
  { id: '16:9', label: '16:9 · Widescreen', value: [16, 9] },
  { id: '9:16', label: '9:16 · Story', value: [9, 16] },
  { id: '3:2', label: '3:2', value: [3, 2] },
  { id: '2:3', label: '2:3', value: [2, 3] },
  { id: 'custom', label: 'Custom', value: 'custom' },
]

const ALLOWED_TYPES = ['image/jpeg', 'image/png']
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png']

function isValidImageFile(file) {
  const extension = file.name.toLowerCase().slice(file.name.lastIndexOf('.'))
  return ALLOWED_TYPES.includes(file.type) || ALLOWED_EXTENSIONS.includes(extension)
}

function computeCropBox(width, height, ratio, offsetX, offsetY) {
  if (!ratio) {
    return { x: 0, y: 0, width, height }
  }

  const [rw, rh] = ratio
  const target = rw / rh
  const current = width / height

  let cropWidth
  let cropHeight

  if (current > target) {
    cropHeight = height
    cropWidth = Math.max(1, Math.round(height * target))
  } else {
    cropWidth = width
    cropHeight = Math.max(1, Math.round(width / target))
  }

  const maxX = Math.max(0, width - cropWidth)
  const maxY = Math.max(0, height - cropHeight)
  const x = Math.round((offsetX / 100) * maxX)
  const y = Math.round((offsetY / 100) * maxY)

  return { x, y, width: cropWidth, height: cropHeight }
}

function parseCustomRatio(horizontal, vertical) {
  const rw = Number(horizontal)
  const rh = Number(vertical)
  if (!Number.isFinite(rw) || !Number.isFinite(rh) || rw <= 0 || rh <= 0) {
    return null
  }
  return [rw, rh]
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Unable to load the image for cropping.'))
    image.src = src
  })
}

function RatioEditor({ sharedImageUrl = null, sharedFileName = 'image.png' }) {
  const [localFile, setLocalFile] = useState(null)
  const [localUrl, setLocalUrl] = useState(null)
  const [useShared, setUseShared] = useState(Boolean(sharedImageUrl))
  const [ratioId, setRatioId] = useState('1:1')
  const [customHorizontal, setCustomHorizontal] = useState('5')
  const [customVertical, setCustomVertical] = useState('4')
  const [offsetX, setOffsetX] = useState(50)
  const [offsetY, setOffsetY] = useState(50)
  const [naturalSize, setNaturalSize] = useState(null)
  const [croppedUrl, setCroppedUrl] = useState(null)
  const [croppedSize, setCroppedSize] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [isApplying, setIsApplying] = useState(false)

  const activeUrl = useShared && sharedImageUrl ? sharedImageUrl : localUrl

  const activeRatio = useMemo(() => {
    if (ratioId === 'original') return null
    if (ratioId === 'custom') {
      return parseCustomRatio(customHorizontal, customVertical)
    }
    const option = RATIO_OPTIONS.find((item) => item.id === ratioId)
    return Array.isArray(option?.value) ? option.value : null
  }, [ratioId, customHorizontal, customVertical])

  useEffect(() => {
    if (sharedImageUrl) {
      setUseShared(true)
    }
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
      if (croppedUrl) URL.revokeObjectURL(croppedUrl)
    }
  }, [croppedUrl])

  useEffect(() => {
    setCroppedUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous)
      return null
    })
    setCroppedSize(null)
    setNaturalSize(null)
    setOffsetX(50)
    setOffsetY(50)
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
    setCroppedUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous)
      return null
    })
    setCroppedSize(null)
  }, [ratioId, customHorizontal, customVertical, offsetX, offsetY])

  const cropPreviewStyle = useMemo(() => {
    if (!activeRatio) return { aspectRatio: 'auto' }
    const [rw, rh] = activeRatio
    return { aspectRatio: `${rw} / ${rh}` }
  }, [activeRatio])

  const handleLocalSelect = (file) => {
    if (!file) return
    if (!isValidImageFile(file)) {
      setErrorMessage('Unsupported file type. Please upload a JPG or PNG image.')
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
    setCroppedUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous)
      return null
    })
    setCroppedSize(null)
  }

  const applyRatio = async () => {
    if (!activeUrl) {
      setErrorMessage('Upload or enhance an image first.')
      return
    }

    if (ratioId === 'custom' && !activeRatio) {
      setErrorMessage('Enter valid custom ratio numbers greater than 0.')
      return
    }

    setIsApplying(true)
    setErrorMessage('')

    try {
      const image = await loadImage(activeUrl)
      const crop = computeCropBox(
        image.naturalWidth,
        image.naturalHeight,
        activeRatio,
        offsetX,
        offsetY,
      )

      if (crop.width < 1 || crop.height < 1) {
        throw new Error('Crop size is too small. Try a different ratio.')
      }

      const canvas = document.createElement('canvas')
      canvas.width = crop.width
      canvas.height = crop.height
      const context = canvas.getContext('2d')
      if (!context) {
        throw new Error('Unable to crop this image in the browser.')
      }

      context.drawImage(
        image,
        crop.x,
        crop.y,
        crop.width,
        crop.height,
        0,
        0,
        crop.width,
        crop.height,
      )

      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob((result) => {
          if (result) resolve(result)
          else reject(new Error('Failed to create cropped image.'))
        }, 'image/png')
      })

      const url = URL.createObjectURL(blob)
      setCroppedUrl((previous) => {
        if (previous) URL.revokeObjectURL(previous)
        return url
      })
      setCroppedSize({ width: crop.width, height: crop.height })
      setNaturalSize({
        width: image.naturalWidth,
        height: image.naturalHeight,
      })
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to apply ratio. Please try again.',
      )
    } finally {
      setIsApplying(false)
    }
  }

  const handleDownload = () => {
    if (!croppedUrl) {
      setErrorMessage('Apply crop first, then download.')
      return
    }

    const baseName = useShared
      ? sharedFileName
      : localFile?.name || 'image.png'
    const dotIndex = baseName.lastIndexOf('.')
    const stem = dotIndex === -1 ? baseName : baseName.slice(0, dotIndex)
    const ratioLabel =
      ratioId === 'custom'
        ? `${customHorizontal}x${customVertical}`
        : ratioId.replace(':', 'x')

    const link = document.createElement('a')
    link.href = croppedUrl
    link.download = `${stem}_${ratioLabel}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <section id="ratio" className="scroll-mt-24 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Edit image ratio
        </h2>
        <p className="mt-2 text-slate-600">
          Crop to a social or custom aspect ratio. Use your enhanced result, or upload another photo.
        </p>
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
            Upload for ratio edit
          </Button>
        </div>

        {!useShared ? (
          <UploadArea
            onImageSelect={handleLocalSelect}
            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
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
            Source preview
            {naturalSize ? (
              <span className="ml-2 font-normal text-slate-500">
                {naturalSize.width} × {naturalSize.height}
              </span>
            ) : null}
          </p>
          {activeUrl ? (
            <div
              className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-sm"
              style={{ minHeight: '16rem' }}
            >
              <img
                src={activeUrl}
                alt="Ratio source"
                className="max-h-96 w-full object-contain"
                onLoad={(event) => {
                  setNaturalSize({
                    width: event.currentTarget.naturalWidth,
                    height: event.currentTarget.naturalHeight,
                  })
                }}
              />
              {activeRatio ? (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
                  <div
                    className="max-h-full max-w-full border-2 border-white/90 shadow-[0_0_0_9999px_rgba(15,23,42,0.45)]"
                    style={{
                      ...cropPreviewStyle,
                      width: '70%',
                      transform: `translate(${(offsetX - 50) * 0.35}%, ${(offsetY - 50) * 0.35}%)`,
                    }}
                  />
                </div>
              ) : null}
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 sm:h-80">
              <p className="px-4 text-center text-sm text-slate-500">
                Upload or enhance an image to start editing the ratio
              </p>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-slate-700">
            Cropped result
            {croppedSize ? (
              <span className="ml-2 font-normal text-slate-500">
                {croppedSize.width} × {croppedSize.height}
              </span>
            ) : null}
          </p>
          {croppedUrl ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
              <img
                src={croppedUrl}
                alt="Cropped ratio result"
                className="max-h-96 w-full object-contain"
              />
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 sm:h-80">
              <p className="px-4 text-center text-sm text-slate-500">
                Choose a ratio and click Apply crop
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div>
          <p className="mb-3 text-sm font-semibold text-slate-700">Aspect ratio</p>
          <div className="flex flex-wrap gap-2">
            {RATIO_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  setRatioId(option.id)
                  setErrorMessage('')
                }}
                className={`rounded-xl px-3 py-2 text-sm font-medium transition ${
                  ratioId === option.id
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {ratioId === 'custom' ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Horizontal ratio
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={customHorizontal}
                onChange={(event) => setCustomHorizontal(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                placeholder="e.g. 5"
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Vertical ratio
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={customVertical}
                onChange={(event) => setCustomVertical(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                placeholder="e.g. 4"
              />
            </label>
            <p className="sm:col-span-2 text-sm text-slate-500">
              Example: horizontal 5 and vertical 4 creates a 5:4 crop.
            </p>
          </div>
        ) : null}

        {activeRatio || ratioId === 'original' ? (
          activeRatio ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium text-slate-700">
                Horizontal position
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={offsetX}
                  onChange={(event) => setOffsetX(Number(event.target.value))}
                  className="mt-2 w-full accent-indigo-600"
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Vertical position
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={offsetY}
                  onChange={(event) => setOffsetY(Number(event.target.value))}
                  className="mt-2 w-full accent-indigo-600"
                />
              </label>
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              Original keeps the full image without cropping.
            </p>
          )
        ) : (
          <p className="text-sm text-amber-700">
            Enter custom horizontal and vertical values greater than 0.
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <Button variant="ghost" onClick={clearLocal} disabled={!localFile && !croppedUrl}>
            Clear
          </Button>
          <Button onClick={applyRatio} disabled={!activeUrl || isApplying}>
            {isApplying ? 'Cropping...' : 'Apply crop'}
          </Button>
          <Button variant="secondary" onClick={handleDownload} disabled={!croppedUrl}>
            Download cropped image
          </Button>
        </div>
      </div>
    </section>
  )
}

export default RatioEditor
