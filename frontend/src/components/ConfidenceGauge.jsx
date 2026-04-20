import React from 'react';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';

function getScoreColor(score) {
  if (score >= 80) return { path: '#22c55e', text: '#22c55e', label: 'Excellent' };
  if (score >= 60) return { path: '#eab308', text: '#eab308', label: 'Good' };
  if (score >= 40) return { path: '#f97316', text: '#f97316', label: 'Fair' };
  return { path: '#ef4444', text: '#ef4444', label: 'Needs Work' };
}

export default function ConfidenceGauge({ score }) {
  const { path, text, label } = getScoreColor(score);

  return (
    <div className="glass-card p-8 animate-scale-in flex flex-col items-center">
      <h3 className="text-lg font-semibold text-gray-300 mb-6">Confidence Score</h3>

      <div className="w-44 h-44 mb-4">
        <CircularProgressbar
          value={score}
          text={`${score}`}
          styles={buildStyles({
            textSize: '28px',
            textColor: text,
            pathColor: path,
            trailColor: 'rgba(255,255,255,0.05)',
            pathTransitionDuration: 1.5,
          })}
        />
      </div>

      <span
        className="text-lg font-bold mt-2"
        style={{ color: text }}
      >
        {label}
      </span>
      <p className="text-gray-500 text-sm mt-1">out of 100</p>
    </div>
  );
}
