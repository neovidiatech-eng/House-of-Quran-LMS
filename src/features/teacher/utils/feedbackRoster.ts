import type { Schedule } from '../../../types/scheduales';

export function feedbackRoster(session: Schedule) {
  const roster = new Map<string, string>();

  for (const student of session.students ?? []) {
    if (student.id) roster.set(student.id, student.user?.name || student.id);
  }

  for (const row of session.groupStudents ?? []) {
    const id = row.student?.id || row.studentId || row.student_id;
    if (id) roster.set(id, row.student?.user?.name || roster.get(id) || id);
  }

  if (!roster.size && session.isGroup) {
    const id = session.student?.id || session.studentId;
    if (id) roster.set(id, session.student?.user?.name || id);
  }

  return Array.from(roster, ([id, name]) => ({ id, name }));
}
