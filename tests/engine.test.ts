import { describe, expect, it } from 'vitest';
import { calculateAnnualAverage, calculateSubjectAverage, calculateTrimesterAverage, calculateWeightedAverage, estimateExamReadiness, getAppreciation, getPassStatus, roundScore } from '../src/index.js';

const weightedSubject = (name: string, average: number | null, coefficient: number) => ({ name, average, coefficient });

describe('subject calculations', () => {
  it('calculates primary-style mean of provided graded components', () => {
    const result = calculateSubjectAverage({
      definition: { id: 'reading', name: 'Reading', coefficient: 2 },
      assessments: { oral: 15, written: 17, exam: 16 },
    });
    expect(result.average).toBe(16);
    expect(result.source).toBe('assessments');
  });

  it('calculates weighted middle-school components', () => {
    const result = calculateSubjectAverage({
      definition: { id: 'science', name: 'Science', coefficient: 2, assessmentWeights: { continuous: 0.2, homeworkTests: 0.3, exam: 0.5 } },
      assessments: { continuous: 14, homeworkTests: 16, exam: 18 },
    });
    expect(result.average).toBe(16.4);
  });

  it('supports direct averages overriding component scores', () => {
    const result = calculateSubjectAverage({
      definition: { id: 'arabic', name: 'Arabic', coefficient: 3, assessmentWeights: { coursework: 0.4, exam: 0.6 } },
      assessments: { coursework: 4, exam: 2 },
      averageOverride: 15.257,
    });
    expect(result.average).toBe(15.26);
    expect(result.source).toBe('override');
  });

  it('supports different secondary grades and tracks through supplied curriculum data', () => {
    const firstYear = calculateWeightedAverage([
      weightedSubject('Math — Experimental Sciences', 15, 5),
      weightedSubject('Natural Sciences', 17, 6),
    ]);
    const thirdYearMathTechnique = calculateWeightedAverage([
      weightedSubject('Math — Math-Technique', 14, 7),
      weightedSubject('Technology', 18, 8),
    ]);
    expect(firstYear.average).toBeCloseTo(16.09, 2);
    expect(thirdYearMathTechnique.average).toBeCloseTo(16.13, 2);
  });

  it('returns null and reports out-of-range or missing scores', () => {
    const outOfRange = calculateSubjectAverage({ definition: { id: 'math', name: 'Math', coefficient: 2 }, assessments: { test: 21 } });
    const missing = calculateSubjectAverage({ definition: { id: 'physics', name: 'Physics', coefficient: 2 }, assessments: { exam: undefined } });
    expect(outOfRange.average).toBeNull();
    expect(outOfRange.issues.some((issue) => issue.code === 'score-out-of-range')).toBe(true);
    expect(missing.average).toBeNull();
    expect(missing.issues.some((issue) => issue.code === 'score-missing')).toBe(true);
  });

  it('flags zero coefficients and invalid assessment weights', () => {
    const zero = calculateWeightedAverage([weightedSubject('Art', 13, 0)]);
    const badWeights = calculateSubjectAverage({
      definition: { id: 'physics', name: 'Physics', coefficient: 2, assessmentWeights: { coursework: 0.5, exam: 0.4 } },
      assessments: { coursework: 12, exam: 14 },
    });
    expect(zero.average).toBeNull();
    expect(zero.issues.some((issue) => issue.code === 'coefficient-zero')).toBe(true);
    expect(badWeights.average).toBeNull();
    expect(badWeights.issues.some((issue) => issue.code === 'assessment-weight-total-invalid')).toBe(true);
  });
});

describe('term/year calculations and indicators', () => {
  it('calculates coefficient-weighted term averages and annual averages', () => {
    const t1 = calculateTrimesterAverage({ trimester: 1, subjects: [weightedSubject('Math', 15, 3), weightedSubject('Arabic', 12, 2)] });
    const t2 = calculateTrimesterAverage({ trimester: 2, subjects: [weightedSubject('Math', 17, 3), weightedSubject('Arabic', 13, 2)] });
    const annual = calculateAnnualAverage([t1, t2]);
    expect(t1.result.average).toBe(13.8);
    expect(annual.average).toBe(15);
  });

  it('supports configurable rounding, appreciation, pass status, and exam readiness', () => {
    expect(roundScore(12.345, { decimalPlaces: 2, mode: 'half-up' })).toBe(12.35);
    expect(roundScore(12.349, { decimalPlaces: 1, mode: 'floor' })).toBe(12.3);
    expect(getAppreciation(16)).toBe('Excellent');
    expect(getPassStatus(9.99)).toBe('needs-improvement');
    expect(estimateExamReadiness({ currentAverage: 12, examWeight: 0.5, targetAverage: 14 })?.requiredExamScore).toBe(16);
    expect(estimateExamReadiness({ currentAverage: 5, examWeight: 0.2, targetAverage: 14 })?.attainable).toBe(false);
  });
});
