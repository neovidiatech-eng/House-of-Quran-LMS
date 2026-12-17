import { useTranslation } from 'react-i18next';

interface Props {
  checked: boolean;
  onChange: (value: boolean) => void;
}

export default function PublishSwitch({ checked, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex items-center justify-between bg-gray-50 rounded-xl p-4">
      <div>
        <p className="text-sm font-semibold text-gray-800">{t('books.status')}</p>
        <p className="text-xs text-gray-400 mt-1">
          {checked ? t('books.publishedStatus') : t('books.draftStatus')}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-12 h-6 rounded-full transition-colors ${
          checked ? 'bg-green-500' : 'bg-gray-300'
        }`}
      >
        <span
          className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${
            checked ? 'start-7' : 'start-1'
          }`}
        />
      </button>
    </div>
  );
}
