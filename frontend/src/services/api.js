import axios from 'axios';

const API_BASE = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 120000, // 2 min — Whisper can be slow on CPU
});

/**
 * Check if the backend is reachable.
 */
export async function healthCheck() {
  const response = await api.get('/health');
  return response.data;
}

/**
 * Upload audio blob for analysis.
 * @param {Blob} audioBlob - The recorded audio blob
 * @param {string} [filename='recording.webm'] - Filename for the upload
 * @returns {Promise<Object>} Analysis results
 */
export async function analyzeAudio(audioBlob, filename = 'recording.webm') {
  const formData = new FormData();
  formData.append('audio', audioBlob, filename);

  const response = await api.post('/api/analyze', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
}
