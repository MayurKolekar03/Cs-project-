import re
from typing import Dict, List, Tuple

# Filler words to detect (lowercase)
FILLER_WORDS = [
    "uh", "um", "uhm", "hmm",
    "like", "you know", "basically",
    "actually", "so", "right",
    "i mean", "sort of", "kind of",
    "literally", "honestly"
]


def count_filler_words(text: str) -> Dict[str, int]:
    """
    Count occurrences of filler words in the transcript.

    Returns:
        Dict mapping each found filler word to its count
    """
    text_lower = text.lower()
    results = {}

    for filler in FILLER_WORDS:
        # Use word boundary matching for single words
        # and simple substring match for multi-word fillers
        if " " in filler:
            count = text_lower.count(filler)
        else:
            pattern = r'\b' + re.escape(filler) + r'\b'
            count = len(re.findall(pattern, text_lower))

        if count > 0:
            results[filler] = count

    return results


def calculate_wpm(word_count: int, duration_seconds: float) -> float:
    """Calculate words per minute."""
    if duration_seconds <= 0:
        return 0.0
    minutes = duration_seconds / 60.0
    return round(word_count / minutes, 1)


def calculate_confidence_score(
    wpm: float,
    filler_count: int,
    total_words: int,
    grammar_error_count: int
) -> int:
    """
    Calculate a confidence score from 0–100 based on:
    - WPM (ideal range: 120–160)
    - Filler word ratio
    - Grammar errors

    Returns:
        Integer score 0–100
    """
    penalty = 0.0

    # --- WPM penalty (max ~30 pts) ---
    if wpm < 80:
        penalty += 25
    elif wpm < 120:
        penalty += 10
    elif wpm > 200:
        penalty += 20
    elif wpm > 160:
        penalty += 5

    # --- Filler word penalty (max 30 pts) ---
    if total_words > 0:
        filler_ratio = filler_count / total_words
        penalty += min(filler_ratio * 150, 30)

    # --- Grammar penalty (max 25 pts) ---
    penalty += min(grammar_error_count * 5, 25)

    score = max(0, int(100 - penalty))
    return score


def generate_feedback(
    wpm: float,
    filler_count: int,
    grammar_error_count: int,
    confidence_score: int
) -> str:
    """Generate human-readable feedback based on analysis."""
    tips: List[str] = []

    # WPM feedback
    if wpm < 80:
        tips.append("You're speaking quite slowly. Try to pick up the pace a little for more energy.")
    elif wpm < 120:
        tips.append("Your pace is a bit slow. Aim for 120–160 WPM for a natural conversational flow.")
    elif wpm > 200:
        tips.append("You're speaking very fast. Slow down to let your audience absorb your message.")
    elif wpm > 160:
        tips.append("Slightly fast pace. Consider pausing between key points.")
    else:
        tips.append("Great speaking pace!")

    # Filler word feedback
    if filler_count == 0:
        tips.append("Excellent — no filler words detected!")
    elif filler_count <= 3:
        tips.append(f"Only {filler_count} filler word(s) — good job. Try replacing them with pauses.")
    else:
        tips.append(f"{filler_count} filler words detected. Practice pausing silently instead of using fillers.")

    # Grammar feedback
    if grammar_error_count == 0:
        tips.append("No grammar issues found.")
    elif grammar_error_count <= 2:
        tips.append(f"Minor grammar issues ({grammar_error_count}). Review the highlighted errors.")
    else:
        tips.append(f"{grammar_error_count} grammar errors found. Focus on sentence structure.")

    # Overall
    if confidence_score >= 80:
        overall = "🎉 Excellent performance! You sound confident and clear."
    elif confidence_score >= 60:
        overall = "👍 Good effort! A few areas to improve."
    elif confidence_score >= 40:
        overall = "💪 Keep practicing! Focus on the tips below."
    else:
        overall = "🌱 Room for growth. Practice makes perfect — try again!"

    return overall + " " + " ".join(tips)
