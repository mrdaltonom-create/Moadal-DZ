import type { TrimesterAverage, WeightedAverageResult } from '../types.js';
import { getPassStatus } from '../engine/labels.js';
import { getAppreciation } from '../engine/labels.js';
import { calculateAnnualAverage } from '../engine/averages.js';
import { roundScore } from '../engine/rounding.js';
import { renderShareCardSvg } from '../exports/report.js';

export interface ResultsSummaryData {
  readonly title?: string;
  readonly studentName?: string;
  readonly selected: WeightedAverageResult;
  readonly trimesters: readonly TrimesterAverage[];
  readonly selectedLabel?: string;
}

const arabicBands = [
  { min: 16, label: 'ممتاز' },
  { min: 14, label: 'جيد جداً' },
  { min: 12, label: 'جيد' },
  { min: 10, label: 'مقبول' },
  { min: 0, label: 'يحتاج إلى تحسين' },
] as const;

const formatScore = (score: number | null): string => score === null ? '—' : `${score.toFixed(2)} / 20`;

/** Creates a live, accessible RTL summary panel. Call again when calculator data changes. */
export function renderResultsSummary(data: ResultsSummaryData, root: HTMLElement): void {
  const annual = calculateAnnualAverage(data.trimesters);
  const average = data.selected.average;
  const mention = average === null ? 'بانتظار إدخال الدرجات' : getAppreciation(average, arabicBands) ?? '—';
  const status = average === null ? 'غير مكتمل' : getPassStatus(average) === 'pass' ? 'ناجح' : 'يحتاج إلى دعم';
  const statusClass = average !== null && getPassStatus(average) === 'pass' ? 'is-pass' : 'is-attention';
  const label = data.selectedLabel ?? 'المعدل الحالي';
  const trimesterCards = ([1, 2, 3] as const).map((term) => {
    const result = data.trimesters.find((item) => item.trimester === term)?.result;
    return `<article class="gpa-term-card"><span>الفصل ${['الأول', 'الثاني', 'الثالث'][term - 1]}</span><strong>${formatScore(result?.average ?? null)}</strong></article>`;
  }).join('');

  root.innerHTML = `
    <section class="gpa-summary" dir="rtl" lang="ar" aria-labelledby="gpa-summary-title">
      <header class="gpa-summary__header">
        <div><p class="gpa-eyebrow">ملخص النتائج</p><h2 id="gpa-summary-title">${escapeHtml(data.title ?? 'نتيجتك الدراسية')}</h2>
          ${data.studentName ? `<p class="gpa-student">${escapeHtml(data.studentName)}</p>` : ''}</div>
        <span class="gpa-status ${statusClass}" role="status">${status}</span>
      </header>
      <div class="gpa-hero"><span>${escapeHtml(label)}</span><strong>${formatScore(average)}</strong><span class="gpa-mention">التقدير: ${mention}</span></div>
      <dl class="gpa-metrics">
        <div><dt>مجموع النقاط الموزونة</dt><dd>${roundScore(data.selected.weightedTotal).toFixed(2)}</dd></div>
        <div><dt>مجموع المعاملات</dt><dd>${data.selected.coefficientTotal}</dd></div>
        <div><dt>المواد المحتسبة</dt><dd>${data.selected.includedSubjects}</dd></div>
        <div><dt>المعدل السنوي</dt><dd>${formatScore(annual.average)}</dd></div>
      </dl>
      <section class="gpa-comparison" aria-labelledby="gpa-comparison-title">
        <h3 id="gpa-comparison-title">مقارنة الفصول</h3><div class="gpa-term-grid">${trimesterCards}</div>
      </section>
      ${data.selected.issues.length ? `<p class="gpa-note" role="note">توجد ${data.selected.issues.length} ملاحظة على البيانات؛ راجع الدرجات الناقصة أو غير الصحيحة.</p>` : ''}
      <div class="gpa-actions"><button type="button" data-action="print">طباعة / حفظ PDF</button><button type="button" data-action="share">مشاركة الملخص</button></div>
    </section>`;

  root.querySelector<HTMLButtonElement>('[data-action="print"]')?.addEventListener('click', () => window.print());
  root.querySelector<HTMLButtonElement>('[data-action="share"]')?.addEventListener('click', async (event) => {
    const button = event.currentTarget as HTMLButtonElement;
    const svg = renderShareCardSvg({
      title: data.title ?? 'نتيجتك الدراسية',
      studentName: data.studentName,
      average,
      mention,
      status,
      annualAverage: annual.average,
      trimesterAverages: data.trimesters,
    });
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const file = new File([blob], 'moadal-dz-results.svg', { type: 'image/svg+xml' });
    try {
      if (navigator.canShare?.({ files: [file] }) && navigator.share) {
        await navigator.share({ title: 'ملخص المعدل الدراسي', text: 'ملخص النتائج الدراسية', files: [file] });
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'moadal-dz-results.svg';
        link.click();
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      button.textContent = 'تعذر المشاركة — حاول التنزيل';
    }
  });
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char);
}
