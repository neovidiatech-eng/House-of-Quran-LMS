import {
  X,
  Calendar,
  Clock,
  User,
  GraduationCap,
  FileText,
  ExternalLink,
  Repeat,
  Edit,
  Loader2,
  Star,
  MessageSquare,
  Activity,
  LogIn,
  LogOut,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Schedule } from "../../types/scheduales";
import { useGetBatchSchedules } from "../../features/admin/hooks/useSchedules";
import { useMemo } from "react";
import { Tooltip } from "antd";

interface ViewSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: Schedule | null;
  groupedSessions?: Schedule[];
  allSessions?: Schedule[];
  onEditSession?: (session: Schedule) => void;
}

export default function ViewSessionModal({
  isOpen,
  onClose,
  session,
  groupedSessions: initialGroupedSessions,
  allSessions = [],
  onEditSession,
}: ViewSessionModalProps) {
  const { t, i18n } = useTranslation();
  const language = i18n.language.split("-")[0];

  const { data: allSchedulesData, isLoading: isFetchingBatch } = useGetBatchSchedules(session?.parent_recurring_id, isOpen);

  const groupedSessions = useMemo<Schedule[]>(() => {
    if (!session?.parent_recurring_id) {
      return initialGroupedSessions || (session ? [session] : []);
    }
    const batchList = allSchedulesData?.data?.schedules ?? (allSchedulesData?.data as any)?.schedule;
    if (batchList) {
      return batchList.filter(
        (s: Schedule) => s.parent_recurring_id === session.parent_recurring_id
      );
    }
    return initialGroupedSessions || [];
  }, [session, allSchedulesData, initialGroupedSessions]);

  const enrolledStudents = useMemo(() => {
    if (!session) return [];

    if (session.groupStudents && Array.isArray(session.groupStudents) && session.groupStudents.length > 0) {
      return session.groupStudents
        .map((gs: any) => gs?.student?.user?.name || gs?.student?.name || "")
        .filter(Boolean);
    }

    if (session.students && Array.isArray(session.students) && session.students.length > 0) {
      return session.students
        .map((st: any) => st?.user?.name || st?.name || "")
        .filter(Boolean);
    }

    if (session.student) {
      const singleName = session.student.user?.name || (session.student as any).name || "";
      return singleName ? [singleName] : [];
    }

    return [];
  }, [session]);

  const getStatusStyle = (status: string) => {
    switch (status?.toLowerCase()) {
      case "scheduled":
        return "bg-primary-50 text-blue-600 border-blue-100";
      case "completed":
        return "bg-emerald-50 text-emerald-600 border-emerald-100";
      case "cancelled":
        return "bg-red-50 text-red-600 border-red-100";
      default:
        return "bg-gray-50 text-gray-600 border-gray-100";
    }
  };

  const formatDateTime = (dateString: string) => {
    if (!dateString) return { date: "", time: "" };
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return { date: dateString, time: "" };
      const formattedDate = date.toLocaleDateString(
        language === "ar" ? "ar-EG" : "en-US",
        {
          day: "numeric",
          month: "long",
          year: "numeric",
        },
      );
      const formattedTime = date.toLocaleTimeString(
        language === "ar" ? "ar-EG" : "en-US",
        {
          hour: "2-digit",
          minute: "2-digit",
        },
      );
      return { date: formattedDate, time: formattedTime };
    } catch {
      return { date: dateString, time: "" };
    }
  };

  const calculateDuration = (startTime: any, endTime: any) => {
    if (!startTime || !endTime) return 0;

    // Check if they are full ISO/Date strings by trying to parse them with Date
    const start = new Date(startTime).getTime();
    const end = new Date(endTime).getTime();

    if (!isNaN(start) && !isNaN(end)) {
      return Math.max(0, Math.round((end - start) / 60000));
    }

    // If not parseable as full dates, fall back to "HH:MM" string split
    try {
      const getMinutes = (timeStr: string) => {
        // If it contains "T", extract the time part first
        const cleanTime = timeStr.includes("T")
          ? timeStr.split("T")[1]
          : timeStr;
        const parts = cleanTime.split(":");
        const h = Number(parts[0]) || 0;
        const m = Number(parts[1]) || 0;
        return h * 60 + m;
      };

      const startTotal = getMinutes(String(startTime));
      const endTotal = getMinutes(String(endTime));
      let diff = endTotal - startTotal;
      if (diff < 0) diff += 24 * 60;
      return diff;
    } catch {
      return 0;
    }
  };

  if (!isOpen || !session) return null;

  const { date: sessionDate, time: sessionTime } = formatDateTime(
    session.start_time,
  );
  const { time: endTime } = formatDateTime(session.end_time);
  const duration = calculateDuration(session.start_time, session.end_time);

  return (
    <div className="fixed inset-0 !mt-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4 font-sans transition-all">
      <div className="bg-white rounded-[28px] shadow-[0_20px_50px_rgba(0,0,0,0.15)] w-full max-w-[1000px] max-h-[92vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="px-8 py-5 border-b border-gray-100 flex items-start justify-between bg-white shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-[14px] bg-primary-50 flex items-center justify-center">
              <Calendar className="w-6 h-6 text-[#6366f1]" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 leading-tight">
                {t("sessionDetails")}
              </h2>
              <p className="text-[13px] font-semibold text-gray-400 mt-0.5">
                {session.title}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold border uppercase tracking-widest ${getStatusStyle(session.status)}`}
            >
              {t(session.status?.toLowerCase() || "")}
            </span>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-col lg:flex-row overflow-hidden flex-1">
          {/* Left Column - Session Details */}
          <div className="w-full lg:w-[58%] p-6 md:p-8 bg-white overflow-y-auto custom-scrollbar">
            {/* People & Subject */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
              <div className="flex items-start gap-4 group">
                <div className="p-2.5 rounded-xl bg-primary-50 text-blue-500 group-hover:scale-110 transition-transform">
                  <User className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">
                    {t("studentLabel")} {enrolledStudents.length > 1 ? `(${enrolledStudents.length})` : ''}
                  </p>
                  {enrolledStudents.length === 0 ? (
                    <p className="text-sm font-bold text-gray-900">—</p>
                  ) : enrolledStudents.length === 1 ? (
                    <div className="flex items-center gap-2 mt-1">
                      <Tooltip title={enrolledStudents[0]} placement="top">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold text-xs shadow-sm ring-2 ring-white cursor-pointer hover:scale-110 transition-all">
                          {enrolledStudents[0].charAt(0).toUpperCase()}
                        </div>
                      </Tooltip>
                      <p className="text-sm font-bold text-gray-900">{enrolledStudents[0]}</p>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex -space-x-2 space-x-reverse items-center p-0.5">
                        {enrolledStudents.slice(0, 4).map((name, idx) => {
                          const AVATAR_BG = [
                            "from-indigo-500 to-purple-600",
                            "from-blue-500 to-cyan-600",
                            "from-emerald-500 to-teal-600",
                            "from-amber-500 to-orange-600",
                            "from-rose-500 to-pink-600",
                          ];
                          return (
                            <Tooltip key={idx} title={name} placement="top">
                              <div
                                className={`w-8 h-8 rounded-full text-white flex items-center justify-center font-bold text-xs ring-2 ring-white shadow-sm bg-gradient-to-br ${AVATAR_BG[idx % AVATAR_BG.length]} cursor-pointer hover:z-10 hover:scale-110 transition-all`}
                              >
                                {name.charAt(0).toUpperCase()}
                              </div>
                            </Tooltip>
                          );
                        })}
                        {enrolledStudents.length > 4 && (
                          <Tooltip
                            placement="top"
                            title={
                              <div className="p-1 space-y-1 text-xs max-h-48 overflow-y-auto custom-scrollbar">
                                <div className="font-bold border-b border-gray-700 pb-1 mb-1 text-gray-200">
                                  {language === 'ar' ? `بقية الطلاب (${enrolledStudents.length - 4}):` : `Other Students (${enrolledStudents.length - 4}):`}
                                </div>
                                {enrolledStudents.slice(4).map((n, idx) => (
                                  <div key={idx} className="flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 inline-block" />
                                    {n}
                                  </div>
                                ))}
                              </div>
                            }
                          >
                            <div className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-900 text-white flex items-center justify-center font-bold text-xs ring-2 ring-white shadow-sm cursor-pointer hover:z-10 hover:scale-110 transition-all">
                              +{enrolledStudents.length - 4}
                            </div>
                          </Tooltip>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-4 group">
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-500 group-hover:scale-110 transition-transform">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">
                    {t("teacherLabel")}
                  </p>
                  <p className="text-sm font-bold text-gray-900">
                    {session.teacher?.user?.name || "—"}
                  </p>
                </div>
              </div>
              {/* 
              <div className="flex items-start gap-4 group">
                <div className="p-2.5 rounded-xl bg-fuchsia-50 text-fuchsia-500 group-hover:scale-110 transition-transform">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">{t('subjectLabel')}</p>
                  <p className="text-sm font-bold text-gray-900">{session.course.title ||""}</p>
                </div>
              </div>  */}

              <div className="flex items-start gap-4 group">
                <div className="p-2.5 rounded-xl bg-amber-50 text-amber-500 group-hover:scale-110 transition-transform">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">
                    {t("type")}
                  </p>
                  <p className="text-sm font-bold text-gray-900">
                    {t(session.type?.toLowerCase() || "") ||
                      session.type ||
                      "—"}
                  </p>
                </div>
              </div>
            </div>

            {/* Schedule & Duration Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="bg-primary-50/50 rounded-2xl p-4 border border-indigo-100/50">
                <div className="flex items-center gap-2 mb-2 text-indigo-400">
                  <Calendar className="w-3.5 h-3.5" />
                  <p className="text-[10px] font-bold uppercase tracking-wider">
                    {t("date")}
                  </p>
                </div>
                <p className="text-sm font-black text-indigo-700">
                  {sessionDate}
                </p>
              </div>
              <div className="bg-emerald-50/50 rounded-2xl p-4 border border-emerald-100/50">
                <div className="flex items-center gap-2 mb-2 text-emerald-400">
                  <Clock className="w-3.5 h-3.5" />
                  <p className="text-[10px] font-bold uppercase tracking-wider">
                    {t("time")}
                  </p>
                </div>
                <p className="text-sm font-black text-emerald-700" dir="ltr">
                  {sessionTime} — {endTime}
                </p>
              </div>
              <div className="bg-amber-50/50 rounded-2xl p-4 border border-amber-100/50">
                <div className="flex items-center gap-2 mb-2 text-amber-400">
                  <Clock className="w-3.5 h-3.5" />
                  <p className="text-[10px] font-bold uppercase tracking-wider">
                    {t("duration")}
                  </p>
                </div>
                <p className="text-sm font-black text-amber-700">
                  {duration} {t("minutes")}
                </p>
              </div>
            </div>

            {/* Meeting Link */}
            {/* {session.link && (
              <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 mb-6">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                  {t("meetingLink")}
                </p>
                <div className="flex items-center gap-3">
                  {session.status?.toLowerCase() === 'completed' ? (
                    <button
                      disabled
                      className="flex items-center gap-2 px-5 py-2.5 bg-gray-200 text-gray-400 rounded-xl text-xs font-bold shadow-sm cursor-not-allowed opacity-60"
                    >
                      <Video className="w-4 h-4" />
                      {t("joinSession")}
                    </button>
                  ) : (
                    <a
                      href={session.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary text-white rounded-xl transition-all text-xs font-bold shadow-sm active:scale-95"
                    >
                      <Video className="w-4 h-4" />
                      {t("joinSession")}
                    </a>
                  )}
                  <span className="text-xs text-gray-400 break-all" dir="ltr">
                    {session.link}
                  </span>
                </div>
              </div>
            )} */}

            {/* Notes */}
            {session.notes && (
              <div className="bg-gray-50  rounded-2xl p-4 border border-gray-100">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-3.5 h-3.5 text-gray-400" />
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    {t("notes")}
                  </p>
                </div>
                <p className="text-sm font-medium text-gray-700 leading-relaxed">
                  {session.notes}
                </p>
              </div>
            )}

            {/* Reviews */}
            {session.reviews && session.reviews.length > 0 && (
              <div className="mt-6 space-y-4">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-indigo-500" />
                  {language === 'ar' ? 'التقييمات' : 'Reviews'}
                </h3>
                {session.reviews.map((review: any) => {
                  let reviewerName = "";
                  if (review.role === 'teacher') {
                    reviewerName = session.teacher?.user?.name || (session.teacher as any)?.name || "";
                  } else if (review.role === 'student') {
                    if (session.student && (session.student?.user?.id === review.reviewerId || session.student?.id === review.reviewerId)) {
                      reviewerName = session.student?.user?.name || (session.student as any)?.name || "";
                    } else if (session.students) {
                      const st = session.students.find((s:any) => s.user?.id === review.reviewerId || s.id === review.reviewerId);
                      if (st) reviewerName = st.user?.name || (st as any).name || "";
                    }
                    if (!reviewerName && session.groupStudents) {
                      const gs = session.groupStudents.find((g:any) => g.student?.user?.id === review.reviewerId || g.student?.id === review.reviewerId);
                      if (gs) reviewerName = gs.student?.user?.name || (gs.student as any)?.name || "";
                    }
                  }

                  const roleText = review.role === 'teacher' 
                    ? (language === 'ar' ? 'معلم' : 'Teacher')
                    : (language === 'ar' ? 'طالب' : 'Student');

                  return (
                    <div key={review.id} className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-bold text-gray-900">
                            {reviewerName || (language === 'ar' ? 'مستخدم مجهول' : 'Unknown User')}
                          </p>
                          <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
                            {roleText}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${
                                i < (review.rating || 0)
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'fill-gray-200 text-gray-200'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-sm font-medium text-gray-700 leading-relaxed whitespace-pre-line mt-2">
                          {review.comment}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Session Logs */}
            <div className="mt-6 space-y-3">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <Activity className="w-4 h-4 text-indigo-500" />
                {language === "ar" ? "سجل الحضور والانصراف" : "Session Logs"}
              </h3>

              {!session.scheduleLogs ? (
                <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 text-center text-xs text-gray-400">
                  {language === "ar"
                    ? "لا توجد سجلات حضور لهذه الجلسة"
                    : "No attendance logs available for this session"}
                </div>
              ) : (
                (() => {
                  const logs = session.scheduleLogs;
                  const formatLogTime = (iso: string | null) => {
                    if (!iso) return language === "ar" ? "لم يُسجل" : "—";
                    const d = new Date(iso);
                    if (isNaN(d.getTime())) return iso;
                    return d.toLocaleTimeString(
                      language === "ar" ? "ar-EG" : "en-US",
                      { hour: "2-digit", minute: "2-digit", second: "2-digit" }
                    );
                  };
                  const formatLogDuration = (mins: number | null) => {
                    if (mins === null || mins === undefined) return "—";
                    const rounded = Math.round(mins * 10) / 10;
                    return `${rounded} ${language === "ar" ? "دقيقة" : "min"}`;
                  };

                  const logEntries = [
                    {
                      key: "student",
                      label: language === "ar" ? "الطالب" : "Student",
                      joinTime: logs.joinTime_student,
                      leaveTime: logs.leaveTime_student,
                      duration: logs.duration_student,
                      badge: logs.isStudentAttended
                        ? {
                            text: language === "ar" ? "حضر" : "Attended",
                            className: "bg-emerald-50 text-emerald-700 border-emerald-200",
                          }
                        : {
                            text: language === "ar" ? "لم يحضر" : "Absent",
                            className: "bg-gray-100 text-gray-500 border-gray-200",
                          },
                    },
                    {
                      key: "teacher",
                      label: language === "ar" ? "المعلم" : "Teacher",
                      joinTime: logs.joinTime_teacher,
                      leaveTime: logs.leaveTime_teacher,
                      duration: logs.duration_teacher,
                      badge: logs.isTeacherLate
                        ? {
                            text: language === "ar" ? "متأخر" : "Late",
                            className: "bg-amber-50 text-amber-700 border-amber-200",
                          }
                        : logs.joinTime_teacher
                        ? {
                            text: language === "ar" ? "في الموعد" : "On Time",
                            className: "bg-emerald-50 text-emerald-700 border-emerald-200",
                          }
                        : null,
                    },
                    {
                      key: "moderator",
                      label: language === "ar" ? "المشرف" : "Supervisor",
                      joinTime: logs.joinTime_moderator,
                      leaveTime: logs.leaveTime_moderator,
                      duration: null,
                      badge: logs.joinTime_moderator
                        ? {
                            text: language === "ar" ? "دخل الجلسة" : "Joined",
                            className: "bg-indigo-50 text-indigo-700 border-indigo-200",
                          }
                        : null,
                    },
                  ];

                  return (
                    <div className="grid grid-cols-1 gap-3">
                      {logEntries.map((entry) => (
                        <div
                          key={entry.key}
                          className="bg-gray-50 rounded-2xl p-4 border border-gray-100"
                        >
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <span className="text-xs font-bold text-gray-900">
                              {entry.label}
                            </span>
                            <div className="flex items-center gap-2">
                              {entry.duration !== null && (
                                <span className="text-[11px] font-semibold text-gray-600 bg-white px-2 py-0.5 rounded-lg border border-gray-200">
                                  {formatLogDuration(entry.duration)}
                                </span>
                              )}
                              {entry.badge && (
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${entry.badge.className}`}
                                >
                                  {entry.badge.text}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3 text-xs">
                            <div className="flex items-center gap-2 bg-white rounded-xl px-3 py-2 border border-gray-100">
                              <LogIn className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                              <div className="min-w-0">
                                <p className="text-[10px] text-gray-400 font-medium">
                                  {language === "ar" ? "وقت الدخول" : "Join Time"}
                                </p>
                                <p className="font-semibold text-gray-800 truncate" dir="ltr">
                                  {formatLogTime(entry.joinTime)}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 bg-white rounded-xl px-3 py-2 border border-gray-100">
                              <LogOut className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                              <div className="min-w-0">
                                <p className="text-[10px] text-gray-400 font-medium">
                                  {language === "ar" ? "وقت الخروج" : "Leave Time"}
                                </p>
                                <p className="font-semibold text-gray-800 truncate" dir="ltr">
                                  {formatLogTime(entry.leaveTime)}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()
              )}
            </div>
          </div>

          {/* Right Column - Recurring Sessions / Other Sessions */}
          <div className="w-full lg:w-[42%] bg-[#fcfdfe] border-l border-gray-100/80 flex flex-col overflow-hidden">
            {/* Recurring Sessions Header */}
            {(session.is_recurring || session.parent_recurring_id) &&
              groupedSessions &&
              groupedSessions.length > 1 ? (
              <>
                <div className="p-6 border-b border-gray-100/50 flex items-center justify-between bg-white/50 backdrop-blur-sm shrink-0">
                  <div className="flex items-center gap-2">
                    <Repeat className="w-4 h-4 text-indigo-500" />
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-gray-900 text-sm">
                        {t("recurringSessions")}
                      </h3>
                      {isFetchingBatch && (
                        <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
                      )}
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-primary-50 text-indigo-600 border border-indigo-100 text-[10px] font-bold rounded-full uppercase tracking-wider shadow-sm">
                    {groupedSessions.length} {t("sessions")}
                  </span>
                </div>
                <div className="flex-1 overflow-y-auto p-6 space-y-3 custom-scrollbar">
                  {groupedSessions.map((s) => {
                    const { date, time } = formatDateTime(s.start_time);
                    const { time: endT } = formatDateTime(s.end_time);
                    const isCurrent = s.id === session.id;

                    return (
                      <div
                        key={s.id}
                        className={`bg-white border rounded-2xl p-4 transition-all ${isCurrent
                          ? "border-indigo-200 ring-2 ring-indigo-500/10 shadow-sm"
                          : "border-gray-100 hover:border-gray-200"
                          }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">
                                {t(s.day_of_week?.toLowerCase() || "") ||
                                  s.day_of_week ||
                                  "—"}
                              </span>

                              {isCurrent && (
                                <span className="text-[8px] font-black text-indigo-600 bg-primary-50 px-1.5 py-0.5 rounded">
                                  CURRENT
                                </span>
                              )}
                            </div>

                            <p className="text-sm font-bold text-gray-900 mb-0.5">
                              {s.title}
                            </p>

                            <p className="text-[11px] font-bold text-gray-800">
                              {date}
                            </p>

                            <p
                              className="text-[10px] font-bold text-gray-400 mt-0.5"
                              dir="ltr"
                            >
                              {time} - {endT}
                            </p>
                          </div>

                          <div className="flex flex-col items-end gap-2">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-md text-[9px] font-bold border uppercase tracking-widest ${getStatusStyle(s.status)}`}
                            >
                              {t(s.status?.toLowerCase() || "")}
                            </span>

                            <div className="flex items-center gap-2 mt-1">
                              {s.link && (
                                <a
                                  href={s.link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-indigo-500 hover:text-indigo-700 transition-colors"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              )}
                              {onEditSession && (
                                <button
                                  onClick={() => onEditSession(s)}
                                  className="text-amber-500 hover:text-amber-700 transition-colors"
                                  title={t("edit")}
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : allSessions.length > 1 ? (
              <>
                <div className="p-6 border-b border-gray-100/50 flex items-center justify-between bg-white/50 backdrop-blur-sm shrink-0">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-indigo-500" />
                    <h3 className="font-bold text-gray-900 text-sm">
                      {t("otherTeacherSessions")}
                    </h3>
                  </div>
                  <span className="px-3 py-1 bg-primary-50 text-indigo-600 border border-indigo-100 text-[10px] font-bold rounded-full uppercase tracking-wider shadow-sm">
                    {allSessions.length} {t("sessions")}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-3 custom-scrollbar">
                  {allSessions
                    .filter((s) => s.id !== session.id)
                    .map((s) => {
                      const { date, time } = formatDateTime(s.start_time);
                      const dur = calculateDuration(s.start_time, s.end_time);

                      return (
                        <div
                          key={s.id}
                          className="bg-white border border-gray-100 rounded-2xl p-4 hover:border-gray-200 transition-all"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex-1">
                              <p className="text-xs font-bold text-gray-900">
                                {s.title}
                              </p>
                              <p className="text-[10px] font-bold text-gray-400 mt-0.5">
                                {s.student?.user?.name}
                              </p>

                              <div className="flex items-center gap-3 mt-1.5">
                                <span className="text-[10px] font-bold text-gray-400">
                                  {date}
                                </span>
                                <span className="text-[10px] font-bold text-gray-300">
                                  •
                                </span>
                                <span
                                  className="text-[10px] font-bold text-gray-400"
                                  dir="ltr"
                                >
                                  {time}
                                </span>
                                <span className="text-[10px] font-bold text-gray-300">
                                  •
                                </span>
                                <span className="text-[10px] font-bold text-gray-400">
                                  {dur}m
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-md text-[9px] font-bold border uppercase tracking-widest ${getStatusStyle(s.status)}`}
                              >
                                {t(s.status?.toLowerCase() || "")}
                              </span>
                              {onEditSession && (
                                <button
                                  onClick={() => onEditSession(s)}
                                  className="text-amber-500 hover:text-amber-700 transition-colors"
                                  title={t("edit")}
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-4">
                  <Calendar className="w-8 h-8 text-gray-300" />
                </div>
                <p className="text-sm font-bold text-gray-400 mb-1">
                  {language === "ar"
                    ? "لا توجد جلسات أخرى"
                    : "No other sessions"}
                </p>
                <p className="text-xs text-gray-300">
                  {language === "ar"
                    ? "هذه جلسة مستقلة"
                    : "This is a standalone session"}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-5 border-t border-gray-100 bg-white shrink-0">
          <button
            onClick={onClose}
            className="w-full px-6 py-3.5 bg-gray-900 hover:bg-black text-white rounded-2xl transition-all font-bold text-xs shadow-lg active:scale-95"
          >
            {t("close")}
          </button>
        </div>
      </div>
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
      `,
        }}
      />
    </div>
  );
}
