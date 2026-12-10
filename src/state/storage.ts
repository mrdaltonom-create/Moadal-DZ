import { DEFAULT_STORAGE_KEY, EMPTY_STATE, STORAGE_SCHEMA_VERSION, type CalculatorState, type PersistedEnvelope, type SavedProfile } from './model.js';

export type StorageStatus = 'loaded' | 'empty' | 'recovered' | 'unavailable';
export interface LoadResult { readonly state: CalculatorState; readonly status: StorageStatus; readonly message?: string }
export interface StorageLike { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void }

export function isSavedProfile(value: unknown): value is SavedProfile {
  if (!value || typeof value !== 'object') return false;
  const profile = value as Partial<SavedProfile>;
  return typeof profile.id === 'string' && typeof profile.name === 'string'
    && ['primary', 'middle', 'secondary'].includes(profile.tier ?? '')
    && typeof profile.grade === 'string' && !!profile.trimesters && typeof profile.trimesters === 'object';
}

export function isCalculatorState(value: unknown): value is CalculatorState {
  if (!value || typeof value !== 'object') return false;
  const state = value as Partial<CalculatorState>;
  return Array.isArray(state.profiles) && state.profiles.every(isSavedProfile)
    && (state.activeProfileId === null || typeof state.activeProfileId === 'string')
    && [1, 2, 3].includes(state.activeTrimester ?? 0);
}

export function loadState(storage?: StorageLike, key = DEFAULT_STORAGE_KEY): LoadResult {
  let target: StorageLike;
  try { target = storage ?? globalThis.localStorage; }
  catch { return { state: EMPTY_STATE, status: 'unavailable', message: 'التخزين المحلي غير متاح في هذا المتصفح.' }; }
  if (!target) return { state: EMPTY_STATE, status: 'unavailable', message: 'التخزين المحلي غير متاح في هذا المتصفح.' };
  let raw: string | null;
  try { raw = target.getItem(key); }
  catch { return { state: EMPTY_STATE, status: 'unavailable', message: 'تعذر قراءة البيانات المحلية.' }; }
  if (raw === null) return { state: EMPTY_STATE, status: 'empty' };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') throw new Error('Invalid envelope');
    const envelope = parsed as Partial<PersistedEnvelope>;
    if (envelope.schemaVersion !== STORAGE_SCHEMA_VERSION) return { state: EMPTY_STATE, status: 'recovered', message: 'إصدار البيانات المحفوظة قديم أو غير مدعوم؛ بدأنا ببيانات جديدة.' };
    if (!isCalculatorState(envelope.state)) throw new Error('Invalid state');
    return { state: envelope.state, status: 'loaded' };
  } catch {
    try { target.removeItem(key); } catch { /* Continue with clean in-memory state. */ }
    return { state: EMPTY_STATE, status: 'recovered', message: 'تعذر قراءة البيانات المحفوظة؛ أزلنا النسخة التالفة وبدأنا من جديد.' };
  }
}

export function saveState(state: CalculatorState, storage?: StorageLike, key = DEFAULT_STORAGE_KEY): boolean {
  try {
    const target = storage ?? globalThis.localStorage;
    if (!target) return false;
    const envelope: PersistedEnvelope = { schemaVersion: STORAGE_SCHEMA_VERSION, savedAt: new Date().toISOString(), state };
    target.setItem(key, JSON.stringify(envelope));
    return true;
  } catch { return false; }
}

export function clearPersistedState(storage?: StorageLike, key = DEFAULT_STORAGE_KEY): boolean {
  try { (storage ?? globalThis.localStorage)?.removeItem(key); return true; }
  catch { return false; }
}
