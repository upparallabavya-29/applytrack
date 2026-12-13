import { useCallback, useEffect, useState } from 'react';

export function useAsyncData(load) {
  const [result, setResult] = useState({ source: null, attempt: -1, data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).then(
      (data) => {
        if (controller.signal.aborted) return;
        setResult({ source: load, attempt, data, error: null });
      },
      (error) => {
        if (error.name === 'AbortError' || controller.signal.aborted) return;
        setResult((previous) => ({ ...previous, source: load, attempt, error }));
      },
    );
    return () => controller.abort();
  }, [load, attempt]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);
  const isLoading = result.source !== load || result.attempt !== attempt;

  return { data: result.data, error: result.error, isLoading, reload };
}
