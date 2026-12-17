import { useEffect, useState } from 'react'
import { removeBackground } from '@imgly/background-removal'
import Button from './Button'
import UploadArea from './UploadArea'
import LoadingState from './LoadingState'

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
  if (!size) return ''
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

function BackgroundRemover({ sharedImageUrl = null, sharedFileName = 'image.png' }) {
  const [localFile, setLocalFile] = useState(null)
  const [localUrl, setLocalUrl] = useState(null)
  const [useShared, setUseShared] = useState(Boolean(sharedImageUrl))
  const [resultUrl, setResultUrl] = useState(null)
  const [resultSize, setResultSize] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [isRemoving, setIsRemoving] = useState(false)
  const [progressLabel, setProgressLabel] = useState('')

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
    setResultSize(null)
    setErrorMessage('')
  }, [activeUrl])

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
    setResultUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous)
      return null
    })
    setResultSize(null)
  }

  const handleRemoveBackground = async () => {
    if (!activeUrl) {
      setErrorMessage('Upload an image first.')
      return
    }

    setIsRemoving(true)
    setErrorMessage('')
    setProgressLabel('Loading AI model (first run may take a minute)...')

    try {
      const blob = await removeBackground(activeUrl, {
        progress: (key, current, total) => {
          if (!total) {
            setProgressLabel('Removing background...')
            return
          }
          const percent = Math.round((current / total) * 100)
          setProgressLabel(`${key}: ${percent}%`)
        },
      })

      const url = URL.createObjectURL(blob)
      setResultUrl((previous) => {
        if (previous) URL.revokeObjectURL(previous)
        return url
      })
      setResultSize({ bytes: blob.size })
      setProgressLabel('')
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to remove the background. Please try another image.',
      )
      setProgressLabel('')
    } finally {
      setIsRemoving(false)
    }
  }

  const handleDownload = () => {
    if (!resultUrl) {
      setErrorMessage('Remove the background first, then download.')
      return
    }

    const baseName = useShared
      ? sharedFileName
      : localFile?.name || 'image.png'
    const link = document.createElement('a')
    link.href = resultUrl
    link.download = `${getStem(baseName)}_no_bg.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <section id="background-remover" className="scroll-mt-24 space-y-6">
      <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 px-5 py-6 text-white shadow-sm sm:px-7 sm:py-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-white shadow-lg">
            <div className="grid h-full w-full grid-cols-2">
              <div className="bg-gradient-to-br from-slate-300 to-slate-500" />
              <div
                className="bg-[length:12px_12px]"
                style={{
                  backgroundImage:
                    'linear-gradient(45deg,#d4d4d8 25%,transparent 25%),linear-gradient(-45deg,#d4d4d8 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#d4d4d8 75%),linear-gradient(-45deg,transparent 75%,#d4d4d8 75%)',
                  backgroundPosition: '0 0,0 6px,6px -6px,-6px 0',
                  backgroundColor: '#f8fafc',
                }}
              />
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Background Remover</h2>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              Remove image backgrounds and download transparent PNGs.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-[#111] p-5 sm:p-6">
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
            Upload for background removal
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

        <p className="mt-3 text-sm text-zinc-400">
          Runs in your browser. The first run downloads an AI model, so it may take longer.
        </p>

        {errorMessage ? (
          <p
            className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
            role="alert"
          >
            {errorMessage}
          </p>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <p className="text-sm font-semibold text-zinc-200">Original</p>
          {activeUrl ? (
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-black">
              <img
                src={activeUrl}
                alt="Background remover source"
                className="max-h-96 w-full object-contain"
              />
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-white/15 bg-black sm:h-80">
              <p className="px-4 text-center text-sm text-zinc-400">
                Upload a photo to remove its background
              </p>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-zinc-200">
            Transparent result
            {resultSize?.bytes ? (
              <span className="ml-2 font-normal text-zinc-400">
                {formatBytes(resultSize.bytes)}
              </span>
            ) : null}
          </p>
          {isRemoving ? (
            <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-white/15 bg-black sm:h-80">
              <LoadingState
                message="Removing background..."
                detail={progressLabel || 'Please wait'}
              />
            </div>
          ) : resultUrl ? (
            <div
              className="overflow-hidden rounded-2xl border border-white/10"
              style={{
                backgroundColor: '#111',
                backgroundImage:
                  'linear-gradient(45deg,#1c1c1c 25%,transparent 25%),linear-gradient(-45deg,#1c1c1c 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#1c1c1c 75%),linear-gradient(-45deg,transparent 75%,#1c1c1c 75%)',
                backgroundSize: '20px 20px',
                backgroundPosition: '0 0,0 10px,10px -10px,-10px 0',
              }}
            >
              <img
                src={resultUrl}
                alt="Background removed result"
                className="max-h-96 w-full object-contain"
              />
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-white/15 bg-black sm:h-80">
              <p className="px-4 text-center text-sm text-zinc-400">
                Click Remove background to create a transparent PNG
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-3 rounded-3xl border border-white/10 bg-[#111] p-5 sm:p-6">
        <Button variant="ghost" onClick={clearLocal} disabled={(!localFile && !resultUrl) || isRemoving}>
          Clear
        </Button>
        <Button onClick={handleRemoveBackground} disabled={!activeUrl || isRemoving}>
          {isRemoving ? 'Removing...' : 'Remove background'}
        </Button>
        <Button variant="secondary" onClick={handleDownload} disabled={!resultUrl || isRemoving}>
          Download transparent PNG
        </Button>
      </div>
    </section>
  )
}

export default BackgroundRemover
