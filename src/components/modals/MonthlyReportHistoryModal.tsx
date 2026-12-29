import { ChevronRight } from 'lucide-react';
import type { MonthlyReport } from '../../types/monthlyReports';
import { ReportDialog, Status, useReportLabels } from './monthlyReportUI';

interface MonthlyReportHistoryModalProps {
  name: string;
  year: number;
  reports: MonthlyReport[];
  busy: boolean;
  close: () => void;
  onOpen: (report: MonthlyReport) => void;
}

export default function MonthlyReportHistoryModal({ name, year, reports, busy, close, onOpen }: MonthlyReportHistoryModalProps) {
  const { tr, monthName, grade } = useReportLabels();

  return <ReportDialog name={name} subtitle={tr('سجل التقارير', 'Report history') + ' · ' + year} close={close} busy={busy}>
    <div className="divide-y p-5">
      {!reports.length && tr('لا توجد تقارير', 'No reports')}
      {reports.map(report => <button key={report.id} disabled={busy}
        className="flex w-full flex-wrap items-center justify-between gap-3 py-4 hover:text-primary-dark disabled:opacity-60"
        onClick={() => onOpen(report)}>
        {monthName(report.month)} {report.year}<Status value={report.status}/>{grade(report.overallGrade)}<ChevronRight className="rtl:rotate-180"/>
      </button>)}
    </div>
  </ReportDialog>;
}
