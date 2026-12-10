import type { AnnualAverageResult, RoundingOptions, TrimesterAverage, TrimesterInput, ValidationIssue } from '../types.js';
import { roundScore } from './rounding.js';
import { calculateWeightedAverage } from './subjects.js';

export function calculateTrimesterAverage(input: TrimesterInput, rounding: RoundingOptions = {}): TrimesterAverage {
  return { trimester: input.trimester, result: calculateWeightedAverage(input.subjects, rounding) };
}

/** By default the annual value is the arithmetic mean of available trimester averages. */
export function calculateAnnualAverage(
  trimesters: readonly TrimesterAverage[],
  rounding: RoundingOptions = {},
): AnnualAverageResult {
  const issues: ValidationIssue[] = [];
  const available: number[] = [];
  for (const trimester of trimesters) {
    if (trimester.result.average === null) {
      issues.push({ code: 'average-missing', message: `Trimester ${trimester.trimester} average is missing`, field: `trimester${trimester.trimester}` });
    } else {
      available.push(trimester.result.average);
    }
    issues.push(...trimester.result.issues);
  }
  return {
    average: available.length ? roundScore(available.reduce((a, b) => a + b, 0) / available.length, rounding) : null,
    trimesterResults: trimesters,
    issues,
  };
}
