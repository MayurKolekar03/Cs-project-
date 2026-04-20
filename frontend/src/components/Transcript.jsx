import React from 'react';

const FILLER_WORDS = [
  'uh', 'um', 'uhm', 'hmm',
  'like', 'you know', 'basically',
  'actually', 'so', 'right',
  'i mean', 'sort of', 'kind of',
  'literally', 'honestly'
];

/**
 * Highlight filler words in the transcript.
 * Multi-word fillers are matched first, then single-word.
 */
function highlightText(text, grammarErrors) {
  if (!text) return null;

  // Build regex for filler words (multi-word first for correct matching)
  const sortedFillers = [...FILLER_WORDS].sort((a, b) => b.length - a.length);
  const fillerPattern = sortedFillers.map(f => `\\b${f}\\b`).join('|');
  const regex = new RegExp(`(${fillerPattern})`, 'gi');

  // Split by filler words
  const parts = text.split(regex);

  return parts.map((part, i) => {
    const isFillerWord = FILLER_WORDS.some(
      f => part.toLowerCase() === f
    );

    if (isFillerWord) {
      return (
        <span
          key={i}
          className="bg-orange-500/20 text-orange-300 px-1 rounded font-medium
                     border-b-2 border-orange-500/40"
          title="Filler word"
        >
          {part}
        </span>
      );
    }

    return <span key={i}>{part}</span>;
  });
}

export default function Transcript({ text, grammarErrors }) {
  if (!text || text === '(No speech detected)') {
    return (
      <div className="glass-card p-6 animate-fade-in">
        <h3 className="text-lg font-semibold text-gray-300 mb-3">📝 Transcript</h3>
        <p className="text-gray-500 italic">No speech detected.</p>
      </div>
    );
  }

  return (
    <div className="glass-card p-6 animate-fade-in">
      <h3 className="text-lg font-semibold text-gray-300 mb-1">📝 Transcript</h3>
      <p className="text-xs text-gray-500 mb-4">
        <span className="inline-block w-3 h-3 bg-orange-500/20 border-b-2 border-orange-500/40 rounded mr-1"></span>
        Filler words highlighted
      </p>

      <div className="bg-surface/50 rounded-xl p-5 text-gray-300 leading-relaxed text-[15px]">
        {highlightText(text, grammarErrors)}
      </div>

      {/* Grammar errors list */}
      {grammarErrors && grammarErrors.length > 0 && (
        <div className="mt-5">
          <h4 className="text-sm font-semibold text-gray-400 mb-3 flex items-center gap-2">
            <span className="w-2 h-2 bg-red-400 rounded-full"></span>
            Grammar Suggestions ({grammarErrors.length})
          </h4>
          <div className="space-y-2">
            {grammarErrors.slice(0, 5).map((err, i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-3 bg-red-500/5 border border-red-500/10
                           rounded-lg text-sm"
              >
                <span className="text-red-400 mt-0.5">⚠</span>
                <div>
                  <p className="text-gray-300">{err.message}</p>
                  {err.suggestion && (
                    <p className="text-green-400 mt-1">
                      Suggestion: <span className="font-medium">{err.suggestion}</span>
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
