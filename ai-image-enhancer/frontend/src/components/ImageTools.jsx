import { useState } from 'react'
import RatioEditor from './RatioEditor'
import FormatConverter from './FormatConverter'
import BackgroundRemover from './BackgroundRemover'
import ImageCompressor from './ImageCompressor'
import WatermarkRemover from './WatermarkRemover'

const IMAGE_TOOLS = [
  { id: 'enhance', title: 'AI Enhancer', function: 'Upscale and restore image quality' },
  { id: 'ratio', title: 'Ratio Editor', function: 'Crop to social and custom ratios' },
  { id: 'convert-format', title: 'Format Converter', function: 'Convert JPG, PNG, WebP, SVG' },
  { id: 'background-remover', title: 'Background Remover', function: 'Create transparent PNGs' },
  { id: 'image-compressor', title: 'Image Compressor', function: 'Reduce image file size' },
  { id: 'watermark-remover', title: 'Watermark Remover', function: 'Paint and remove watermarks' },
]

function ImageTools({
  sharedImageUrl,
  sharedFileName,
}) {
  const [activeTool, setActiveTool] = useState('enhance')

  return (
    <section id="image-tools" className="scroll-mt-24 space-y-6">
      <div>
        <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Image Tools</h2>
        <p className="mt-2 max-w-2xl text-sm text-zinc-400 sm:text-base">
          Enhance, crop, convert, compress, remove backgrounds, and clean watermarks.
        </p>
      </div>

      <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#111]">
        <div className="grid grid-cols-2 border-b border-white/10 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-zinc-500 sm:px-6">
          <span>Tool</span>
          <span>Function</span>
        </div>
        {IMAGE_TOOLS.map((tool) => (
          <button
            key={tool.id}
            type="button"
            onClick={() => {
              if (tool.id === 'enhance') {
                document.getElementById('enhance')?.scrollIntoView({ behavior: 'smooth' })
              }
              setActiveTool(tool.id)
            }}
            className={`grid w-full grid-cols-2 border-b border-white/5 px-4 py-3 text-left text-sm transition last:border-b-0 sm:px-6 ${
              activeTool === tool.id
                ? 'bg-white/10 text-white'
                : 'text-zinc-300 hover:bg-white/5'
            }`}
          >
            <span className="font-semibold">{tool.title}</span>
            <span className="text-zinc-500">{tool.function}</span>
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {activeTool === 'enhance' ? (
          <p className="text-sm text-zinc-500">
            The enhancer is at the top of the page.
            {' '}
            <a href="#enhance" className="text-white underline">
              Open it
            </a>
          </p>
        ) : null}
        {activeTool === 'ratio' ? (
          <RatioEditor sharedImageUrl={sharedImageUrl} sharedFileName={sharedFileName} />
        ) : null}
        {activeTool === 'convert-format' ? (
          <FormatConverter sharedImageUrl={sharedImageUrl} sharedFileName={sharedFileName} />
        ) : null}
        {activeTool === 'background-remover' ? (
          <BackgroundRemover sharedImageUrl={sharedImageUrl} sharedFileName={sharedFileName} />
        ) : null}
        {activeTool === 'image-compressor' ? (
          <ImageCompressor sharedImageUrl={sharedImageUrl} sharedFileName={sharedFileName} />
        ) : null}
        {activeTool === 'watermark-remover' ? (
          <WatermarkRemover sharedImageUrl={sharedImageUrl} sharedFileName={sharedFileName} />
        ) : null}
      </div>
    </section>
  )
}

export default ImageTools
