export type GradeValue = number | string | null;
export type SubjectGradeValues = Readonly<Record<string, GradeValue>>;
export type GradeValues = Readonly<Record<string, SubjectGradeValues | GradeValue>>;

export const STORAGE_SCHEMA_VERSION = 1 as const;
export const DEFAULT_STORAGE_KEY = 'moadal-dz:state';
export type TrimesterNumber = 1 | 2 | 3;

export interface SavedTrimester {
  readonly grades: GradeValues;
  readonly updatedAt: string;
}
export interface SavedProfile {
  readonly id: string;
  readonly name: string;
  readonly tier: 'primary' | 'middle' | 'secondary';
  readonly grade: string;
  readonly track?: string;
  readonly trimesters: Readonly<Partial<Record<TrimesterNumber, SavedTrimester>>>;
}
export interface CalculatorState {
  readonly profiles: readonly SavedProfile[];
  readonly activeProfileId: string | null;
  readonly activeTrimester: TrimesterNumber;
}
export interface PersistedEnvelope {
  readonly schemaVersion: number;
  readonly savedAt: string;
  readonly state: CalculatorState;
}
export const EMPTY_STATE: CalculatorState = { profiles: [], activeProfileId: null, activeTrimester: 1 };

export type StateAction =
  | { readonly type: 'profile/upsert'; readonly profile: SavedProfile }
  | { readonly type: 'profile/select'; readonly profileId: string | null }
  | { readonly type: 'profile/delete'; readonly profileId: string }
  | { readonly type: 'trimester/select'; readonly trimester: TrimesterNumber }
  | { readonly type: 'grade/set'; readonly profileId: string; readonly trimester: TrimesterNumber; readonly subjectId: string; readonly field: string; readonly value: GradeValue }
  | { readonly type: 'trimester/reset'; readonly profileId: string; readonly trimester: TrimesterNumber }
  | { readonly type: 'trimester/duplicate'; readonly profileId: string; readonly from: TrimesterNumber; readonly to: TrimesterNumber }
  | { readonly type: 'profile/sample'; readonly profile: SavedProfile }
  | { readonly type: 'data/clear' };
