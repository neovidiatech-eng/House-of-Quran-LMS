import type { BookItem } from '../types';
import BookCard, { type BookActions } from './BookCard';

interface Props extends BookActions {
  books: BookItem[];
  language: string;
}

export default function BooksGrid({ books, ...rest }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
      {books.map(book => (
        <BookCard key={book.id} book={book} {...rest} />
      ))}
    </div>
  );
}
