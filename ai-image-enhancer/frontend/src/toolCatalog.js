export const IMAGE_TOOLS = [
  { id: 'enhance', title: 'AI Enhancer', label: 'Enhance', function: 'Upscale and restore image quality' },
  { id: 'ratio', title: 'Ratio Editor', label: 'Ratio', function: 'Crop to social and custom ratios' },
  { id: 'convert-format', title: 'Format Converter', label: 'Format', function: 'Convert JPG, PNG, WebP, SVG' },
  { id: 'background-remover', title: 'Background Remover', label: 'BG Remove', function: 'Create transparent PNGs' },
  { id: 'image-compressor', title: 'Image Compressor', label: 'Compress', function: 'Reduce image file size' },
  { id: 'watermark-remover', title: 'Watermark Remover', label: 'Watermark', function: 'Paint and remove watermarks' },
]

export const PDF_TOOLS = [
  { id: 'pdf-to-word', title: 'PDF to Word', label: 'PDF→Word', function: 'Convert PDF into DOCX' },
  { id: 'word-to-pdf', title: 'Word to PDF', label: 'Word→PDF', function: 'Convert DOCX into PDF' },
  { id: 'pdf-compressor', title: 'PDF Compressor', label: 'Compress', function: 'Reduce PDF file size' },
  { id: 'pdf-merger', title: 'PDF Merger', label: 'Merge', function: 'Combine multiple PDFs' },
  { id: 'pdf-splitter', title: 'PDF Splitter', label: 'Split', function: 'Extract selected pages' },
  { id: 'pdf-to-jpg', title: 'PDF to JPG', label: 'PDF→JPG', function: 'Convert pages into images' },
  { id: 'jpg-to-pdf', title: 'JPG to PDF', label: 'JPG→PDF', function: 'Convert images into PDF' },
  { id: 'pdf-rotator', title: 'PDF Page Rotator', label: 'Rotate', function: 'Rotate PDF pages' },
  { id: 'pdf-lock', title: 'PDF Lock/Unlock', label: 'Lock', function: 'Add or remove PDF passwords' },
  { id: 'pdf-deleter', title: 'PDF Page Deleter', label: 'Delete', function: 'Remove unwanted pages' },
]

export const VIDEO_TOOLS = [
  { id: 'video-compressor', title: 'Video Compressor', label: 'Compress', function: 'Reduce video size' },
  { id: 'video-trimmer', title: 'Video Trimmer', label: 'Trim', function: 'Cut video clips' },
  { id: 'video-merger', title: 'Video Merger', label: 'Merge', function: 'Combine multiple videos' },
  { id: 'video-to-gif', title: 'Video to GIF', label: 'To GIF', function: 'Convert videos into GIFs' },
  { id: 'gif-to-mp4', title: 'GIF to MP4', label: 'GIF→MP4', function: 'Convert GIF into video' },
  { id: 'video-to-mp3', title: 'Video to MP3', label: 'To MP3', function: 'Extract audio' },
  { id: 'video-rotator', title: 'Video Rotator', label: 'Rotate', function: 'Rotate videos' },
  { id: 'video-speed', title: 'Video Speed Changer', label: 'Speed', function: 'Change playback speed' },
  { id: 'video-resizer', title: 'Video Resizer', label: 'Resize', function: 'Resize video dimensions' },
  { id: 'video-thumbnail', title: 'Video Thumbnail Extractor', label: 'Thumb', function: 'Extract video thumbnails' },
  { id: 'video-mute', title: 'Video Mute Tool', label: 'Mute', function: 'Remove audio' },
  { id: 'video-cropper', title: 'Video Cropper', label: 'Crop', function: 'Crop video frames' },
  { id: 'video-subtitles', title: 'Video Subtitle Generator', label: 'Subs', function: 'Generate subtitles' },
  { id: 'video-format', title: 'Video Format Converter', label: 'Format', function: 'Convert MP4, MOV, WebM' },
  { id: 'audio-extractor', title: 'Audio Extractor', label: 'Audio', function: 'Extract audio from video' },
]

export const SECTION_TOOLS = {
  enhance: IMAGE_TOOLS,
  image: IMAGE_TOOLS,
  pdf: PDF_TOOLS,
  video: VIDEO_TOOLS,
}

export const SECTION_DEFAULT_TOOL = {
  enhance: 'enhance',
  image: 'enhance',
  pdf: 'pdf-to-word',
  video: 'video-compressor',
}
