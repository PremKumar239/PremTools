import { useEffect, useRef, useState } from 'react'
import Button from './Button'
import UploadArea from './UploadArea'
import LoadingState from './LoadingState'
import { removeWatermark } from '../services/api'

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

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Unable to load this image.'))
    image.src = src
  })
}

async function urlToBlob(url) {
  const response = await fetch(url)
  return response.blob()
}

function WatermarkRemover({ sharedImageUrl = null, sharedFileName = 'image.png' }) {
  const displayCanvasRef = useRef(null)
  const maskCanvasRef = useRef(null)
  const containerRef = useRef(null)
  const isDrawingRef = useRef(false)
  const imageRef = useRef(null)

  const [localFile, setLocalFile] = useState(null)
  const [localUrl, setLocalUrl] = useState(null)
  const [useShared, setUseShared] = useState(Boolean(sharedImageUrl))
  const [brushSize, setBrushSize] = useState(28)
  const [inpaintRadius, setInpaintRadius] = useState(5)
  const [hasMask, setHasMask] = useState(false)
  const [resultUrl, setResultUrl] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [isRemoving, setIsRemoving] = useState(false)
  const [canvasReady, setCanvasReady] = useState(false)

  const activeUrl = useShared && sharedImageUrl ? sharedImageUrl : localUrl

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
      if (resultUrl) URL.revokeObjectURL(resultUrl)
    }
  }, [resultUrl])

  useEffect(() => {
    setResultUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous)
      return null
    })
    setHasMask(false)
    setErrorMessage('')
    setCanvasReady(false)

    if (!activeUrl) {
      imageRef.current = null
      return undefined
    }

    let cancelled = false

    async function setupCanvas() {
      try {
        const image = await loadImage(activeUrl)
        if (cancelled) return
        imageRef.current = image

        const displayCanvas = displayCanvasRef.current
        const maskCanvas = maskCanvasRef.current
        if (!displayCanvas || !maskCanvas) return

        const maxDisplayWidth = containerRef.current?.clientWidth || 640
        const scale = Math.min(1, maxDisplayWidth / image.naturalWidth)
        const width = Math.max(1, Math.round(image.naturalWidth * scale))
        const height = Math.max(1, Math.round(image.naturalHeight * scale))

        displayCanvas.width = width
        displayCanvas.height = height
        maskCanvas.width = width
        maskCanvas.height = height

        const displayContext = displayCanvas.getContext('2d')
        const maskContext = maskCanvas.getContext('2d')
        if (!displayContext || !maskContext) return

        displayContext.clearRect(0, 0, width, height)
        displayContext.drawImage(image, 0, 0, width, height)

        maskContext.clearRect(0, 0, width, height)
        maskContext.fillStyle = '#000000'
        maskContext.fillRect(0, 0, width, height)

        setCanvasReady(true)
      } catch {
        if (!cancelled) {
          setErrorMessage('Unable to load the selected image.')
          setCanvasReady(false)
        }
      }
    }

    setupCanvas()
    return () => {
      cancelled = true
    }
  }, [activeUrl])

  const redrawDisplay = () => {
    const image = imageRef.current
    const displayCanvas = displayCanvasRef.current
    const maskCanvas = maskCanvasRef.current
    if (!image || !displayCanvas || !maskCanvas) return

    const displayContext = displayCanvas.getContext('2d')
    const maskContext = maskCanvas.getContext('2d')
    if (!displayContext || !maskContext) return

    displayContext.clearRect(0, 0, displayCanvas.width, displayCanvas.height)
    displayContext.drawImage(image, 0, 0, displayCanvas.width, displayCanvas.height)

    const maskData = maskContext.getImageData(0, 0, maskCanvas.width, maskCanvas.height)
    const overlay = displayContext.getImageData(0, 0, displayCanvas.width, displayCanvas.height)

    for (let i = 0; i < maskData.data.length; i += 4) {
      if (maskData.data[i] > 20) {
        overlay.data[i] = Math.min(255, overlay.data[i] * 0.45 + 220 * 0.55)
        overlay.data[i + 1] = Math.min(255, overlay.data[i + 1] * 0.45 + 60 * 0.55)
        overlay.data[i + 2] = Math.min(255, overlay.data[i + 2] * 0.45 + 60 * 0.55)
      }
    }
    displayContext.putImageData(overlay, 0, 0)
  }

  const paintAt = (clientX, clientY) => {
    const displayCanvas = displayCanvasRef.current
    const maskCanvas = maskCanvasRef.current
    if (!displayCanvas || !maskCanvas) return

    // Use the visible canvas for pointer math (mask canvas is hidden).
    const rect = displayCanvas.getBoundingClientRect()
    if (rect.width < 1 || rect.height < 1) return

    const x = ((clientX - rect.left) / rect.width) * maskCanvas.width
    const y = ((clientY - rect.top) / rect.height) * maskCanvas.height
    const context = maskCanvas.getContext('2d')
    if (!context) return

    context.fillStyle = '#ffffff'
    context.beginPath()
    context.arc(x, y, brushSize / 2, 0, Math.PI * 2)
    context.fill()
    setHasMask((alreadyPainted) => alreadyPainted || true)
    redrawDisplay()
  }

  const handlePointerDown = (event) => {
    if (!canvasReady || isRemoving) return
    event.preventDefault()
    isDrawingRef.current = true
    event.currentTarget.setPointerCapture?.(event.pointerId)
    paintAt(event.clientX, event.clientY)
  }

  const handlePointerMove = (event) => {
    if (!isDrawingRef.current) return
    event.preventDefault()
    paintAt(event.clientX, event.clientY)
  }

  const handlePointerUp = (event) => {
    isDrawingRef.current = false
    event.currentTarget.releasePointerCapture?.(event.pointerId)
  }

  const clearMask = () => {
    const maskCanvas = maskCanvasRef.current
    if (!maskCanvas) return
    const context = maskCanvas.getContext('2d')
    if (!context) return
    context.fillStyle = '#000000'
    context.fillRect(0, 0, maskCanvas.width, maskCanvas.height)
    setHasMask(false)
    redrawDisplay()
  }

  const buildFullSizeMaskBlob = async () => {
    const image = imageRef.current
    const maskCanvas = maskCanvasRef.current
    if (!image || !maskCanvas) {
      throw new Error('Paint over the watermark first.')
    }

    const fullMask = document.createElement('canvas')
    fullMask.width = image.naturalWidth
    fullMask.height = image.naturalHeight
    const context = fullMask.getContext('2d')
    if (!context) {
      throw new Error('Unable to create watermark mask.')
    }

    context.fillStyle = '#000000'
    context.fillRect(0, 0, fullMask.width, fullMask.height)
    context.imageSmoothingEnabled = false
    context.drawImage(maskCanvas, 0, 0, fullMask.width, fullMask.height)

    return new Promise((resolve, reject) => {
      fullMask.toBlob((blob) => {
        if (blob) resolve(blob)
        else reject(new Error('Unable to export watermark mask.'))
      }, 'image/png')
    })
  }

  const handleRemove = async () => {
    if (!activeUrl) {
      setErrorMessage('Upload an image first.')
      return
    }
    if (!hasMask) {
      setErrorMessage('Paint over the watermark area first.')
      return
    }

    setIsRemoving(true)
    setErrorMessage('')

    try {
      const [imageBlob, maskBlob] = await Promise.all([
        urlToBlob(activeUrl),
        buildFullSizeMaskBlob(),
      ])
      const resultBlob = await removeWatermark(imageBlob, maskBlob, inpaintRadius)
      const url = URL.createObjectURL(resultBlob)
      setResultUrl((previous) => {
        if (previous) URL.revokeObjectURL(previous)
        return url
      })
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to remove the watermark. Please try again.',
      )
    } finally {
      setIsRemoving(false)
    }
  }

  const handleDownload = () => {
    if (!resultUrl) {
      setErrorMessage('Remove the watermark first, then download.')
      return
    }
    const baseName = useShared
      ? sharedFileName
      : localFile?.name || 'image.png'
    const link = document.createElement('a')
    link.href = resultUrl
    link.download = `${getStem(baseName)}_no_watermark.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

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

  const clearAll = () => {
    setLocalFile(null)
    setUseShared(Boolean(sharedImageUrl))
    setErrorMessage('')
    setResultUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous)
      return null
    })
    setHasMask(false)
  }

  return (
    <section id="watermark-remover" className="scroll-mt-24 space-y-6">
      <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 px-5 py-6 text-white shadow-sm sm:px-7 sm:py-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-2 shadow-lg">
            <div className="relative flex h-full w-full items-center justify-center rounded-xl bg-slate-100">
              <span className="text-[10px] font-bold tracking-wide text-slate-400 line-through">
                WATERMARK
              </span>
              <span className="absolute bottom-1 right-1 rounded bg-rose-500 px-1 text-[8px] font-bold text-white">
                ✕
              </span>
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Watermark Remover</h2>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              Paint over watermarks and restore the image with smart fill.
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
            Upload for watermark removal
          </Button>
        </div>

        {!useShared ? (
          <UploadArea
            onImageSelect={handleLocalSelect}
            accept=".jpg,.jpeg,.png,.webp,.bmp,image/jpeg,image/png,image/webp,image/bmp"
            disabled={isRemoving}
          />
        ) : (
          <div className="rounded-2xl border border-dashed border-indigo-200 bg-indigo-50 px-4 py-6 text-sm text-indigo-900">
            {sharedImageUrl
              ? 'Using the current image from the Enhance workspace.'
              : 'No shared image yet. Enhance a photo above, or switch to upload.'}
          </div>
        )}

        <p className="mt-3 text-sm text-slate-500">
          Step 1: click and drag on the image to paint the watermark in red.
          Step 2: click Remove watermark. Backend must be running on port 8001.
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
            Paint watermark area
          </p>
          <div
            ref={containerRef}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm"
          >
            {activeUrl ? (
              <canvas
                ref={displayCanvasRef}
                className="max-h-[28rem] w-full touch-none cursor-crosshair"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
              />
            ) : (
              <div className="flex h-64 items-center justify-center sm:h-80">
                <p className="px-4 text-center text-sm text-slate-500">
                  Upload an image, then paint over the watermark
                </p>
              </div>
            )}
            <canvas ref={maskCanvasRef} className="hidden" />
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-slate-700">Result</p>
          {isRemoving ? (
            <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-indigo-300 bg-indigo-50 sm:h-80">
              <LoadingState message="Removing watermark..." detail="Filling painted areas" />
            </div>
          ) : resultUrl ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
              <img
                src={resultUrl}
                alt="Watermark removed result"
                className="max-h-96 w-full object-contain"
              />
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 sm:h-80">
              <p className="px-4 text-center text-sm text-slate-500">
                Your cleaned image will appear here
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Brush size: {brushSize}px
            <input
              type="range"
              min="8"
              max="80"
              value={brushSize}
              onChange={(event) => setBrushSize(Number(event.target.value))}
              className="mt-2 w-full accent-indigo-600"
              disabled={isRemoving}
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Fill strength: {inpaintRadius}
            <input
              type="range"
              min="1"
              max="12"
              value={inpaintRadius}
              onChange={(event) => setInpaintRadius(Number(event.target.value))}
              className="mt-2 w-full accent-indigo-600"
              disabled={isRemoving}
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button variant="ghost" onClick={clearAll} disabled={isRemoving}>
            Clear
          </Button>
          <Button variant="secondary" onClick={clearMask} disabled={!hasMask || isRemoving}>
            Clear paint
          </Button>
          <Button onClick={handleRemove} disabled={!activeUrl || !hasMask || isRemoving}>
            {isRemoving ? 'Removing...' : 'Remove watermark'}
          </Button>
          <Button variant="secondary" onClick={handleDownload} disabled={!resultUrl || isRemoving}>
            Download cleaned image
          </Button>
        </div>

        {!hasMask && activeUrl && !isRemoving ? (
          <p className="text-sm text-amber-700">
            Paint over the white &quot;Copyright&quot; / watermark text first. Buttons unlock after you paint.
          </p>
        ) : null}
        {hasMask && !resultUrl && !isRemoving ? (
          <p className="text-sm text-emerald-700">
            Paint detected. Now click Remove watermark.
          </p>
        ) : null}
      </div>
    </section>
  )
}

export default WatermarkRemover
