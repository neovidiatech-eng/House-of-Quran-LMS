import { BookOpen, CheckCircle2, FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props {
  allBooks: number;
  is_publish: number;
  draft: number;
}

export default function BookStats({ allBooks, is_publish,draft }: Props) {
  const { t } = useTranslation();

  const items = [
    { label: t('books.total'), value: allBooks, icon: BookOpen, color: 'bg-primary-light' },
    { label: t('books.published'), value: is_publish, icon: CheckCircle2, color: 'bg-green-500' },
    { label: t('books.drafts'), value: draft, icon: FileText, color: 'bg-amber-500' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {items.map(({ label, value, icon: Icon, color }) => (
        <div key={label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className={`${color} inline-flex p-2.5 rounded-xl text-white mb-3`}>
            <Icon className="w-5 h-5" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <p className="text-sm text-gray-500 mt-1">{label}</p>
        </div>
      ))}
    </div>
  );
}
