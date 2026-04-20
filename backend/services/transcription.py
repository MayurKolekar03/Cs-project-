import whisper
import tempfile
import os
import subprocess
import json

# Load Whisper model once at module level (base model ~150MB)
_model = None


def get_model():
    """Lazy-load the Whisper model."""
    global _model
    if _model is None:
        print("Loading Whisper model (base)... This may take a moment on first run.")
        _model = whisper.load_model("base")
        print("Whisper model loaded.")
    return _model


def get_audio_duration(file_path: str) -> float:
    """Get audio duration in seconds using ffprobe."""
    try:
        result = subprocess.run(
            [
                "ffprobe", "-v", "quiet",
                "-print_format", "json",
                "-show_format", file_path
            ],
            capture_output=True, text=True
        )
        info = json.loads(result.stdout)
        return float(info["format"]["duration"])
    except Exception:
        # Fallback: estimate from file or default to 30s
        return 30.0


def transcribe_audio(audio_bytes: bytes, filename: str) -> dict:
    """
    Transcribe audio bytes using Whisper.

    Args:
        audio_bytes: Raw audio file bytes
        filename: Original filename for extension detection

    Returns:
        dict with 'text' and 'duration_seconds'
    """
    # Determine file extension
    ext = os.path.splitext(filename)[1] if filename else ".webm"
    if not ext:
        ext = ".webm"

    # Write to temp file (Whisper needs a file path)
    with tempfile.NamedTemporaryFile(suffix=ext, delete=False) as tmp:
        tmp.write(audio_bytes)
        tmp_path = tmp.name

    try:
        # Get audio duration
        duration = get_audio_duration(tmp_path)

        # Transcribe with Whisper
        model = get_model()
        result = model.transcribe(tmp_path, language="en")

        return {
            "text": result["text"].strip(),
            "duration_seconds": duration
        }
    finally:
        # Clean up temp file
        os.unlink(tmp_path)
