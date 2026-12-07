"""PDF password lock/unlock helpers using pypdf."""

from __future__ import annotations

import io


def lock_pdf_bytes(pdf_bytes: bytes, password: str) -> bytes:
    if not password:
        raise ValueError("Password is required to lock a PDF.")

    try:
        from pypdf import PdfReader, PdfWriter
    except ImportError as exc:
        raise ValueError("pypdf is not installed. Run: pip install pypdf") from exc

    reader = PdfReader(io.BytesIO(pdf_bytes))
    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)
    writer.encrypt(password)

    buffer = io.BytesIO()
    writer.write(buffer)
    return buffer.getvalue()


def unlock_pdf_bytes(pdf_bytes: bytes, password: str) -> bytes:
    if not password:
        raise ValueError("Password is required to unlock a PDF.")

    try:
        from pypdf import PdfReader, PdfWriter
    except ImportError as exc:
        raise ValueError("pypdf is not installed. Run: pip install pypdf") from exc

    reader = PdfReader(io.BytesIO(pdf_bytes))
    if reader.is_encrypted:
        result = reader.decrypt(password)
        if result == 0:
            raise ValueError("Incorrect password for this PDF.")

    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)

    buffer = io.BytesIO()
    writer.write(buffer)
    return buffer.getvalue()
