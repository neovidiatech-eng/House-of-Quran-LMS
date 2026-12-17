import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}

export const inputClass =
  'w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary';

export default function FormField({ label, required, error, children }: Props) {
  const { t } = useTranslation();

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label} {required && '*'}
      </label>
      {children}
      {error && <p className="text-xs text-red-600 mt-1">{t(error)}</p>}
    </div>
  );
}
