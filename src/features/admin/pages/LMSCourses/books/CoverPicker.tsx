import { Upload } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props {
  preview: string;
  onSelect: (file?: File) => void;
}

export default function CoverPicker({ preview, onSelect }: Props) {
  const { t } = useTranslation();

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{t('books.cover')}</label>

      <label className="relative flex h-40 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 transition hover:border-primary hover:bg-slate-50/70 sm:h-44">
        {preview ? (
          <>
            <img src={preview} alt={t('books.cover')} className="h-full w-full object-contain" />
            <span className="absolute bottom-3 bg-black/60 text-white text-xs px-3 py-2 rounded-lg">
              {t('books.changeCover')}
            </span>
          </>
        ) : (
          <>
            <Upload className="w-8 h-8 text-gray-400 mb-2" />
            <span className="text-sm text-gray-500">{t('books.selectCover')}</span>
            <span className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP</span>
          </>
        )}

        <input
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
          onChange={e => onSelect(e.target.files?.[0])}
        />
      </label>
    </div>
  );
}
