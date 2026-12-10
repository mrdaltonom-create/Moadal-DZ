export type EducationLevel = 'primary' | 'middle' | 'secondary';
export type AssessmentScores = Readonly<Record<string, number | undefined>>;
export type RoundingMode = 'half-up' | 'floor' | 'ceil' | 'trunc';

export interface RoundingOptions {
  readonly decimalPlaces?: number;
  readonly mode?: RoundingMode;
}

export interface SubjectDefinition {
  readonly id: string;
  readonly name: string;
  readonly coefficient: number;
  /** Optional normalized weights; when provided, weights must sum to 1. */
  readonly assessmentWeights?: Readonly<Record<string, number>>;
}

export interface SubjectInput {
  readonly definition: SubjectDefinition;
  readonly assessments?: AssessmentScores;
  /** Use for a user-entered pre-calculated average; takes precedence over assessments. */
  readonly averageOverride?: number;
}

export type ValidationCode =
  | 'score-missing'
  | 'score-out-of-range'
  | 'coefficient-zero'
  | 'coefficient-invalid'
  | 'assessment-weight-invalid'
  | 'assessment-weight-total-invalid'
  | 'assessment-not-configured'
  | 'average-missing';

export interface ValidationIssue {
  readonly code: ValidationCode;
  readonly message: string;
  readonly field?: string;
  readonly value?: number;
}

export interface SubjectCalculation {
  readonly subjectId: string;
  readonly average: number | null;
  readonly coefficient: number;
  readonly source: 'override' | 'assessments' | 'missing';
  readonly issues: readonly ValidationIssue[];
}

export interface WeightedSubject {
  readonly name: string;
  readonly coefficient: number;
  readonly average: number | null | undefined;
}

export interface WeightedAverageResult {
  readonly average: number | null;
  readonly weightedTotal: number;
  readonly coefficientTotal: number;
  readonly includedSubjects: number;
  readonly issues: readonly ValidationIssue[];
}

export interface TrimesterInput {
  readonly trimester: 1 | 2 | 3;
  readonly subjects: readonly WeightedSubject[];
}

export interface TrimesterAverage {
  readonly trimester: 1 | 2 | 3;
  readonly result: WeightedAverageResult;
}

export interface AnnualAverageResult {
  readonly average: number | null;
  readonly trimesterResults: readonly TrimesterAverage[];
  readonly issues: readonly ValidationIssue[];
}

export interface AppreciationBand {
  readonly min: number;
  readonly label: string;
}

export interface ExamReadinessInput {
  /** Current average before the target exam. */
  readonly currentAverage: number;
  /** Fraction of final result represented by the exam, between 0 and 1. */
  readonly examWeight: number;
  readonly targetAverage?: number;
}

export interface ExamReadinessResult {
  readonly requiredExamScore: number;
  readonly targetAverage: number;
  readonly attainable: boolean;
  readonly label: string;
}
