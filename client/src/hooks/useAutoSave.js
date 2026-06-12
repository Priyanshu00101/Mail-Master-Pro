import { useEffect, useRef, useCallback } from 'react';

export default function useAutoSave(data, onSave, interval = 30000, enabled = true) {
  const timerRef = useRef(null);
  const dataRef = useRef(data);
  const savedRef = useRef(data);
  const savingRef = useRef(false);

  dataRef.current = data;

  const save = useCallback(async () => {
    if (savingRef.current) return;
    if (JSON.stringify(dataRef.current) === JSON.stringify(savedRef.current)) return;

    savingRef.current = true;
    try {
      await onSave(dataRef.current);
      savedRef.current = dataRef.current;
    } catch (err) {
      console.error('Auto-save failed:', err);
    } finally {
      savingRef.current = false;
    }
  }, [onSave]);

  useEffect(() => {
    if (!enabled) return;

    timerRef.current = setInterval(save, interval);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [save, interval, enabled]);

  return { save, isSaving: savingRef.current };
}
