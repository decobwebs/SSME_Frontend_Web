"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import ProfileDropdown from "@/components/ProfileDropdown";

interface Task {
  id: number;
  title: string;
  description: string;
  creator_id: number;
  assigned_to_id: number;
  rater_id: number | null;
  status: string;
  rating: number | null;
  deadline: string;
  created_at: string;
  completed_at: string | null;
}

interface Report {
  id: number;
  user_id: number;
  date: string;
  achievements: string;
  challenges: string;
  completed_tasks: string;
  plans_for_tomorrow: string;
  created_at: string;
  updated_at: string;
}

interface GoalUpdate {
  id: number;
  note: string;
  progress_percent: number;
  created_at: string;
}

interface Goal {
  id: number;
  title: string;
  description: string;
  frequency: string;
  priority: string;
  target_date: string;
  created_at: string;
  latest_progress: number;
  status: string;
  updates: GoalUpdate[];
}

interface StaffProfile {
  id: number;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
  created_at: string;
  total_working_hours_this_month: number;
  reports: Report[];
  assigned_tasks: Task[];
  created_tasks: Task[];
  goals: Goal[];
  achievements: any[];
}

interface AttendanceRecord {
  date: string;
  check_in_time: string | null;
  check_out_time: string | null;
  total_work_time_minutes: number | null;
  status: string;
}

export default function StaffDetailPage() {
  const router = useRouter();
  const params = useParams();
  const staffId = params.id as string;

  const [staff, setStaff] = useState<StaffProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [attendanceHistory, setAttendanceHistory] = useState<
    AttendanceRecord[]
  >([]);

  useEffect(() => {
    // Check if user is admin
    const userRole = localStorage.getItem("userRole")?.toLowerCase();
    if (userRole !== "admin" && userRole !== "super_admin") {
      alert("Access denied. Admin privileges required.");
      router.push("/dashboard");
      return;
    }
    if (staffId) {
      fetchStaffProfile();
    }
  }, [staffId]);

  const fetchStaffProfile = async () => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        router.push("/");
        return;
      }

      const response = await fetch(`/api/admin/staff/${staffId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStaff(data);
      }
    } catch (error) {
      console.error("Error fetching staff profile:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (isoString: string | null) => {
    if (!isoString) return "--:--";
    return new Date(isoString).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatHours = (minutes: number | null) => {
    if (!minutes) return "0.0 hrs";
    return `${(minutes / 60).toFixed(1)} hrs`;
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-2">
          <div className="size-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  if (!staff) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-text-primary-light dark:text-text-primary-dark mb-4">
            Staff member not found
          </p>
          <button
            onClick={() => router.push("/admin/staff")}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
          >
            Back to Staff List
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen w-full">
      {/* Sidebar */}
      <aside className="flex h-screen w-64 flex-col bg-surface-light dark:bg-surface-dark border-r border-border-light dark:border-border-dark">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-border-light dark:border-border-dark">
          <div className="text-primary size-8">
            <svg
              fill="none"
              viewBox="0 0 48 48"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                clipRule="evenodd"
                d="M24 18.4228L42 11.475V34.3663C42 34.7796 41.7457 35.1504 41.3601 35.2992L24 42V18.4228Z"
                fill="currentColor"
                fillRule="evenodd"
              ></path>
              <path
                clipRule="evenodd"
                d="M24 8.18819L33.4123 11.574L24 15.2071L14.5877 11.574L24 8.18819ZM9 15.8487L21 20.4805V37.6263L9 32.9945V15.8487ZM27 37.6263V20.4805L39 15.8487V32.9945L27 37.6263ZM25.354 2.29885C24.4788 1.98402 23.5212 1.98402 22.646 2.29885L4.98454 8.65208C3.7939 9.08038 3 10.2097 3 11.475V34.3663C3 36.0196 4.01719 37.5026 5.55962 38.098L22.9197 44.7987C23.6149 45.0671 24.3851 45.0671 25.0803 44.7987L42.4404 38.098C43.9828 37.5026 45 36.0196 45 34.3663V11.475C45 10.2097 44.2061 9.08038 43.0155 8.65208L25.354 2.29885Z"
                fill="currentColor"
                fillRule="evenodd"
              ></path>
            </svg>
          </div>
          <h2 className="text-text-primary-light dark:text-text-primary-dark text-lg font-bold">
            Smart Staff
          </h2>
        </div>
        <div className="flex flex-1 flex-col justify-between p-4">
          <div className="flex flex-col gap-2">
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary"
              href="/admin"
            >
              <span className="material-symbols-outlined">dashboard</span>
              <p className="text-sm font-medium">Dashboard</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/10 text-primary"
              href="/admin/staff"
            >
              <span className="material-symbols-outlined">group</span>
              <p className="text-sm font-medium">Staff</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary"
              href="/tasks"
            >
              <span className="material-symbols-outlined">task_alt</span>
              <p className="text-sm font-medium">Tasks</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary"
              href="/admin/reports"
            >
              <span className="material-symbols-outlined">assessment</span>
              <p className="text-sm font-medium">Reports</p>
            </a>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex-col overflow-y-auto">
        {/* Header */}
        <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-border-light dark:border-border-dark px-10 py-4 sticky top-0 bg-surface-light dark:bg-surface-dark z-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/admin/staff")}
              className="flex items-center gap-2 text-text-secondary-light dark:text-text-secondary-dark hover:text-primary"
            >
              <span className="material-symbols-outlined">arrow_back</span>
              <span className="text-sm font-medium">Back to Staff List</span>
            </button>
          </div>
          <div className="flex items-center gap-4">
            <button className="flex items-center justify-center size-10 rounded-lg bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark text-text-primary-light dark:text-text-primary-dark">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <ProfileDropdown />
          </div>
        </header>

        <div className="p-6 md:p-10">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-text-secondary-light dark:text-text-secondary-dark mb-6">
            <a href="/admin" className="hover:text-primary">
              Dashboard
            </a>
            <span className="material-symbols-outlined text-xs">
              chevron_right
            </span>
            <a href="/admin/staff" className="hover:text-primary">
              Staff
            </a>
            <span className="material-symbols-outlined text-xs">
              chevron_right
            </span>
            <span className="text-text-primary-light dark:text-text-primary-dark font-medium">
              {staff.name}
            </span>
          </div>

          {/* Staff Profile Header */}
          <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-6 mb-6">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <div className="size-24 rounded-full bg-primary/20 flex items-center justify-center text-primary text-4xl font-bold">
                {staff.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-black text-text-primary-light dark:text-text-primary-dark mb-2">
                  {staff.name}
                </h1>
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      staff.role.toLowerCase() === "admin"
                        ? "bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300"
                        : "bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300"
                    }`}
                  >
                    {staff.role}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                      staff.is_active
                        ? "bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-300"
                        : "bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-300"
                    }`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${
                        staff.is_active ? "bg-green-500" : "bg-red-500"
                      }`}
                    ></span>
                    {staff.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
                <p className="text-text-secondary-light dark:text-text-secondary-dark">
                  {staff.email}
                </p>
                <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
                  Joined {formatDate(staff.created_at)}
                </p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-border-light dark:border-border-dark mb-6">
            <div className="flex gap-8">
              <button
                onClick={() => setActiveTab("overview")}
                className={`pb-4 px-2 font-medium transition-colors ${
                  activeTab === "overview"
                    ? "text-primary border-b-2 border-primary"
                    : "text-text-secondary-light dark:text-text-secondary-dark hover:text-primary"
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab("attendance")}
                className={`pb-4 px-2 font-medium transition-colors ${
                  activeTab === "attendance"
                    ? "text-primary border-b-2 border-primary"
                    : "text-text-secondary-light dark:text-text-secondary-dark hover:text-primary"
                }`}
              >
                Attendance
              </button>
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-6">
                <h2 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark mb-4">
                  Contact Information
                </h2>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                      Email Address
                    </p>
                    <p className="text-text-primary-light dark:text-text-primary-dark font-medium">
                      {staff.email}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                      User ID
                    </p>
                    <p className="text-text-primary-light dark:text-text-primary-dark font-medium">
                      #{staff.id}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-6">
                <h2 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark mb-4">
                  Account Details
                </h2>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                      Role
                    </p>
                    <p className="text-text-primary-light dark:text-text-primary-dark font-medium">
                      {staff.role}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                      Status
                    </p>
                    <p className="text-text-primary-light dark:text-text-primary-dark font-medium">
                      {staff.is_active ? "Active" : "Inactive"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                      Member Since
                    </p>
                    <p className="text-text-primary-light dark:text-text-primary-dark font-medium">
                      {formatDate(staff.created_at)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "attendance" && (
            <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark overflow-hidden">
              <div className="p-6 border-b border-border-light dark:border-border-dark">
                <h2 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
                  Attendance History
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-800/50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary-light dark:text-text-secondary-dark uppercase">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary-light dark:text-text-secondary-dark uppercase">
                        Check In
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary-light dark:text-text-secondary-dark uppercase">
                        Check Out
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary-light dark:text-text-secondary-dark uppercase">
                        Hours
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary-light dark:text-text-secondary-dark uppercase">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-light dark:divide-border-dark">
                    {attendanceHistory.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-6 py-8 text-center text-text-secondary-light dark:text-text-secondary-dark"
                        >
                          No attendance records found
                        </td>
                      </tr>
                    ) : (
                      attendanceHistory.slice(0, 10).map((record) => (
                        <tr
                          key={record.date}
                          className="hover:bg-gray-50 dark:hover:bg-gray-800/30"
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            {formatDate(record.date)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            {formatTime(record.check_in_time)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            {formatTime(record.check_out_time)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            {formatHours(record.total_work_time_minutes)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${
                                record.status === "checked_out"
                                  ? "bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-300"
                                  : "bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-300"
                              }`}
                            >
                              {record.status === "checked_out"
                                ? "Completed"
                                : "Missed"}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
