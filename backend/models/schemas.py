from pydantic import BaseModel
from typing import Dict, List, Optional


class FillerWordResult(BaseModel):
    """Filler word analysis results."""
    count: int
    details: Dict[str, int]


class GrammarError(BaseModel):
    """A single grammar error."""
    message: str
    offset: int
    length: int
    suggestion: Optional[str] = None


class GrammarResult(BaseModel):
    """Grammar analysis results."""
    error_count: int
    errors: List[GrammarError]


class AnalysisResponse(BaseModel):
    """Complete analysis response sent to the frontend."""
    transcript: str
    duration_seconds: float
    word_count: int
    wpm: float
    filler_words: FillerWordResult
    grammar: GrammarResult
    confidence_score: int
    feedback: str
