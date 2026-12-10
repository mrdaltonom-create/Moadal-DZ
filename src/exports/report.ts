import type { TrimesterAverage } from '../types.js';

export interface ShareCardData {
  readonly title: string;
  readonly studentName?: string;
  readonly average: number | null;
  readonly mention: string;
  readonly status: string;
  readonly annualAverage: number | null;
  readonly trimesterAverages: readonly TrimesterAverage[];
}

/** Produces a standalone RTL SVG that browsers can save, print, or share. All text is escaped. */
export function renderShareCardSvg(data: ShareCardData): string {
  const term = (n: 1 | 2 | 3, label: string) => {
    const score = data.trimesterAverages.find((item) => item.trimester === n)?.result.average;
    return `<text x="${680 - (n - 1) * 210}" y="500" text-anchor="middle" class="term-label">الفصل ${label}</text><text x="${680 - (n - 1) * 210}" y="550" text-anchor="middle" class="term-score">${score === null || score === undefined ? '—' : score.toFixed(2) + ' / 20'}</text>`;
  };
  const average = data.average === null ? '—' : `${data.average.toFixed(2)} / 20`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="680" viewBox="0 0 900 680" role="img" aria-label="ملخص المعدل الدراسي" direction="rtl">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0f766e"/><stop offset="1" stop-color="#164e63"/></linearGradient></defs>
  <rect width="900" height="680" rx="36" fill="#f0fdfa"/><rect width="900" height="260" rx="36" fill="url(#bg)"/><rect y="220" width="900" height="45" fill="url(#bg)"/>
  <g font-family="Arial, sans-serif" direction="rtl" text-anchor="middle" fill="#fff"><text x="450" y="72" font-size="25">${escapeXml(data.title)}</text>${data.studentName ? `<text x="450" y="115" font-size="20">${escapeXml(data.studentName)}</text>` : ''}<text x="450" y="185" font-size="58" font-weight="700">${average}</text><text x="450" y="225" font-size="19">${escapeXml(data.mention)} · ${escapeXml(data.status)}</text></g>
  <g font-family="Arial, sans-serif" fill="#134e4a">${term(1, 'الأول')}${term(2, 'الثاني')}${term(3, 'الثالث')}</g>
  <text x="450" y="610" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" fill="#134e4a">المعدل السنوي: ${data.annualAverage === null ? '—' : data.annualAverage.toFixed(2) + ' / 20'}</text>
  <text x="450" y="650" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" fill="#64748b">Moadal DZ</text></svg>`;
}

function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char] ?? char);
}
