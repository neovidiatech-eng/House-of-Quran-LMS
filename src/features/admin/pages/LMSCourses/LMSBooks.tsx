import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BookItem } from '../../../../types/book';
import { normalizeBooks } from './books/helpers';
import { useBooks, useBookStats } from '../../hooks/useBooks';
import { useBookMutations } from './books/useBookMutations';
import ViewModeToggle, { ViewMode } from './books/ViewModeToggle';
import { BookFormValues } from '../../../../lib/schemas/bookSchema';
import BookDetails from './books/BookDetails';
import BookStats from './books/BookStats';
import BookFilters from './books/BookFilters';
import { EmptyState, ErrorState, LoadingState } from './books/BooksStateViews';
import BooksGrid from './books/BooksGrid';
import BooksTable from './books/BooksTable';
import BookFormModal from './books/BookFormModal';
import { useBookQueryParams } from './books/useBookQueryParams';

// null = مقفول | 'new' = إضافة | BookItem = تعديل
type ModalState = null | 'new' | BookItem;

export default function LMSBooksPage() {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language || 'en';

  const filters = useBookQueryParams();
  const booksQuery = useBooks(filters.params);

  const books = useMemo(() => normalizeBooks(booksQuery.data as any), [booksQuery.data]);

  
  


  const stats = useBookStats()
  const { save, remove, isSaving } = useBookMutations();

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [viewBook, setViewBook] = useState<BookItem | null>(null);
  const [modal, setModal] = useState<ModalState>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState('');

  const closeModal = () => setModal(null);
  const editingBook = modal && modal !== 'new' ? modal : null;

  const handleSubmit = async (values: BookFormValues, cover: File | null) => {
    await save(values, cover, editingBook);
    closeModal();
  };

  const handleDelete = async (book: BookItem) => {
    if (!window.confirm(t('books.confirmDelete'))) return;

    try {
      setDeletingId(book.id);
      setDeleteError('');
      await remove(book.id);
    } catch (err) {
      console.error('BOOK_DELETE_ERROR:', err);
      setDeleteError(t('common.deleteError'));
    } finally {
      setDeletingId(null);
    }
  };

  const listProps = {
    books,
    language,
    deletingId,
    onView: setViewBook,
    onEdit: (book: BookItem) => setModal(book),
    onDelete: handleDelete,
  };

  const dir = i18n.dir(language);

  if (viewBook) {
    return (
      <div dir={dir}>
        <BookDetails book={viewBook} language={language} onBack={() => setViewBook(null)} />
      </div>
    );
  }

  return (
    <div className="space-y-6" dir={dir}>
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('books.title')}</h1>
          <p className="text-gray-500 text-sm mt-1">{t('books.subtitle')}</p>
        </div>

        <button
          type="button"
          onClick={() => setModal('new')}
          className="flex items-center gap-2 btn-primary text-white px-5 py-2.5 rounded-xl font-medium shadow-sm text-sm"
        >
          <Plus className="w-4 h-4" />
          {t('books.add')}
        </button>
      </header>

      <BookStats allBooks={stats?.data?.data?.allBooks || 0} is_publish={stats?.data?.data?.is_publish || 0} draft={stats?.data?.data?.draft || 0} />

      <BookFilters
        search={filters.search}
        onSearchChange={filters.setSearch}
        status={filters.status}
        onStatusChange={filters.setStatus}
      />

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {t('books.resultsCount', { count: books.length })}
        </p>
        <ViewModeToggle value={viewMode} onChange={setViewMode} />
      </div>

      {deleteError && (
        <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{deleteError}</p>
      )}

      {booksQuery.isLoading ? (
        <LoadingState />
      ) : booksQuery.isError ? (
        <ErrorState onRetry={() => booksQuery.refetch()} />
      ) : books.length === 0 ? (
        <EmptyState hasBooks={filters.hasActiveFilters} />
      ) : viewMode === 'grid' ? (
        <BooksGrid {...listProps} />
      ) : (
        <BooksTable {...listProps} />
      )}

      {modal && (
        <BookFormModal
          key={editingBook?.id ?? 'new'}
          book={editingBook}
          isSaving={isSaving}
          onSubmit={handleSubmit}
          onClose={closeModal}
        />
      )}
    </div>
  );
}
