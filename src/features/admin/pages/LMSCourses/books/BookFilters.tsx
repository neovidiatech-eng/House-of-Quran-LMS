import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { StatusFilter } from './useBookQueryParams';

interface Props {
  search: string;
  onSearchChange: (v: string) => void;
  status: StatusFilter;
  onStatusChange: (v: StatusFilter) => void;
}



const selectClass =
  'border border-gray-200 rounded-xl px-4 py-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary';

export default function BookFilters(props: Props) {
  const { t } = useTranslation();

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex flex-col md:flex-row gap-3">
      <div className="relative flex-1">
        <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder={t('books.search')}
          value={props.search}
          onChange={e => props.onSearchChange(e.target.value)}
          className="w-full ps-10 pe-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

    

      <select
        value={props.status}
        onChange={e => props.onStatusChange(e.target.value as StatusFilter)}
        className={selectClass}
      >
        <option value="all">{t('books.allStatuses')}</option>
        <option value="published">{t('books.publishedStatus')}</option>
        <option value="draft">{t('books.draftStatus')}</option>
      </select>
    </div>
  );
}
