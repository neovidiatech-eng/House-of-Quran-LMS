import ReportPrint from './MonthlyReportPrint';
import { useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Award, Check, Download, Home, RefreshCw, Send, Sparkles, Target, Undo2 } from 'lucide-react';
import type { MonthlyReport, MonthlyReportReviewAction } from '../../types/monthlyReports';
import { acknowledgeMonthlyReport, refreshMonthlyReport, reviewMonthlyReport, submitMonthlyReport, updateMonthlyReport } from '../../services/monthlyReportsService';
import type { MonthlyReportDraftPayload } from '../../services/monthlyReportsService';
import { ReportDialog, Status, useReportLabels } from './monthlyReportUI';

type Action = MonthlyReportReviewAction | 'save' | 'refresh' | 'submit' | 'acknowledge';
const lines = (text: string) => text.split('\n').map(line => line.trim()).filter(Boolean);

export default function MonthlyReportDetailsModal({ report, role, close, changed }: {
  report: MonthlyReport; role: string; close: () => void; changed: () => void;
}) {
  const { tr, monthName, grade } = useReportLabels();
  const editable = role === 'teacher' && report.status === 'draft';
  const review = ['moderator','supervisor','admin','super_admin'].includes(role) && report.status === 'submitted';
  const quality = role === 'moderator' || role === 'supervisor';
  const published = report.status === 'published';
  const acknowledge = published && role === 'parent' && !report.parentAcknowledgedAt;
  const [notes, setNotes] = useState('');
  const reportPrintRef = useRef<HTMLElement>(null);
  const [draft, setDraft] = useState({
    strengths: report.strengths?.join('\n') ?? '',
    homeRecommendations: report.homeRecommendations?.join('\n') ?? '',
    newMemorization: report.nextMonthPlan?.newMemorization ?? '',
    revision: report.nextMonthPlan?.revision ?? '',
    noorAlBayan: report.nextMonthPlan?.noorAlBayan ?? '',
    audioRecitation: report.nextMonthPlan?.audioRecitation ?? '',
    goal: report.nextMonthPlan?.goal ?? '',
  });
  const sections = [
    { key: 'strengths', title: tr('نقاط القوة','Strengths'), Icon: Sparkles, color: 'bg-teal-50 text-teal-800' },
    { key: 'homeRecommendations', title: tr('توصيات للمنزل','Home recommendations'), Icon: Home, color: 'bg-indigo-50 text-indigo-700' },
  ] as const;
  const planFields = [
    ['newMemorization',tr('الحفظ الجديد','New memorization')], ['revision',tr('المراجعة','Revision')],
    ['noorAlBayan',tr('نور البيان','Noor Al Bayan')], ['audioRecitation',tr('التسميع الصوتي','Audio recitation')],
    ['goal',tr('الهدف','Goal')],
  ] as const;
  const plan = planFields.filter(([key]) => report.nextMonthPlan?.[key]);
  const mutation = useMutation({
    mutationFn: async (action: Action) => {
      const id = report.id;
      if (editable) {
        const changes: Partial<MonthlyReportDraftPayload> = Object.fromEntries(sections.filter(({ key }) => draft[key] !== (report[key]?.join('\n') ?? ''))
          .map(({ key }) => [key, lines(draft[key])]));
        const nextMonthPlan = Object.fromEntries(planFields
          .filter(([key]) => draft[key] !== (report.nextMonthPlan?.[key] ?? ''))
          .map(([key]) => [key, draft[key].trim()]));
        if (Object.keys(nextMonthPlan).length) {
          changes.nextMonthPlan = { ...report.nextMonthPlan, ...nextMonthPlan };
        }
        if (Object.keys(changes).length) await updateMonthlyReport(id, changes);
        if (action === 'submit') await submitMonthlyReport(id);
        if (action === 'refresh') await refreshMonthlyReport(id);
      } else if (action === 'acknowledge') {
        await acknowledgeMonthlyReport(id, notes.trim() || undefined);
      } else if (review) {
        if (action === 'return') {
          await reviewMonthlyReport(id, { action, revisionNotes: notes.trim() });
        } else if (action === 'approve' || action === 'publish') {
          await reviewMonthlyReport(id, { action, [quality ? 'qualityNotes' : 'adminNotes']: notes.trim() || undefined });
        }
      }
    },
    onSuccess: changed,
  });
  const busy = mutation.isPending;
  const run = mutation.mutate;
  const primary = 'bg-primary-dark text-white';
  const name = report.student?.user?.name || report.studentName || tr('تقرير الطالب','Student report');
  const subtitle = tr('التقرير الشهري','Monthly report') + ' · ' + monthName(report.month) + ' ' + report.year;
  const downloadPdf = async () => {
    const element = reportPrintRef.current;
    if (!element) return;
    const exportElement = element.cloneNode(true) as HTMLElement;
    exportElement.classList.add('pdf-export');
    Object.assign(exportElement.style, {
      display: 'block',
      position: 'fixed',
      top: '0',
      left: '0',
      zIndex: '2147483647',
      width: '794px',
      minHeight: '1123px',
      boxSizing: 'border-box',
      padding: '48px',
      backgroundColor: '#ffffff',
    });
    document.body.appendChild(exportElement);
    const safeName = (name || 'student').trim().replace(/[^\p{L}\p{N}-]+/gu, '-');
    const filename = `monthly-report-${safeName}-${report.year}-${String(report.month).padStart(2, '0')}.pdf`;
    try {
      await document.fonts.ready;
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      await Promise.all(Array.from(exportElement.querySelectorAll('img'), image => image.decode().catch(() => undefined)));
      const canvas = await html2canvas(exportElement, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        scrollX: 0,
        scrollY: 0,
      });
      const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const image = canvas.toDataURL('image/jpeg', 0.98);
      const imageHeight = canvas.height * pageWidth / canvas.width;
      let remainingHeight = imageHeight;
      let imageTop = 0;
      pdf.addImage(image, 'JPEG', 0, imageTop, pageWidth, imageHeight);
      remainingHeight -= pageHeight;
      while (remainingHeight > 0) {
        imageTop -= pageHeight;
        pdf.addPage();
        pdf.addImage(image, 'JPEG', 0, imageTop, pageWidth, imageHeight);
        remainingHeight -= pageHeight;
      }
      pdf.save(filename);
    } finally {
      exportElement.remove();
    }
  };

  return <ReportDialog name={name} subtitle={subtitle} close={close} busy={busy}>
    {published && <ReportPrint report={report} paperRef={reportPrintRef} />}
    <div className="space-y-5 p-5 sm:p-7">
      <dl className="grid grid-cols-2 gap-4 rounded-2xl bg-slate-50 p-5 text-sm sm:grid-cols-3">
        <div className="col-span-2 sm:col-span-1">
          <dt className="mb-2 text-slate-500">{tr('المعلم','Teacher')}</dt>
          <dd className="break-words font-bold"><bdi>{report.teacher?.user?.name || '—'}</bdi></dd>
        </div>
        <div><dt className="mb-2 text-slate-500">{tr('التقدير العام','Overall grade')}</dt>
          <dd className="flex items-center gap-2 font-bold"><Award size={18} className="text-primary-dark"/>{grade(report.overallGrade)}</dd>
        </div>
        <div><dt className="mb-2 text-slate-500">{tr('الحالة','Status')}</dt><dd><Status value={report.status}/></dd></div>
      </dl>
      {report.status === 'draft' && report.revisionNotes && <p className="rounded-xl bg-amber-50 p-4 text-amber-900" dir="auto">{report.revisionNotes}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {sections.map(({ key, title, Icon, color }) => <section key={key} className="rounded-2xl border border-slate-200 p-4">
          <h3 className="flex items-center gap-2 font-bold"><span className={'rounded-xl p-2 ' + color}><Icon size={18}/></span>{title}</h3>
          {editable ? <textarea rows={4} dir="auto" aria-label={title} value={draft[key]} disabled={busy}
            placeholder={tr('اكتب كل نقطة في سطر','One item per line')} onChange={e => setDraft({ ...draft, [key]: e.target.value })}/> :
            <ul className="mt-3 space-y-2 text-sm leading-7 text-slate-700">
              {report[key]?.length ? report[key]?.map((line, i) =>
                <li key={i} dir="auto" className="list-inside list-disc break-words marker:text-primary">{line}</li>) :
                <li className="text-slate-500">{tr('لم يُضف شيء بعد','No entries yet')}</li>}
            </ul>}
        </section>)}
      </div>
      {(editable || plan.length > 0) && <section>
        <h3 className="mb-3 flex items-center gap-2 font-bold"><Target size={19} className="text-primary-dark"/>{tr('خطة الشهر القادم','Next month’s plan')}</h3>
        {editable ? <div className="grid gap-3 rounded-xl border p-4 sm:grid-cols-2">
          {planFields.map(([key, label]) => <label key={key} className="block text-sm font-semibold text-slate-600">
            {label}
            <textarea rows={2} dir="auto" aria-label={label} value={draft[key]} disabled={busy}
              maxLength={500} onChange={e => setDraft({ ...draft, [key]: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal text-slate-900 focus:ring-2 focus:ring-primary" />
          </label>)}
        </div> : <dl className="divide-y rounded-xl border px-4 text-sm">{plan.map(([key,label]) =>
          <div key={key} className="grid gap-2 py-3 sm:grid-cols-[10rem_1fr]"><dt className="text-slate-500">{label}</dt>
            <dd dir="auto" className="break-words">{report.nextMonthPlan?.[key]}</dd></div>)}</dl>}
      </section>}
      {[[tr('ملاحظات المشرف','Supervisor notes'), report.qualityNotes], [tr('ملاحظات الإدارة','Admin notes'), report.adminNotes],
        [tr('ملاحظات ولي الأمر','Parent notes'),report.parentNotes]].map(([label, value]) => value &&
        <section key={label} className="text-sm"><h3 className="mb-2 font-bold">{label}</h3><p dir="auto" className="whitespace-pre-wrap break-words">{value}</p></section>)}
      {report.parentAcknowledgedAt && <p className="text-sm text-primary-dark">{tr('اطّلع ولي الأمر بتاريخ','Parent acknowledged on')} {new Date(report.parentAcknowledgedAt).toLocaleDateString(tr('ar-EG','en-US'))}</p>}
      {(review || acknowledge) && <label className="block text-sm font-bold print:hidden">
        {acknowledge ? tr('ملاحظتك للمعلم (اختياري)','Your note (optional)') :
          quality ? tr('ملاحظات المشرف','Supervisor notes') : tr('ملاحظات الإدارة','Admin notes')}
        <textarea dir="auto" value={notes} disabled={busy} rows={3} onChange={e => setNotes(e.target.value)}
          placeholder={review ? tr('عند الإرجاع، وضّح المطلوب تعديله','When returning a report, describe the changes needed') : ''}/>
      </label>}
    </div>
    <footer className="sticky bottom-0 flex flex-wrap justify-end gap-2 border-t bg-white px-5 py-4 print:hidden">
      <button disabled={busy} onClick={close}>{tr('إغلاق','Close')}</button>
      {editable && <>
        <button disabled={busy} onClick={() => run('refresh')}><RefreshCw size={16}/>{tr('تحديث الحصص','Refresh sessions')}</button>
        <button disabled={busy} onClick={() => run('save')}>{tr('حفظ المسودة','Save draft')}</button>
        <button disabled={busy} className={primary} onClick={() => run('submit')}><Send size={16}/>{tr('إرسال للمراجعة','Submit for review')}</button>
      </>}
      {review && <>
        <button disabled={busy || !notes.trim()} className="text-rose-700" onClick={() => run('return')}><Undo2 size={16}/>{tr('إرجاع للمعلم','Return to teacher')}</button>
        <button disabled={busy} onClick={() => run('approve')}><Check size={16}/>{tr('اعتماد','Approve')}</button>
        <button disabled={busy} className={primary} onClick={() => run('publish')}>{tr('اعتماد ونشر','Approve & publish')}</button>
      </>}
      {published && <button onClick={() => void downloadPdf()}><Download size={16}/>{tr('تحميل PDF','Download PDF')}</button>}
      {acknowledge && <button disabled={busy} className={primary} onClick={() => run('acknowledge')}>{tr('تأكيد الاطلاع','Acknowledge')}</button>}
    </footer>
  </ReportDialog>;
}
