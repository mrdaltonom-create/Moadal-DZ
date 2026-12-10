import type { AppreciationBand } from '../types.js';
import { DEFAULT_APPRECIATION_BANDS } from '../config/grading.js';
import { validateScore } from './validation.js';

export function getAppreciation(
  score: number,
  bands: readonly AppreciationBand[] = DEFAULT_APPRECIATION_BANDS,
): string | null {
  if (validateScore(score).length) return null;
  const ordered = [...bands].sort((a, b) => b.min - a.min);
  return ordered.find((band) => score >= band.min)?.label ?? null;
}

export function getPassStatus(score: number, passMark = 10): 'pass' | 'needs-improvement' | 'invalid' {
  if (validateScore(score).length || !Number.isFinite(passMark) || passMark < 0 || passMark > 20) return 'invalid';
  return score >= passMark ? 'pass' : 'needs-improvement';
}
