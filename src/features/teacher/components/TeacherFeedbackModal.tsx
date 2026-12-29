import { useState } from "react";
import { Button, Checkbox, Form, Input, Modal, Select, message } from "antd";
import { useLanguage } from "../../../contexts/LanguageContext";
import type { Schedule, SendReviewSchedulePayload as TeacherFeedback } from "../../../types/scheduales";
import { useSendReview } from "../hooks/useTeacherRequest";
import { grades, interactionFields, learningFields } from "../constants/feedbackFields";
import { feedbackRoster } from "../utils/feedbackRoster";

interface Props {
  session: Schedule;
  occurrences: Schedule[];
  onSelectSession: (session: Schedule) => void;
  onClose: () => void;
}

const emptyFeedback = {
  newMemorization: "", revision: "", tajweed: "", recitation: "",
  noorAlBayan: "", comment: "", isExcusedAbsence: false,
};

export default function TeacherFeedbackModal({ session, occurrences, onSelectSession, onClose }: Props) {
  const ar = useLanguage().language === "ar";
  const lang = ar ? 0 : 1;
  const students = feedbackRoster(session);
  const group = !!session.isGroup || !!session.groupStudents?.length || students.length > 1;
  const [selected, setSelected] = useState(group ? students[0]?.id : undefined);
  const [sent, setSent] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Record<string, Partial<TeacherFeedback>>>({});
  const { mutate, isPending } = useSendReview();
  const options = Object.entries(grades).map(([value, names]) => ({ value, label: names[lang] }));
  const required = [{ required: true, message: ar ? "اختر التقدير" : "Choose a grade" }];

  function submit(values: TeacherFeedback) {
    if (isPending || (group && (!selected || sent.includes(selected)))) return;
    const data = { ...values, ...(group && { studentId: selected }) };
    mutate({ id: session.id, data }, {
      onSuccess: () => {
        message.success(ar ? "تم حفظ تقييم الحصة" : "Session feedback saved");
        const next = students.find(s => s.id !== selected && !sent.includes(s.id));
        if (!group || !selected || !next) return onClose();
        setSent([...sent, selected]);
        setSelected(next.id);
      },
    });
  }

  return (
    <Modal open centered width={760} footer={null} onCancel={onClose}
      closable={!isPending} maskClosable={false} keyboard={!isPending}
      title={ar ? "تقييم الحصة" : "Session feedback"}>
      <div dir={ar ? "rtl" : "ltr"} className="text-start">
        <div className="mb-4 rounded-xl bg-slate-50 p-3">
          <p className="font-semibold text-slate-800">{session.title}</p>
          <p className="text-xs text-slate-500">
            {ar ? "تظهر بيانات الحصة في تقرير الطالب الشهري." : "Session details appear in the student’s monthly report."}
          </p>
          {occurrences.length > 1 && (
            <Select className="mt-3 w-full" value={session.id} disabled={isPending || !!Object.keys(drafts).length}
              aria-label={ar ? "تاريخ الحصة" : "Session date"}
              onChange={id => {
                const occurrence = occurrences.find(s => s.id === id);
                if (occurrence) onSelectSession(occurrence);
              }}
              options={occurrences.map(s => ({
                value: s.id, label: new Date(s.start_time).toLocaleString(ar ? "ar-EG" : "en-GB"),
              }))} />
          )}
          {group ? (
            <Select className="mt-3 w-full" disabled={isPending} value={selected}
              aria-label={ar ? "الطالب" : "Student"} onChange={setSelected}
              options={students.map(({ id, name }) => ({
                value: id, disabled: sent.includes(id),
                label: sent.includes(id) ? name + (ar ? " — تم الإرسال" : " — Sent") : name,
              }))} />
          ) : <p className="mt-2 font-semibold text-primary">{session.student?.user?.name || students[0]?.name}</p>}
        </div>
        {group && !selected ? (
          <p role="alert">{ar ? "لا توجد بيانات طلاب لهذه المجموعة." : "No students found for this group."}</p>
        ) : (
          <Form<TeacherFeedback> key={selected || session.id} layout="vertical" disabled={isPending}
            initialValues={{ ...emptyFeedback, ...drafts[selected || session.id] }}
            onValuesChange={(_, values) => {
              setDrafts(old => ({ ...old, [selected || session.id]: values }));
            }}
            onFinish={submit}>
            <div className="max-h-[55dvh] overflow-y-auto px-1">
              <div className="grid items-center gap-x-4 sm:grid-cols-2">
                <Form.Item name="sessionGrade" label={ar ? "تقدير الحصة" : "Session grade"} rules={required}>
                  <Select options={options} placeholder={ar ? "اختر التقدير" : "Choose a grade"} />
                </Form.Item>
                <Form.Item name="isExcusedAbsence" valuePropName="checked">
                  <Checkbox>{ar ? "غياب بعذر" : "Excused absence"}</Checkbox>
                </Form.Item>
                {Object.entries(learningFields).map(([key, names]) => (
                  <Form.Item key={key} name={key} label={names[lang]}>
                    <Input.TextArea rows={2} />
                  </Form.Item>
                ))}
              </div>
              <h3 className="mb-3 border-t pt-4 font-bold">{ar ? "معايير التفاعل" : "Interaction ratings"}</h3>
              <div className="grid gap-x-4 sm:grid-cols-2">
                {Object.entries(interactionFields).map(([key, names]) => (
                  <Form.Item key={key} name={key} label={names[lang]} rules={required}>
                    <Select options={options.filter(o => o.value !== "NEEDS_FOLLOW_UP")}
                      placeholder={ar ? "اختر التقدير" : "Choose a grade"} />
                  </Form.Item>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 border-t pt-4">
              {group && <span className="me-auto text-sm text-slate-500">{sent.length} / {students.length}</span>}
              <Button onClick={onClose}>{ar ? "إلغاء" : "Cancel"}</Button>
              <Button loading={isPending} htmlType="submit" type="primary">
                {ar ? "إرسال التقييم" : "Send feedback"}
              </Button>
            </div>
          </Form>
        )}
      </div>
    </Modal>
  );
}
