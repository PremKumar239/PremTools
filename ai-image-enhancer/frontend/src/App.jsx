import { useEffect, useState } from 'react'
import Header from './components/Header'
import Footer from './components/Footer'
import ImageTools from './components/ImageTools'
import PdfTools from './components/PdfTools'
import VideoTools from './components/VideoTools'
import ToolsSidebar from './components/ToolsSidebar'
import CompareSlider from './components/CompareSlider'
import { checkHealth, enhanceImage } from './services/api'
import {
  SECTION_DEFAULT_TOOL,
  SECTION_TOOLS,
} from './toolCatalog'

const ALLOWED_TYPES = ['image/jpeg', 'image/png']
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png']
const ACCEPTED_FORMATS = 'JPG, JPEG, and PNG'

function isValidImageFile(file) {
  const extension = file.name.toLowerCase().slice(file.name.lastIndexOf('.'))
  return ALLOWED_TYPES.includes(file.type) || ALLOWED_EXTENSIONS.includes(extension)
}

function getEnhancedFilename(originalName) {
  const dotIndex = originalName.lastIndexOf('.')
  if (dotIndex === -1) {
    return `enhanced_${originalName}.png`
  }
  return `enhanced_${originalName.slice(0, dotIndex)}${originalName.slice(dotIndex)}`
}

function formatBytes(size) {
  if (!size) return ''
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

function App() {
  const [activeSection, setActiveSection] = useState('enhance')
  const [activeTool, setActiveTool] = useState(SECTION_DEFAULT_TOOL.enhance)
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [enhancedUrl, setEnhancedUrl] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [isEnhancing, setIsEnhancing] = useState(false)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [backendStatus, setBackendStatus] = useState('checking')
  const [realesrganLoaded, setRealesrganLoaded] = useState(null)
  const [scaleFactor, setScaleFactor] = useState(4)
  const [originalSize, setOriginalSize] = useState(null)
  const [enhancedSize, setEnhancedSize] = useState(null)

  const sidebarSection = activeSection === 'enhance' ? 'image' : activeSection
  const sidebarTools = SECTION_TOOLS[sidebarSection] || SECTION_TOOLS.image

  const handleSectionChange = (section) => {
    setActiveSection(section)
    setActiveTool(SECTION_DEFAULT_TOOL[section] || SECTION_DEFAULT_TOOL.image)
  }

  const handleToolSelect = (toolId) => {
    setActiveTool(toolId)
    if (toolId === 'enhance') {
      setActiveSection('enhance')
      return
    }
    if (SECTION_TOOLS.image.some((tool) => tool.id === toolId)) {
      setActiveSection('image')
      return
    }
    if (SECTION_TOOLS.pdf.some((tool) => tool.id === toolId)) {
      setActiveSection('pdf')
      return
    }
    if (SECTION_TOOLS.video.some((tool) => tool.id === toolId)) {
      setActiveSection('video')
    }
  }

  useEffect(() => {
    let isMounted = true

    async function fetchBackendHealth() {
      try {
        const health = await checkHealth()
        if (isMounted && health.status === 'ok') {
          setBackendStatus('connected')
          setRealesrganLoaded(health.realesrgan_loaded ?? null)
        } else if (isMounted) {
          setBackendStatus('offline')
        }
      } catch {
        if (isMounted) {
          setBackendStatus('offline')
        }
      }
    }

    fetchBackendHealth()
    const interval = setInterval(fetchBackendHealth, 20000)

    return () => {
      isMounted = false
      clearInterval(interval)
    }
  }, [])

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null)
      return
    }

    const url = URL.createObjectURL(selectedFile)
    setPreviewUrl(url)

    return () => URL.revokeObjectURL(url)
  }, [selectedFile])

  useEffect(() => {
    return () => {
      if (enhancedUrl) {
        URL.revokeObjectURL(enhancedUrl)
      }
    }
  }, [enhancedUrl])

  useEffect(() => {
    if (!isEnhancing) {
      setElapsedSeconds(0)
      return
    }

    const started = Date.now()
    const timer = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - started) / 1000))
    }, 250)

    return () => clearInterval(timer)
  }, [isEnhancing])

  const clearEnhanced = () => {
    setEnhancedUrl((previousUrl) => {
      if (previousUrl) URL.revokeObjectURL(previousUrl)
      return null
    })
    setEnhancedSize(null)
  }

  const handleImageSelect = (file) => {
    if (!file) return

    if (!isValidImageFile(file)) {
      setSelectedFile(null)
      clearEnhanced()
      setErrorMessage(
        `Unsupported file type. Please upload a ${ACCEPTED_FORMATS} image.`,
      )
      return
    }

    setErrorMessage('')
    clearEnhanced()
    setOriginalSize(null)
    setSelectedFile(file)
  }

  const handleReset = () => {
    setSelectedFile(null)
    clearEnhanced()
    setOriginalSize(null)
    setErrorMessage('')
  }

  const handleEnhance = async () => {
    if (!selectedFile) return

    setErrorMessage('')
    setIsEnhancing(true)
    setEnhancedSize(null)

    try {
      const blob = await enhanceImage(selectedFile, scaleFactor)
      const url = URL.createObjectURL(blob)
      setEnhancedUrl((previousUrl) => {
        if (previousUrl) URL.revokeObjectURL(previousUrl)
        return url
      })
      setBackendStatus('connected')
    } catch (error) {
      clearEnhanced()
      setBackendStatus('offline')
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to enhance the image. Please try again.',
      )
    } finally {
      setIsEnhancing(false)
    }
  }

  const handleDownload = () => {
    if (!enhancedUrl || !selectedFile) return

    const link = document.createElement('a')
    link.href = enhancedUrl
    link.download = getEnhancedFilename(selectedFile.name)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const backendReady = backendStatus === 'connected' && realesrganLoaded !== false
  const sharedImageUrl = enhancedUrl || previewUrl
  const sharedFileName = enhancedUrl
    ? getEnhancedFilename(selectedFile?.name || 'image.png')
    : selectedFile?.name || 'image.png'

  const enhancePanel = (
    <section id="enhance" className="scroll-mt-24">
      <p className="text-sm text-zinc-500">
        PremTools <span className="px-1.5 text-zinc-700">/</span> Apps
        <span className="px-1.5 text-zinc-700">/</span>
        <span className="text-zinc-300">Enhance</span>
      </p>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12 xl:gap-16">
        <div>
          <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-white sm:text-6xl sm:leading-[1.05]">
            Free AI Image Enhancer, Photo Enhancer & Upscaler
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-zinc-400">
            Upload any photo and PremTools sharpens details, improves clarity, and upscales it with Real-ESRGAN.
          </p>

          <label
            htmlFor="enhance-upload"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault()
              if (!isEnhancing) handleImageSelect(event.dataTransfer.files?.[0])
            }}
            className="mt-8 flex h-40 w-full max-w-md cursor-pointer flex-col items-center justify-center rounded-[28px] bg-[#161616] transition hover:bg-[#1c1c1c]"
          >
            <input
              id="enhance-upload"
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              disabled={isEnhancing}
              className="hidden"
              onChange={(event) => {
                handleImageSelect(event.target.files?.[0])
                event.target.value = ''
              }}
            />
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 16V4m0 0 4 4m-4-4-4 4M5 20h14" />
              </svg>
              {selectedFile ? 'Replace image' : 'Upload Image'}
            </span>
            <span className="mt-3 text-xs text-zinc-500">.jpg, .jpeg, .png</span>
          </label>

          {selectedFile ? (
            <p className="mt-3 text-sm text-zinc-500">
              {selectedFile.name}
              {selectedFile.size ? ` · ${formatBytes(selectedFile.size)}` : ''}
              {originalSize ? ` · ${originalSize.width} × ${originalSize.height}` : ''}
            </p>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {[2, 3, 4].map((factor) => (
              <button
                key={factor}
                type="button"
                disabled={isEnhancing}
                onClick={() => setScaleFactor(factor)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  scaleFactor === factor
                    ? 'bg-white text-black'
                    : 'bg-[#161616] text-zinc-300 hover:bg-[#222]'
                }`}
              >
                {factor}x
              </button>
            ))}
            <button
              type="button"
              onClick={handleEnhance}
              disabled={!previewUrl || isEnhancing || !backendReady}
              className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isEnhancing ? `Enhancing ${elapsedSeconds}s` : 'Enhance'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!enhancedUrl || isEnhancing}
              className="rounded-full bg-[#161616] px-4 py-1.5 text-sm font-medium text-white transition hover:bg-[#222] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Download
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={(!previewUrl && !enhancedUrl) || isEnhancing}
              className="rounded-full px-3 py-1.5 text-sm text-zinc-500 hover:text-white disabled:opacity-40"
            >
              Clear
            </button>
          </div>

          {backendStatus === 'offline' ? (
            <p className="mt-4 max-w-md text-sm text-rose-300" role="alert">
              Backend is offline. Start it on port 8001, then upload again.
            </p>
          ) : null}
          {backendStatus === 'connected' && realesrganLoaded === false ? (
            <p className="mt-4 max-w-md text-sm text-amber-300" role="alert">
              Real-ESRGAN weights are missing. Run python scripts/download_realesrgan.py and restart the backend.
            </p>
          ) : null}
          {errorMessage ? (
            <p className="mt-4 max-w-md text-sm text-rose-300" role="alert">
              {errorMessage}
            </p>
          ) : null}
        </div>

        <div>
          {isEnhancing ? (
            <div className="flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-[28px] bg-[#161616] px-6 text-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/15 border-t-white" />
              <p className="text-sm font-medium text-white">Enhancing with Real-ESRGAN...</p>
              <p className="max-w-xs text-xs text-zinc-500">
                This can take 30–90 seconds on CPU. Elapsed: {elapsedSeconds}s
              </p>
            </div>
          ) : previewUrl && enhancedUrl ? (
            <CompareSlider
              beforeSrc={previewUrl}
              afterSrc={enhancedUrl}
              onAfterLoad={setEnhancedSize}
            />
          ) : previewUrl ? (
            <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-[#161616]">
              <img
                src={previewUrl}
                alt="Selected image"
                className="h-full w-full object-cover"
                onLoad={(event) => {
                  setOriginalSize({
                    width: event.currentTarget.naturalWidth,
                    height: event.currentTarget.naturalHeight,
                  })
                }}
              />
              <span className="absolute top-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white">
                Original
              </span>
            </div>
          ) : (
            <div className="flex aspect-[4/3] items-center justify-center rounded-[28px] bg-[#161616] px-8 text-center">
              <p className="max-w-xs text-sm leading-relaxed text-zinc-500">
                Your photo shows up here. After you enhance it, drag the slider to compare before and after.
              </p>
            </div>
          )}

          <p className="mt-4 text-right text-sm text-zinc-500">
            {enhancedSize
              ? `Enhanced to ${enhancedSize.width} × ${enhancedSize.height}. Drag the slider to compare.`
              : 'Low-quality photos next to sharp, high-resolution versions. Drag the slider to compare.'}
          </p>
        </div>
      </div>

    </section>
  )

  const showEnhance =
    (activeSection === 'enhance' || activeSection === 'image') &&
    activeTool === 'enhance'

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#0a0a0a] text-white">
      <Header activeSection={activeSection} onSectionChange={handleSectionChange} />

      <div className="flex min-h-0 flex-1">
        <ToolsSidebar
          tools={sidebarTools}
          activeTool={activeTool}
          onSelect={handleToolSelect}
        />

        <main className="min-w-0 flex-1 overflow-y-auto px-5 py-8 sm:px-8 lg:px-10">
          {showEnhance ? enhancePanel : null}

          {(activeSection === 'image' || activeSection === 'enhance') &&
          activeTool !== 'enhance' ? (
            <ImageTools
              activeTool={activeTool}
              sharedImageUrl={sharedImageUrl}
              sharedFileName={sharedFileName}
            />
          ) : null}

          {activeSection === 'pdf' ? <PdfTools activeTool={activeTool} /> : null}
          {activeSection === 'video' ? <VideoTools activeTool={activeTool} /> : null}

          <Footer />
        </main>
      </div>
    </div>
  )
}

export default App
