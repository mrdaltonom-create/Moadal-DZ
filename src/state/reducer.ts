import { EMPTY_STATE, type CalculatorState, type SavedProfile, type SavedTrimester, type StateAction, type SubjectGradeValues } from './model.js';

const nowIso = (): string => new Date().toISOString();
const findProfile = (state: CalculatorState, id: string) => state.profiles.find((profile) => profile.id === id);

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
    case 'profile/upsert':
    case 'profile/sample': return replaceProfile(state, action.profile);
    case 'profile/select': return action.profileId === null || state.profiles.some((profile) => profile.id === action.profileId)
      ? { ...state, activeProfileId: action.profileId } : state;
    case 'trimester/select': return { ...state, activeTrimester: action.trimester };
    case 'profile/delete': {
      const profiles = state.profiles.filter((profile) => profile.id !== action.profileId);
      return { ...state, profiles, activeProfileId: state.activeProfileId === action.profileId ? (profiles[0]?.id ?? null) : state.activeProfileId };
    }
    case 'grade/set': {
      const profile = findProfile(state, action.profileId);
      if (!profile || !action.subjectId.trim() || !action.field.trim()) return state;
      const previous = profile.trimesters[action.trimester] ?? { grades: {}, updatedAt: nowIso() };
      const current = previous.grades[action.subjectId];
      const subjectGrades: SubjectGradeValues = typeof current === 'object' && current !== null ? current : {};
      const updated: SavedTrimester = {
        grades: { ...previous.grades, [action.subjectId]: { ...subjectGrades, [action.field]: action.value } },
        updatedAt: nowIso(),
      };
      return replaceProfile(state, { ...profile, trimesters: { ...profile.trimesters, [action.trimester]: updated } });
    }
    case 'trimester/reset': {
      const profile = findProfile(state, action.profileId);
      if (!profile) return state;
      const trimesters = { ...profile.trimesters };
      delete trimesters[action.trimester];
      return replaceProfile(state, { ...profile, trimesters });
    }
    case 'trimester/duplicate': {
      const profile = findProfile(state, action.profileId);
      const source = profile?.trimesters[action.from];
      if (!profile || !source || action.from === action.to) return state;
      const copy: SavedTrimester = { grades: { ...source.grades }, updatedAt: nowIso() };
      return replaceProfile(state, { ...profile, trimesters: { ...profile.trimesters, [action.to]: copy } });
    }
    case 'data/clear': return EMPTY_STATE;
    default: return state;
  }
}
