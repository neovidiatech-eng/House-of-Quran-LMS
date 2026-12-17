import { CheckCircle2, EyeOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function StatusBadge({ published }: { published: boolean }) {
  const { t } = useTranslation();
  const Icon = published ? CheckCircle2 : EyeOff;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
        published ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'
      }`}
    >
      <Icon className="w-3 h-3" />
      {published ? t('books.publishedStatus') : t('books.draftStatus')}
    </span>
  );
}
