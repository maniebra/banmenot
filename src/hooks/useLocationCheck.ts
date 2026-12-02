import { useCallback, useState } from 'react';
import type { LocationResult } from '../services/location';

export interface CheckState { state: 'idle' | 'loading' | 'done' | 'error'; code: string | null; detail: string; timezone?: string; provider?: string; proxy?: boolean; accuracy?: number; context?: Record<string, string | number | boolean | undefined> }
const initial: CheckState = { state: 'idle', code: null, detail: '' };

export function useLocationCheck(lookup: () => Promise<LocationResult>) {
  const [result, setResult] = useState<CheckState>(initial);
  const check = useCallback(async () => {
    setResult({ ...initial, state: 'loading' });
    try {
      const location = await lookup();
      setResult({ state: 'done', ...location });
    } catch (error) {
      setResult({ ...initial, state: 'error', detail: error instanceof Error ? error.message : 'Check failed. Please try again.' });
    }
  }, [lookup]);
  return { result, check };
}
