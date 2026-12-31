import { useState } from "react";
import { Input, Modal, message } from "antd";
import { useTranslation } from "react-i18next";
import { useZeroTeacherBalance } from "../../features/admin/hooks/useTeacher";
import type { Teacher } from "../../types/teachers";

export default function ZeroTeacherBalanceModal({ teacher, onClose }: { teacher: Teacher; onClose: () => void }) {
    const { t, i18n } = useTranslation();
    const [notes, setNotes] = useState("");
    const { mutate, isPending } = useZeroTeacherBalance();

    return (
        <Modal
            open
            centered
            styles={{ container: { borderRadius: 16 } }}
            title={t("zeroTeacherBalance.title")}
            okText={t("zeroTeacherBalance.confirm")}
            cancelText={t("cancel")}
            confirmLoading={isPending}
            okButtonProps={{ danger: true }}
            cancelButtonProps={{ disabled: isPending }}
            closable={!isPending}
            onCancel={() => { if (!isPending) onClose(); }}
            onOk={() => {
                if (isPending) return;
                mutate({ id: teacher.id, notes }, {
                    onSuccess: () => {
                        message.success(t("zeroTeacherBalance.success"));
                        onClose();
                    },
                });
            }}
        >
            <div dir={i18n.dir()}>
                <p className="mb-4">{t("zeroTeacherBalance.description", { name: teacher.user?.name || teacher.id })}</p>
                <label htmlFor="zero-balance-notes" className="mb-1 block font-medium">{t("zeroTeacherBalance.notes")}</label>
                <Input.TextArea id="zero-balance-notes" rows={3} value={notes} disabled={isPending}
                    onChange={event => setNotes(event.target.value)} />
            </div>
        </Modal>
    );
}
