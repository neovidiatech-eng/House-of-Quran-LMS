export type ScheduleType = 'full' | 'half';

export interface CreateSchedulePayload {
    studentId?: string;
    studentIds?: string[];
    teacherId: string;
    subject_id: string;
    title: string;
    description?: string;
    link?: string;
    notes?: string;
    start_time: string;
    // type: ScheduleType;
    notification_Time: string;
}

export interface UpdateSchedulePayload {
    title: string;
    description?: string;
    link?: string;
    notes?: string;
    status: string;
    start_time: string;
    // type: ScheduleType;
    notification_Time: string;
}
export type DayOfWeek =
    | 'Saturday'
    | 'Sunday'
    | 'Monday'
    | 'Tuesday'
    | 'Wednesday'
    | 'Thursday'
    | 'Friday';

export interface CreateRecurringSchedulePayload {
    studentId?: string;
    studentIds?: string[];
    teacherId: string;
    subject_id: string;
    title: string;
    description?: string;
    link?: string;
    notes?: string;
    startTime?: string;
    days?: DayOfWeek[];
    startDate?: string;
    endDate?: string;
    notification_Time: string;
    sessions?: { date: string; startTime: string }[];
    // type: ScheduleType;
}

// Aliases for Services
export type CreateSessionBody = CreateSchedulePayload;
export type CreateRecurringSessionBody = CreateRecurringSchedulePayload;
export type UpdateSessionBody = UpdateSchedulePayload;

export interface User {
    id: string;
    name: string;
    email: string;
    phone: string;
    code_country: string;
}

export interface Student {
    id: string;
    user_id: string;
    birth_date: string;
    gender: string;
    active: boolean;
    createdAt: string;
    updatedAt: string;
    sessions: number;
    sessions_attended: number;
    sessions_remaining: number;
    points?: number;
    avgRating?: number;
    totalReviews?: number;
    paid?: string | boolean;
    rankId?: string | null;
    planId: string | null;
    country: string;
    status: string;
    user: User;
}

export interface Teacher {
    id: string;
    user_id: string;
    currencyId: string;
    hour_price: number;
    group_hour_price?: number;
    gender: string;
    active: boolean;
    createdAt: string;
    updatedAt: string;
    avgRating?: number;
    totalReviews?: number;
    approved?: boolean;
    roleId?: string | null;
    user: User;
    meeting_link?: string | null;
}

export interface ScheduleSubject {
    id: string;
    name_en: string;
    name_ar: string;
    active: boolean;
    color: string;
    createdAt: string;
    updatedAt: string;
}

export interface ScheduleLog {
    id: string;
    scheduleId: string;
    joinTime_student: string | null;
    leaveTime_student: string | null;
    joinTime_teacher: string | null;
    leaveTime_teacher: string | null;
    joinTime_moderator: string | null;
    leaveTime_moderator: string | null;
    duration_student: number | null;
    duration_teacher: number | null;
    isTeacherLate: boolean;
    isTeacherCompleted: boolean;
    isStudentAttended: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface ScheduleReview {
    id: string;
    scheduleId: string;
    reviewerId: string;
    revieweeId: string;
    rating: number;
    comment: string;
    role: string;
    isHidden: boolean;
    createdAt: string;
}

export interface Schedule {
    id: string;
    teacherId: string;
    studentId?: string | null;
    supervisorId?: string | null;
    subjectId: string;
    status: string;
    title: string | null;
    description: string | null;
    type?: string;
    start_time: string;
    end_time: string;
    link: string;
    notes: string | null;
    createdAt: string;
    updatedAt: string;
    is_recurring: boolean;
    isGroup?: boolean;
    maxStudents?: string | number;
    day_of_week: string | null;
    parent_recurring_id: string | null;
    rescheduledFromId?: string | null;
    rescheduledToId?: string | null;
    student?: Student;
    students?: Student[];
    groupStudents?: {
        id?: string;
        student_id?: string;
        studentId?: string;
        schedule_id?: string;
        student?: Student;
    }[];
    teacher: Teacher;
    subject?: ScheduleSubject;
    scheduleLogs?: ScheduleLog | null;
    reviews?: ScheduleReview[];
    display_start_time?: string;
    display_end_time?: string;
    display_timezone?: string;
}

export interface Pagination {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
}

export interface SessionsPagination {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
}

export interface GetSessionsResponse {
    message: string;
    status: number;
    lang?: string;
    data: {
        schedules: Schedule[];
        pagination: SessionsPagination;
    };
}

export interface GetUserSchedulesResponse {
    message: string;
    status: number;
    data: Schedule[];
}

export interface SendReviewSchedulePayload {
    comment?: string;
    rating?: number;
    teacherAttended?: boolean;
    studentAttended?: boolean;
    studentId?: string;
    newMemorization?: string;
    revision?: string;
    tajweed?: string;
    recitation?: string;
    noorAlBayan?: string;
    sessionGrade?: 'EXCELLENT' | 'VERY_GOOD' | 'GOOD' | 'NEEDS_FOLLOW_UP';
    cameraCommitment?: 'EXCELLENT' | 'VERY_GOOD' | 'GOOD';
    audioConnectionQuality?: 'EXCELLENT' | 'VERY_GOOD' | 'GOOD';
    teacherInteraction?: 'EXCELLENT' | 'VERY_GOOD' | 'GOOD';
    tajweedMastery?: 'EXCELLENT' | 'VERY_GOOD' | 'GOOD';
    isExcusedAbsence?: boolean;
}
