import { BookOpen } from 'lucide-react';
import { BookItem } from '../../../../../types/book';
import { getCoverUrl } from './helpers';

interface Props {
  book: BookItem;
  className?: string;
}

export default function BookCover({ book, className = '' }: Props) {
  return (
    <div
      className={`bg-primary-light flex items-center justify-center overflow-hidden ${className}`}
    >
      {book.coverImg ? (
        <img
          src={getCoverUrl(book.coverImg)}
          alt={book.name}
          className="w-full h-full object-cover"
        />
      ) : (
        <BookOpen className="w-12 h-12 text-white/70" />
      )}
    </div>
  );
}
