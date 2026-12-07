import { Eye, ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import BookActionsMenu from './BookActionsMenu';
import BookCover from './BookCover';
import StatusBadge from './StatusBadge';
import { BookItem } from '../../../../../types/book';
import { formatDate } from './helpers';

export interface BookActions {
  onView: (book: BookItem) => void;
  onEdit: (book: BookItem) => void;
  onDelete: (book: BookItem) => void;
  deletingId: string | null;
}

interface Props extends BookActions {
  book: BookItem;
  language: string;
}

export default function BookCard({ book, language, deletingId, onView, onEdit, onDelete }: Props) {
  const { t } = useTranslation();

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all group">
      <div className="relative h-52 overflow-hidden">
        <BookCover
          book={book}
          className="w-full h-full group-hover:scale-105 transition-transform duration-300"
        />

        <div className="absolute top-3 end-3">
          <StatusBadge published={book.is_publish} />
        </div>

        <div className="absolute top-3 start-3">
          <BookActionsMenu
            isDeleting={deletingId === book.id}
            onView={() => onView(book)}
            onEdit={() => onEdit(book)}
            onDelete={() => onDelete(book)}
          />
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs bg-primary-light text-white px-2.5 py-1 rounded-full">
            {book.type}
          </span>
          <span className="text-xs text-gray-400">{formatDate(book.createdAt, language)}</span>
        </div>

        <div>
          <h3 className="font-bold text-gray-900 line-clamp-1">{book.name}</h3>
          <p className="text-xs text-gray-400 mt-1 line-clamp-1" dir="ltr">
            {book.slug}
          </p>
        </div>

        <p className="text-sm text-gray-500 line-clamp-2 min-h-10">
          {book.description || t('books.noDescription')}
        </p>

        <div className="pt-3 border-t border-gray-100 flex gap-2">
          <button
            type="button"
            onClick={() => onView(book)}
            className="flex-1 flex items-center justify-center gap-2 bg-primary-light hover:opacity-80 text-white py-2 rounded-lg text-sm font-medium"
          >
            <Eye className="w-4 h-4" />
            {t('common.view')}
          </button>

          <a
            href={book.link}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 border border-gray-200 text-gray-500 hover:text-primary rounded-lg"
            title={t('books.openBook')}
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
