import type { RoundingOptions } from '../types.js';
import { DEFAULT_ROUNDING } from '../config/grading.js';

export function roundScore(value: number, options: RoundingOptions = {}): number {
  const decimalPlaces = options.decimalPlaces ?? DEFAULT_ROUNDING.decimalPlaces;
  const mode = options.mode ?? DEFAULT_ROUNDING.mode;
  if (!Number.isInteger(decimalPlaces) || decimalPlaces < 0 || decimalPlaces > 10) {
    throw new RangeError('decimalPlaces must be an integer between 0 and 10');
  }
  const factor = 10 ** decimalPlaces;
  const scaled = value * factor;
  let rounded: number;
  switch (mode) {
    case 'half-up': rounded = Math.sign(scaled) * Math.round(Math.abs(scaled) + Number.EPSILON); break;
    case 'floor': rounded = Math.floor(scaled); break;
    case 'ceil': rounded = Math.ceil(scaled); break;
    case 'trunc': rounded = Math.trunc(scaled); break;
  }
  return rounded / factor;
}
