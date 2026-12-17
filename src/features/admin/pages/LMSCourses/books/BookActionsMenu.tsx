import { useEffect, useRef, useState } from 'react';
import { Edit, Eye, MoreVertical, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props {
  isDeleting: boolean;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function BookActionsMenu({ isDeleting, onView, onEdit, onDelete }: Props) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // قفل المنيو لما أضغط برّاه
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const run = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };

  const itemClass =
    'w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-gray-50';

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(prev => !prev)}
        className="p-2 bg-white/90 hover:bg-white rounded-lg shadow-sm"
        title={t('common.actions')}
      >
        <MoreVertical className="w-4 h-4 text-gray-700" />
      </button>

      {open && (
        <div className="absolute start-0 top-10 bg-white rounded-xl shadow-lg border border-gray-100 z-20 min-w-[150px] overflow-hidden">
          <button type="button" onClick={run(onView)} className={`${itemClass} text-gray-700`}>
            <Eye className="w-4 h-4" />
            {t('common.view')}
          </button>
          <button type="button" onClick={run(onEdit)} className={`${itemClass} text-gray-700`}>
            <Edit className="w-4 h-4" />
            {t('common.edit')}
          </button>
          <button
            type="button"
            onClick={run(onDelete)}
            disabled={isDeleting}
            className={`${itemClass} text-red-600 hover:bg-red-50 disabled:opacity-50`}
          >
            <Trash2 className="w-4 h-4" />
            {isDeleting ? t('common.deleting') : t('common.delete')}
          </button>
        </div>
      )}
    </div>
  );
}
