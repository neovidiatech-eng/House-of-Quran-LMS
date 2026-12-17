import { BookOpen } from 'lucide-react';
import { BookItem } from '../../../../../types/book';
import { getBookCoverUrl } from '../utils/bookUtils';

interface BookCoverProps {
  book: BookItem;
  className?: string;
}

export default function BookCover({ book, className = '' }: BookCoverProps) {
  const coverUrl = getBookCoverUrl(book.coverImg);

  return (
    <div
      className={`bg-primary-light flex items-center justify-center overflow-hidden ${className}`}
    >
      {coverUrl ? (
        <img
          src={coverUrl}
          alt={book.name}
          className="w-full h-full object-cover"
        />
      ) : (
        <BookOpen className="w-12 h-12 text-white/70" />
      )}
    </div>
  );
}
