import { useEffect, useMemo, useReducer, useRef } from 'react';
import { calculatorReducer } from './reducer.js';
import { loadState, saveState, type StorageLike } from './storage.js';
import type { SavedProfile, StateAction } from './model.js';

export interface CalculatorStoreOptions { readonly storage?: StorageLike; readonly storageKey?: string; readonly debounceMs?: number }

/** React hook store: pure reducer updates, with debounced persistence to keep rapid edits responsive. */
export function useCalculatorStore(options: CalculatorStoreOptions = {}) {
  const loaded = useMemo(() => loadState(options.storage, options.storageKey), []);
  const [state, dispatch] = useReducer(calculatorReducer, loaded.state);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { saveState(state, options.storage, options.storageKey); }, options.debounceMs ?? 250);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [state, options.storage, options.storageKey, options.debounceMs]);

  const activeProfile = state.profiles.find((profile) => profile.id === state.activeProfileId) ?? null;
  return { state, dispatch: dispatch as (action: StateAction) => void, activeProfile, recoveryMessage: loaded.message };
}

export function makeSampleProfile(): SavedProfile {
  return {
    id: `sample-${Date.now()}`,
    name: 'ملف تجريبي',
    tier: 'secondary',
    grade: '3',
    track: 'experimental-sciences',
    trimesters: {
      1: { grades: { mathematics: { continuous: 15, exam: 16 }, sciences: { continuous: 14, exam: 17 }, arabic: { continuous: 16, exam: 15 } }, updatedAt: new Date().toISOString() },
      2: { grades: { mathematics: { continuous: 14, exam: 15 }, sciences: { continuous: 15, exam: 16 }, arabic: { continuous: 17, exam: 16 } }, updatedAt: new Date().toISOString() },
    },
  };
}
