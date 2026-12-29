import { createPortal } from 'react-dom';
import type { RefObject } from 'react';
import { useSettings } from '../../contexts/SettingsContext';
import type { MonthlyReport } from '../../types/monthlyReports';
import { useReportLabels } from './monthlyReportUI';

export default function ReportPrint({ report: r, paperRef }: { report: MonthlyReport; paperRef?: RefObject<HTMLElement> }) {
  const { settings } = useSettings();
  const { tr, grade, monthName, dir } = useReportLabels();
  const rows = r.sessionsData ?? [];
  const teacher = r.teacher?.user?.name || r.teacherName;
  const date = (value?: string) => {
    if (!value || isNaN(Date.parse(value))) return '—';
    return new Date(value).toLocaleDateString('en-GB', { timeZone: 'UTC' });
  };
  const ratings = [
    [tr('الالتزام بالكاميرا','Camera use'), r.cameraCommitment],
    [tr('جودة الصوت والاتصال','Audio & connection'), r.audioConnectionQuality],
    [tr('التفاعل مع المعلم','Teacher interaction'), r.teacherInteraction],
    [tr('إتقان التجويد','Tajweed mastery'), r.tajweedMastery],
  ];
  const plan = r.nextMonthPlan;
  const notes = [
    [tr('نقاط القوة','Strengths'), r.strengths?.join('\n')],
    [tr('المتابعة المنزلية','Home practice'), r.homeRecommendations?.join('\n')],
  ];
  const goals = [
    [tr('الهدف','Goal'), plan?.goal],
    [tr('الحفظ الجديد','New memorization'), plan?.newMemorization],
    [tr('المراجعة','Revision'), plan?.revision],
    [tr('نور البيان','Noor Al Bayan'), plan?.noorAlBayan],
    [tr('التسميع الصوتي','Audio recitation'), plan?.audioRecitation],
  ];
  const comments = [
    [tr('مشرف الجودة','Quality supervisor'), r.qualityNotes],
    [tr('الإدارة','Administration'), r.adminNotes],
    [tr('ولي الأمر','Parent'), r.parentNotes],
  ];
  const approvals = [
    [tr('إعداد المعلم','Prepared by'), teacher, r.submittedAt],
    [tr('اعتماد الجودة','Quality approval'), r.qualitySupervisor?.name, r.qualityApprovedAt],
    [tr('اعتماد الإدارة','Admin approval'), r.adminApprovedBy?.name, r.adminApprovedAt],
    [tr('اطلاع ولي الأمر','Parent review'), r.parentAcknowledgedBy?.name, r.parentAcknowledgedAt],
  ];
  const section = (title: string, entries: (string | undefined)[][]) => {
    const filled = entries.filter(([, value]) => value?.trim());
    return filled.length > 0 && <section>
      <h2>{title}</h2>
      {filled.map(([label, value]) => <div className="mp-line" key={label}>
        <strong>{label}</strong><div dir="auto">{value}</div>
      </div>)}
    </section>;
  };

  return createPortal(<article ref={paperRef} className="monthly-paper" dir={dir} lang={tr('ar','en')}>
    <style>{`@page monthly-report{size:A4 portrait;margin:14mm 13mm 17mm}@media print{body:has(> .monthly-paper)>:not(.monthly-paper){display:none!important}html:has(.monthly-paper),body:has(> .monthly-paper){overflow:visible!important;height:auto!important;display:block!important;margin:0;padding:0!important;background:#fff}.monthly-paper{page:monthly-report;display:block;color:#182e38;font:10.5pt/1.5 Arial,sans-serif;overflow-wrap:anywhere;print-color-adjust:exact;-webkit-print-color-adjust:exact}.monthly-paper header{display:flex;align-items:center;gap:4mm;padding-bottom:4mm;border-bottom:2pt solid #12675f;color:#12675f}.monthly-paper header img{width:17mm;height:17mm;object-fit:contain}.monthly-paper header b{margin-inline-start:auto;font-size:13pt}.monthly-paper h1{margin:0;font:bold 20pt/1.35 Arial,sans-serif;color:#172e38}.monthly-paper h2{margin:4mm 0 1.5mm;padding-inline-start:2.5mm;border-inline-start:3pt solid #bb8630;font:bold 13pt/1.3 Arial,sans-serif;color:#105c56;break-after:avoid}.monthly-paper .mp-strip{display:flex;border-bottom:1px solid #bfd2cf}.monthly-paper .mp-strip>div{flex:1;min-width:0;padding:2.5mm;font-size:9pt;color:#455f68;background:#eff7f5}.monthly-paper .mp-strip b{display:block;font-size:11pt;color:#18333b}.monthly-paper table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:9pt}.monthly-paper :is(th,td){padding:1.2mm 1mm;border:1px solid #cbdad9;text-align:center}.monthly-paper th{color:#104d49;background:#dceeea}.monthly-paper tr:nth-child(even){background:#f7f9f9}.monthly-paper small{display:block;font-size:8pt;color:#465f67}.monthly-paper .mp-line{display:flex;border-bottom:1px solid #dbe5e4;padding:1.4mm 2mm;white-space:pre-line}.monthly-paper .mp-line strong{flex:0 0 40mm}.monthly-paper .mp-line div{min-width:0}.monthly-paper :is(.mp-together,.mp-line,tr,.mp-strip){break-inside:avoid}}.monthly-paper{display:none}.monthly-paper.pdf-export{position:fixed;top:0;left:0;z-index:2147483647;display:block;box-sizing:border-box;width:794px;min-height:1123px;padding:48px;background:#fff;color:#182e38;font:14px/1.5 Arial,sans-serif;overflow-wrap:anywhere}.monthly-paper.pdf-export header{display:flex;align-items:center;gap:15px;padding-bottom:15px;border-bottom:3px solid #12675f;color:#12675f}.monthly-paper.pdf-export header img{width:64px;height:64px;object-fit:contain}.monthly-paper.pdf-export header b{margin-inline-start:auto;font-size:17px}.monthly-paper.pdf-export h1{margin:0;font:bold 27px/1.35 Arial,sans-serif;color:#172e38}.monthly-paper.pdf-export h2{margin:15px 0 6px;padding-inline-start:9px;border-inline-start:4px solid #bb8630;font:bold 18px/1.3 Arial,sans-serif;color:#105c56}.monthly-paper.pdf-export .mp-strip{display:flex;border-bottom:1px solid #bfd2cf}.monthly-paper.pdf-export .mp-strip>div{flex:1;min-width:0;padding:9px;font-size:12px;color:#455f68;background:#eff7f5}.monthly-paper.pdf-export .mp-strip b{display:block;font-size:15px;color:#18333b}.monthly-paper.pdf-export table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:12px}.monthly-paper.pdf-export :is(th,td){padding:4px 3px;border:1px solid #cbdad9;text-align:center}.monthly-paper.pdf-export th{color:#104d49;background:#dceeea}.monthly-paper.pdf-export tr:nth-child(even){background:#f7f9f9}.monthly-paper.pdf-export small{display:block;font-size:11px;color:#465f67}.monthly-paper.pdf-export .mp-line{display:flex;border-bottom:1px solid #dbe5e4;padding:5px 7px;white-space:pre-line}.monthly-paper.pdf-export .mp-line strong{flex:0 0 150px}.monthly-paper.pdf-export .mp-line div{min-width:0}.monthly-paper.pdf-export :is(.mp-together,.mp-line,tr,.mp-strip){break-inside:avoid}`}</style>
    <header>
      <img src={settings.logoUrl || '/logo.jpeg'} alt="" />
      <div><strong>{settings.name}</strong><h1>{tr('تقرير المتابعة الشهري','Monthly progress report')}</h1></div>
      <b>{monthName(r.month)} {r.year}</b>
    </header>
    <div className="mp-strip">
      <div>{tr('الطالب','Student')}<b><bdi>{r.student?.user?.name || r.studentName || '—'}</bdi></b></div>
      <div>{tr('المعلم','Teacher')}<b><bdi>{teacher || '—'}</bdi></b></div>
      <div>{tr('التقدير العام','Overall grade')}<b>{grade(r.overallGrade)}</b></div>
    </div>
    {rows.length > 0 && <section>
      <h2>{tr('الإنجاز والحضور','Learning and attendance')}</h2>
      <table>
        <thead><tr>
          <th>{tr('الحصة','Session')}</th><th>{tr('الحفظ الجديد','New memorization')}</th>
          <th>{tr('المراجعة','Revision')}</th><th>{tr('التجويد','Tajweed')}</th>
          <th>{tr('التلاوة','Recitation')}</th><th>{tr('نور البيان','Noor Al Bayan')}</th>
          <th>{tr('التقدير','Grade')}</th><th>{tr('الحضور','Attendance')}</th>
        </tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i}>
          <td><strong>{row.sessionNumber ?? i + 1}</strong><small dir="ltr">{date(row.date)}</small></td>
          {[row.newMemorization, row.revision, row.tajweed, row.recitation, row.noorAlBayan].map((v,j) =>
            <td key={j} dir="auto">{v || '—'}</td>)}
          <td>{grade(row.sessionGrade)}</td>
          <td>{row.attended ? tr('حاضر','Present') : row.excusedAbsence ? tr('بعذر','Excused') :
            row.attended === false ? tr('غائب','Absent') : '—'}
            {row.delayMinutes > 0 && <small>{tr('تأخير','Late')} {row.delayMinutes} {tr('د','min')}</small>}
          </td>
        </tr>)}</tbody>
      </table>
    </section>}
    <section className="mp-together">
      <h2>{tr('التفاعل والأداء','Engagement and performance')}</h2>
      <div className="mp-strip">{ratings.map(([label,value]) =>
        <div key={label}>{label}<b>{grade(value)}</b></div>)}</div>
    </section>
    {section(tr('المتابعة التعليمية','Learning feedback'), notes)}
    {section(tr('خطة الشهر القادم','Next month’s plan'), goals)}
    {section(tr('الملاحظات','Notes'), comments)}
    <section className="mp-together">
      <h2>{tr('الاعتماد والاطلاع','Approvals and acknowledgement')}</h2>
      <div className="mp-strip">{approvals.map(([label,name,stamp]) => <div key={label}>
        {label}<b><bdi>{name || '—'}</bdi></b><small dir="ltr">{date(stamp)}</small>
      </div>)}</div>
    </section>
  </article>, document.body);
}
