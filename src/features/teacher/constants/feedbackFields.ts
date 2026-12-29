import type { ReportGrade } from "../../../types/monthlyReports";

export const learningFields = {
  newMemorization: ["الحفظ الجديد", "New memorization"],
  revision: ["المراجعة", "Revision"],
  tajweed: ["التجويد", "Tajweed"],
  recitation: ["التلاوة", "Recitation"],
  noorAlBayan: ["نور البيان", "Noor Al-Bayan"],
  comment: ["ملاحظات المعلم", "Teacher comments"],
};

export const interactionFields = {
  cameraCommitment: ["الالتزام بالكاميرا", "Camera commitment"],
  audioConnectionQuality: ["جودة الصوت والاتصال", "Audio and connection quality"],
  teacherInteraction: ["التفاعل مع المعلم", "Interaction with teacher"],
  tajweedMastery: ["إتقان التجويد", "Tajweed mastery"],
};

export const grades: Record<ReportGrade, string[]> = {
  EXCELLENT: ["ممتاز", "Excellent"],
  VERY_GOOD: ["جيد جدًا", "Very good"],
  GOOD: ["جيد", "Good"],
  NEEDS_FOLLOW_UP: ["يحتاج إلى متابعة", "Needs follow-up"],
};

