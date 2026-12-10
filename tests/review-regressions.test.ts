import { describe, expect, it } from 'vitest';
import { calculateSubjectAverage, calculateWeightedAverage, calculateAnnualAverage } from '../src/index.js';

describe('review regression cases', () => {
  it('treats a genuine zero score as valid, while empty subjects have no average', () => {
    expect(calculateSubjectAverage({ definition: { id: 'math', name: 'رياضيات', coefficient: 2 }, assessments: { exam: 0 } }).average).toBe(0);
    expect(calculateWeightedAverage([]).average).toBeNull();
    expect(calculateWeightedAverage([]).coefficientTotal).toBe(0);
  });
  it('uses changed coefficients immediately and does not divide by zero', () => {
    const subjects = [
      { name: 'A', average: 20, coefficient: 1 },
      { name: 'B', average: 0, coefficient: 3 },
    ];
    expect(calculateWeightedAverage(subjects).average).toBe(5);
    expect(calculateWeightedAverage(subjects.map((subject) => ({ ...subject, coefficient: 0 }))).average).toBeNull();
  });
  it('does not turn non-finite trimester values into annual results', () => {
    const annual = calculateAnnualAverage([{ trimester: 1, result: { average: Number.NaN, weightedTotal: 0, coefficientTotal: 0, includedSubjects: 0, issues: [] } }]);
    expect(annual.average).toBeNull();
    expect(annual.issues.some((issue) => issue.code === 'average-missing')).toBe(true);
  });
});
