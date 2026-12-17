import { Notebook, Users, ClipboardList, MoreVertical, Eye, Edit, Video, LogOut } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardCard from "../../../components/ui/Card";
import Pagination from "../../../components/ui/Pagination";
import ActiveUsersChart from "../components/ActiveUsersChart";
import RevenueExpenseChart from "../components/RevenueExpenseChart";
import RecentActivity from "../components/RecentActivity";
import { useActivityLogs, useAdminDashboard } from "../hooks/useAdminDashboard";
import { useStudents } from "../hooks/useStudents";
import { useTeacher } from "../hooks/useTeacher";
import { useTranslation } from "react-i18next";
import { Popconfirm } from "antd";
import { Schedule, UpdateSchedulePayload } from "../../../types/scheduales";
import ViewSessionModal from "../../../components/modals/ViewSessionModal";
import EditSessionModal from "../../../components/modals/EditSessionModal";
import JitsiMeetingModal, { JitsiRoomData } from "../../../components/modals/JitsiMeetingModal";
import { useUpdateSchedule } from "../hooks/useSchedules";
import { useEndSession, useJoinToSession } from "../../../hooks/useSessions";
import { leaveSession } from "../../../services/SessionsServices";
import { Student, StudentsFetchResponse } from "../../../types/student";


const formatSessionTime = (
  isoString: string,
  language: string
): string => {
  try {
    const date = new Date(isoString);

    if (isNaN(date.getTime())) return isoString;

    return date.toLocaleString(language.split("-")[0] === "ar" ? "ar-EG" : "en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return isoString;
  }
};

const getPersonName = (person: any, id?: string, idMap?: Map<string, string>): string => {
  if (id && idMap && idMap.has(id)) {
    return idMap.get(id)!;
  }
  if (!person) return "-";
  if (typeof person === "string") return person;
  if (typeof person === "object") {
    if (person.user?.name) return person.user.name;
    if (person.name) return person.name;
    if (person.name_ar) return person.name_ar;
    if (person.name_en) return person.name_en;
    if (person.email) return person.email;
  }
  return "-";
};

const getStatusBadge = (status?: string, language: string = "ar") => {
  const s = status?.toLowerCase();
  const isAr = language.startsWith("ar");
  switch (s) {
    case "scheduled":
      return { label: isAr ? "مجدولة" : "Scheduled", className: "bg-blue-50 text-blue-700 border-blue-200" };
    case "planned":
      return { label: isAr ? "مخطط لها" : "Planned", className: "bg-purple-50 text-purple-700 border-purple-200" };
    case "completed":
      return { label: isAr ? "مكتملة" : "Completed", className: "bg-green-50 text-green-700 border-green-200" };
    case "cancelled":
    case "canceled":
      return { label: isAr ? "ملغاة" : "Cancelled", className: "bg-red-50 text-red-700 border-red-200" };
    default:
      return { label: status || "-", className: "bg-gray-100 text-gray-700 border-gray-200" };
  }
};

export default function Dashboard() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [openSessionMenu, setOpenSessionMenu] = useState<string | null>(null);
  const [selectedSession, setSelectedSession] = useState<Schedule | null>(null);
  const [sessionModal, setSessionModal] = useState<"view" | "edit" | null>(null);
  const [activeMeeting, setActiveMeeting] = useState<{ session: Schedule; roomData: JitsiRoomData } | null>(null);
  const updateSchedule = useUpdateSchedule();
  const { mutateAsync: joinToSession, isPending: isJoining } = useJoinToSession();
  const { mutateAsync: endSession } = useEndSession();

  const { data: stats, isLoading, isError } = useAdminDashboard();
  const { data: logsData, isLoading: logsLoading } = useActivityLogs();
  const { data: studentsResponse } = useStudents({ limit: 1000 });
  const { data: teachersResponse } = useTeacher({ page: 1 });

  const studentMap = useMemo(() => {
    const map = new Map<string, string>();
    const studentsList = (studentsResponse as StudentsFetchResponse | undefined)?.data?.studentsData ?? [];
    studentsList.forEach((s: Student) => {
      if (s.id && s.user?.name) map.set(s.id, s.user.name);
      if (s.user_id && s.user?.name) map.set(s.user_id, s.user.name);
    });
    return map;
  }, [studentsResponse]);

  const teacherMap = useMemo(() => {
    const map = new Map<string, string>();
    const teachersList = teachersResponse?.teachers || [];
    teachersList.forEach((t: any) => {
      if (t.id && t.user?.name) map.set(t.id, t.user.name);
      if (t.user_id && t.user?.name) map.set(t.user_id, t.user.name);
    });
    return map;
  }, [teachersResponse]);
  const [logsCurrentPage, setLogsCurrentPage] = useState(1);
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const handleJoinSession = async (session: Schedule) => {
    try {
      const roomData = await joinToSession(session.id);
      setActiveMeeting({ session, roomData });
      setOpenSessionMenu(null);
    } catch (error) {
      console.error("Failed to join session:", error);
    }
  };

  const handleUpdateSession = async (id: string, data: UpdateSchedulePayload) => {
    await updateSchedule.mutateAsync({ id, data });
    setSessionModal(null);
    setSelectedSession(null);
  };
  const logsItemsPerPage = 5;
  const activityLogs = logsData?.data || [];
  const logsTotalPages = Math.max(1, Math.ceil(activityLogs.length / logsItemsPerPage));
  const paginatedLogs = useMemo(() => {
    const startIndex = (logsCurrentPage - 1) * logsItemsPerPage;
    return activityLogs.slice(startIndex, startIndex + logsItemsPerPage);
  }, [activityLogs, logsCurrentPage]);

  useEffect(() => {
    if (logsCurrentPage > logsTotalPages) {
      setLogsCurrentPage(logsTotalPages);
    }
  }, [logsCurrentPage, logsTotalPages]);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse p-4">
        {/* Cards Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 mx-3 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm h-32 flex flex-col justify-between"
            >
              <div className="h-4 bg-gray-200 rounded w-24"></div>
              <div className="h-8 bg-gray-200 rounded w-16 mt-4"></div>
            </div>
          ))}
        </div>

        {/* Charts Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mx-3">
          <div className="lg:col-span-1 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm h-[380px]">
            <div className="h-4 bg-gray-200 rounded w-32 mb-4"></div>
            <div className="h-[200px] bg-gray-100 rounded-full w-[200px] mx-auto mt-8"></div>
          </div>

          <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm h-[380px]">
            <div className="h-4 bg-gray-200 rounded w-48 mb-4"></div>
            <div className="h-[260px] bg-gray-100 rounded-2xl w-full mt-6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[450px] text-center p-8 bg-white rounded-3xl border border-red-100 shadow-sm mx-3 my-6">
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
          <span className="text-red-500 text-2xl font-bold">!</span>
        </div>

        <h3 className="text-lg font-bold text-gray-800 mb-2">
          {t("dashboard.loadErrorTitle")}
        </h3>

        <p className="text-gray-500 text-sm max-w-md mb-6 leading-relaxed">
          {t("dashboard.loadErrorDescription")}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="px-6 py-2.5 bg-[#369589] hover:bg-[#2c7a70] text-white text-sm font-semibold rounded-xl transition-all duration-200 shadow-md hover:shadow-lg shadow-teal-100"
        >
          {t("common.retry")}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 mx-3 gap-6">
        <DashboardCard
          title={t("dashboard.totalStudents")}
          value={stats?.stats?.totalStudents ?? 0}
          unit={t("dashboard.student")}
          percentage=""
          isIncrease={true}
          subText={t("dashboard.totalOverall")}
          icon={{
            bgColor: "bg-[#eefcfc]",
            svg: <Users size={20} className="text-[#00a8a8]" />,
          }}
          onClick={() => navigate("/dashboard/students")}
        />

        <DashboardCard
          title={t("dashboard.totalTeachers")}
          value={stats?.stats?.totalTeachers ?? 0}
          unit={t("dashboard.teacher")}
          percentage=""
          isIncrease={true}
          subText={t("dashboard.totalOverall")}
          icon={{
            bgColor: "bg-[#eefcfc]",
            svg: <Users size={20} className="text-[#00a8a8]" />,
          }}
          onClick={() => navigate("/dashboard/teachers")}
        />

        <DashboardCard
          title={t("dashboard.todaySessions")}
          value={stats?.stats?.todaySessions ?? 0}
          unit={t("dashboard.session")}
          percentage=""
          isIncrease={true}
          subText={t("dashboard.scheduledToday")}
          icon={{
            bgColor: "bg-[#eefcfc]",
            svg: <Notebook size={20} className="text-[#00a8a8]" />,
          }}
          onClick={() => navigate("/dashboard/sessions")}
        />

        <DashboardCard
          title={t("dashboard.pendingRequests")}
          value={stats?.stats?.pendingRequests ?? 0}
          unit={t("dashboard.request")}
          percentage=""
          isIncrease={false}
          subText={t("dashboard.waitingReview")}
          icon={{
            bgColor: "bg-[#eefcfc]",
            svg: <ClipboardList size={20} className="text-[#00a8a8]" />,
          }}
          onClick={() => navigate("/dashboard/requests")}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mx-3">
        {/* Left Column */}
        <div className="lg:col-span-1 space-y-6">
          <ActiveUsersChart activeUsers={stats?.activeUsers} />
        </div>

        {/* Right Column */}
        <div className="lg:col-span-2">
          <RevenueExpenseChart sessionsData={stats?.sessionsPerDay} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mx-3">
        {/* Recent Activity */}
        <div className="h-full">
          <RecentActivity activities={stats?.activityFeed} />
        </div>

        {/* Upcoming Sessions */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 flex flex-col h-full">
          <div className="flex justify-between items-center mb-6">
            <span className="text-xs bg-[#eefcfc] text-[#00a8a8] px-3 py-1 rounded-full font-bold">
              {t("dashboard.scheduledSoon")}
            </span>

            <h2 className="text-lg font-bold text-gray-800 text-start">
              {t("dashboard.upcomingSessions")}
            </h2>
          </div>

          {stats?.upcomingSessions &&
          stats.upcomingSessions.length > 0 ? (
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 text-xs font-bold">
                    <th className="pb-3 font-bold">
                      {t("dashboard.subject")}
                    </th>

                    <th className="pb-3 font-bold">
                      {t("dashboard.teacherColumn")}
                    </th>

                    <th className="pb-3 font-bold">
                      {t("dashboard.studentColumn")}
                    </th>

                    <th className="pb-3 font-bold">
                      {t("status_label") || (i18n.language.startsWith("ar") ? "الحالة" : "Status")}
                    </th>

                    <th className="pb-3 font-bold">
                      {t("dashboard.time")}
                    </th>
                    <th className="pb-3 font-bold" aria-label={t("dashboard.action")} />
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-50 text-sm">
                  {stats.upcomingSessions.map((session: any) => {
                    const statusBadge = getStatusBadge(session.status, i18n.language);
                    const schedule = session as Schedule;
                    const isJoinable = Boolean(session.start_time) && now >= new Date(new Date(session.start_time).getTime() - 5 * 60 * 1000)
                      && !["completed", "cancelled", "canceled", "ended"].includes(session.status?.toLowerCase());
                    return (
                      <tr
                        key={session.id}
                        className="hover:bg-gray-50/50 transition-colors duration-150"
                      >
                        <td className="py-4 font-bold text-gray-800">
                          {typeof session.subject === "object" && session.subject !== null
                            ? (i18n.language.startsWith("ar") ? session.subject?.name_ar : session.subject?.name_en) || session.subject?.name || session.title
                            : session.subject || session.title}
                        </td>

                        <td className="py-4 text-gray-600 font-medium">
                          {getPersonName(session.teacher, session.teacherId, teacherMap)}
                        </td>

                        <td className="py-4 text-gray-600 font-medium">
                          {getPersonName(session.student, session.studentId, studentMap)}
                        </td>

                        <td className="py-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusBadge.className}`}>
                            {statusBadge.label}
                          </span>
                        </td>
                        <td className="py-4">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-orange-50 text-orange-600 text-xs font-bold">
                            {formatSessionTime(
                              session.time || session.start_time,
                              i18n.language
                            )}
                          </span>
                        </td>
                        <td className="py-4 text-center">
                          <div className="relative inline-block">
                            <button
                              type="button"
                              aria-label={i18n.language.startsWith("ar") ? "إجراءات الحصة" : "Session actions"}
                              onClick={() => setOpenSessionMenu(openSessionMenu === session.id ? null : session.id)}
                              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                            >
                              <MoreVertical size={18} />
                            </button>
                            {openSessionMenu === session.id && (
                              <div className="absolute z-30 top-full left-0 min-w-44 rounded-xl border border-gray-100 bg-white p-1.5 shadow-lg text-start">
                                <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-gray-50" onClick={() => { setSelectedSession(schedule); setSessionModal("view"); setOpenSessionMenu(null); }}>
                                  <Eye size={15} /> {i18n.language.startsWith("ar") ? "عرض" : "View"}
                                </button>
                                <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-gray-50" onClick={() => { setSelectedSession(schedule); setSessionModal("edit"); setOpenSessionMenu(null); }}>
                                  <Edit size={15} /> {i18n.language.startsWith("ar") ? "تعديل" : "Edit"}
                                </button>
                                <button disabled={!isJoinable || isJoining} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40" onClick={() => handleJoinSession(schedule)}>
                                  <Video size={15} /> {i18n.language.startsWith("ar") ? "دخول الجلسة" : "Join session"}
                                </button>
                                <Popconfirm
                                  title={i18n.language.startsWith("ar") ? "مغادرة الجلسة؟" : "Leave this session?"}
                                  description={i18n.language.startsWith("ar") ? "ستغادر الجلسة دون إنهائها للآخرين." : "You will leave without ending the session for others."}
                                  onConfirm={() => leaveSession(schedule.id)}
                                  okText={i18n.language.startsWith("ar") ? "مغادرة" : "Leave"}
                                  cancelText={i18n.language.startsWith("ar") ? "إلغاء" : "Cancel"}
                                >
                                  <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50">
                                    <LogOut size={15} /> {i18n.language.startsWith("ar") ? "مغادرة الجلسة" : "Leave session"}
                                  </button>
                                </Popconfirm>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <div className="w-14 h-14 bg-[#eefcfc] rounded-full flex items-center justify-center mb-3">
                <span className="text-2xl">📅</span>
              </div>

              <p className="text-gray-500 text-sm font-medium">
                {t("dashboard.noUpcomingSessions")}
              </p>

              <p className="text-gray-400 text-xs mt-1">
                {t("dashboard.scheduledSessionsAppear")}
              </p>
            </div>
          )}
        </div>

        
      </div>
      <ViewSessionModal
        isOpen={sessionModal === "view"}
        onClose={() => { setSessionModal(null); setSelectedSession(null); }}
        session={selectedSession}
        groupedSessions={selectedSession ? [selectedSession] : []}
        onEditSession={(s) => { setSelectedSession(s); setSessionModal("edit"); }}
      />
      <EditSessionModal
        isOpen={sessionModal === "edit"}
        onClose={() => { setSessionModal(null); setSelectedSession(null); }}
        session={selectedSession}
        groupedSessions={selectedSession ? [selectedSession] : []}
        onSave={handleUpdateSession}
      />
      <JitsiMeetingModal
        isOpen={Boolean(activeMeeting)}
        onClose={() => setActiveMeeting(null)}
        roomData={activeMeeting?.roomData || null}
        sessionTitle={activeMeeting?.session.title ?? undefined}
        isTeacher
        onLeave={async () => {
          if (activeMeeting?.session.id) await leaveSession(activeMeeting.session.id);
          setActiveMeeting(null);
        }}
        onEndSession={async () => {
          if (activeMeeting?.session.id) await endSession(activeMeeting.session.id);
          setActiveMeeting(null);
        }}
      />
      {/* Activity Logs */}
<div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mx-3">
  <div className="flex items-center justify-between mb-6">
   

<h2 className="text-lg font-bold text-gray-800">
  {t("dashboard.activityLogs")}
</h2>
 <span className="text-xs bg-[#eefcfc] text-[#00a8a8] px-3 py-1 rounded-full font-bold">
  {logsData?.data?.length || 0} {t("dashboard.logsCount")}
</span>
  </div>

  {logsLoading ? (
    <div className="space-y-3">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="h-14 rounded-2xl bg-gray-100 animate-pulse"
        />
      ))}
    </div>
  ) : !logsData?.data?.length ? (
    <div className="text-center py-10">
      <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
        <span className="text-2xl">📄</span>
      </div>

      <p className="text-gray-500 text-sm font-medium">
        {t("noLogs")}
      </p>
    </div>
  ) : (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="px-4 py-4 text-start font-semibold">
              {t("dashboard.user")}
            </th>

            <th className="px-4 py-4 text-start font-semibold">
              {t("dashboard.emailColumn")}
            </th>

            <th className="px-4 py-4 text-start font-semibold">
              {t("dashboard.role")}
            </th>

            <th className="px-4 py-4 text-start font-semibold">
              {t("dashboard.action")}
            </th>

            <th className="px-4 py-4 text-start font-semibold">
              {t("dashboard.statusColumn")}
            </th>

            <th className="px-4 py-4 text-start font-semibold">
              {t("dashboard.timeColumn")}
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-50">
          {paginatedLogs.map((log) => (
            <tr
              key={log.id}
              className="hover:bg-gray-50 transition-colors"
            >
              <td className="py-4 px-4">
                <div>
                  <p className="font-semibold text-gray-800">
                    {log.user.name}
                  </p>

                </div>
              </td>

              <td className="py-4 px-4 text-sm text-gray-600">
                {log.user.email}
              </td>
              
              <td className="py-4 px-4 text-sm font-medium text-gray-700">
                {log.role}
              </td>

              <td className="py-4 px-4">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-primary-50 text-blue-600">
{
    log.action
}
                </span>
              </td>


                            <td className="py-4 px-4">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                    log.user.status === "active"
                      ? "bg-green-50 text-green-600"
                      : log.user.status === "blocked"
                      ? "bg-red-50 text-red-600"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {log.user.status}
              </span>
              </td>

              <td className="py-4 px-4 text-sm text-gray-500">
                {formatSessionTime(
                  log.createdAt,
                  i18n.language
                )}
              </td>


            </tr>
          ))}
        </tbody>
      </table>
      <Pagination
        currentPage={logsCurrentPage}
        totalPages={logsTotalPages}
        totalItems={activityLogs.length}
        itemsPerPage={logsItemsPerPage}
        onPageChange={setLogsCurrentPage}
      />
    </div>
  )}
</div>
    </div>
  );
}
