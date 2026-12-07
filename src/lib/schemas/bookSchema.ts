import { z } from 'zod';

// القيم هنا هي مفاتيح ترجمة (i18n) بتتترجم وقت العرض
export const bookSchema = z.object({
  name: z.string().trim().min(1, 'common.required'),
  type: z.string().trim().min(1, 'common.required'),
  link: z.string().trim().min(1, 'common.required').pipe(z.url('books.invalidLink')),
  description: z.string().trim(),
  is_publish: z.boolean(),
});

export type BookFormValues = z.infer<typeof bookSchema>;
export type CoverFormValues = {
  cover: File | null;
  slug:string;
}

export const EMPTY_BOOK_FORM: BookFormValues = {
  name: '',
  type: '',
  link: '',
  description: '',
  is_publish: false,
};
