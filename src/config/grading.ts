import type { AppreciationBand, RoundingOptions } from '../types.js';

/** Calculation defaults are generic; configure these to match the applicable official rules. */
export const DEFAULT_ROUNDING: Required<RoundingOptions> = {
  decimalPlaces: 2,
  mode: 'half-up',
};

/** Generic 0–20 appreciation labels; callers may supply institution-specific bands. */
export const DEFAULT_APPRECIATION_BANDS: readonly AppreciationBand[] = [
  { min: 16, label: 'Excellent' },
  { min: 14, label: 'Very good' },
  { min: 12, label: 'Good' },
  { min: 10, label: 'Pass' },
  { min: 0, label: 'Needs improvement' },
];
