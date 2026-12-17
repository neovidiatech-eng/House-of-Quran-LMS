import { ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BookItem } from '../../../../../types/book';
import { formatBookDate } from '../utils/bookUtils';
import BookCover from './BookCover';
import BookStatusBadge from './BookStatusBadge';

interface BookViewerProps {
  book: BookItem;
  language: string;
  isRtl: boolean;
  onBack: () => void;
}

export default function BookViewer({
  book,
  language,
  isRtl,
  onBack,
}: BookViewerProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-6" dir={isRtl ? 'rtl' : 'ltr'}>
      <button
        onClick={onBack}
        className="text-sm text-gray-500 hover:text-primary"
      >
        {isRtl ? '→' : '←'} {t('books.backToBooks')}
      </button>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-[280px_1fr]">
          <BookCover
            book={book}
            className="h-72 md:h-full min-h-[280px]"
          />

          <div className="p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {book.name}
                </h1>

                <p className="text-sm text-gray-400 mt-2" dir="ltr">
                  {book.slug}
                </p>
              </div>

              <BookStatusBadge published={book.is_publish} />
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-700 mb-2">
                {t('books.description')}
              </p>

              <p className="text-sm text-gray-500 leading-7">
                {book.description || t('books.noDescription')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-xs text-gray-400 mb-2">
                  {t('books.bookType')}
                </p>
                <p className="font-semibold text-gray-800">{book.type}</p>
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-xs text-gray-400 mb-2">
                  {t('books.createdAt')}
                </p>
                <p className="font-semibold text-gray-800">
                  {formatBookDate(book.createdAt, language)}
                </p>
              </div>
            </div>

            <a
              href={book.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 btn-primary text-white px-5 py-3 rounded-xl text-sm"
            >
              <ExternalLink className="w-4 h-4" />
              {t('books.openBook')}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
