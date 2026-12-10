import { EMPTY_STATE, type CalculatorState, type GradeValues, type SavedProfile, type SavedTrimester, type StateAction } from './model.js';

const nowIso = (): string => new Date().toISOString();

function activeProfile(state: CalculatorState, id: string): SavedProfile | undefined {
  return state.profiles.find((profile) => profile.id === id);
}

function replaceProfile(state: CalculatorState, next: SavedProfile): CalculatorState {
  const exists = state.profiles.some((profile) => profile.id === next.id);
  return {
    ...state,
    profiles: exists ? state.profiles.map((profile) => profile.id === next.id ? next : profile) : [...state.profiles, next],
    activeProfileId: next.id,
  };
}

export function calculatorReducer(state: CalculatorState, action: StateAction): CalculatorState {
  switch (action.type) {
    case 'profile/upsert': return replaceProfile(state, action.profile);
    case 'profile/select': return state.profiles.some((profile) => profile.id === action.profileId) || action.profileId === null ? { ...state, activeProfileId: action.profileId } : state;
    case 'trimester/select': return { ...state, activeTrimester: action.trimester };
    case 'profile/delete': {
      const profiles = state.profiles.filter((profile) => profile.id !== action.profileId);
      return { ...state, profiles, activeProfileId: state.activeProfileId === action.profileId ? (profiles[0]?.id ?? null) : state.activeProfileId };
    }
    case 'grade/set': {
      const profile = activeProfile(state, action.profileId);
      if (!profile) return state;
      const previous = profile.trimesters[action.trimester] ?? { grades: {}, updatedAt: nowIso() };
      const nextTrimester: SavedTrimester = {
        ...previous,
        grades: { ...previous.grades, [action.subjectId]: { ...((previous.grades[action.subjectId] as Record<string, number | string | null> | undefined) ?? {}), [action.field]: action.value } as unknown as number | string | null },
        updatedAt: nowIso(),
      };
      // Grades are commonly nested assessment maps; normalize the top-level value to a record.
      const grades = { ...previous.grades, [action.subjectId]: { ...((previous.grades[action.subjectId] as unknown as GradeValues | undefined) ?? {}), [action.field]: action.value } } as unknown as GradeValues;
      return replaceProfile(state, { ...profile, trimesters: { ...profile.trimesters, [action.trimester]: { ...nextTrimester, grades } } });
    }
    case 'trimester/reset': {
      const profile = activeProfile(state, action.profileId);
      if (!profile) return state;
      const trimesters = { ...profile.trimesters };
      delete trimesters[action.trimester];
      return replaceProfile(state, { ...profile, trimesters });
    }
    case 'trimester/duplicate': {
      const profile = activeProfile(state, action.profileId);
      const source = profile?.trimesters[action.from];
      if (!profile || !source) return state;
      const copy: SavedTrimester = { grades: structuredCloneSafe(source.grades), updatedAt: nowIso() };
      return replaceProfile(state, { ...profile, trimesters: { ...profile.trimesters, [action.to]: copy } });
    }
    case 'profile/sample': return replaceProfile(state, action.profile);
    case 'data/clear': return EMPTY_STATE;
    default: return state;
  }
}

function structuredCloneSafe<T>(value: T): T {
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value)) as T;
}
