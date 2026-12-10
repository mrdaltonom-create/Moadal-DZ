# Moadal DZ — calculation engine

A framework-independent, strongly typed TypeScript core for school averages across Primary, Middle/BEM, and Secondary/Baccalaureate levels.

## Stack and architecture

- **TypeScript** provides compile-time contracts for subject definitions, assessment components, and calculation results.
- **Vitest** is configured for fast unit tests.
- `src/config` holds policy defaults (rounding and appreciation bands), while `src/engine` contains validation and pure calculation functions. Curriculum subjects, coefficients, assessment weights, grade, and track are supplied as data, so official changes do not require changing formulas.
- `tests` covers tier/grade/track scenarios and edge cases.

No official subject lists, coefficients, or assessment percentages are asserted here: those can vary by grade and change with ministry guidance. Provide verified curriculum data to the engine as `SubjectDefinition[]` and weights through each definition's `assessmentWeights`.

## Quick use

```ts
import { calculateSubjectAverage, calculateWeightedAverage } from './src/index.js';

const subject = calculateSubjectAverage({
  definition: {
    id: 'math',
    name: 'Mathematics',
    coefficient: 3,
    assessmentWeights: { coursework: 0.4, exam: 0.6 },
  },
  assessments: { coursework: 14, exam: 16 },
});

const term = calculateWeightedAverage([
  { name: 'Mathematics', coefficient: 3, average: subject.average },
]);
```

A supplied `averageOverride` takes precedence over component scores. Missing values and invalid inputs are returned as diagnostics rather than silently converted to zero. See `tests/` for full examples.

## Commands

- `npm install`
- `npm test`
