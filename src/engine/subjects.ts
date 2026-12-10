import type { AssessmentScores, RoundingOptions, SubjectCalculation, SubjectInput, ValidationIssue, WeightedSubject, WeightedAverageResult } from '../types.js';
import { roundScore } from './rounding.js';
import { validateAssessmentWeights, validateCoefficient, validateScore } from './validation.js';

export function calculateSubjectAverage(input: SubjectInput, rounding: RoundingOptions = {}): SubjectCalculation {
  const { definition } = input;
  const coefficientIssues = validateCoefficient(definition.coefficient);
  if (input.averageOverride !== undefined) {
    const issues = [...coefficientIssues, ...validateScore(input.averageOverride, 'averageOverride')];
    return {
      subjectId: definition.id,
      average: issues.some((issue) => issue.code === 'score-out-of-range' || issue.code === 'coefficient-invalid' || issue.code === 'coefficient-zero') ? null : roundScore(input.averageOverride, rounding),
      coefficient: definition.coefficient,
      source: 'override',
      issues,
    };
  }

  const assessments: AssessmentScores = input.assessments ?? {};
  const weights = definition.assessmentWeights;
  const issues: ValidationIssue[] = [...coefficientIssues];
  let average: number | null = null;

  if (weights) {
    issues.push(...validateAssessmentWeights(definition, assessments));
    for (const [component, weight] of Object.entries(weights)) {
      const score = assessments[component];
      issues.push(...validateScore(score, component));
      if (score !== undefined && Number.isFinite(score) && score >= 0 && score <= 20 && Number.isFinite(weight) && weight >= 0) {
        average = (average ?? 0) + score * weight;
      }
    }
  } else {
    const scores = Object.entries(assessments);
    if (scores.length === 0) {
      issues.push({ code: 'score-missing', message: 'No assessment scores were provided', field: 'assessments' });
    } else {
      let sum = 0;
      for (const [component, score] of scores) {
        issues.push(...validateScore(score, component));
        if (score !== undefined && Number.isFinite(score) && score >= 0 && score <= 20) sum += score;
      }
      if (scores.every(([, score]) => score !== undefined && Number.isFinite(score) && score >= 0 && score <= 20)) {
        average = sum / scores.length;
      }
    }
  }

  const hasBlockingIssue = issues.some((issue) => [
    'score-missing', 'score-out-of-range', 'coefficient-invalid', 'coefficient-zero',
    'assessment-weight-invalid', 'assessment-weight-total-invalid', 'assessment-not-configured',
  ].includes(issue.code));
  if (hasBlockingIssue) average = null;
  return {
    subjectId: definition.id,
    average: average === null ? null : roundScore(average, rounding),
    coefficient: definition.coefficient,
    source: average === null ? 'missing' : 'assessments',
    issues,
  };
}

export function calculateWeightedAverage(
  subjects: readonly WeightedSubject[],
  rounding: RoundingOptions = {},
): WeightedAverageResult {
  const issues: ValidationIssue[] = [];
  let weightedTotal = 0;
  let coefficientTotal = 0;
  let includedSubjects = 0;
  for (const subject of subjects) {
    issues.push(...validateCoefficient(subject.coefficient).map((issue) => ({ ...issue, field: `${subject.name}.${issue.field ?? 'coefficient'}` })));
    if (subject.average === null || subject.average === undefined) {
      issues.push({ code: 'average-missing', message: `Average for ${subject.name} is missing`, field: subject.name });
      continue;
    }
    const scoreIssues = validateScore(subject.average, `${subject.name}.average`);
    issues.push(...scoreIssues);
    if (scoreIssues.length > 0 || subject.coefficient <= 0 || !Number.isFinite(subject.coefficient)) continue;
    weightedTotal += subject.average * subject.coefficient;
    coefficientTotal += subject.coefficient;
    includedSubjects += 1;
  }
  return {
    average: coefficientTotal > 0 ? roundScore(weightedTotal / coefficientTotal, rounding) : null,
    weightedTotal,
    coefficientTotal,
    includedSubjects,
    issues,
  };
}
