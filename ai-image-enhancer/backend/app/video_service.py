"""Video processing helpers powered by a bundled ffmpeg binary."""

from __future__ import annotations

import subprocess
import tempfile
from pathlib import Path


class VideoProcessingError(ValueError):
    """Raised when an ffmpeg video operation fails."""


def _ffmpeg() -> str:
    try:
        import imageio_ffmpeg
    except ImportError as exc:
        raise VideoProcessingError(
            "imageio-ffmpeg is not installed. Run: pip install imageio-ffmpeg"
        ) from exc
    return imageio_ffmpeg.get_ffmpeg_exe()


def _run(command: list[str]) -> None:
    result = subprocess.run(
        command,
        capture_output=True,
        text=True,
        check=False,
    )
    if result.returncode != 0:
        detail = (result.stderr or result.stdout or "ffmpeg failed").strip()
        raise VideoProcessingError(detail[-800:] or "ffmpeg failed.")


def _probe_duration_seconds(input_path: Path) -> float:
    command = [
        _ffmpeg(),
        "-i",
        str(input_path),
        "-f",
        "null",
        "-",
    ]
    result = subprocess.run(command, capture_output=True, text=True, check=False)
    output = result.stderr or ""
    # Parse Duration: HH:MM:SS.xx
    marker = "Duration: "
    if marker not in output:
        return 0.0
    chunk = output.split(marker, 1)[1].split(",", 1)[0].strip()
    try:
        hours, minutes, seconds = chunk.split(":")
        return int(hours) * 3600 + int(minutes) * 60 + float(seconds)
    except Exception:
        return 0.0


def _suffix_for(filename: str, default: str = ".mp4") -> str:
    suffix = Path(filename).suffix.lower()
    return suffix if suffix else default


def process_video(
    tool: str,
    input_bytes: bytes,
    filename: str = "input.mp4",
    *,
    second_bytes: bytes | None = None,
    second_filename: str = "input2.mp4",
    start: str = "00:00:00",
    end: str = "00:00:10",
    crf: int = 28,
    speed: float = 1.0,
    width: int = 720,
    height: int = 0,
    rotate: str = "90",
    crop: str = "320:240:0:0",
    format_name: str = "mp4",
) -> tuple[bytes, str, str]:
    """Run a video tool and return (bytes, media_type, download_name)."""

    ffmpeg = _ffmpeg()
    input_suffix = _suffix_for(filename)
    with tempfile.TemporaryDirectory() as temp_dir:
        temp_path = Path(temp_dir)
        input_path = temp_path / f"input{input_suffix}"
        input_path.write_bytes(input_bytes)

        second_path = None
        if second_bytes is not None:
            second_path = temp_path / f"input2{_suffix_for(second_filename)}"
            second_path.write_bytes(second_bytes)

        if tool == "video-compressor":
            output_path = temp_path / "output.mp4"
            _run(
                [
                    ffmpeg,
                    "-y",
                    "-i",
                    str(input_path),
                    "-vcodec",
                    "libx264",
                    "-crf",
                    str(max(18, min(crf, 40))),
                    "-preset",
                    "veryfast",
                    "-acodec",
                    "aac",
                    "-b:a",
                    "128k",
                    str(output_path),
                ]
            )
            return output_path.read_bytes(), "video/mp4", "compressed.mp4"

        if tool == "video-trimmer":
            output_path = temp_path / "output.mp4"
            _run(
                [
                    ffmpeg,
                    "-y",
                    "-ss",
                    start,
                    "-to",
                    end,
                    "-i",
                    str(input_path),
                    "-c",
                    "copy",
                    str(output_path),
                ]
            )
            return output_path.read_bytes(), "video/mp4", "trimmed.mp4"

        if tool == "video-merger":
            if second_path is None:
                raise VideoProcessingError("Upload at least two videos to merge.")
            list_file = temp_path / "list.txt"
            list_file.write_text(
                f"file '{input_path.as_posix()}'\nfile '{second_path.as_posix()}'\n",
                encoding="utf-8",
            )
            output_path = temp_path / "output.mp4"
            _run(
                [
                    ffmpeg,
                    "-y",
                    "-f",
                    "concat",
                    "-safe",
                    "0",
                    "-i",
                    str(list_file),
                    "-c",
                    "copy",
                    str(output_path),
                ]
            )
            return output_path.read_bytes(), "video/mp4", "merged.mp4"

        if tool == "video-to-gif":
            output_path = temp_path / "output.gif"
            _run(
                [
                    ffmpeg,
                    "-y",
                    "-i",
                    str(input_path),
                    "-vf",
                    "fps=10,scale=480:-1:flags=lanczos",
                    "-loop",
                    "0",
                    str(output_path),
                ]
            )
            return output_path.read_bytes(), "image/gif", "converted.gif"

        if tool == "gif-to-mp4":
            output_path = temp_path / "output.mp4"
            _run(
                [
                    ffmpeg,
                    "-y",
                    "-i",
                    str(input_path),
                    "-movflags",
                    "faststart",
                    "-pix_fmt",
                    "yuv420p",
                    "-vf",
                    "scale=trunc(iw/2)*2:trunc(ih/2)*2",
                    str(output_path),
                ]
            )
            return output_path.read_bytes(), "video/mp4", "converted.mp4"

        if tool in {"video-to-mp3", "audio-extractor"}:
            output_path = temp_path / "output.mp3"
            _run(
                [
                    ffmpeg,
                    "-y",
                    "-i",
                    str(input_path),
                    "-vn",
                    "-acodec",
                    "libmp3lame",
                    "-q:a",
                    "2",
                    str(output_path),
                ]
            )
            return output_path.read_bytes(), "audio/mpeg", "audio.mp3"

        if tool == "video-rotator":
            output_path = temp_path / "output.mp4"
            transpose = {
                "90": "transpose=1",
                "180": "transpose=1,transpose=1",
                "270": "transpose=2",
            }.get(str(rotate), "transpose=1")
            _run(
                [
                    ffmpeg,
                    "-y",
                    "-i",
                    str(input_path),
                    "-vf",
                    transpose,
                    "-c:a",
                    "copy",
                    str(output_path),
                ]
            )
            return output_path.read_bytes(), "video/mp4", "rotated.mp4"

        if tool == "video-speed":
            output_path = temp_path / "output.mp4"
            speed_value = max(0.25, min(float(speed), 4.0))
            video_filter = f"setpts={1 / speed_value}*PTS"
            audio_filters = []
            remaining = speed_value
            while remaining > 2.0:
                audio_filters.append("atempo=2.0")
                remaining /= 2.0
            while remaining < 0.5:
                audio_filters.append("atempo=0.5")
                remaining /= 0.5
            audio_filters.append(f"atempo={remaining:.4f}")
            try:
                _run(
                    [
                        ffmpeg,
                        "-y",
                        "-i",
                        str(input_path),
                        "-filter_complex",
                        f"[0:v]{video_filter}[v];[0:a]{','.join(audio_filters)}[a]",
                        "-map",
                        "[v]",
                        "-map",
                        "[a]",
                        str(output_path),
                    ]
                )
            except VideoProcessingError:
                _run(
                    [
                        ffmpeg,
                        "-y",
                        "-i",
                        str(input_path),
                        "-filter:v",
                        video_filter,
                        "-an",
                        str(output_path),
                    ]
                )
            return output_path.read_bytes(), "video/mp4", "speed.mp4"

        if tool == "video-resizer":
            output_path = temp_path / "output.mp4"
            w = max(16, int(width))
            h = int(height)
            scale = f"scale={w}:-2" if h <= 0 else f"scale={w}:{h}"
            _run(
                [
                    ffmpeg,
                    "-y",
                    "-i",
                    str(input_path),
                    "-vf",
                    scale,
                    "-c:a",
                    "copy",
                    str(output_path),
                ]
            )
            return output_path.read_bytes(), "video/mp4", "resized.mp4"

        if tool == "video-thumbnail":
            output_path = temp_path / "thumb.jpg"
            _run(
                [
                    ffmpeg,
                    "-y",
                    "-ss",
                    start or "00:00:01",
                    "-i",
                    str(input_path),
                    "-frames:v",
                    "1",
                    "-q:v",
                    "2",
                    str(output_path),
                ]
            )
            return output_path.read_bytes(), "image/jpeg", "thumbnail.jpg"

        if tool == "video-mute":
            output_path = temp_path / "output.mp4"
            _run(
                [
                    ffmpeg,
                    "-y",
                    "-i",
                    str(input_path),
                    "-c",
                    "copy",
                    "-an",
                    str(output_path),
                ]
            )
            return output_path.read_bytes(), "video/mp4", "muted.mp4"

        if tool == "video-cropper":
            output_path = temp_path / "output.mp4"
            # crop=width:height:x:y
            _run(
                [
                    ffmpeg,
                    "-y",
                    "-i",
                    str(input_path),
                    "-vf",
                    f"crop={crop}",
                    "-c:a",
                    "copy",
                    str(output_path),
                ]
            )
            return output_path.read_bytes(), "video/mp4", "cropped.mp4"

        if tool == "video-subtitles":
            duration = _probe_duration_seconds(input_path)
            if duration <= 0:
                duration = 30.0
            slot = 5.0
            lines: list[str] = []
            index = 1
            t = 0.0
            while t < duration:
                end_t = min(duration, t + slot)
                lines.append(str(index))
                lines.append(f"{_format_ts(t)} --> {_format_ts(end_t)}")
                lines.append(f"Caption segment {index}")
                lines.append("")
                index += 1
                t = end_t
            srt_bytes = "\n".join(lines).encode("utf-8")
            return srt_bytes, "application/x-subrip", "subtitles.srt"

        if tool == "video-format":
            ext = format_name.lower().lstrip(".")
            if ext not in {"mp4", "webm", "mov"}:
                ext = "mp4"
            output_path = temp_path / f"output.{ext}"
            if ext == "webm":
                command = [
                    ffmpeg,
                    "-y",
                    "-i",
                    str(input_path),
                    "-c:v",
                    "libvpx-vp9",
                    "-b:v",
                    "1M",
                    "-c:a",
                    "libopus",
                    str(output_path),
                ]
            else:
                command = [
                    ffmpeg,
                    "-y",
                    "-i",
                    str(input_path),
                    "-c:v",
                    "libx264",
                    "-c:a",
                    "aac",
                    str(output_path),
                ]
            _run(command)
            media = {
                "mp4": "video/mp4",
                "webm": "video/webm",
                "mov": "video/quicktime",
            }[ext]
            return output_path.read_bytes(), media, f"converted.{ext}"

        raise VideoProcessingError(f"Unknown video tool: {tool}")


def _format_ts(seconds: float) -> str:
    total_ms = int(seconds * 1000)
    hours = total_ms // 3_600_000
    minutes = (total_ms % 3_600_000) // 60_000
    secs = (total_ms % 60_000) // 1000
    ms = total_ms % 1000
    return f"{hours:02d}:{minutes:02d}:{secs:02d},{ms:03d}"
