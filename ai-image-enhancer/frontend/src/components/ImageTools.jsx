import { useState } from 'react'
import Button from './Button'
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
  enhancePanel,
  sharedImageUrl,
  sharedFileName,
}) {
  const [activeTool, setActiveTool] = useState('enhance')

  return (
    <section id="image-tools" className="scroll-mt-24 space-y-6">
      <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 px-5 py-6 text-white shadow-sm sm:px-7 sm:py-7">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-300">
          1. Image tools
        </p>
        <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Image Tools</h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
          Enhance, crop, convert, compress, remove backgrounds, and clean watermarks.
        </p>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 sm:px-6">
          <span>Tool</span>
          <span>Function</span>
        </div>
        {IMAGE_TOOLS.map((tool) => (
          <button
            key={tool.id}
            type="button"
            onClick={() => setActiveTool(tool.id)}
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

      <div className="flex flex-wrap gap-2">
        {IMAGE_TOOLS.map((tool) => (
          <Button
            key={tool.id}
            variant={activeTool === tool.id ? 'primary' : 'secondary'}
            onClick={() => setActiveTool(tool.id)}
          >
            {tool.title}
          </Button>
        ))}
      </div>

      <div className="space-y-6">
        {activeTool === 'enhance' ? enhancePanel : null}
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
