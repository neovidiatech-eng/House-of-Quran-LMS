import { useState } from "react";
import { Bell, BellRing, Check, CheckCheck, Trash2 } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";
import { useNotifications } from "../../hooks/useNotifications";

export default function NotificationBell() {
  const { language } = useLanguage();
  const isRtl = language === "ar";
  const [open, setOpen] = useState(false);

  const {
    notifications,
    unreadCount,
    permission,
    enableNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
  } = useNotifications();

  const handleToggle = () => {
    setOpen((prev) => !prev);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleToggle}
        className="p-2 hover:bg-gray-100 rounded-lg transition-colors relative"
        aria-label={isRtl ? "الإشعارات" : "Notifications"}
      >
        <Bell className="w-5 h-5 text-gray-600" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-red-500 rounded-full flex justify-center items-center text-[10px] text-white font-bold">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div
            className={`fixed top-[70px] ${
              isRtl ? "left-4" : "right-4"
            } w-[calc(100vw-2rem)] sm:w-96 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50`}
          >
            <div className="px-4 py-2 border-b border-gray-100 flex justify-between items-center gap-2">
              <h3 className="font-semibold text-gray-900 text-start">
                {isRtl ? "الإشعارات" : "Notifications"}
              </h3>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    {isRtl ? "تحديد الكل كمقروء" : "Mark all as read"}
                  </button>
                )}
                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="text-xs text-gray-400 hover:text-red-600 transition-colors"
                  >
                    {isRtl ? "مسح الكل" : "Clear all"}
                  </button>
                )}
              </div>
            </div>

            {permission !== "granted" && (
              <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-100 flex items-center justify-between gap-2">
                <span className="text-xs text-amber-800 text-start">
                  {permission === "denied"
                    ? isRtl
                      ? "تم حظر الإشعارات من إعدادات المتصفح"
                      : "Notifications are blocked in browser settings"
                    : isRtl
                      ? "فعّل إشعارات المتصفح لاستلام التنبيهات الفورية"
                      : "Enable browser notifications for instant alerts"}
                </span>
                {permission !== "denied" && (
                  <button
                    type="button"
                    onClick={enableNotifications}
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
                  >
                    <BellRing className="w-3 h-3" />
                    {isRtl ? "تفعيل" : "Enable"}
                  </button>
                )}
              </div>
            )}

            <div className="max-h-96 overflow-y-auto divide-y divide-gray-50">
              {notifications.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-gray-500">
                  {isRtl ? "لا توجد إشعارات" : "No notifications"}
                </div>
              ) : (
                notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`px-4 py-3 hover:bg-gray-50 transition-colors flex justify-between items-start gap-2 ${
                      !notif.isRead ? "bg-primary-50/50" : ""
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm text-gray-900 text-start ${
                          !notif.isRead ? "font-semibold" : "font-medium"
                        }`}
                      >
                        {notif.title}
                      </p>
                      {notif.body && (
                        <p className="text-xs text-gray-600 text-start mt-0.5 break-words">
                          {notif.body}
                        </p>
                      )}
                      <p className="text-[11px] text-gray-400 text-start mt-1">
                        {new Date(notif.createdAt).toLocaleString(
                          isRtl ? "ar-EG" : "en-US"
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {!notif.isRead && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            markAsRead(notif.id);
                          }}
                          className="p-1 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded"
                          title={isRtl ? "تحديد كمقروء" : "Mark as read"}
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteNotification(notif.id);
                        }}
                        className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                        title={isRtl ? "حذف" : "Delete"}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
