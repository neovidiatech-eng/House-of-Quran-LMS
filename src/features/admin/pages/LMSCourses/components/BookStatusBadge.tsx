import { CheckCircle2, EyeOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface BookStatusBadgeProps {
  published: boolean;
}

export default function BookStatusBadge({ published }: BookStatusBadgeProps) {
  const { t } = useTranslation();

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
        published
          ? 'bg-green-50 text-green-700'
          : 'bg-amber-50 text-amber-700'
      }`}
    >
      {published ? (
        <CheckCircle2 className="w-3 h-3" />
      ) : (
        <EyeOff className="w-3 h-3" />
      )}
      {published ? t('books.publishedStatus') : t('books.draftStatus')}
    </span>
  );
}
