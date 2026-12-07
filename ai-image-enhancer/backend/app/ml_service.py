"""Load enhancement models and run image enhancement for the API."""

from __future__ import annotations

import io
import sys
from pathlib import Path

from PIL import Image

PROJECT_ROOT = Path(__file__).resolve().parents[2]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from ml.inference import enhance_photo, is_opencv_available, is_realesrgan_ready
from ml.inference.realesrgan_enhance import download_weights, get_enhancer
from ml.models import SRCNN, load_model

DEFAULT_CHECKPOINT = PROJECT_ROOT / "models" / "srcnn.pth"

_model: SRCNN | None = None
_model_loaded = False
_realesrgan_loaded = False


def is_model_loaded() -> bool:
    """Return True when Real-ESRGAN (preferred) or SRCNN weights are loaded."""
    return _realesrgan_loaded or _model_loaded


def is_realesrgan_loaded() -> bool:
    """Return True when Real-ESRGAN weights are ready for inference."""
    return _realesrgan_loaded


def get_model() -> SRCNN:
    """Return the in-memory SRCNN model, creating it if needed."""
    global _model
    if _model is None:
        initialize_model()
    assert _model is not None
    return _model


def initialize_model(checkpoint_path: Path | None = None) -> None:
    """Prepare Real-ESRGAN (and optional SRCNN) for inference."""
    global _model, _model_loaded, _realesrgan_loaded

    _realesrgan_loaded = False
    try:
        download_weights()
        get_enhancer()
        _realesrgan_loaded = is_realesrgan_ready()
    except Exception as exc:
        print(f"Warning: Real-ESRGAN not ready ({exc}). Falling back to OpenCV.")

    _model = SRCNN()
    _model.eval()
    _model_loaded = False

    path = checkpoint_path or DEFAULT_CHECKPOINT
    if path.exists():
        load_model(_model, path, device="cpu")
        _model_loaded = True


def enhance_image_bytes(
    image_bytes: bytes,
    filename: str = "image.jpg",
    scale_factor: int = 4,
) -> tuple[bytes, str, tuple[int, int], tuple[int, int]]:
    """Enhance an uploaded image and return encoded bytes plus media type.

    Returns:
        A tuple of (image_bytes, media_type, original_size, output_size).
    """
    try:
        with Image.open(io.BytesIO(image_bytes)) as image:
            rgb_image = image.convert("RGB")
    except Exception as exc:
        raise ValueError("The uploaded file is not a valid image.") from exc

    original_size = rgb_image.size
    enhanced = enhance_photo(rgb_image, scale_factor=scale_factor)

    suffix = Path(filename).suffix.lower()
    if suffix in {".jpg", ".jpeg"}:
        image_format = "JPEG"
        media_type = "image/jpeg"
    else:
        image_format = "PNG"
        media_type = "image/png"

    buffer = io.BytesIO()
    save_kwargs: dict[str, object] = {"format": image_format}
    if image_format == "JPEG":
        save_kwargs["quality"] = 95
    enhanced.save(buffer, **save_kwargs)
    return buffer.getvalue(), media_type, original_size, enhanced.size


def remove_watermark_bytes(
    image_bytes: bytes,
    mask_bytes: bytes,
    radius: int = 5,
) -> tuple[bytes, str, tuple[int, int]]:
    """Remove painted watermark regions using OpenCV inpainting.

    The mask should be white where the watermark should be removed and black elsewhere.
    """
    if not is_opencv_available():
        raise ValueError("OpenCV is required for watermark removal. Install opencv-python.")

    import cv2
    import numpy as np

    try:
        with Image.open(io.BytesIO(image_bytes)) as image:
            rgb_image = image.convert("RGB")
        with Image.open(io.BytesIO(mask_bytes)) as mask_image:
            mask_gray = mask_image.convert("L")
    except Exception as exc:
        raise ValueError("The uploaded image or mask is not valid.") from exc

    if mask_gray.size != rgb_image.size:
        mask_gray = mask_gray.resize(rgb_image.size, Image.Resampling.NEAREST)

    image_bgr = cv2.cvtColor(np.array(rgb_image), cv2.COLOR_RGB2BGR)
    mask_array = np.array(mask_gray)
    _, mask_bin = cv2.threshold(mask_array, 20, 255, cv2.THRESH_BINARY)

    if int(mask_bin.max()) == 0:
        raise ValueError("Paint over the watermark first, then try again.")

    kernel = np.ones((3, 3), np.uint8)
    mask_bin = cv2.dilate(mask_bin, kernel, iterations=1)

    inpaint_radius = max(1, min(int(radius), 20))
    repaired = cv2.inpaint(image_bgr, mask_bin, inpaint_radius, cv2.INPAINT_TELEA)
    repaired_rgb = Image.fromarray(cv2.cvtColor(repaired, cv2.COLOR_BGR2RGB))

    buffer = io.BytesIO()
    repaired_rgb.save(buffer, format="PNG")
    return buffer.getvalue(), "image/png", repaired_rgb.size
