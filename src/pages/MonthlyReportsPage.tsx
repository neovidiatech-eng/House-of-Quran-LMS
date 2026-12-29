import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { CalendarDays, ChevronRight, History, Search, SearchX, Loader2 } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';
import type { MonthlyReport } from '../types/monthlyReports';
import { createMonthlyReport, getMonthlyReport, getMonthlyReports, getStudentReportHistory, getTeacherReportStudents } from '../services/monthlyReportsService';
import { Avatar, Status, useReportLabels } from '../components/modals/monthlyReportUI';
import MonthlyReportDetailsModal from '../components/modals/MonthlyReportDetailsModal';
import MonthlyReportHistoryModal from '../components/modals/MonthlyReportHistoryModal';

interface StudentRow {
  id?: string;
  studentId?: string;
  student?: MonthlyReport['student'];
  user?: { name?: string };
  currentMonthReport?: MonthlyReport | null;
  currentMonthProgress?: { reviewedSessions: number; totalSessions: number };
}

const field = 'h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold focus:ring-2 focus:ring-primary';
const panel = 'rounded-2xl border border-slate-200/80 bg-white shadow-sm';

export default function MonthlyReportsPage({ childId }: { childId?: string }) {
  const { tr, grade, states, monthName, dir } = useReportLabels();
  const role = childId ? 'parent' : localStorage.getItem('role') || sessionStorage.getItem('role') || '';
  const parent = role === 'parent';
  const visibleToParent = (report: MonthlyReport) =>
    report.status === 'published' && (!childId || (report.studentId ?? report.student?.id) === childId);
  const teacher = role === 'teacher';
  const staff = ['moderator','supervisor','admin','super_admin'].includes(role);
  const [month, setMonth] = useState(parent ? 0 : new Date().getMonth() + 1);
  const [year, setYear] = useState(parent ? 0 : new Date().getFullYear());
  const [status, setStatus] = useState('total');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<MonthlyReport>();
  const [history, setHistory] = useState<{ name: string; reports: MonthlyReport[] }>();
  const params = { studentId: childId, month: month || undefined, year: year || undefined, page, limit: 12, search: useDebounce(search.trim(), 300) || undefined,
    status: parent ? 'published' : status === 'total' ? undefined : status };
  const list = useQuery({
    queryKey: ['monthly-reports', role, localStorage.getItem('email'), params],
    gcTime: 0,
    queryFn: async () => {
      const response = teacher ? await getTeacherReportStudents(params) : await getMonthlyReports(params);
      const data = response.data ?? response;
      const items: (StudentRow | MonthlyReport)[] = Array.isArray(data) ? data : data.items ?? data.students ?? data.data?.items ?? [];
      return { items: parent ? (items as MonthlyReport[]).filter(visibleToParent) : items, stats: data.stats ?? response.stats, pages: data.pagination?.totalPages ?? response.pagination?.totalPages ?? 1 };
    },
  });
  const action = useMutation({
    mutationFn: async ({ type, id, name }: { type: 'open' | 'create' | 'history'; id: string; name: string }) => {
      if (type === 'history') {
        const response = await getStudentReportHistory(id, { year, page: 1, limit: 20 });
        const reports = (response.data ?? response).monthlyReports;
        setHistory({ name, reports: reports?.items ?? reports ?? [] });
        return;
      }
      const response = type === 'create' ? await createMonthlyReport({ studentId: id, month, year }) : await getMonthlyReport(id);
      if (type === 'create') void list.refetch();
      const report = response.data ?? response;
      if (parent && !visibleToParent(report)) throw new Error('Report unavailable');
      if (report.id) setSelected(report);
    },
  });
  const title = teacher ? tr('تقارير الطلاب الشهرية','Monthly student reports') :
    parent && !childId ? tr('تقارير أبنائي',"My children's reports") : tr('التقارير الشهرية','Monthly reports');
  const period = month ? monthName(month) + ' ' + year : '';
  const pages = list.data?.pages ?? 1;
  return <div dir={dir} className="space-y-6 text-slate-900">
    <style>{`.monthly-row{align-items:center;gap:1rem;padding:1rem 1.25rem}@media(min-width:1024px){.monthly-row{grid-template-columns:minmax(0,1.6fr) minmax(0,1fr) minmax(0,.85fr) minmax(6rem,.8fr) auto}.monthly-row>:last-child{width:11rem}}`}</style>
    <header className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
      <div className="flex items-center gap-2">
        <CalendarDays size={20} className="text-primary-dark"/>
        <select aria-label={tr('الشهر','Month')} className={field} value={month} onChange={e => { setMonth(+e.target.value); setPage(1); }}>
          {parent && <option value={0}>{tr('كل الشهور','All months')}</option>}
          {Array.from({ length: 12 }, (_, i) => <option key={i} value={i+1}>{monthName(i+1)}</option>)}
        </select>
        <select aria-label={tr('السنة','Year')} className={field} value={year} onChange={e => { setYear(+e.target.value); setPage(1); }}>
          {parent && <option value={0}>{tr('كل السنوات','All years')}</option>}
          {(parent ? Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i) : [year-1,year,year+1]).map(y => <option key={y}>{y}</option>)}
        </select>
      </div>
    </header>
    {staff && <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {Object.entries(states).map(([key,{ label, Icon, color }]) =>
        <button key={key} aria-pressed={status === key} onClick={() => { setStatus(key); setPage(1); }}
          className={panel + ' flex flex-wrap items-center gap-3 p-4 text-start transition hover:border-primary sm:p-5 ' +
            (status === key ? 'ring-2 ring-primary' : '')}>
          <span className={'rounded-2xl p-3 ' + color}><Icon size={22}/></span>
          <span className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-slate-600">{label}</span>
            <strong className="text-2xl tabular-nums">{list.data?.stats?.[key] ?? '—'}</strong>
          </span>
        </button>)}
    </div>}
    <section className={panel + ' overflow-hidden'}>
      <div className="flex flex-wrap items-center justify-between gap-4 p-5">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          {teacher ? tr('طلابي','My students') : staff ? tr('تقارير الطلاب','Student reports') : tr('التقارير المنشورة','Published reports')}
          {action.isPending && <Loader2 size={18} className="animate-spin text-primary"/>}
        </h2>
        <label className="relative w-full sm:w-80">
          <Search size={18} className="absolute start-3 top-3 text-slate-400"/>
          <input type="search" aria-label={tr('بحث','Search')} value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder={teacher ? tr('ابحث باسم الطالب','Search students') : tr('ابحث في التقارير','Search reports')}
            className={field + ' w-full ps-10 font-normal'}/>
        </label>
      </div>
      <div className="monthly-row hidden border-y border-slate-100 bg-slate-50 text-xs font-bold text-slate-500 lg:grid">
        <span>{tr('الطالب','Student')}</span><span>{teacher ? tr('الحصص المقيّمة','Reviewed sessions') : tr('المعلم','Teacher')}</span>
        <span>{tr('التقدير العام','Overall grade')}</span><span>{tr('الحالة','Status')}</span><span/>
      </div>
      {list.isPending ? <div role="status" aria-label={tr('تحميل','Loading')} className="space-y-5 p-6">
        {[1,2,3,4].map(i => <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-100"/>)}
      </div> : list.isError || !list.data.items.length ? <div className="p-14 text-center text-slate-500">
        <SearchX className="mx-auto mb-3" size={32}/>
        {list.isError ? tr('تعذر تحميل التقارير','Could not load reports') : tr('لا توجد نتائج مطابقة','No matching results')}
        {list.isError && <button className="mx-auto mt-3 block text-primary-dark" onClick={() => list.refetch()}>{tr('إعادة المحاولة','Try again')}</button>}
      </div> : list.data.items.map(item => {
        const row: StudentRow = item;
        const report = teacher ? row.currentMonthReport : item as MonthlyReport;
        const studentId = row.student?.id || row.studentId || row.id;
        const name = row.student?.user?.name || row.user?.name || report?.studentName || tr('طالب','Student');
        const progress = row.currentMonthProgress;
        const id = report?.id || studentId;
        return <div key={id} className="monthly-row grid grid-cols-2 border-b border-slate-100 text-sm last:border-0 hover:bg-slate-50/70">
          <div className="col-span-2 flex min-w-0 items-center gap-3 lg:col-span-1">
            <Avatar name={name}/>
            <div className="min-w-0"><h3 className="break-words text-base font-bold"><bdi>{name}</bdi></h3>
              <p className="mt-1 text-xs text-slate-500">{parent && report ? monthName(report.month) + ' ' + report.year : period}</p></div>
          </div>
          <div className="min-w-0 break-words text-slate-600">
            <span className="block text-xs lg:hidden">{teacher ? tr('الحصص المقيّمة','Reviewed sessions') : tr('المعلم','Teacher')}</span>
            {teacher ? <span dir="ltr">{progress?.reviewedSessions ?? 0} / {progress?.totalSessions ?? 0}</span> : <bdi>{report?.teacher?.user?.name || '—'}</bdi>}
          </div>
          <div><span className="block text-xs text-slate-500 lg:hidden">{tr('التقدير العام','Overall grade')}</span>{grade(report?.overallGrade)}</div>
          <div><Status value={report?.status}/></div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {teacher && studentId && <button title={tr('سجل التقارير','Report history')} disabled={action.isPending}
              onClick={() => action.mutate({ type: 'history', id: studentId, name })} className="rounded-lg border p-2"><History size={17}/></button>}
            <button disabled={!id || action.isPending} onClick={() => id && action.mutate({ type: report?.id ? 'open' : 'create', id, name })}
              className="flex items-center gap-1 rounded-xl bg-teal-50 px-3 py-2 font-bold text-teal-800 transition hover:bg-primary-dark hover:text-white disabled:opacity-60">
              {report?.id ? tr('عرض التقرير','View report') : tr('إنشاء تقرير','Create report')}<ChevronRight size={16} className="rtl:rotate-180"/>
            </button>
          </div>
        </div>;
      })}
      {pages > 1 && <div className="flex items-center justify-center gap-4 p-4 text-sm">
        <button className="disabled:opacity-40" disabled={page === 1} onClick={() => setPage(page-1)}>{tr('السابق','Previous')}</button>
        <span dir="ltr">{page} / {pages}</span>
        <button className="disabled:opacity-40" disabled={page >= pages} onClick={() => setPage(page+1)}>{tr('التالي','Next')}</button>
      </div>}
    </section>
    {history && !selected && <MonthlyReportHistoryModal
      name={history.name}
      year={year}
      reports={history.reports}
      busy={action.isPending}
      close={() => setHistory(undefined)}
      onOpen={report => action.mutate({ type: 'open', id: report.id, name: history.name })}
    />}
    {action.isError && <p role="alert" className="text-red-700">{tr('تعذر فتح التقرير','Could not open report')}</p>}
    {selected && <MonthlyReportDetailsModal report={selected} role={role} close={() => setSelected(undefined)}
      changed={() => { setSelected(undefined); setHistory(undefined); void list.refetch(); }}/>}
  </div>;
}
