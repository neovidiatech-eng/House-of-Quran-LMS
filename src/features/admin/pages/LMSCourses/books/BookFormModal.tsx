import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useState } from 'react';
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

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      onClick={e => {
        if (e.target === e.currentTarget && !isSaving) onClose();
      }}
    >
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">
            {book ? t('books.editTitle') : t('books.addTitle')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="p-2 hover:bg-gray-100 rounded-lg disabled:opacity-50"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={submit} className="p-5 space-y-5" noValidate>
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

          {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>}

          <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 btn-primary text-white rounded-xl px-4 py-3 text-sm font-medium disabled:opacity-50"
            >
              {isSaving ? t('common.saving') : t('common.save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
