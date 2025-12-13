"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import ProfileDropdown from "@/components/ProfileDropdown";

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

interface ReportHistoryItem {
  date: string;
  status: string;
  achievements: string;
  challenges: string;
  completed_tasks: string;
  plans_for_tomorrow: string;
}

export default function ReportsPage() {
  const router = useRouter();
  const [userName, setUserName] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("");
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [attendanceStatus, setAttendanceStatus] = useState<string>("");
  const [achievements, setAchievements] = useState("");
  const [challenges, setChallenges] = useState("");
  const [completedTasks, setCompletedTasks] = useState("");
  const [plansForTomorrow, setPlansForTomorrow] = useState("");
  const [reports, setReports] = useState<Report[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [editingReportId, setEditingReportId] = useState<number | null>(null);
  const [filterMonth, setFilterMonth] = useState<number>(
    new Date().getMonth() + 1
  );
  const [filterYear, setFilterYear] = useState<number>(
    new Date().getFullYear()
  );

  useEffect(() => {
    const name = localStorage.getItem("userName");
    const email = localStorage.getItem("userEmail");
    const role = localStorage.getItem("userRole")?.toLowerCase();
    const avatar = localStorage.getItem("userAvatar") || "";
    if (name) setUserName(name);
    if (email) setUserEmail(email);
    if (role) setUserRole(role.toLowerCase());
    if (avatar) setAvatarUrl(avatar);

    // Redirect admin users to admin reports page
    if (role === "admin" || role === "super_admin") {
      router.push("/admin/reports");
      return;
    }

    // Fetch attendance status for access control
    fetchAttendanceStatus();
    fetchReports();
  }, []);

  const fetchAttendanceStatus = async () => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) return;

      const response = await fetch("/api/attendance/status", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setAttendanceStatus(data.status);

        // Route guard: Block if not checked in (staff only)
        const role = localStorage.getItem("userRole")?.toLowerCase();
        if (role === "staff" && data.status === "not_checked_in") {
          alert("Please check in first to access Reports.");
          router.push("/dashboard");
        }
      }
    } catch (error) {
      console.error("Failed to fetch attendance status:", error);
    }
  };

  const fetchReports = async () => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        router.push("/");
        return;
      }

      const response = await fetch("/api/reports", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log("📊 Fetched reports:", data);
        console.log("📊 First report:", data[0]);
        console.log("📊 First report ID:", data[0]?.id);
        setReports(data);
      } else {
        console.error("Failed to fetch reports, status:", response.status);
      }
    } catch (error) {
      console.error("Failed to fetch reports:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Block submission if checked out (unless editing)
    if (attendanceStatus === "checked_out" && !editingReportId) {
      const confirm = window.confirm(
        "You have already checked out for today. Do you want to submit this report anyway? (It will be dated for today)"
      );
      if (!confirm) return;
    }

    // Block submission if not checked in
    if (attendanceStatus === "not_checked_in") {
      alert("Please check in first to submit reports.");
      return;
    }

    if (!achievements || !completedTasks || !plansForTomorrow) {
      alert("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);

    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        alert("Please login first");
        return;
      }

      const reportData = {
        achievements,
        challenges: challenges || "None",
        completed_tasks: completedTasks,
        plans_for_tomorrow: plansForTomorrow,
      };

      let response;
      if (editingReportId) {
        // Validate report ID before updating
        if (
          !editingReportId ||
          editingReportId === null ||
          editingReportId === undefined
        ) {
          alert("Error: Invalid report ID");
          return;
        }
        console.log("Updating report with ID:", editingReportId);
        // Update existing report
        response = await fetch(`/api/reports/${editingReportId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(reportData),
        });
      } else {
        // Submit new report
        response = await fetch("/api/reports", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(reportData),
        });
      }

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Failed to submit report");
        return;
      }

      alert(
        editingReportId
          ? "Report updated successfully!"
          : "Report submitted successfully!"
      );

      // Reset form
      setAchievements("");
      setChallenges("");
      setCompletedTasks("");
      setPlansForTomorrow("");
      setEditingReportId(null);

      // Refresh reports
      fetchReports();
    } catch (error: any) {
      console.error("Submit error:", error);
      alert(error.message || "Failed to submit report");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (report: Report) => {
    if (!report || !report.id) {
      console.error("Invalid report data:", report);
      alert("Error: Invalid report data");
      return;
    }
    setAchievements(report.achievements);
    setChallenges(report.challenges);
    setCompletedTasks(report.completed_tasks);
    setPlansForTomorrow(report.plans_for_tomorrow);
    setEditingReportId(report.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setAchievements("");
    setChallenges("");
    setCompletedTasks("");
    setPlansForTomorrow("");
    setEditingReportId(null);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusBadge = (date: string) => {
    const reportDate = new Date(date);
    const today = new Date();
    const diffDays = Math.floor(
      (today.getTime() - reportDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays === 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-300">
          <span className="size-1.5 rounded-full bg-green-500"></span>
          Today
        </span>
      );
    } else if (diffDays === 1) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300">
          <span className="size-1.5 rounded-full bg-blue-500"></span>
          Yesterday
        </span>
      );
    } else if (diffDays <= 7) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-300">
          <span className="size-1.5 rounded-full bg-purple-500"></span>
          This Week
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 dark:bg-gray-500/20 text-gray-600 dark:text-gray-300">
          <span className="size-1.5 rounded-full bg-gray-500"></span>
          Older
        </span>
      );
    }
  };

  return (
    <div className="relative flex min-h-screen w-full">
      {/* SideNavBar */}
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
              href="/dashboard"
            >
              <span className="material-symbols-outlined">dashboard</span>
              <p className="text-sm font-medium">Dashboard</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary"
              href="/attendance"
            >
              <span className="material-symbols-outlined">schedule</span>
              <p className="text-sm font-medium">Attendance</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary"
              href="/tasks"
            >
              <span className="material-symbols-outlined">task_alt</span>
              <p className="text-sm font-medium">My Tasks</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/10 text-primary"
              href="/reports"
            >
              <span
                className="material-symbols-outlined"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                assessment
              </span>
              <p className="text-sm font-medium">My Reports</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary"
              href="/goals"
            >
              <span className="material-symbols-outlined">flag</span>
              <p className="text-sm font-medium">My Goals</p>
            </a>
            <a className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary"></a>
          </div>
          <div className="flex flex-col gap-2">
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary"
              href="#"
            >
              <span className="material-symbols-outlined">settings</span>
              <p className="text-sm font-medium">Settings</p>
            </a>
            <div className="flex gap-3 px-3 py-2">
              <div
                className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10"
                data-alt="Staff member avatar"
                style={{
                  backgroundImage:
                    'url("https://lh3.googleusercontent.com/aida-public/AB6AXuAIlh5AB4uBueeuGne7vDhU7mBYLo2a3toMQ-PQKHnW_yPYjU_BbqZrCNXtibF-yAyHvfPbU9iMQVXtfVow4fS94NYUadC3uaT_0PL7s5otY9Y9GhoeefjabrB_IEsCX0yubmCDbsGZ2_TMe6ysMzuJQdi5Bpy4qa-KFlzFoho2lya_8s2LCDEY3HJWqQIXMZAdBLbK6jtsAJtraH6v4LteTrRK2abD6_8nTECY6yS_zf8ZJPxcERvzHGVN_PZ9HRtdH_T5L5AIFwJF");',
                }}
              ></div>
              <div className="flex flex-col">
                <h1 className="text-text-primary-light dark:text-text-primary-dark text-sm font-medium">
                  Jane Doe
                </h1>
                <p className="text-text-secondary-light dark:text-text-secondary-dark text-xs">
                  Staff Member
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex-col overflow-y-auto">
        {/* TopNavBar */}
        <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-border-light dark:border-border-dark px-10 py-4 sticky top-0 bg-surface-light dark:bg-surface-dark z-10">
          <label className="flex flex-col min-w-40 !h-10 w-full max-w-sm">
            <div className="flex w-full flex-1 items-stretch rounded-lg h-full">
              <div className="text-text-secondary-light dark:text-text-secondary-dark flex bg-background-light dark:bg-background-dark items-center justify-center pl-4 rounded-l-lg">
                <span className="material-symbols-outlined">search</span>
              </div>
              <input
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-text-primary-light dark:text-text-primary-dark focus:outline-0 focus:ring-0 border-none bg-background-light dark:bg-background-dark h-full placeholder:text-text-secondary-light dark:placeholder:text-text-secondary-dark px-4 rounded-l-none pl-2 text-base font-normal leading-normal"
                placeholder="Search reports..."
                defaultValue=""
              />
            </div>
          </label>
          <div className="flex flex-1 justify-end gap-4">
            <button className="flex max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 w-10 bg-surface-light dark:bg-surface-dark text-text-secondary-light dark:text-text-secondary-dark border border-border-light dark:border-border-dark">
              <span className="material-symbols-outlined text-xl">
                notifications
              </span>
            </button>
            <ProfileDropdown
              userName={userName}
              userEmail={userEmail}
              userRole={userRole}
              avatarUrl={avatarUrl}
            />
          </div>
        </header>

        <div className="p-6 md:p-10">
          {/* Back Button */}
          <button
            onClick={() => router.push("/dashboard")}
            className="mb-6 flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            <span className="material-symbols-outlined text-xl">
              arrow_back
            </span>
            <span className="font-medium">Back to Dashboard</span>
          </button>

          {/* Page Heading */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex flex-col gap-1">
              <p className="text-text-primary-light dark:text-text-primary-dark text-3xl font-bold leading-tight tracking-tight">
                Daily Reports
              </p>
              <p className="text-text-secondary-light dark:text-text-secondary-dark text-base font-normal">
                Submit your daily work report and track your progress.
              </p>
            </div>
            <button
              onClick={() => router.push("/reports/history")}
              className="px-4 py-2 bg-white dark:bg-[#1a2732] border border-gray-300 dark:border-[#324d67] rounded-lg hover:bg-gray-50 dark:hover:bg-[#233648] text-text-primary-light dark:text-text-primary-dark font-medium flex items-center gap-2"
            >
              <span className="material-icons text-base">history</span>
              View History
            </button>
          </div>

          {/* Grid Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Submit New Report Form */}
            <div className="lg:col-span-1 flex flex-col gap-6 rounded-xl p-6 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark h-fit sticky top-24">
              {/* Status Banners */}
              {attendanceStatus === "not_checked_in" && (
                <div className="flex items-center gap-3 p-3 bg-red-100 dark:bg-red-500/20 rounded-lg">
                  <span className="material-symbols-outlined text-red-700 dark:text-red-300">
                    lock
                  </span>
                  <span className="text-sm font-medium text-red-700 dark:text-red-300">
                    Check in first to submit reports
                  </span>
                </div>
              )}
              {attendanceStatus === "checked_out" && !editingReportId && (
                <div className="flex items-center gap-3 p-3 bg-orange-100 dark:bg-orange-500/20 rounded-lg">
                  <span className="material-symbols-outlined text-orange-700 dark:text-orange-300">
                    info
                  </span>
                  <span className="text-sm font-medium text-orange-700 dark:text-orange-300">
                    You've checked out. Viewing only.
                  </span>
                </div>
              )}
              {editingReportId && (
                <div className="flex items-center justify-between p-3 bg-blue-100 dark:bg-blue-500/20 rounded-lg">
                  <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                    Editing Report
                  </span>
                  <button
                    onClick={cancelEdit}
                    className="text-blue-700 dark:text-blue-300 hover:text-blue-900 dark:hover:text-blue-100"
                  >
                    <span className="material-symbols-outlined text-base">
                      close
                    </span>
                  </button>
                </div>
              )}
              <h3 className="text-text-primary-light dark:text-text-primary-dark text-lg font-bold">
                {editingReportId
                  ? "Edit Report"
                  : attendanceStatus === "checked_out"
                  ? "View Reports"
                  : "Submit Daily Report"}
              </h3>
              <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
                <div>
                  <label
                    className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1.5"
                    htmlFor="achievements"
                  >
                    Today's Achievements <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    className="form-textarea w-full rounded-lg text-text-primary-light dark:text-text-primary-dark bg-background-light dark:bg-background-dark border-border-light dark:border-border-dark focus:ring-primary focus:border-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    id="achievements"
                    placeholder="What did you accomplish today?"
                    rows={3}
                    value={achievements}
                    onChange={(e) => setAchievements(e.target.value)}
                    required
                    disabled={
                      attendanceStatus !== "checked_in" && !editingReportId
                    }
                  ></textarea>
                </div>
                <div>
                  <label
                    className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1.5"
                    htmlFor="challenges"
                  >
                    Challenges Faced
                  </label>
                  <textarea
                    className="form-textarea w-full rounded-lg text-text-primary-light dark:text-text-primary-dark bg-background-light dark:bg-background-dark border-border-light dark:border-border-dark focus:ring-primary focus:border-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    id="challenges"
                    placeholder="Any obstacles or difficulties?"
                    rows={3}
                    value={challenges}
                    onChange={(e) => setChallenges(e.target.value)}
                    disabled={
                      attendanceStatus !== "checked_in" && !editingReportId
                    }
                  ></textarea>
                </div>
                <div>
                  <label
                    className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1.5"
                    htmlFor="completed-tasks"
                  >
                    Completed Tasks <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    className="form-textarea w-full rounded-lg text-text-primary-light dark:text-text-primary-dark bg-background-light dark:bg-background-dark border-border-light dark:border-border-dark focus:ring-primary focus:border-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    id="completed-tasks"
                    placeholder="List tasks you completed today"
                    rows={3}
                    value={completedTasks}
                    onChange={(e) => setCompletedTasks(e.target.value)}
                    required
                    disabled={
                      attendanceStatus !== "checked_in" && !editingReportId
                    }
                  ></textarea>
                </div>
                <div>
                  <label
                    className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1.5"
                    htmlFor="plans-tomorrow"
                  >
                    Plans for Tomorrow <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    className="form-textarea w-full rounded-lg text-text-primary-light dark:text-text-primary-dark bg-background-light dark:bg-background-dark border-border-light dark:border-border-dark focus:ring-primary focus:border-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    id="plans-tomorrow"
                    placeholder="What will you work on tomorrow?"
                    rows={3}
                    value={plansForTomorrow}
                    onChange={(e) => setPlansForTomorrow(e.target.value)}
                    required
                    disabled={
                      attendanceStatus !== "checked_in" && !editingReportId
                    }
                  ></textarea>
                </div>
                <div className="flex gap-2">
                  {editingReportId && (
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="flex flex-1 min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-bold gap-2"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    className="flex flex-1 min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-primary text-white text-sm font-bold gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    type="submit"
                    disabled={
                      isSubmitting ||
                      (attendanceStatus !== "checked_in" && !editingReportId)
                    }
                  >
                    {isSubmitting ? (
                      <>
                        <div className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span className="truncate">
                          {editingReportId ? "Updating..." : "Submitting..."}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-base">
                          {editingReportId ? "edit" : "send"}
                        </span>
                        <span className="truncate">
                          {editingReportId ? "Update Report" : "Submit Report"}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Report History */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              {isLoading ? (
                <div className="flex items-center justify-center h-64 rounded-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
              ) : reports.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 rounded-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark">
                  <span className="material-symbols-outlined text-6xl text-gray-400 dark:text-gray-600 mb-4">
                    description
                  </span>
                  <p className="text-text-secondary-light dark:text-text-secondary-dark text-lg font-medium">
                    No reports yet
                  </p>
                  <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm mt-1">
                    Submit your first daily report to get started
                  </p>
                </div>
              ) : (
                reports.map((report) => (
                  <div
                    key={report.id}
                    className="rounded-xl p-6 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark hover:border-primary/50 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="size-10 rounded-full bg-primary/20 flex items-center justify-center">
                          <span className="material-symbols-outlined text-primary">
                            description
                          </span>
                        </div>
                        <div>
                          <h4 className="text-text-primary-light dark:text-text-primary-dark font-semibold">
                            {formatDate(report.date)}
                          </h4>
                          <p className="text-text-secondary-light dark:text-text-secondary-dark text-xs">
                            Submitted {formatDate(report.created_at)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(report.date)}
                        <button
                          onClick={() => handleEdit(report)}
                          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400"
                          title="Edit report"
                        >
                          <span className="material-symbols-outlined text-base">
                            edit
                          </span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <h5 className="text-sm font-semibold text-text-primary-light dark:text-text-primary-dark mb-1 flex items-center gap-2">
                          <span className="material-symbols-outlined text-green-500 text-base">
                            celebration
                          </span>
                          Achievements
                        </h5>
                        <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm pl-6">
                          {report.achievements}
                        </p>
                      </div>

                      {report.challenges && report.challenges !== "None" && (
                        <div>
                          <h5 className="text-sm font-semibold text-text-primary-light dark:text-text-primary-dark mb-1 flex items-center gap-2">
                            <span className="material-symbols-outlined text-orange-500 text-base">
                              warning
                            </span>
                            Challenges
                          </h5>
                          <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm pl-6">
                            {report.challenges}
                          </p>
                        </div>
                      )}

                      <div>
                        <h5 className="text-sm font-semibold text-text-primary-light dark:text-text-primary-dark mb-1 flex items-center gap-2">
                          <span className="material-symbols-outlined text-blue-500 text-base">
                            check_circle
                          </span>
                          Completed Tasks
                        </h5>
                        <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm pl-6">
                          {report.completed_tasks}
                        </p>
                      </div>

                      <div>
                        <h5 className="text-sm font-semibold text-text-primary-light dark:text-text-primary-dark mb-1 flex items-center gap-2">
                          <span className="material-symbols-outlined text-purple-500 text-base">
                            schedule
                          </span>
                          Plans for Tomorrow
                        </h5>
                        <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm pl-6">
                          {report.plans_for_tomorrow}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
