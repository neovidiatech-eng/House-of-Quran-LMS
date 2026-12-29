import { Modal, Rate, Button } from 'antd';
import { Star, MessageSquare } from 'lucide-react';
import { useForm, Controller, Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getFeedbackSchema, FeedbackFormData } from '../../../lib/schemas/FeedbackSchema';
import { useLanguage } from '../../../contexts/LanguageContext';
import { useSendReview } from '../hooks/useTeacherRequest';

interface FeedbackModalProps {
  visible: boolean;
  onClose: () => void;
  sessionId: string;
  sessionTitle: string;
}

export default function FeedbackModal({ visible, onClose, sessionId, sessionTitle }: FeedbackModalProps) {
  const { t, language } = useLanguage();
  const isRtl = language === 'ar';
  const { mutate: sendReview, isPending } = useSendReview();

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<FeedbackFormData>({
    resolver: zodResolver(getFeedbackSchema(t)) as Resolver<FeedbackFormData>,
    defaultValues: {
      rating: 5,
      comment: '',
    }
  });

  const onSubmit = (data: FeedbackFormData) => {
    sendReview({ id: sessionId, data }, {
      onSuccess: () => {
        reset();
        onClose();
      },
    });
  };

  return (
    <Modal
      title={
        <div className="flex items-center gap-3 pb-3 border-b border-gray-50">
          <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center text-blue-600">
            <Star size={20} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              {isRtl ? 'تقييم الجلسة' : 'Session Feedback'}
            </h3>
            <p className="text-xs font-medium text-slate-400">
              {isRtl ? `شارك تقييمك لجلسة: ${sessionTitle}` : `Share your feedback for: ${sessionTitle}`}
            </p>
          </div>
        </div>
      }
      open={visible}
      onCancel={onClose}
      footer={null}
      centered
      width={680}
      className="premium-modal"
    >
      <form onSubmit={handleSubmit(onSubmit)} className={'mt-6 text-start'} dir={isRtl ? 'rtl' : 'ltr'}>
        <div className="mb-8 flex flex-col items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50/50 p-6">
          <span className="text-sm font-bold uppercase tracking-widest text-slate-600">
            {isRtl ? 'تقييم الحصة' : 'Rate the Session'}
          </span>
          <Controller
            name="rating"
            control={control}
            render={({ field }) => <Rate value={field.value} onChange={field.onChange} className="text-3xl text-amber-400" />}
          />
          {errors.rating && <p className="text-red-500 text-[10px] font-black uppercase">{errors.rating.message}</p>}
        </div>

        <div>
          <label className="flex items-center gap-2 mb-1">
            <MessageSquare size={14} className="text-slate-400" />
            <span className="text-sm font-bold text-slate-700">
              {isRtl ? 'ملاحظات إضافية' : 'Additional Comments'}
            </span>
          </label>
          <textarea
            {...register('comment')}
            placeholder={
              isRtl
                ? 'كيف كانت الجلسة؟ هل لديك أي ملاحظات أو نقاط للتحسين؟'
                : 'How was the session? Any specific notes or points for improvement?'
            }
            rows={4}
            className="w-full resize-none rounded-xl border border-slate-200 p-4 transition-all focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/5"
          />
          {errors.comment && <p className="text-red-500 text-[10px] font-black mt-1 uppercase">{errors.comment.message}</p>}
        </div>

        <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-50">
          <Button onClick={onClose} className="h-10 px-6 rounded-xl font-bold text-slate-600 hover:text-slate-800 transition-colors">
            {isRtl ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            loading={isPending}
            className="h-10 px-8 rounded-xl font-bold bg-primary border-none shadow-lg shadow-blue-200 hover:bg-primary-700 hover:shadow-xl transition-all"
          >
            {isRtl ? 'إرسال التقييم' : 'Send Feedback'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
