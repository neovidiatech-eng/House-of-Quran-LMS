import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BookOpen, Calendar, Clock, MessageSquare, Search, Star } from 'lucide-react';
import Pagination from '../../../components/ui/Pagination';
import { useUserSessions } from '../../../hooks/useSessions';
import type { Schedule } from '../../../types/scheduales';
import { grades } from '../constants/feedbackFields';

const pageSize = 15;
const reportFields = [
  'rating', 'comment', 'newMemorization', 'revision', 'tajweed', 'recitation',
  'noorAlBayan', 'sessionGrade', 'cameraCommitment', 'audioConnectionQuality',
  'teacherInteraction', 'tajweedMastery', 'isExcusedAbsence',
];

function readSchedules(payload?: Schedule[] | { schedules?: Schedule[]; schedule?: Schedule[] }) {
  return Array.isArray(payload) ? payload : payload?.schedules ?? payload?.schedule ?? [];
}

export default function SessionReports() {
  const { t, i18n } = useTranslation();
  const ar = i18n.language.startsWith('ar');
  const locale = ar ? 'ar-EG' : 'en-US';
  const { data, isLoading, isError } = useUserSessions('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const sessions = readSchedules(data?.data);
  const query = search.trim().toLocaleLowerCase();
  const reports = sessions.flatMap(session => {
    const reviews = session.reviews?.filter(review => !review.isHidden) ?? [];
    if (!reviews.length) return [];
    const students = [session.student, ...(session.students ?? []), ...(session.groupStudents ?? []).map(row => row.student)];
    const names = [...new Set(students.map(s => s?.user?.name).filter(Boolean))].join(ar ? '، ' : ', ');
    const teacher = session.teacher?.user?.name ?? '';
    if (query && ![names, teacher, session.title].some(value => value?.toLocaleLowerCase().includes(query))) return [];
    return [{ session, reviews, students, names, teacher }];
  }).sort((a, b) => Date.parse(b.session.start_time) - Date.parse(a.session.start_time));
  const pages = Math.ceil(reports.length / pageSize);
  const current = Math.min(page, pages || 1);
  const searchLabel = ar ? 'ابحث باسم الطالب أو المعلم أو الحصة' : 'Search by student, teacher or session';
  const statuses: Record<string, string> = ar
    ? { completed: 'مكتملة', missed: 'فائتة', scheduled: 'مجدولة', cancelled: 'ملغاة' }
    : { completed: 'Completed', missed: 'Missed', scheduled: 'Scheduled', cancelled: 'Cancelled' };

  return (
    <div className="space-y-6 p-4 md:p-6" dir={ar ? 'rtl' : 'ltr'}>
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-3xl font-bold text-gray-900">{t('sidebar_feedback')}</h1>
        <label className="relative w-full md:w-96">
          <Search className="absolute start-3 top-3 h-5 w-5 text-gray-400" />
          <input type="search" aria-label={searchLabel} placeholder={searchLabel} value={search}
            onChange={event => { setSearch(event.target.value); setPage(1); }}
            className="w-full rounded-xl border border-gray-200 bg-white py-2.5 ps-10 pe-4 shadow-sm" />
        </label>
      </header>
      {isLoading ? <p role="status">{ar ? 'جارٍ تحميل التقارير…' : 'Loading reports…'}</p>
        : isError ? <p role="alert">{ar ? 'تعذّر تحميل التقارير' : 'Could not load reports'}</p>
        : !reports.length ? <p className="rounded-xl bg-white p-10 text-center text-gray-500">{ar ? 'لا توجد تقارير مطابقة' : 'No matching reports'}</p>
        : <div className="grid items-start gap-6 md:grid-cols-2 xl:grid-cols-3">
          {reports.slice((current - 1) * pageSize, current * pageSize).map(({ session, reviews, names, students, teacher }) => {
            const ratings = reviews.map(review => review.rating).filter(Number.isFinite);
            const average = ratings.length ? ratings.reduce((sum, value) => sum + value, 0) / ratings.length : null;
            const date = new Date(session.start_time);
            return (
              <article key={session.id} className="space-y-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <header className="flex items-start justify-between gap-2">
                  <h2 className="flex items-center gap-2 font-bold"><BookOpen className="h-4 w-4 shrink-0 text-primary" />{session.title || t('feedbackFields.schedule')}</h2>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${session.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'}`}>{statuses[session.status] ?? session.status}</span>
                </header>
                <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
                  <Calendar size={15} />{date.toLocaleDateString(locale, { dateStyle: 'medium' })}
                  <Clock size={15} />{date.toLocaleTimeString(locale, { timeStyle: 'short' })}
                </div>
                <div className="space-y-1 text-sm text-gray-700">
                  <p><strong>{ar ? 'المعلم' : 'Teacher'}</strong> · {teacher || '—'}</p>
                  <p><strong>{ar ? 'الطلاب' : 'Students'}</strong> · {names || '—'}</p>
                </div>
                <div className="flex items-center justify-between border-y py-3 text-sm">
                  <span className="flex items-center gap-1 text-amber-600">
                    {average === null ? '—' : <>{Array.from({ length: 5 }, (_, i) => <Star key={i} size={15} className={i < Math.round(average) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'} />)}{Number(average.toFixed(1))}</>}
                  </span>
                  <span className="flex items-center gap-1 text-gray-500"><MessageSquare size={14} />{t('feedbackFields.reviews')} ({reviews.length})</span>
                </div>
                <details>
                  <summary className="cursor-pointer font-semibold text-primary">{t('feedbackFields.details')}</summary>
                  {reviews.map(review => {
                    const studentId = review.role === 'teacher' ? review.revieweeId : review.reviewerId;
                    const studentName = students.find(s => s && (s.user_id === studentId || s.id === studentId))?.user?.name;
                    return <section key={review.id} className="mt-3 space-y-2 rounded-xl bg-gray-50 p-3 text-sm">
                      <h3 className="font-semibold">{review.role === 'teacher' ? (ar ? 'تقييم المعلم' : 'Teacher review') : (ar ? 'تقييم الطالب' : 'Student review')}{studentName && ` · ${studentName}`}</h3>
                      <dl>{Object.entries(review).filter(([key, value]) => reportFields.includes(key) && value != null && value !== '').map(([key, value]) => (
                        <div key={key} className="py-1"><dt className="text-gray-500">{t(`feedbackFields.${key}`)}</dt>
                          <dd className="whitespace-pre-wrap break-words">{typeof value === 'boolean' ? t(value ? 'feedbackFields.yes' : 'feedbackFields.no') : grades[value as keyof typeof grades]?.[ar ? 0 : 1] ?? String(value)}</dd>
                        </div>
                      ))}</dl>
                    </section>;
                  })}
                </details>
              </article>
            );
          })}
        </div>}
      {pages > 1 && <div className="overflow-x-auto"><Pagination currentPage={current} totalPages={pages} totalItems={reports.length} itemsPerPage={pageSize} onPageChange={setPage} /></div>}
    </div>
  );
}
