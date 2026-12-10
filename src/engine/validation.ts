import type { AssessmentScores, SubjectDefinition, ValidationIssue } from '../types.js';

export function validateScore(value: number | undefined, field = 'score'): ValidationIssue[] {
  if (value === undefined || value === null) {
    return [{ code: 'score-missing', message: `${field} is missing`, field }];
  }
  if (!Number.isFinite(value) || value < 0 || value > 20) {
    return [{ code: 'score-out-of-range', message: `${field} must be a finite value between 0 and 20`, field, value }];
  }
  return [];
}

export function validateCoefficient(coefficient: number): ValidationIssue[] {
  if (!Number.isFinite(coefficient) || coefficient < 0) {
    return [{ code: 'coefficient-invalid', message: 'Coefficient must be a finite, non-negative number', field: 'coefficient', value: coefficient }];
  }
  if (coefficient === 0) {
    return [{ code: 'coefficient-zero', message: 'Coefficient must be greater than zero', field: 'coefficient', value: coefficient }];
  }
  return [];
}

export function validateAssessmentWeights(
  definition: SubjectDefinition,
  assessments: AssessmentScores,
): ValidationIssue[] {
  const weights = definition.assessmentWeights;
  if (!weights) return [];
  const issues: ValidationIssue[] = [];
  const entries = Object.entries(weights);
  for (const [component, weight] of entries) {
    if (!Number.isFinite(weight) || weight < 0) {
      issues.push({ code: 'assessment-weight-invalid', message: `Weight for ${component} must be finite and non-negative`, field: component, value: weight });
    }
    if (!(component in assessments)) {
      issues.push({ code: 'score-missing', message: `Assessment ${component} is missing`, field: component });
    }
  }
  for (const component of Object.keys(assessments)) {
    if (!(component in weights)) {
      issues.push({ code: 'assessment-not-configured', message: `Assessment ${component} has no configured weight`, field: component });
    }
  }
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  if (Math.abs(total - 1) > 1e-9) {
    issues.push({ code: 'assessment-weight-total-invalid', message: 'Assessment weights must sum to 1', field: 'assessmentWeights', value: total });
  }
  return issues;
}
