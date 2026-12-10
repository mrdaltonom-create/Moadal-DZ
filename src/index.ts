import type { ExamReadinessInput, ExamReadinessResult } from '../types.js';
import { roundScore } from './rounding.js';
import { validateScore } from './validation.js';

/** Estimates the exam mark needed to reach a target; default target is the generic 10/20 pass mark. */
export function estimateExamReadiness(input: ExamReadinessInput): ExamReadinessResult | null {
  const targetAverage = input.targetAverage ?? 10;
  if (validateScore(input.currentAverage).length || validateScore(targetAverage, 'targetAverage').length || !Number.isFinite(input.examWeight) || input.examWeight <= 0 || input.examWeight > 1) {
    return null;
  }
  const requiredExamScore = (targetAverage - input.currentAverage * (1 - input.examWeight)) / input.examWeight;
  const boundedRequired = roundScore(Math.max(0, requiredExamScore));
  const attainable = requiredExamScore <= 20;
  return {
    requiredExamScore: boundedRequired,
    targetAverage,
    attainable,
    label: attainable ? `Needs ${boundedRequired}/20 on the exam to reach ${targetAverage}/20` : `Target ${targetAverage}/20 is not attainable with this exam weight`,
  };
}
