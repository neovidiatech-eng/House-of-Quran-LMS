import { useState } from 'react';
import { BookOpen, ExternalLink, Search } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';
import Pagination from '../../../components/ui/Pagination';
import { baseURL } from '../../../consts';
import { useUserBooks } from '../hooks/useUserBooks';

const getCoverUrl = (coverImg?: string) => {
  if (!coverImg) return '';
  if (/^(https?:|data:|blob:)/i.test(coverImg)) return coverImg;
  return `${baseURL}${coverImg.replace(/^\/+/, '')}`;
};

export default function UserBooks() {
  const { language, t } = useLanguage();
  const isArabic = language === 'ar';
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const limit = 12;
  const { data, isLoading, isError, refetch } = useUserBooks({ page, limit, search: search.trim() || undefined });
  const books = data?.data.items ?? [];
  const pagination = data?.data.pagination;

  const text = {
    title: t('books_title'),
    subtitle: t('books_subtitle'),
    search: t('books_search'),
    read: t('books_open'),
    loading: t('books_loading'),
    error: t('books_error'),
    retry: t('books_retry'),
    empty: t('books_empty'),
  };

  return (
    <main className="space-y-6 p-6 lg:p-8" dir={isArabic ? 'rtl' : 'ltr'}>
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-emerald-700 px-6 py-8 text-white shadow-lg sm:px-8">
        <div className="pointer-events-none absolute -end-8 -top-16 h-48 w-48 rounded-full bg-white/10" />
        <div className="relative flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">
            <BookOpen className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">{text.title}</h1>
            <p className="mt-1 text-sm text-white/80 sm:text-base">{text.subtitle}</p>
          </div>
        </div>
      </header>

      <div className="relative max-w-xl">
        <Search className={`pointer-events-none absolute top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400 ${isArabic ? 'right-4' : 'left-4'}`} />
        <input
          type="search"
          value={search}
          onChange={(event) => { setSearch(event.target.value); setPage(1); }}
          placeholder={text.search}
          className={`w-full rounded-2xl border border-gray-200 bg-white py-3.5 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10 ${isArabic ? 'pr-12 pl-4' : 'pl-12 pr-4'}`}
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => <div key={index} className="h-80 animate-pulse rounded-3xl bg-white shadow-sm" />)}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-100 bg-white p-8 text-center text-sm text-red-600 shadow-sm">
          <p>{text.error}</p>
          <button type="button" onClick={() => void refetch()} className="mt-3 font-semibold underline">{text.retry}</button>
        </div>
      ) : books.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center text-gray-500">
          <BookOpen className="mx-auto mb-3 h-9 w-9 text-gray-300" />
          <p>{text.empty}</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {books.map((book) => (
              <article key={book.id} className="group flex flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl">
                <div className="relative flex h-56 items-center justify-center overflow-hidden bg-gradient-to-br from-emerald-50 via-stone-50 to-amber-50">
                  {book.coverImg ? (
                    <img src={getCoverUrl(book.coverImg)} alt={book.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" />
                  ) : (
                    <BookOpen className="h-16 w-16 text-primary/40" />
                  )}
                  {book.type && <span className="absolute start-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-primary shadow-sm">{book.type}</span>}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="text-lg font-bold text-gray-900">{book.name}</h2>
                  {book.description && <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-gray-500">{book.description}</p>}
                  <a href={book.link} target="_blank" rel="noopener noreferrer" className="btn-primary mt-5 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white">
                    <ExternalLink className="h-4 w-4" />
                    {text.read}
                  </a>
                </div>
              </article>
            ))}
          </div>
          {pagination && pagination.totalItems > 0 && (
            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
              <Pagination currentPage={page} totalPages={pagination.totalPages} totalItems={pagination.totalItems} itemsPerPage={limit} onPageChange={setPage} />
            </div>
          )}
        </>
      )}
    </main>
  );
}
