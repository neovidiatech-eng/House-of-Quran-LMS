import { useTranslation } from "react-i18next";
import type { FeedBackItem } from "../../../types/feedback";

function FeedbackFields({ fields }: { fields: object }) {
    const { t } = useTranslation();
    return (
        <dl className="grid gap-2 text-sm">
            {Object.entries(fields).map(([key, value]) => {
                const label = t(`feedbackFields.${key}`, { defaultValue: key });
                let content;
                if (/password|token|secret/i.test(key)) {
                    content = t("feedbackFields.redacted");
                } else if (value == null || value === "") {
                    content = t("feedbackFields.empty");
                } else if (typeof value === "boolean") {
                    content = t(value ? "feedbackFields.yes" : "feedbackFields.no");
                } else if (typeof value === "object" && Object.keys(value).length) {
                    content = <FeedbackFields fields={value} />;
                } else {
                    content = typeof value === "object" ? JSON.stringify(value) : String(value);
                }
                return (
                    <div key={key} className="min-w-0 rounded-lg bg-gray-50 px-3 py-2">
                        <dt className="font-medium text-gray-600">{label}</dt>
                        <dd className="whitespace-pre-wrap break-words text-gray-900" dir="auto">{content}</dd>
                    </div>
                );
            })}
        </dl>
    );
}

export default function FeedbackDetails({ feedback }: { feedback: FeedBackItem }) {
    const { t } = useTranslation();
    return (
        <div className="space-y-4">
            <details>
                <summary className="mb-2 cursor-pointer font-semibold">{t("feedbackFields.schedule")}</summary>
                <FeedbackFields fields={feedback.schedule} />
            </details>
            <h4 className="font-semibold">{t("feedbackFields.reviews")} ({feedback.reviews.length})</h4>
            {feedback.reviews.length === 0 && <p>{t("feedbackFields.none")}</p>}
            {feedback.reviews.map(({ reviewer, reviewee, ...review }) => (
                <section key={review.id} className="space-y-3 rounded-xl border p-3">
                    <h5 className="font-semibold">{reviewer.name} → {reviewee.name}</h5>
                    <FeedbackFields fields={review} />
                    {Object.entries({ reviewer, reviewee }).map(([role, person]) => (
                        <details key={role}>
                            <summary className="mb-2 cursor-pointer font-medium">
                                {t(`feedbackFields.${role}`)} · {person.name}
                            </summary>
                            <FeedbackFields fields={person} />
                        </details>
                    ))}
                </section>
            ))}
        </div>
    );
}
