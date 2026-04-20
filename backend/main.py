from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from services.transcription import transcribe_audio
from services.analysis import (
    count_filler_words,
    calculate_wpm,
    calculate_confidence_score,
    generate_feedback,
)
from services.grammar import check_grammar
from models.schemas import (
    AnalysisResponse,
    FillerWordResult,
    GrammarResult,
    GrammarError,
)

app = FastAPI(
    title="AI Speaking Coach API",
    description="Analyze speech recordings for communication improvement",
    version="1.0.0",
)

# CORS — allow React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    """Health check endpoint."""
    return {"status": "ok"}


@app.post("/api/analyze", response_model=AnalysisResponse)
async def analyze_speech(audio: UploadFile = File(...)):
    """
    Analyze a speech recording:
    1. Transcribe audio using Whisper
    2. Calculate WPM
    3. Detect filler words
    4. Check grammar with LanguageTool
    5. Compute confidence score
    6. Generate feedback
    """
    # Validate file
    if not audio.filename:
        raise HTTPException(status_code=400, detail="No audio file provided")

    # Read audio bytes
    audio_bytes = await audio.read()
    if len(audio_bytes) == 0:
        raise HTTPException(status_code=400, detail="Empty audio file")

    # Step 1: Transcribe
    try:
        transcription = transcribe_audio(audio_bytes, audio.filename)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Transcription failed: {str(e)}")

    transcript = transcription["text"]
    duration = transcription["duration_seconds"]

    # Handle empty transcript
    if not transcript.strip():
        return AnalysisResponse(
            transcript="(No speech detected)",
            duration_seconds=duration,
            word_count=0,
            wpm=0.0,
            filler_words=FillerWordResult(count=0, details={}),
            grammar=GrammarResult(error_count=0, errors=[]),
            confidence_score=0,
            feedback="No speech was detected in the recording. Please try again and speak clearly into your microphone.",
        )

    # Step 2: Word count & WPM
    words = transcript.split()
    word_count = len(words)
    wpm = calculate_wpm(word_count, duration)

    # Step 3: Filler words
    filler_details = count_filler_words(transcript)
    filler_count = sum(filler_details.values())

    # Step 4: Grammar check
    grammar_result = check_grammar(transcript)

    # Step 5: Confidence score
    confidence = calculate_confidence_score(
        wpm=wpm,
        filler_count=filler_count,
        total_words=word_count,
        grammar_error_count=grammar_result["error_count"],
    )

    # Step 6: Feedback
    feedback = generate_feedback(wpm, filler_count, grammar_result["error_count"], confidence)

    return AnalysisResponse(
        transcript=transcript,
        duration_seconds=round(duration, 1),
        word_count=word_count,
        wpm=wpm,
        filler_words=FillerWordResult(count=filler_count, details=filler_details),
        grammar=GrammarResult(
            error_count=grammar_result["error_count"],
            errors=[GrammarError(**e) for e in grammar_result["errors"]],
        ),
        confidence_score=confidence,
        feedback=feedback,
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
