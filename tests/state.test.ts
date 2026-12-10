import { describe, expect, it } from 'vitest';
import { calculatorReducer } from '../src/state/reducer.js';
import { loadState, saveState, type StorageLike } from '../src/state/storage.js';
import { EMPTY_STATE, type CalculatorState, type SavedProfile } from '../src/state/model.js';

class MemoryStorage implements StorageLike {
  readonly values = new Map<string, string>();
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
  removeItem(key: string) { this.values.delete(key); }
}

const profile: SavedProfile = { id: 'p1', name: 'Student', tier: 'middle', grade: '2', trimesters: { 1: { grades: { math: { test: 15 } }, updatedAt: '2026-01-01T00:00:00.000Z' } } };

describe('local state persistence', () => {
  it('round-trips versioned state', () => {
    const storage = new MemoryStorage();
    const state: CalculatorState = { profiles: [profile], activeProfileId: 'p1', activeTrimester: 1 };
    expect(saveState(state, storage)).toBe(true);
    expect(loadState(storage)).toMatchObject({ state, status: 'loaded' });
  });
  it('recovers gracefully from corrupted and outdated data', () => {
    const storage = new MemoryStorage();
    storage.setItem('moadal-dz:state', '{bad json');
    expect(loadState(storage).status).toBe('recovered');
    storage.setItem('moadal-dz:state', JSON.stringify({ schemaVersion: 0, state }));
    expect(loadState(storage).status).toBe('recovered');
  });
  it('supports grade edits, reset, duplication, and clearing all profiles', () => {
    let state: CalculatorState = { profiles: [profile], activeProfileId: 'p1', activeTrimester: 1 };
    state = calculatorReducer(state, { type: 'grade/set', profileId: 'p1', trimester: 1, subjectId: 'math', field: 'test', value: 18 });
    expect((state.profiles[0]?.trimesters[1]?.grades.math as { test: number }).test).toBe(18);
    state = calculatorReducer(state, { type: 'trimester/duplicate', profileId: 'p1', from: 1, to: 2 });
    expect(state.profiles[0]?.trimesters[2]?.grades.math).toEqual({ test: 18 });
    state = calculatorReducer(state, { type: 'trimester/reset', profileId: 'p1', trimester: 2 });
    expect(state.profiles[0]?.trimesters[2]).toBeUndefined();
    expect(calculatorReducer(state, { type: 'data/clear' })).toEqual(EMPTY_STATE);
  });
  it('loads example student data', () => {
    const sample: SavedProfile = { ...profile, id: 'sample-1', name: 'Sample' };
    const state = calculatorReducer(EMPTY_STATE, { type: 'profile/sample', profile: sample });
    expect(state.activeProfileId).toBe('sample-1');
  });
});
