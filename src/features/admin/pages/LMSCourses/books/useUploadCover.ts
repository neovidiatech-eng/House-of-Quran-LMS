import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getCoverUrl, MAX_COVER_SIZE } from './helpers';

export function useCoverUpload(initialCover?: string) {
  const { t } = useTranslation();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState(getCoverUrl(initialCover));
  const [error, setError] = useState('');

  // تنضيف الـ blob URL القديم
  useEffect(() => {
    return () => {
      if (preview.startsWith('blob:')) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const select = useCallback(
    (selected?: File) => {
      if (!selected) return;
      if (!selected.type.startsWith('image/')) return setError(t('books.invalidImage'));
      if (selected.size > MAX_COVER_SIZE) return setError(t('books.imageTooLarge'));

      setFile(selected);
      setPreview(URL.createObjectURL(selected));
      setError('');
    },
    [t],
  );

  return { file, preview, error, select };
}
