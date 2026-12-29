import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Clock3, FileText, PencilLine, X } from 'lucide-react';
import type { MonthlyReportStatus, ReportGrade } from '../../types/monthlyReports';

export function useReportLabels() {
  const { i18n } = useTranslation();
  const ar = i18n.language.startsWith('ar');
  const tr = (arabic: string, english: string) => ar ? arabic : english;
  const states = {
    total: { label: tr('كل التقارير', 'All reports'), Icon: FileText, color: 'bg-teal-50 text-teal-800' },
    draft: { label: tr('مسودة', 'Draft'), Icon: PencilLine, color: 'bg-amber-50 text-amber-800' },
    submitted: { label: tr('قيد المراجعة', 'In review'), Icon: Clock3, color: 'bg-indigo-50 text-indigo-700' },
    published: { label: tr('منشور', 'Published'), Icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-800' },
  };
  const grades = {
    EXCELLENT: tr('ممتاز', 'Excellent'), VERY_GOOD: tr('جيد جدًا', 'Very good'),
    GOOD: tr('جيد', 'Good'), NEEDS_FOLLOW_UP: tr('يحتاج متابعة', 'Needs follow-up'),
  };
  const grade = (value?: ReportGrade) => value && grades[value] || '—';
  const monthName = (month: number) => new Date(2020, month - 1).toLocaleString(tr('ar-EG','en-US'), { month: 'long' });
  return { tr, states, grade, monthName, dir: ar ? 'rtl' : 'ltr' };
}

export function Status({ value }: { value?: MonthlyReportStatus }) {
  const { states, tr } = useReportLabels();
  const state = value && states[value];
  if (!state) return <span className="text-sm text-slate-500">{tr('لم يُنشأ بعد','Not started')}</span>;
  return <span className={'inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold whitespace-nowrap ' + state.color}>
    <span className="h-1.5 w-1.5 rounded-full bg-current" />{state.label}
  </span>;
}

export function Avatar({ name }: { name: string }) {
  const colors = ['bg-teal-50 text-teal-800','bg-indigo-50 text-indigo-700','bg-orange-50 text-orange-800','bg-sky-50 text-sky-800'];
  return <span aria-hidden dir="auto" className={'grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-bold ' + colors[name.charCodeAt(0) % colors.length]}>
    {name.trim().split(/\s+/).slice(0,2).map(word => word[0]).join(' ').toUpperCase()}
  </span>;
}

export function ReportDialog({ name, subtitle, children, close, busy }: {
  name: string; subtitle: string; children: ReactNode; close: () => void; busy: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { dir, tr } = useReportLabels();
  useEffect(() => {
    const node = dialog.current!;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    node.showModal();
    return () => { node.close(); document.body.style.overflow = previous; };
  }, []);
  return createPortal(
    <dialog ref={dialog} dir={dir} aria-label={name} onCancel={event => { event.preventDefault(); if (!busy) close(); }}
      onClick={event => { if (!busy && event.target === dialog.current) close(); }}
      className="monthly-dialog m-auto w-[94vw] max-w-3xl max-h-[90dvh] rounded-3xl text-slate-900 shadow-2xl backdrop:bg-slate-950/45 backdrop:backdrop-blur-sm">
      <style>{`.monthly-dialog footer button{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;padding:.7rem 1rem;border-radius:.75rem;font-size:.875rem;font-weight:700;border:1px solid #e2e8f0}.monthly-dialog footer button:hover{filter:brightness(.93)}.monthly-dialog footer button:disabled{opacity:.5}.monthly-dialog textarea{display:block;width:100%;margin-top:.625rem;border-radius:.75rem;padding:.75rem;border:1px solid #cbd5e1;font-weight:400;outline-color:var(--color-primary)}@media print{.monthly-dialog{overflow:visible!important;max-height:none!important}.monthly-dialog footer{display:none!important}}`}</style>
      <article>
        <header className="sticky top-0 z-10 flex items-center gap-4 border-b border-slate-100 bg-white p-5 sm:px-7">
          <Avatar name={name} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-primary-dark">{subtitle}</p>
            <h2 className="mt-1 break-words text-xl font-bold"><bdi>{name}</bdi></h2>
          </div>
          <button aria-label={tr('إغلاق','Close')} disabled={busy} onClick={close} className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 print:hidden"><X size={19}/></button>
        </header>
        {children}
      </article>
    </dialog>, document.body);
}
