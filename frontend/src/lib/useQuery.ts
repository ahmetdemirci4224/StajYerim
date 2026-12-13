import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { getErrorMessage } from './errors';

// shortcut: cache/dedupe yok; ekranlar arası paylaşılan veri artarsa @tanstack/react-query'ye geçilmeli.
export function useQuery<T>(fn: () => Promise<T>, deps: unknown[] = [], options: { enabled?: boolean } = {}) {
  const enabled = options.enabled ?? true;
  const [data, setData] = useState<T | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(enabled);
  const fnRef = useRef(fn);
  useLayoutEffect(() => { fnRef.current = fn; });
  const reqId = useRef(0);

  const reload = useCallback(async () => {
    const id = ++reqId.current;
    setLoading(true);
    setError(null);
    try {
      const result = await fnRef.current();
      if (id === reqId.current) setData(result);
    } catch (e) {
      if (id === reqId.current) setError(getErrorMessage(e));
    } finally {
      if (id === reqId.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (enabled) void reload();
    else setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, reload, ...deps]);

  return { data, error, loading, reload, setData };
}
