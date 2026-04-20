import React, { useState, useRef, useCallback, useEffect } from 'react';
import { HiMicrophone, HiStop, HiArrowPath } from 'react-icons/hi2';

const MAX_DURATION = 30; // seconds

export default function Recorder({ onRecordingComplete, isAnalyzing }) {
  const [isRecording, setIsRecording] = useState(false);
  const [timeLeft, setTimeLeft] = useState(MAX_DURATION);
  const [error, setError] = useState(null);

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const streamRef = useRef(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setIsRecording(false);
  }, []);

  const startRecording = useCallback(async () => {
    setError(null);
    chunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : 'audio/webm'
      });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        onRecordingComplete(blob);
      };

      mediaRecorder.start(100); // Collect data every 100ms
      setIsRecording(true);
      setTimeLeft(MAX_DURATION);

      // Countdown timer
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            stopRecording();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      setError('Microphone access denied. Please allow microphone in your browser settings.');
    }
  }, [onRecordingComplete, stopRecording]);

  const progress = ((MAX_DURATION - timeLeft) / MAX_DURATION) * 100;

  return (
    <div className="glass-card p-8 animate-fade-in">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">
          {isRecording ? '🎙️ Recording...' : isAnalyzing ? '🔍 Analyzing...' : '🎤 Ready to Record'}
        </h2>
        <p className="text-gray-400 mb-8">
          {isRecording
            ? 'Speak naturally — talk about any topic'
            : isAnalyzing
            ? 'Processing your speech with AI...'
            : 'Click the button and speak for up to 30 seconds'}
        </p>

        {/* Timer ring */}
        <div className="relative w-48 h-48 mx-auto mb-8">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50" cy="50" r="42"
              fill="none"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="6"
            />
            <circle
              cx="50" cy="50" r="42"
              fill="none"
              stroke={isRecording ? '#ef4444' : '#6366f1'}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 42}`}
              strokeDashoffset={`${2 * Math.PI * 42 * (1 - progress / 100)}`}
              style={{ transition: 'stroke-dashoffset 1s linear' }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-bold tabular-nums">
              {timeLeft}
            </span>
            <span className="text-sm text-gray-400">seconds</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4">
          {!isRecording ? (
            <button
              onClick={startRecording}
              disabled={isAnalyzing}
              className="btn-primary flex items-center gap-2 text-lg"
            >
              <HiMicrophone className="text-xl" />
              Start Recording
            </button>
          ) : (
            <button
              onClick={stopRecording}
              className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold
                         rounded-xl transition-all duration-300 flex items-center gap-2 text-lg
                         recording-pulse active:scale-95"
            >
              <HiStop className="text-xl" />
              Stop Recording
            </button>
          )}
        </div>

        {/* Error message */}
        {error && (
          <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Analyzing spinner */}
        {isAnalyzing && (
          <div className="mt-8 flex flex-col items-center gap-3">
            <HiArrowPath className="text-3xl text-brand-400 animate-spin" />
            <p className="text-gray-400 text-sm">
              Transcribing with Whisper & analyzing... This may take 10–20 seconds.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
