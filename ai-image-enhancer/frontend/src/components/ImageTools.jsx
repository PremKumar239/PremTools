import RatioEditor from './RatioEditor'
import FormatConverter from './FormatConverter'
import BackgroundRemover from './BackgroundRemover'
import ImageCompressor from './ImageCompressor'
import WatermarkRemover from './WatermarkRemover'

function ImageTools({
  activeTool = 'ratio',
  sharedImageUrl,
  sharedFileName,
}) {
  return (
    <section id="image-tools" className="scroll-mt-24 space-y-6">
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
    </section>
  )
}

export default ImageTools
