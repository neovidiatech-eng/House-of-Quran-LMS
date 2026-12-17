import { Edit, Eye, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import BookCover from './BookCover';
import StatusBadge from './StatusBadge';
import { BookItem } from '../../../../../types/book';
import { BookActions } from './BookCard';
import { formatDate } from './helpers';

interface Props extends BookActions {
  books: BookItem[];
  language: string;
}

const HEADERS = ['books.name', 'books.bookType', 'books.status', 'books.createdAt', 'common.actions'];

export default function BooksTable({ books, language, deletingId, onView, onEdit, onDelete }: Props) {
  const { t } = useTranslation();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
      <table className="w-full min-w-[700px]">
        <thead className="bg-gray-50 border-b border-gray-100">
          <tr>
            {HEADERS.map(key => (
              <th key={key} className="text-start px-4 py-4 text-xs font-semibold text-gray-600">
                {t(key)}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-50">
          {books.map(book => (
            <tr key={book.id} className="hover:bg-gray-50 transition-colors">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <BookCover book={book} className="w-12 h-14 rounded-lg flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{book.name}</p>
                    <p className="text-xs text-gray-400 mt-1" dir="ltr">
                      {book.slug}
                    </p>
                  </div>
                </div>
              </td>

              <td className="px-4 py-3">
                <span className="text-xs bg-primary-light text-white px-2.5 py-1 rounded-full">
                  {book.type}
                </span>
              </td>

              <td className="px-4 py-3">
                <StatusBadge published={book.is_publish} />
              </td>

              <td className="px-4 py-3 text-xs text-gray-500">
                {formatDate(book.createdAt, language)}
              </td>

              <td className="px-4 py-3">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onView(book)}
                    className="p-2 icon-btn-primary rounded-lg"
                    title={t('common.view')}
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEdit(book)}
                    className="p-2 hover:bg-gray-100 text-gray-600 rounded-lg"
                    title={t('common.edit')}
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(book)}
                    disabled={deletingId === book.id}
                    className="p-2 hover:bg-red-50 text-red-500 rounded-lg disabled:opacity-50"
                    title={t('common.delete')}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
