import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';



import CoverPicker from './CoverPicker';
import FormField, { inputClass } from './FormField';
import PublishSwitch from './PublishSwitch';
import { BookFormValues, bookSchema, EMPTY_BOOK_FORM } from '../../../../../lib/schemas/bookSchema';
import { BookItem } from '../../../../../types/book';
import { useCoverUpload } from './useUploadCover';

interface Props {
  /** null = إضافة كتاب جديد */
  book: BookItem | null;
  isSaving: boolean;
  onSubmit: (values: BookFormValues, cover: File | null) => Promise<void>;
  onClose: () => void;
}

const toFormValues = (book: BookItem | null): BookFormValues =>
  book
    ? {
        name: book.name,
        type: book.type,
        link: book.link,
        description: book.description || '',
        is_publish: book.is_publish,
      }
    : EMPTY_BOOK_FORM;
export default function BookFormModal({ book, isSaving, onSubmit, onClose }: Props) {
  const { t } = useTranslation();
  const cover = useCoverUpload(book?.coverImg);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<BookFormValues>({
    resolver: zodResolver(bookSchema),
    defaultValues: toFormValues(book),
  });

  const submit = handleSubmit(async values => {
    try {
      setSubmitError('');
      await onSubmit(values, cover.file);
    } catch (err) {
      console.error('BOOK_SAVE_ERROR:', err);
      setSubmitError(t('common.saveError'));
    }
  });

  const error = cover.error || submitError;

  return createPortal((
    <div
      className="fixed inset-0 z-[1000] flex h-dvh w-full items-center justify-center overflow-y-auto bg-slate-950/55 p-3 backdrop-blur-[2px] sm:p-6"
      onClick={e => {
        if (e.target === e.currentTarget && !isSaving) onClose();
      }}
      onKeyDown={e => {
        if (e.key === 'Escape' && !isSaving) onClose();
      }}
    >
      <style>{`.book-form-scroll-area{scrollbar-width:none;-ms-overflow-style:none}.book-form-scroll-area::-webkit-scrollbar{display:none;width:0;height:0}`}</style>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="book-form-modal-title"
        className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h2 id="book-form-modal-title" className="text-lg font-bold text-slate-900">
              {book ? t('books.editTitle') : t('books.addTitle')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label={t('common.cancel')}
            className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col" noValidate>
          <div className="book-form-scroll-area min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-4 sm:p-6">
            <CoverPicker preview={cover.preview} onSelect={cover.select} />

          <FormField label={t('books.name')} required error={errors.name?.message}>
            <input
              {...register('name')}
              placeholder={t('books.name')}
              className={inputClass}
            />
          </FormField>

          <FormField label={t('books.bookType')} required error={errors.type?.message}>
            <input
              {...register('type')}
              placeholder={t('books.typePlaceholder')}
              className={inputClass}
            />
          </FormField>

          <FormField label={t('books.description')} error={errors.description?.message}>
            <textarea
              {...register('description')}
              rows={4}
              placeholder={t('books.description')}
              className={`${inputClass} resize-none`}
            />
          </FormField>

          <FormField label={t('books.link')} required error={errors.link?.message}>
            <input
              {...register('link')}
              type="url"
              dir="ltr"
              placeholder="https://example.com/book.pdf"
              className={inputClass}
            />
          </FormField>

          <Controller
            control={control}
            name="is_publish"
            render={({ field }) => (
              <PublishSwitch checked={field.value} onChange={field.onChange} />
            )}
          />

            {error && <p role="alert" className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          </div>

          <div className="flex shrink-0 items-center gap-3 border-t border-slate-100 bg-white px-4 py-3 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="btn-primary flex-1 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? t('common.saving') : t('common.save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  ), document.body);
}
