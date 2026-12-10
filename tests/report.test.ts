import { describe, expect, it } from 'vitest';
import { renderShareCardSvg } from '../src/exports/report.js';

describe('shareable Arabic summary report', () => {
  it('creates an RTL SVG card with safely escaped user content and trimester values', () => {
    const svg = renderShareCardSvg({
      title: '<نتيجتي>', studentName: 'أحمد & سارة', average: 15.25, mention: 'جيد جداً', status: 'ناجح', annualAverage: 14.5,
      trimesterAverages: [
        { trimester: 1, result: { average: 14, weightedTotal: 28, coefficientTotal: 2, includedSubjects: 1, issues: [] } },
        { trimester: 2, result: { average: 15, weightedTotal: 30, coefficientTotal: 2, includedSubjects: 1, issues: [] } },
      ],
    });
    expect(svg).toContain('direction="rtl"');
    expect(svg).toContain('&lt;نتيجتي&gt;');
    expect(svg).toContain('أحمد &amp; سارة');
    expect(svg).toContain('14.00 / 20');
    expect(svg).toContain('المعدل السنوي: 14.50 / 20');
  });
});
