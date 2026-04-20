import React, { useState, useCallback } from 'react';
import Recorder from './components/Recorder';
import Dashboard from './components/Dashboard';
import { analyzeAudio } from './services/api';
import { HiSparkles } from 'react-icons/hi2';

export default function App() {
  const [results, setResults] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);

  const handleRecordingComplete = useCallback(async (audioBlob) => {
    setIsAnalyzing(true);
    setError(null);
    setResults(null);

    try {
      const data = await analyzeAudio(audioBlob);
      setResults(data);
    } catch (err) {
      console.error('Analysis failed:', err);
      if (err.response) {
        setError(`Server error: ${err.response.data?.detail || err.response.statusText}`);
      } else if (err.request) {
        setError('Cannot reach the backend. Make sure the FastAPI server is running on http://localhost:8000');
      } else {
        setError(`Unexpected error: ${err.message}`);
      }
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  const handleReset = useCallback(() => {
    setResults(null);
    setError(null);
  }, []);

  return (
    <div className="min-h-screen bg-surface">
      {/* Background gradient blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 -left-40 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 right-1/3 w-96 h-96 bg-pink-600/8 rounded-full blur-3xl"></div>
      </div>

      {/* Main content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 py-10">
        {/* Header */}
        <header className="text-center mb-12 animate-fade-in">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-brand-500/10 rounded-2xl border border-brand-500/20">
              <HiSparkles className="text-3xl text-brand-400" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold gradient-text mb-3">
            AI Speaking Coach
          </h1>
          <p className="text-gray-400 text-lg max-w-lg mx-auto">
            Practice speaking confidently. Record yourself and get instant AI-powered feedback
            on pace, filler words, grammar, and confidence.
          </p>
        </header>

        {/* Recorder or Dashboard */}
        {!results ? (
          <Recorder
            onRecordingComplete={handleRecordingComplete}
            isAnalyzing={isAnalyzing}
          />
        ) : (
          <Dashboard results={results} onReset={handleReset} />
        )}

        {/* Error display */}
        {error && (
          <div className="mt-6 glass-card p-5 border-red-500/20 animate-slide-up">
            <p className="text-red-400 font-medium">❌ {error}</p>
            <button
              onClick={handleReset}
              className="mt-3 text-sm text-brand-400 hover:text-brand-300 underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-16 text-center text-gray-600 text-sm">
          <p>Built with Whisper + LanguageTool • No data leaves your machine</p>
        </footer>
      </div>
    </div>
  );
}
