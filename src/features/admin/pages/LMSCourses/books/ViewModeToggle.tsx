import { Grid2X2, List } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export type ViewMode = 'grid' | 'list';

interface Props {
  value: ViewMode;
  onChange: (mode: ViewMode) => void;
}

export default function ViewModeToggle({ value, onChange }: Props) {
  const { t } = useTranslation();

  const options = [
    { mode: 'grid' as const, icon: Grid2X2, title: t('books.gridView') },
    { mode: 'list' as const, icon: List, title: t('books.listView') },
  ];

  return (
    <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
      {options.map(({ mode, icon: Icon, title }) => (
        <button
          key={mode}
          type="button"
          onClick={() => onChange(mode)}
          title={title}
          className={`p-2 rounded-md ${
            value === mode ? 'bg-white shadow-sm text-primary' : 'text-gray-500'
          }`}
        >
          <Icon className="w-4 h-4" />
        </button>
      ))}
    </div>
  );
}
