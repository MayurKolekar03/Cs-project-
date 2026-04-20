import React from 'react';
import ConfidenceGauge from './ConfidenceGauge';
import MetricCard from './MetricCard';
import Transcript from './Transcript';
import { HiClock, HiChatBubbleBottomCenterText, HiExclamationTriangle, HiDocumentText } from 'react-icons/hi2';

function getWpmDescription(wpm) {
  if (wpm < 80) return 'Very slow — try to speak a bit faster';
  if (wpm < 120) return 'Slightly slow — aim for 120–160 WPM';
  if (wpm <= 160) return 'Perfect conversational pace!';
  if (wpm <= 200) return 'A bit fast — try slowing down slightly';
  return 'Too fast — your audience may struggle to follow';
}

export default function Dashboard({ results, onReset }) {
  if (!results) return null;

  const {
    transcript,
    duration_seconds,
    word_count,
    wpm,
    filler_words,
    grammar,
    confidence_score,
    feedback,
  } = results;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold gradient-text">Your Results</h2>
        <button onClick={onReset} className="btn-secondary text-sm">
          ↻ Try Again
        </button>
      </div>

      {/* Feedback banner */}
      <div className="glass-card p-5 border-brand-500/20">
        <p className="text-gray-300 leading-relaxed">{feedback}</p>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Confidence gauge — spans the first column */}
        <ConfidenceGauge score={confidence_score} />

        {/* Metrics — right two columns */}
        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-5">
          <MetricCard
            icon={<HiClock />}
            label="Words per Minute"
            value={wpm}
            unit="WPM"
            description={getWpmDescription(wpm)}
            colorClass="text-blue-400"
            delay={100}
          />
          <MetricCard
            icon={<HiDocumentText />}
            label="Word Count"
            value={word_count}
            unit={`in ${duration_seconds}s`}
            colorClass="text-cyan-400"
            delay={200}
          />
          <MetricCard
            icon={<HiChatBubbleBottomCenterText />}
            label="Filler Words"
            value={filler_words.count}
            unit={filler_words.count === 1 ? 'filler' : 'fillers'}
            description={
              filler_words.count > 0
                ? `Found: ${Object.entries(filler_words.details).map(([w, c]) => `"${w}" ×${c}`).join(', ')}`
                : 'No filler words — great job!'
            }
            colorClass="text-orange-400"
            delay={300}
          />
          <MetricCard
            icon={<HiExclamationTriangle />}
            label="Grammar Issues"
            value={grammar.error_count}
            unit={grammar.error_count === 1 ? 'error' : 'errors'}
            description={
              grammar.error_count === 0
                ? 'Clean grammar!'
                : 'See details in the transcript below'
            }
            colorClass="text-red-400"
            delay={400}
          />
        </div>
      </div>

      {/* Transcript */}
      <Transcript
        text={transcript}
        grammarErrors={grammar.errors}
      />
    </div>
  );
}
