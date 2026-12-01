import { useState, useEffect, useMemo } from "react";
import { Search, Plus, Eye, Trash2, Edit, Video, PhoneOff } from "lucide-react";
import Pagination from "../../../components/ui/Pagination";
import { useTranslation } from "react-i18next";
import {
  useSearchSchedules,
  useCreateSchedule,
  useCreateRecurringSchedule,
  useUpdateSchedule,
  useDeleteSchedule,
  useDeleteGroupedSchedule,
} from "../../admin/hooks/useSchedules";
import { useJoinToSession, useEndSession } from "../../../hooks/useSessions";
import { leaveSession } from "../../../services/SessionsServices";
import JitsiMeetingModal, { JitsiRoomData } from "../../../components/modals/JitsiMeetingModal";
import AddSessionModal from "../../../components/modals/AddSessionModal";
import ViewSessionModal from "../../../components/modals/ViewSessionModal";
import EditSessionModal from "../../../components/modals/EditSessionModal";
import ConfirmModal from "../../../components/modals/ConfirmModal";
import { Schedule, UpdateSchedulePayload } from "../../../types/scheduales";
import {
  MultipleSessionsPayload,
} from "../../../lib/schemas/SessionSchema";

import { useSubjects } from "../../admin/hooks/useSubjects";
import { Subject } from "../../../types/subject";
import { Tooltip, Popconfirm } from "antd";

export default function Sessions() {
  const { t, i18n } = useTranslation();
  const language = i18n.language.split("-")[0];
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState<Schedule | null>(null);
  const [groupedSessions, setGroupedSessions] = useState<Schedule[]>([]);
  const [sessionToDelete, setSessionToDelete] = useState<Schedule | null>(null);
  const [now, setNow] = useState(new Date());
  const [activeMeeting, setActiveMeeting] = useState<{
    session: Schedule;
    roomData: JitsiRoomData;
  } | null>(null);
  const [joiningSessionId, setJoiningSessionId] = useState<string | null>(null);
  const [endingSessionId, setEndingSessionId] = useState<string | null>(null);

  // Update current time every 30 seconds to refresh "Join" button state
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const createSchedule = useCreateSchedule();
  const createRecurringSchedule = useCreateRecurringSchedule();
  const updateSchedule = useUpdateSchedule();
  const deleteSchedule = useDeleteSchedule();
  // const deleteGroupedSchedule = useDeleteGroupedSchedule();
  const { mutateAsync: joinToSession } = useJoinToSession();
  const { mutateAsync: endSession } = useEndSession();

  const isSessionCompletedOrEnded = (session: Schedule) => {
    const status = session.status?.toLowerCase();
    return status === 'completed' || status === 'cancelled' || status === 'ended';
  };

  const isJoinable = (startTime: string) => {
    if (!startTime) return false;
    const start = new Date(startTime);
    const fiveMinutesBefore = new Date(start.getTime() - 300000);
    return now >= fiveMinutesBefore;
  };

  const handleEndSession = async (session: Schedule) => {
    try {
      setEndingSessionId(session.id);
      await endSession(session.id);
    } catch (error) {
      console.error("Failed to end session:", error);
    } finally {
      setEndingSessionId(null);
    }
  };

  const handleJoinSession = async (session: Schedule) => {
    try {
      setJoiningSessionId(session.id);
      const roomData = await joinToSession(session.id);
      setActiveMeeting({
        session,
        roomData,
      });
    } catch (error) {
      console.error("Failed to join session:", error);
    } finally {
      setJoiningSessionId(null);
    }
  };

  const handleUpdateSession = async (
    id: string,
    data: UpdateSchedulePayload,
  ) => {
    try {
      await updateSchedule.mutateAsync({ id, data });
    } catch (error) {
      console.error("Update session failed:", error);
      throw error;
    }
  };

  const handleDeleteSession = (session: Schedule) => {
    setSessionToDelete(session);
  };

  const confirmDelete = async () => {
    if (!sessionToDelete) return;
    try {
      await deleteSchedule.mutateAsync(sessionToDelete.id);
      setSessionToDelete(null);
    } catch (error) {
      console.error("Delete session failed:", error);
    }
  };

  const handleAddSession = async (data: any) => {
    try {
      if (data.formData) {
        // Batch / Recurring Scheduling
        const { formData, sessions } = data as MultipleSessionsPayload & {
          isCustomized?: boolean;
          originalGeneratedCount?: number;
        };

        const mappedSessions = sessions.map((session) => ({
          date: session.date,
          startTime: session.time || formData.startTime || '14:00',
        }));

        const studentIdsList = Array.isArray(formData.student)
          ? formData.student.map(String).filter(Boolean)
          : (formData.student ? [String(formData.student)] : []);

        const isGroup = studentIdsList.length > 1;
        const payload: any = {
          isGroup,
          ...(isGroup
            ? { studentIds: studentIdsList }
            : { studentId: studentIdsList[0] || '' }),
          teacherId: formData.teacher,
          subject_id: formData.subject,
          ...(!formData.title?.trim() ? {} : { title: formData.title.trim() }),
          ...(!formData.description ? {} : { description: formData.description }),
          ...(!formData.notes ? {} : { notes: formData.notes }),
          ...(!formData.meetingLink ? {} : { link: formData.meetingLink }),
          notification_Time: formData.notification_Time || '10',
          sessions: mappedSessions,
        };

        const res = await createRecurringSchedule.mutateAsync(payload);
        return res?.data;
      } else {
        // Single Session Scheduling
        const studentIdsList = Array.isArray(data.student)
          ? data.student.map(String).filter(Boolean)
          : (data.student ? [String(data.student)] : []);

        const formattedStartTime = data.sessionDate && data.startTime
          ? `${data.sessionDate} ${data.startTime.length === 5 ? `${data.startTime}:00` : data.startTime}`
          : new Date().toISOString();

        const isGroup = studentIdsList.length > 1;
        const payload: any = {
          isGroup,
          ...(isGroup
            ? { studentIds: studentIdsList, maxStudents: studentIdsList.length }
            : { studentId: studentIdsList[0] || '' }),
          teacherId: data.teacher,
          subject_id: data.subject,
          ...(!data.title?.trim() ? {} : { title: data.title.trim() }),
          ...(!data.description ? {} : { description: data.description }),
          ...(!data.notes ? {} : { notes: data.notes }),
          ...(!data.meetingLink ? {} : { link: data.meetingLink }),
          start_time: formattedStartTime,
          // type: data.type,
          notification_Time: data.notification_Time || '10',
        };

        const res = await createSchedule.mutateAsync(payload);
        return res?.data;
      }
    } catch (error) {
      console.error("Add session failed:", error);
      throw error;
    }
  };



  useEffect(() => {
    if (searchTerm.length > 2) {
      setDebouncedSearch(searchTerm);
    } else {
      setDebouncedSearch("");
    }
  }, [searchTerm]);

  const itemsPerPage = 10;
  const dateFilters = useMemo(() => ({
    fromDate,
    toDate,
  }), [fromDate, toDate]);
  const { data: searchResults } = useSearchSchedules(debouncedSearch, currentPage, itemsPerPage, dateFilters);

  const scheduleData: Schedule[] =
    searchResults?.data?.schedules ?? (searchResults?.data as any)?.schedule ?? [];

  const groupedSchedules: Schedule[] = [];
  const seenParents = new Set<string>();

  // Map each parent_recurring_id to all of its sessions in the list 
  const parentGroups = new Map<string, Schedule[]>();
  scheduleData.forEach((schedule: Schedule) => {
    if (schedule.parent_recurring_id) {
      const group = parentGroups.get(schedule.parent_recurring_id) || [];
      group.push(schedule);
      parentGroups.set(schedule.parent_recurring_id, group);
    }
  });

  scheduleData.forEach((schedule: Schedule) => {
    if (schedule.parent_recurring_id) {
      if (!seenParents.has(schedule.parent_recurring_id)) {
        seenParents.add(schedule.parent_recurring_id);

        const groupSessions = parentGroups.get(schedule.parent_recurring_id) || [];
        const now = new Date().getTime();

        // Separate upcoming vs past sessions to determine the nearest one
        const upcoming = groupSessions.filter(
          (s) => new Date(s.start_time).getTime() >= now
        );

        let nearestSession = schedule;
        if (upcoming.length > 0) {
          // Sort upcoming ascending (closest future date first)
          upcoming.sort(
            (a, b) =>
              new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
          );
          nearestSession = upcoming[0];
        } else if (groupSessions.length > 0) {
          // Sort past descending (closest past date first)
          const past = [...groupSessions];
          past.sort(
            (a, b) =>
              new Date(b.start_time).getTime() - new Date(a.start_time).getTime()
          );
          nearestSession = past[0];
        }

        groupedSchedules.push(nearestSession);
      }
    } else {
      groupedSchedules.push(schedule);
    }
  });

  const totalItems = searchResults?.data?.pagination?.totalItems || 0;
  const totalPages = searchResults?.data?.pagination?.totalPages || 1;

  const displaySchedules = groupedSchedules.filter((session) => {
    const sessionDate = new Date(session.start_time);
    const from = fromDate ? new Date(`${fromDate}T00:00:00`) : null;
    const to = toDate ? new Date(`${toDate}T23:59:59.999`) : null;
    return (!from || sessionDate >= from) && (!to || sessionDate <= to);
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, fromDate, toDate]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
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
        const cleanTime = timeStr.includes("T") ? timeStr.split("T")[1] : timeStr;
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
    } catch (e) {
      return { date: dateString, time: "" };
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status?.toLowerCase()) {
      case "scheduled":
        return "bg-primary-50 text-blue-700 border-blue-200";
      case "planned":
        return "bg-primary-50 text-blue-700 border-blue-200";
      case "completed":
        return "bg-green-50 text-green-700 border-green-200";
      case "cancelled":
        return "bg-red-50 text-red-700 border-red-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  const { data: subjects } = useSubjects();
  const dynamicsubjects = subjects?.subjects || [];

  const getSubjectName = (session: Schedule) => {
    if (session.subject) {
      return language === "ar"
        ? session.subject.name_ar
        : session.subject.name_en;
    }
    const subject = dynamicsubjects.find(
      (s: Subject) => s.id === session.subjectId,
    );
    return subject
      ? language === "ar"
        ? subject.name_ar
        : subject.name_en
      : "subject";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {t("sessionsTitle")}
          </h1>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="flex-1 w-full relative">
              <Search
                className={`absolute ${language === "ar" ? "right-4" : "left-4"} top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5`}
              />
              <input
                type="text"
                placeholder={t("searchSessionsPlaceholder")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full ${language === "ar" ? "pr-12 text-right" : "pl-12"} py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent`}
              />
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <button
                onClick={() => setShowAddModal(true)}
                className="flex flex-1 md:flex-none items-center justify-center gap-2 px-6 py-3 btn-primary text-white rounded-xl transition-colors font-medium whitespace-nowrap"
              >
                <Plus className="w-5 h-5" />
                {t("singleSession")}
              </button>

            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            <label className="block text-start">
              <span className="block text-xs font-medium text-gray-500 mb-1">
                {language === "ar" ? "من تاريخ" : "From Date"}
              </span>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary text-start bg-white"
              />
            </label>
            <label className="block text-start">
              <span className="block text-xs font-medium text-gray-500 mb-1">
                {language === "ar" ? "إلى تاريخ" : "To Date"}
              </span>
              <input
                type="date"
                value={toDate}
                min={fromDate || undefined}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary text-start bg-white"
              />
            </label>
          </div>

          {(fromDate || toDate) && (
            <div className="flex justify-end mt-3">
              <button
                type="button"
                onClick={() => {
                  setFromDate("");
                  setToDate("");
                }}
                className="text-sm font-medium text-primary hover:underline"
              >
                {language === "ar" ? "مسح التاريخ" : "Clear Date"}
              </button>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                  {t("sessionTitleLabel")}
                </th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                  {t("studentLabel")}
                </th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                  {t("teacherLabel")}
                </th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                  {t("subjectLabel")}
                </th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                  {t("dateTime")}
                </th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                  {t("duration")}
                </th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                  {t("status")}
                </th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                  {t("joinSession") || (language === 'ar' ? 'الانضمام للجلسة' : 'Join')}
                </th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                  {t("actions")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {displaySchedules.map((session) => (
                <tr
                  key={session.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">
                        {session.title}
                      </span>
                      {/* {(session.is_recurring || session.parent_recurring_id) && (
                          <span title={language === 'ar' ? 'جلسة متكررة' : 'Recurring Session'} className="flex items-center justify-center p-1 bg-primary-50 text-indigo-500 rounded text-xs">
                            <RefreshCw className="w-3 h-3" />
                          </span>
                       )} */}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-700 text-right">
                    {(() => {
                      let names: string[] = [];
                      if (session.groupStudents && Array.isArray(session.groupStudents) && session.groupStudents.length > 0) {
                        names = session.groupStudents.map((gs: any) => gs?.student?.user?.name || gs?.student?.name).filter(Boolean);
                      } else if (session.students && Array.isArray(session.students) && session.students.length > 0) {
                        names = session.students.map((st: any) => st?.user?.name || st?.name).filter(Boolean);
                      } else if (session.student) {
                        const singleName = session.student?.user?.name || (session.student as any)?.name;
                        if (singleName) names = [singleName];
                      }

                      if (!names || names.length === 0) {
                        return <span className="text-gray-400 font-medium">{language === 'ar' ? 'غير محدد' : 'N/A'}</span>;
                      }

                      const AVATAR_BG = [
                        "from-indigo-500 to-purple-600",
                        "from-blue-500 to-cyan-600",
                        "from-emerald-500 to-teal-600",
                        "from-amber-500 to-orange-600",
                        "from-rose-500 to-pink-600",
                      ];

                      if (names.length === 1) {
                        return (
                          <div className="flex items-center justify-end gap-2">
                            <Tooltip title={names[0]} placement="top">
                              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold text-[11px] shadow-sm ring-2 ring-white shrink-0 cursor-pointer hover:scale-110 transition-all">
                                {names[0].charAt(0).toUpperCase()}
                              </div>
                            </Tooltip>
                            <span className="font-semibold text-gray-800 text-xs">{names[0]}</span>
                          </div>
                        );
                      }

                      const maxVisible = 3;
                      const overflowCount = names.length - maxVisible;

                      return (
                        <div className="flex items-center justify-end">
                          <div className="flex -space-x-2 space-x-reverse items-center p-0.5">
                            {names.slice(0, maxVisible).map((name, idx) => (
                              <Tooltip key={idx} title={name} placement="top">
                                <div
                                  className={`w-7 h-7 rounded-full text-white flex items-center justify-center font-bold text-[11px] ring-2 ring-white shadow-sm bg-gradient-to-br ${AVATAR_BG[idx % AVATAR_BG.length]} cursor-pointer hover:z-10 hover:scale-110 transition-all`}
                                >
                                  {name.charAt(0).toUpperCase()}
                                </div>
                              </Tooltip>
                            ))}
                            {overflowCount > 0 && (
                              <Tooltip
                                placement="top"
                                title={
                                  <div className="p-1 space-y-1 text-xs max-h-48 overflow-y-auto custom-scrollbar">
                                    <div className="font-bold border-b border-gray-700 pb-1 mb-1 text-gray-200">
                                      {language === 'ar' ? `جميع الطلاب (${names.length})` : `All Students (${names.length})`}
                                    </div>
                                    {names.map((n, i) => (
                                      <div key={i} className="flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 inline-block" />
                                        {n}
                                      </div>
                                    ))}
                                  </div>
                                }
                              >
                                <div className="w-7 h-7 rounded-full bg-slate-800 hover:bg-slate-900 text-white flex items-center justify-center font-bold text-[10px] ring-2 ring-white shadow-sm cursor-pointer hover:z-10 hover:scale-110 transition-all">
                                  +{overflowCount}
                                </div>
                              </Tooltip>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </td>
                  <td className="px-6 py-4 text-gray-700 text-right">
                    {session.teacher?.user?.name || (language === 'ar' ? 'غير محدد' : 'N/A')}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-primary font-medium">
                      {getSubjectName(session)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-700 text-right">
                    {(() => {
                      const { date, time } = formatDateTime(session.start_time);
                      return (
                        <div className="flex flex-col gap-1">
                          <span className="font-medium text-gray-900">
                            {date}
                          </span>
                          <div className="flex items-center gap-2">
                            {time && (
                              <span className="text-sm text-gray-500" dir="ltr">
                                {time}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </td>
                  <td className="px-6 py-4 text-gray-700 text-right">
                    {calculateDuration(session.start_time, session.end_time)}{" "}
                    {t("minutes")}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusStyle(session.status)}`}
                    >
                      {t(session.status?.toLowerCase() || "")}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleJoinSession(session)}
                        disabled={
                          joiningSessionId === session.id ||
                          isSessionCompletedOrEnded(session) ||
                          !isJoinable(session.start_time)
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all font-medium text-xs sm:text-sm whitespace-nowrap ${
                          isSessionCompletedOrEnded(session) || !isJoinable(session.start_time)
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed opacity-60'
                            : 'bg-green-600 text-white hover:bg-green-700 shadow-sm hover:shadow-md'
                        } ${joiningSessionId === session.id ? 'opacity-50 cursor-wait' : ''}`}
                        title={
                          isSessionCompletedOrEnded(session)
                            ? (language === 'ar' ? 'الجلسة منتهية' : 'Session ended')
                            : !isJoinable(session.start_time)
                            ? (language === 'ar' ? 'متاح قبل 5 دقائق من موعد الجلسة' : 'Available 5 minutes before session')
                            : undefined
                        }
                      >
                        <Video className="w-4 h-4 flex-shrink-0" />
                        <span>
                          {joiningSessionId === session.id
                            ? (t('joining...') || (language === 'ar' ? 'جاري الدخول...' : 'Joining...'))
                            : (t('joinSession') || (language === 'ar' ? 'دخول الحصة' : 'Join Session'))}
                        </span>
                      </button>

                      <Popconfirm
                        title={language === 'ar' ? 'إنهاء الجلسة للجميع' : 'End Session for All'}
                        description={
                          language === 'ar'
                            ? 'هل أنت متأكد من إنهاء هذه الجلسة للجميع؟'
                            : 'Are you sure you want to end this session for everyone?'
                        }
                        onConfirm={() => handleEndSession(session)}
                        okText={language === 'ar' ? 'نعم، إنهاء' : 'Yes, End'}
                        cancelText={language === 'ar' ? 'إلغاء' : 'Cancel'}
                        okButtonProps={{ danger: true, loading: endingSessionId === session.id }}
                        disabled={
                          endingSessionId === session.id ||
                          isSessionCompletedOrEnded(session) ||
                          !isJoinable(session.start_time)
                        }
                      >
                        <button
                          disabled={
                            endingSessionId === session.id ||
                            isSessionCompletedOrEnded(session) ||
                            !isJoinable(session.start_time)
                          }
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all font-medium text-xs sm:text-sm whitespace-nowrap ${
                            isSessionCompletedOrEnded(session) || !isJoinable(session.start_time)
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed opacity-60'
                              : 'bg-red-600 text-white hover:bg-red-700 shadow-sm hover:shadow-md'
                          } ${endingSessionId === session.id ? 'opacity-50 cursor-wait' : ''}`}
                          title={
                            isSessionCompletedOrEnded(session)
                              ? (language === 'ar' ? 'الجلسة منتهية' : 'Session ended')
                              : !isJoinable(session.start_time)
                              ? (language === 'ar' ? 'متاح قبل 5 دقائق من موعد الجلسة' : 'Available 5 minutes before session')
                              : (language === 'ar' ? 'إنهاء الجلسة للجميع' : 'End Session')
                          }
                        >
                          <PhoneOff className="w-4 h-4 flex-shrink-0" />
                          <span>
                            {endingSessionId === session.id
                              ? (language === 'ar' ? 'جاري الإنهاء...' : 'Ending...')
                              : (language === 'ar' ? 'إنهاء الجلسة' : 'End Session')}
                          </span>
                        </button>
                      </Popconfirm>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => {
                          const grouped = scheduleData.filter((s: Schedule) => {
                            if (session.parent_recurring_id && s.parent_recurring_id) {
                              return s.parent_recurring_id === session.parent_recurring_id;
                            }
                            return s.title === session.title && s.start_time === session.start_time;
                          });
                          setGroupedSessions(grouped);
                          setSelectedSession(session);
                          setShowViewModal(true);
                        }}
                        className="p-2 icon-btn-primary rounded-lg transition-colors"
                        title={t("view")}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          const grouped = scheduleData.filter((s: Schedule) => {
                            if (session.parent_recurring_id && s.parent_recurring_id) {
                              return s.parent_recurring_id === session.parent_recurring_id;
                            }
                            return s.title === session.title && s.start_time === session.start_time;
                          });
                          setGroupedSessions(grouped);
                          setSelectedSession(session);
                          setShowEditModal(true);
                        }}
                        className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                        title={t("edit")}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteSession(session)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title={t("delete")}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={handlePageChange}
        />
      </div>
      <AddSessionModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAddSession}
      />


      <ViewSessionModal
        isOpen={showViewModal}
        onClose={() => {
          setShowViewModal(false);
          setSelectedSession(null);
          setGroupedSessions([]);
        }}
        session={selectedSession}
        groupedSessions={groupedSessions}
        onEditSession={(s) => {
          setShowViewModal(false);
          setSelectedSession(s);
          setShowEditModal(true);
        }}
      />

      <EditSessionModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedSession(null);
        }}
        session={selectedSession}
        groupedSessions={groupedSessions}
        onSave={handleUpdateSession}
      />

      <ConfirmModal
        isOpen={!!sessionToDelete}
        onClose={() => setSessionToDelete(null)}
        onConfirm={confirmDelete}
      />

      <JitsiMeetingModal
        isOpen={Boolean(activeMeeting)}
        onClose={() => setActiveMeeting(null)}
        roomData={activeMeeting?.roomData || null}
        sessionTitle={activeMeeting?.session.title || undefined}
        isTeacher={false}
        onLeave={async () => {
          if (!activeMeeting?.session.id) return;
          try {
            await leaveSession(activeMeeting.session.id);
          } catch (error) {
            console.error('Leave session error:', error);
          } finally {
            setActiveMeeting(null);
          }
        }}
      />
    </div>
  );
}

