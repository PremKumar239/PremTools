import { useState } from 'react'
import Button from './Button'
import { runVideoTool } from '../services/api'

const VIDEO_TOOLS = [
  { id: 'video-compressor', title: 'Video Compressor', function: 'Reduce video size' },
  { id: 'video-trimmer', title: 'Video Trimmer', function: 'Cut video clips' },
  { id: 'video-merger', title: 'Video Merger', function: 'Combine multiple videos' },
  { id: 'video-to-gif', title: 'Video to GIF', function: 'Convert videos into GIFs' },
  { id: 'gif-to-mp4', title: 'GIF to MP4', function: 'Convert GIF into video' },
  { id: 'video-to-mp3', title: 'Video to MP3', function: 'Extract audio' },
  { id: 'video-rotator', title: 'Video Rotator', function: 'Rotate videos' },
  { id: 'video-speed', title: 'Video Speed Changer', function: 'Change playback speed' },
  { id: 'video-resizer', title: 'Video Resizer', function: 'Resize video dimensions' },
  { id: 'video-thumbnail', title: 'Video Thumbnail Extractor', function: 'Extract video thumbnails' },
  { id: 'video-mute', title: 'Video Mute Tool', function: 'Remove audio' },
  { id: 'video-cropper', title: 'Video Cropper', function: 'Crop video frames' },
  { id: 'video-subtitles', title: 'Video Subtitle Generator', function: 'Generate subtitles' },
  { id: 'video-format', title: 'Video Format Converter', function: 'Convert MP4, MOV, WebM' },
  { id: 'audio-extractor', title: 'Audio Extractor', function: 'Extract audio from video' },
]

function FilePicker({ accept, onFile, label = 'Choose file' }) {
  return (
    <label className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50">
      {label}
      <input
        type="file"
        accept={accept}
        className="hidden"
        onChange={(event) => {
          onFile(event.target.files?.[0] || null)
          event.target.value = ''
        }}
      />
    </label>
  )
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function VideoTools() {
  const [activeTool, setActiveTool] = useState('video-compressor')
  const [file, setFile] = useState(null)
  const [file2, setFile2] = useState(null)
  const [status, setStatus] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isWorking, setIsWorking] = useState(false)

  const [start, setStart] = useState('00:00:00')
  const [end, setEnd] = useState('00:00:10')
  const [crf, setCrf] = useState(28)
  const [speed, setSpeed] = useState(1.5)
  const [width, setWidth] = useState(720)
  const [height, setHeight] = useState(0)
  const [rotate, setRotate] = useState('90')
  const [crop, setCrop] = useState('320:240:0:0')
  const [formatName, setFormatName] = useState('mp4')

  const activeMeta = VIDEO_TOOLS.find((tool) => tool.id === activeTool)

  const resetMessages = () => {
    setErrorMessage('')
    setStatus('')
  }

  const runTool = async () => {
    resetMessages()
    if (!file) {
      setErrorMessage('Choose a video/GIF file first.')
      return
    }
    if (activeTool === 'video-merger' && !file2) {
      setErrorMessage('Choose a second video to merge.')
      return
    }

    setIsWorking(true)
    try {
      const { blob, filename } = await runVideoTool(activeTool, file, {
        file2,
        start,
        end,
        crf,
        speed,
        width,
        height,
        rotate,
        crop,
        format_name: formatName,
      })
      downloadBlob(blob, filename)
      setStatus(`Done — downloaded ${filename}`)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Video tool failed.')
    } finally {
      setIsWorking(false)
    }
  }

  return (
    <section id="video-tools" className="scroll-mt-24 space-y-6">
      <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 px-5 py-6 text-white shadow-sm sm:px-7 sm:py-7">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-300">
          3. Video tools
        </p>
        <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Video Tools</h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
          Compress, trim, merge, convert, rotate, mute, crop, and extract audio from videos.
        </p>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 sm:px-6">
          <span>Tool</span>
          <span>Function</span>
        </div>
        {VIDEO_TOOLS.map((tool) => (
          <button
            key={tool.id}
            type="button"
            onClick={() => {
              setActiveTool(tool.id)
              resetMessages()
              setFile(null)
              setFile2(null)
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
          <p className="mt-2 text-xs text-slate-500">
            Requires backend on port 8001 (uses local ffmpeg). Large videos may take time.
          </p>
        </div>

        <div className="space-y-2">
          <FilePicker
            accept={
              activeTool === 'gif-to-mp4'
                ? '.gif,image/gif'
                : 'video/*,.mp4,.mov,.webm,.mkv,.avi'
            }
            label={activeTool === 'gif-to-mp4' ? 'Choose GIF' : 'Choose video'}
            onFile={(selected) => {
              setFile(selected)
              resetMessages()
            }}
          />
          <p className="text-sm text-slate-500">
            {file ? file.name : 'No file selected'}
          </p>
        </div>

        {activeTool === 'video-merger' ? (
          <div className="space-y-2">
            <FilePicker
              accept="video/*,.mp4,.mov,.webm,.mkv,.avi"
              label="Choose second video"
              onFile={(selected) => {
                setFile2(selected)
                resetMessages()
              }}
            />
            <p className="text-sm text-slate-500">
              {file2 ? file2.name : 'No second file selected'}
            </p>
          </div>
        ) : null}

        {activeTool === 'video-trimmer' || activeTool === 'video-thumbnail' ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Start (HH:MM:SS)
              <input
                type="text"
                value={start}
                onChange={(event) => setStart(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
            {activeTool === 'video-trimmer' ? (
              <label className="text-sm font-medium text-slate-700">
                End (HH:MM:SS)
                <input
                  type="text"
                  value={end}
                  onChange={(event) => setEnd(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
            ) : null}
          </div>
        ) : null}

        {activeTool === 'video-compressor' ? (
          <label className="block text-sm font-medium text-slate-700">
            Compression strength (CRF): {crf}
            <input
              type="range"
              min="18"
              max="40"
              value={crf}
              onChange={(event) => setCrf(Number(event.target.value))}
              className="mt-2 w-full accent-indigo-600"
            />
            <span className="mt-1 block text-xs font-normal text-slate-500">
              Higher = smaller file, lower quality
            </span>
          </label>
        ) : null}

        {activeTool === 'video-speed' ? (
          <label className="block text-sm font-medium text-slate-700">
            Speed: {speed}x
            <input
              type="range"
              min="0.25"
              max="4"
              step="0.25"
              value={speed}
              onChange={(event) => setSpeed(Number(event.target.value))}
              className="mt-2 w-full accent-indigo-600"
            />
          </label>
        ) : null}

        {activeTool === 'video-resizer' ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Width (px)
              <input
                type="number"
                min="16"
                value={width}
                onChange={(event) => setWidth(Number(event.target.value))}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Height (0 = auto)
              <input
                type="number"
                min="0"
                value={height}
                onChange={(event) => setHeight(Number(event.target.value))}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
          </div>
        ) : null}

        {activeTool === 'video-rotator' ? (
          <label className="block text-sm font-medium text-slate-700">
            Rotation
            <select
              value={rotate}
              onChange={(event) => setRotate(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="90">90°</option>
              <option value="180">180°</option>
              <option value="270">270°</option>
            </select>
          </label>
        ) : null}

        {activeTool === 'video-cropper' ? (
          <label className="block text-sm font-medium text-slate-700">
            Crop (width:height:x:y)
            <input
              type="text"
              value={crop}
              onChange={(event) => setCrop(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              placeholder="320:240:0:0"
            />
          </label>
        ) : null}

        {activeTool === 'video-format' ? (
          <label className="block text-sm font-medium text-slate-700">
            Output format
            <select
              value={formatName}
              onChange={(event) => setFormatName(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="mp4">MP4</option>
              <option value="webm">WebM</option>
              <option value="mov">MOV</option>
            </select>
          </label>
        ) : null}

        {activeTool === 'video-subtitles' ? (
          <p className="text-sm text-slate-500">
            Creates a timed SRT template from the video duration. Edit the text in any subtitle editor.
          </p>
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
          {isWorking ? 'Processing...' : `Run ${activeMeta?.title || 'tool'}`}
        </Button>
      </div>
    </section>
  )
}

export default VideoTools
