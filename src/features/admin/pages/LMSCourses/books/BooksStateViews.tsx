import { BookOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function LoadingState() {
  const { t } = useTranslation();
  return <div className="text-center py-16 text-gray-400">{t('common.loading')}</div>;
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="text-center py-12 bg-red-50 rounded-2xl border border-red-100 space-y-3">
      <p className="text-sm font-medium text-red-600">{t('settings_loadError')}</p>
      <button
        type="button"
        onClick={onRetry}
        className="px-4 py-2 bg-white border border-red-200 text-red-600 rounded-xl text-sm font-medium hover:bg-red-100/50"
      >
        {t('common.retry')}
      </button>
    </div>
  );
}

export function EmptyState({ hasBooks }: { hasBooks: boolean }) {
  const { t } = useTranslation();
  return (
    <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
      <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-300" />
      <p className="text-lg font-semibold text-gray-600">
        {hasBooks ? t('books.noResults') : t('books.noBooks')}
      </p>
      <p className="text-sm text-gray-400 mt-2">
        {hasBooks ? t('books.changeFiltersHint') : t('books.emptyHint')}
      </p>
    </div>
  );
}
