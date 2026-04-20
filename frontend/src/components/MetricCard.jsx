import React from 'react';

export default function MetricCard({ icon, label, value, unit, description, colorClass, delay }) {
  return (
    <div
      className="glass-card p-6 animate-slide-up hover:border-white/20 transition-all duration-300"
      style={{ animationDelay: `${delay || 0}ms` }}
    >
      <div className="flex items-start gap-4">
        <div className={`text-3xl ${colorClass || 'text-brand-400'}`}>
          {icon}
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-400 uppercase tracking-wider">
            {label}
          </p>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-3xl font-bold text-white">
              {value}
            </span>
            {unit && (
              <span className="text-sm text-gray-500">{unit}</span>
            )}
          </div>
          {description && (
            <p className="text-sm text-gray-500 mt-2">{description}</p>
          )}
        </div>
      </div>
    </div>
  );
}
