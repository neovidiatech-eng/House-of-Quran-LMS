export type ReportGrade = 'EXCELLENT' | 'VERY_GOOD' | 'GOOD' | 'NEEDS_FOLLOW_UP';
export type InteractionRating = 'EXCELLENT' | 'VERY_GOOD' | 'GOOD';
export type MonthlyReportStatus = 'draft' | 'submitted' | 'published';
export type MonthlyReportReviewAction = 'approve' | 'publish' | 'return';

export interface MonthlyReport {
  id: string;
  studentId?: string;
  teacherId?: string;
  month: number;
  year: number;
  status: MonthlyReportStatus;
  overallGrade?: ReportGrade;
  student?: { id?: string; user?: { name?: string; email?: string } };
  teacher?: { id?: string; user?: { name?: string; email?: string } };
  sessionsData?: Array<Record<string, any>>;
  strengths?: string[];
  homeRecommendations?: string[];
  nextMonthPlan?: Record<string, string>;
  qualityNotes?: string;
  adminNotes?: string;
  revisionNotes?: string;
  parentAcknowledgedAt?: string | null;
  parentAcknowledgedById?: string | null;
  parentNotes?: string;
  [key: string]: any;
}

export interface MonthlyReportsResponse {
  data?: {
    items?: MonthlyReport[];
    pagination?: { page: number; limit: number; totalItems: number; totalPages: number; hasNextPage?: boolean };
    stats?: { total: number; draft: number; submitted: number; published: number };
    [key: string]: any;
  } | MonthlyReport[];
  items?: MonthlyReport[];
  pagination?: { page: number; limit: number; totalItems: number; totalPages: number; hasNextPage?: boolean };
  stats?: { total: number; draft: number; submitted: number; published: number };
  [key: string]: any;
}
