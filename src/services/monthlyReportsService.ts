import api from '../lib/axios';
import { MonthlyReport, MonthlyReportsResponse } from '../types/monthlyReports';

// Axios response.data is the API envelope. The documented API nests useful
// values in envelope.data, while accepting unwrapped payloads for compatibility.
const unwrap = <T = any>(response: { data: any }): T => {
  const body = response.data;
  return (body && typeof body === 'object' && 'data' in body ? body.data : body) as T;
};

export const getMonthlyReports = async (params: Record<string, any> = {}) =>
  unwrap<MonthlyReportsResponse>(await api.get('/monthly-reports', { params }));

export const getTeacherReportStudents = async (params: Record<string, any> = {}) =>
  unwrap<any>(await api.get('/monthly-reports/teacher/students', { params }));

export const getStudentReportHistory = async (studentId: string, params: Record<string, any> = {}) =>
  unwrap<any>(await api.get(`/monthly-reports/students/${studentId}/history`, { params }));

export const getMonthlyReport = async (id: string) =>
  unwrap<MonthlyReport>(await api.get(`/monthly-reports/${id}`));

export interface MonthlyReportDraftPayload {
  studentId: string; month: number; year: number; teacherId?: string;
  overallGrade?: import('../types/monthlyReports').ReportGrade;
  cameraCommitment?: import('../types/monthlyReports').InteractionRating;
  audioConnectionQuality?: import('../types/monthlyReports').InteractionRating;
  teacherInteraction?: import('../types/monthlyReports').InteractionRating;
  tajweedMastery?: import('../types/monthlyReports').InteractionRating;
  strengths?: string[]; homeRecommendations?: string[];
  nextMonthPlan?: Record<string, string>;
}
export const createMonthlyReport = async (payload: MonthlyReportDraftPayload) =>
  unwrap<MonthlyReport>(await api.post('/monthly-reports', payload));

export const updateMonthlyReport = async (id: string, payload: Partial<MonthlyReportDraftPayload> & { sessionsData?: Array<Record<string, any>> }) =>
  unwrap<MonthlyReport>(await api.patch(`/monthly-reports/${id}`, payload));

export const refreshMonthlyReport = async (id: string) =>
  unwrap<MonthlyReport>(await api.post(`/monthly-reports/${id}/refresh`));

export const submitMonthlyReport = async (id: string) =>
  unwrap<MonthlyReport>(await api.post(`/monthly-reports/${id}/submit`));

export const reviewMonthlyReport = async (id: string, payload: { action: import('../types/monthlyReports').MonthlyReportReviewAction; qualityNotes?: string; adminNotes?: string; revisionNotes?: string }) =>
  unwrap<MonthlyReport>(await api.post(`/monthly-reports/${id}/review`, payload));

export const acknowledgeMonthlyReport = async (id: string, parentNotes?: string) =>
  unwrap<MonthlyReport>(await api.post(`/monthly-reports/${id}/acknowledge`, parentNotes === undefined ? {} : { parentNotes }));

export const deleteMonthlyReport = async (id: string) =>
  unwrap(await api.delete(`/monthly-reports/${id}`));

export const submitSessionFeedback = async (scheduleId: string, payload: Record<string, any>) =>
  unwrap(await api.post(`/schedules/${scheduleId}/review`, payload));

export const updateSessionFeedback = async (reviewId: string, payload: Record<string, any>) =>
  unwrap(await api.patch(`/feedback/${reviewId}`, payload));

export const getFeedback = async (params: Record<string, any> = {}) =>
  unwrap<any>(await api.get('/feedback', { params }));
