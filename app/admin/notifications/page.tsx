"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileDropdown from "@/components/ProfileDropdown";

interface Notification {
  id: number;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error" | "announcement";
  created_at: string;
  read: boolean;
  priority: "low" | "medium" | "high";
  category: string;
  action_url?: string;
}

export default function AdminNotificationsPage() {
  const router = useRouter();
  const [userName, setUserName] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("");
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<
    Notification[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>("all");
  const [filterRead, setFilterRead] = useState<string>("all");
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [composeData, setComposeData] = useState({
    title: "",
    message: "",
    type: "info" as "info" | "success" | "warning" | "error" | "announcement",
    priority: "medium" as "low" | "medium" | "high",
    recipients: "all" as "all" | "staff" | "admin",
  });

  useEffect(() => {
    const name = localStorage.getItem("userName");
    const email = localStorage.getItem("userEmail");
    const role = localStorage.getItem("userRole")?.toLowerCase();

    if (name) setUserName(name);
    if (email) setUserEmail(email);
    if (role) setUserRole(role);

    if (role !== "admin" && role !== "super_admin") {
      alert("Access denied. Admin privileges required.");
      router.push("/dashboard");
      return;
    }

    fetchNotifications();
  }, []);

  useEffect(() => {
    let filtered = notifications;

    if (filterType !== "all") {
      filtered = filtered.filter((n) => n.type === filterType);
    }

    if (filterRead === "read") {
      filtered = filtered.filter((n) => n.read);
    } else if (filterRead === "unread") {
      filtered = filtered.filter((n) => !n.read);
    }

    setFilteredNotifications(filtered);
  }, [notifications, filterType, filterRead]);

  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      // TODO: Implement actual API call to fetch notifications
      // const response = await fetch(`/api/admin/notifications`, {
      //   headers: { Authorization: `Bearer ${token}` }
      // });
      // const notifications = await response.json();
      // setNotifications(notifications);
      // setIsLoading(false);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      setIsLoading(false);
    }
  };

  const handleMarkAsRead = async (id: number) => {
    try {
      const token = localStorage.getItem("access_token");
      // TODO: Implement actual API call to mark notification as read
      // await fetch(`/api/admin/notifications/${id}/read`, {
      //   method: "PATCH",
      //   headers: { Authorization: `Bearer ${token}` }
      // });

      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch (error) {
      console.error("Error marking as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const token = localStorage.getItem("access_token");
      // TODO: Implement actual API call to mark all notifications as read
      // await fetch(`/api/admin/notifications/mark-all-read`, {
      //   method: "PATCH",
      //   headers: { Authorization: `Bearer ${token}` }
      // });

      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      alert("All notifications marked as read");
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  const handleDeleteNotification = async (id: number) => {
    if (!confirm("Are you sure you want to delete this notification?")) return;

    try {
      const token = localStorage.getItem("access_token");
      // TODO: Implement actual API call to delete notification
      // await fetch(`/api/admin/notifications/${id}`, {
      //   method: "DELETE",
      //   headers: { Authorization: `Bearer ${token}` }
      // });
      // setNotifications((prev) => prev.filter((n) => n.id !== id));
      // alert("Notification deleted");
    } catch (error) {
      console.error("Error deleting notification:", error);
    }
  };

  const handleSendNotification = async () => {
    if (!composeData.title || !composeData.message) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      const token = localStorage.getItem("access_token");
      // TODO: Implement actual API call to send notification
      // await fetch(`/api/admin/notifications`, {
      //   method: "POST",
      //   headers: {
      //     "Content-Type": "application/json",
      //     Authorization: `Bearer ${token}`
      //   },
      //   body: JSON.stringify(composeData)
      // });
      // alert(`Notification sent to ${composeData.recipients}`);
      // setShowComposeModal(false);
      // setComposeData({
      //   title: "",
      //   message: "",
      //   type: "info",
      //   priority: "medium",
      //   recipients: "all",
      // });
      // fetchNotifications();
    } catch (error) {
      console.error("Error sending notification:", error);
      // alert("Failed to send notification");
    }
  };

  const getNotificationIcon = (type: string) => {
    const icons = {
      info: { icon: "info", color: "text-blue-500" },
      success: { icon: "check_circle", color: "text-green-500" },
      warning: { icon: "warning", color: "text-yellow-500" },
      error: { icon: "error", color: "text-red-500" },
      announcement: { icon: "campaign", color: "text-purple-500" },
    };
    return icons[type as keyof typeof icons] || icons.info;
  };

  const getPriorityBadge = (priority: string) => {
    const badges = {
      high: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
      medium:
        "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
      low: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
    };
    return badges[priority as keyof typeof badges] || badges.medium;
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark flex">
      {/* Sidebar */}
      <aside className="bg-white dark:bg-[#111a22] w-64 h-full min-h-[700px] flex flex-col justify-between p-4 border-r border-gray-200 dark:border-[#233648]">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white mb-8">
            Admin Panel
          </h1>
          <nav className="space-y-2">
            <a
              href="/admin"
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-500 dark:text-[#92adc9] hover:bg-slate-100 dark:hover:bg-[#1a2732]"
            >
              <span className="material-symbols-outlined text-2xl leading-normal">
                dashboard
              </span>
              <span className="leading-normal">Dashboard</span>
            </a>
            <a
              href="/admin/staff"
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-500 dark:text-[#92adc9] hover:bg-slate-100 dark:hover:bg-[#1a2732]"
            >
              <span className="material-symbols-outlined text-2xl leading-normal">
                group
              </span>
              <span className="leading-normal">Staff Management</span>
            </a>
            <a
              href="/admin/attendance"
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-500 dark:text-[#92adc9] hover:bg-slate-100 dark:hover:bg-[#1a2732]"
            >
              <span className="material-symbols-outlined text-2xl leading-normal">
                schedule
              </span>
              <span className="leading-normal">Attendance</span>
            </a>
            <a
              href="/tasks"
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-500 dark:text-[#92adc9] hover:bg-slate-100 dark:hover:bg-[#1a2732]"
            >
              <span className="material-symbols-outlined text-2xl leading-normal">
                task_alt
              </span>
              <span className="leading-normal">Tasks</span>
            </a>
            <a
              href="/admin/reports"
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-500 dark:text-[#92adc9] hover:bg-slate-100 dark:hover:bg-[#1a2732]"
            >
              <span className="material-symbols-outlined text-2xl leading-normal">
                description
              </span>
              <span className="leading-normal">Reports</span>
            </a>
            <a
              href="/admin/analytics"
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-500 dark:text-[#92adc9] hover:bg-slate-100 dark:hover:bg-[#1a2732]"
            >
              <span className="material-symbols-outlined text-2xl leading-normal">
                analytics
              </span>
              <span className="leading-normal">Analytics</span>
            </a>
            <a
              href="/admin/notifications"
              className="flex items-center gap-3 px-4 py-3 rounded-lg bg-slate-100 dark:bg-[#1a2732] text-primary font-medium"
            >
              <span className="material-symbols-outlined text-2xl leading-normal">
                notifications
              </span>
              <span className="leading-normal">Notifications</span>
              {unreadCount > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs rounded-full px-2 py-0.5 min-w-[20px] text-center">
                  {unreadCount}
                </span>
              )}
            </a>
          </nav>
        </div>
        <ProfileDropdown
          userName={userName}
          userEmail={userEmail}
          userRole={userRole}
        />
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark mb-2">
                Notification Center
              </h1>
              <p className="text-text-secondary-light dark:text-text-secondary-dark">
                Manage system notifications and announcements
              </p>
            </div>
            <button
              onClick={() => setShowComposeModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white font-medium hover:bg-primary/90"
            >
              <span className="material-symbols-outlined text-xl">add</span>
              New Notification
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  Total
                </span>
                <span className="material-symbols-outlined text-blue-500 text-2xl">
                  notifications
                </span>
              </div>
              <p className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark">
                {notifications.length}
              </p>
            </div>

            <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  Unread
                </span>
                <span className="material-symbols-outlined text-red-500 text-2xl">
                  mark_email_unread
                </span>
              </div>
              <p className="text-3xl font-bold text-red-600 dark:text-red-400">
                {unreadCount}
              </p>
            </div>

            <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  High Priority
                </span>
                <span className="material-symbols-outlined text-yellow-500 text-2xl">
                  priority_high
                </span>
              </div>
              <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
                {notifications.filter((n) => n.priority === "high").length}
              </p>
            </div>

            <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  Alerts
                </span>
                <span className="material-symbols-outlined text-orange-500 text-2xl">
                  warning
                </span>
              </div>
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                {
                  notifications.filter(
                    (n) => n.type === "error" || n.type === "warning"
                  ).length
                }
              </p>
            </div>
          </div>

          {/* Filters and Actions */}
          <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67] mb-6">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="flex gap-4 flex-wrap">
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="all">All Types</option>
                  <option value="info">Info</option>
                  <option value="success">Success</option>
                  <option value="warning">Warning</option>
                  <option value="error">Error</option>
                  <option value="announcement">Announcement</option>
                </select>

                <select
                  value={filterRead}
                  onChange={(e) => setFilterRead(e.target.value)}
                  className="px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="all">All Status</option>
                  <option value="unread">Unread</option>
                  <option value="read">Read</option>
                </select>
              </div>

              <button
                onClick={handleMarkAllAsRead}
                className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border-light dark:border-border-dark text-text-primary-light dark:text-text-primary-dark hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <span className="material-symbols-outlined text-lg">
                  done_all
                </span>
                Mark All Read
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="space-y-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="bg-white dark:bg-[#233648] rounded-xl p-12 border border-gray-200 dark:border-[#324d67] text-center">
                <span className="material-symbols-outlined text-6xl text-text-secondary-light dark:text-text-secondary-dark mb-4">
                  notifications_off
                </span>
                <p className="text-text-secondary-light dark:text-text-secondary-dark">
                  No notifications found
                </p>
              </div>
            ) : (
              filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`bg-white dark:bg-[#233648] rounded-xl p-6 border transition-all ${
                    notification.read
                      ? "border-gray-200 dark:border-[#324d67]"
                      : "border-primary shadow-lg"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${
                        notification.type === "info"
                          ? "bg-blue-100 dark:bg-blue-900/30"
                          : notification.type === "success"
                          ? "bg-green-100 dark:bg-green-900/30"
                          : notification.type === "warning"
                          ? "bg-yellow-100 dark:bg-yellow-900/30"
                          : notification.type === "error"
                          ? "bg-red-100 dark:bg-red-900/30"
                          : "bg-purple-100 dark:bg-purple-900/30"
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-2xl ${
                          getNotificationIcon(notification.type).color
                        }`}
                      >
                        {getNotificationIcon(notification.type).icon}
                      </span>
                    </div>

                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark">
                              {notification.title}
                            </h3>
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${getPriorityBadge(
                                notification.priority
                              )}`}
                            >
                              {notification.priority.toUpperCase()}
                            </span>
                            {!notification.read && (
                              <span className="w-2 h-2 bg-primary rounded-full"></span>
                            )}
                          </div>
                          <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mb-2">
                            {notification.category} •{" "}
                            {new Date(notification.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <p className="text-text-primary-light dark:text-text-primary-dark mb-4">
                        {notification.message}
                      </p>

                      <div className="flex items-center gap-3">
                        {!notification.read && (
                          <button
                            onClick={() => handleMarkAsRead(notification.id)}
                            className="text-sm text-primary hover:text-primary/80 font-medium flex items-center gap-1"
                          >
                            <span className="material-symbols-outlined text-lg">
                              done
                            </span>
                            Mark as Read
                          </button>
                        )}
                        {notification.action_url && (
                          <a
                            href={notification.action_url}
                            className="text-sm text-blue-600 dark:text-blue-400 hover:underline font-medium flex items-center gap-1"
                          >
                            <span className="material-symbols-outlined text-lg">
                              open_in_new
                            </span>
                            Take Action
                          </a>
                        )}
                        <button
                          onClick={() =>
                            handleDeleteNotification(notification.id)
                          }
                          className="ml-auto text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-medium flex items-center gap-1"
                        >
                          <span className="material-symbols-outlined text-lg">
                            delete
                          </span>
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Info Note */}
          <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-blue-600 dark:text-blue-400 text-xl">
                info
              </span>
              <div>
                {/* Note: This notification center will manage real notifications once the backend endpoints are ready. */}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Compose Notification Modal */}
      {showComposeModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#233648] rounded-xl w-full max-w-2xl">
            <div className="px-6 py-4 border-b border-border-light dark:border-border-dark flex items-center justify-between">
              <h2 className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
                Compose Notification
              </h2>
              <button
                onClick={() => setShowComposeModal(false)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-text-secondary-light dark:text-text-secondary-dark"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={composeData.title}
                  onChange={(e) =>
                    setComposeData({ ...composeData, title: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Enter notification title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Message <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={composeData.message}
                  onChange={(e) =>
                    setComposeData({ ...composeData, message: e.target.value })
                  }
                  rows={4}
                  className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  placeholder="Enter notification message"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                    Type
                  </label>
                  <select
                    value={composeData.type}
                    onChange={(e) =>
                      setComposeData({
                        ...composeData,
                        type: e.target.value as any,
                      })
                    }
                    className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="info">Info</option>
                    <option value="success">Success</option>
                    <option value="warning">Warning</option>
                    <option value="error">Error</option>
                    <option value="announcement">Announcement</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                    Priority
                  </label>
                  <select
                    value={composeData.priority}
                    onChange={(e) =>
                      setComposeData({
                        ...composeData,
                        priority: e.target.value as any,
                      })
                    }
                    className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                    Recipients
                  </label>
                  <select
                    value={composeData.recipients}
                    onChange={(e) =>
                      setComposeData({
                        ...composeData,
                        recipients: e.target.value as any,
                      })
                    }
                    className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="all">All Users</option>
                    <option value="staff">Staff Only</option>
                    <option value="admin">Admins Only</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-border-light dark:border-border-dark flex gap-3">
              <button
                onClick={() => setShowComposeModal(false)}
                className="flex-1 px-4 py-2 rounded-lg border border-border-light dark:border-border-dark text-text-primary-light dark:text-text-primary-dark hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={handleSendNotification}
                className="flex-1 px-4 py-2 rounded-lg bg-primary text-white font-medium hover:bg-primary/90 flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-lg">send</span>
                Send Notification
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
