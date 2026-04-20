from typing import List, Dict

# Lazy-loaded LanguageTool instance
_tool = None
_tool_available = True  # Track whether LanguageTool can be used


def get_tool():
    """Lazy-load LanguageTool (downloads ~200MB on first run)."""
    global _tool, _tool_available
    if not _tool_available:
        return None
    if _tool is None:
        try:
            import language_tool_python
            print("Loading LanguageTool... This may take a moment on first run.")
            _tool = language_tool_python.LanguageTool("en-US")
            print("LanguageTool loaded.")
        except Exception as e:
            print(f"LanguageTool unavailable: {e}")
            print("   Grammar checking will be skipped. Install Java to enable it.")
            _tool_available = False
            return None
    return _tool


def check_grammar(text: str) -> Dict:
    """
    Check grammar using LanguageTool.

    Args:
        text: The transcript text to check

    Returns:
        Dict with 'error_count' and 'errors' list
    """
    if not text.strip():
        return {"error_count": 0, "errors": []}

    tool = get_tool()
    if tool is None:
        # LanguageTool not available — return empty results gracefully
        return {"error_count": 0, "errors": []}

    matches = tool.check(text)

    errors = []
    for match in matches:
        suggestion = match.replacements[0] if match.replacements else None
        errors.append({
            "message": match.message,
            "offset": match.offset,
            "length": match.errorLength,
            "suggestion": suggestion
        })

    return {
        "error_count": len(errors),
        "errors": errors
    }
