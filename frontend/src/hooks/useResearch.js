import { useState, useRef, useCallback } from 'react';
import { researchCase } from '../services/api';

const PROGRESS_STEPS = [
  'Analizando caso...',
  'Identificando conceptos jurídicos clave...',
  'Buscando en SAIJ...',
  'Consultando CNAT...',
  'Buscando fallos en CSJN...',
  'Revisando jurisprudencia provincial...',
  'Analizando doctrina aplicable...',
  'Sintetizando fallos encontrados...',
  'Generando PDF...',
];

const STEP_INTERVAL_MS = 3000;

export function useResearch() {
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [progress, setProgress] = useState([]);
  const [downloadUrl, setDownloadUrl] = useState(null);
  const [error, setError] = useState(null);

  const progressTimerRef = useRef(null);
  const stepIndexRef = useRef(0);
  const blobUrlRef = useRef(null);

  const clearProgressTimer = () => {
    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
  };

  const startProgressCycle = () => {
    stepIndexRef.current = 0;
    setProgress([PROGRESS_STEPS[0]]);

    progressTimerRef.current = setInterval(() => {
      stepIndexRef.current += 1;
      if (stepIndexRef.current < PROGRESS_STEPS.length) {
        setProgress((prev) => [...prev, PROGRESS_STEPS[stepIndexRef.current]]);
      }
    }, STEP_INTERVAL_MS);
  };

  const submit = useCallback(async (caseDescription) => {
    // Reset previous state
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
    setDownloadUrl(null);
    setError(null);
    setProgress([]);
    setStatus('loading');

    startProgressCycle();

    try {
      const blob = await researchCase(caseDescription);
      clearProgressTimer();

      // Finalize progress
      setProgress(PROGRESS_STEPS);

      const url = URL.createObjectURL(blob);
      blobUrlRef.current = url;
      setDownloadUrl(url);
      setStatus('success');
    } catch (err) {
      clearProgressTimer();
      setError(err.message || 'Error desconocido al procesar la consulta');
      setStatus('error');
    }
  }, []);

  const reset = useCallback(() => {
    clearProgressTimer();
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
    setStatus('idle');
    setProgress([]);
    setDownloadUrl(null);
    setError(null);
    stepIndexRef.current = 0;
  }, []);

  return {
    status,
    progress,
    downloadUrl,
    error,
    submit,
    reset,
  };
}
