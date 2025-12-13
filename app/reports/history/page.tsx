"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileDropdown from "@/components/ProfileDropdown";

interface DailyReport {
  date: string;
  status: "submitted" | "missed" | "pending";
  achievements: string | null;
  challenges: string | null;
  completed_tasks: string | null;
  plans_for_tomorrow: string | null;
}

interface ReportsHistory {
  month: number;
  year: number;
  reports: DailyReport[];
}

interface ReportStats {
  total_days: number;
  submitted: number;
  missed: number;
  pending: number;
  submission_rate: number;
}

export default function ReportsHistoryPage() {
  const router = useRouter();
  const [userName, setUserName] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("");
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [reportsHistory, setReportsHistory] = useState<ReportsHistory | null>(
    null
  );
  const [stats, setStats] = useState<ReportStats>({
    total_days: 0,
    submitted: 0,
    missed: 0,
    pending: 0,
    submission_rate: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<DailyReport | null>(
    null
  );
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval] = useState(60);

  useEffect(() => {
    // Get user info from localStorage
    const name = localStorage.getItem("userName");
    const email = localStorage.getItem("userEmail");
    const role = localStorage.getItem("userRole");
    const avatar = localStorage.getItem("userAvatar") || "";
    if (name) setUserName(name);
    if (email) setUserEmail(email);
    if (role) setUserRole(role.toLowerCase());
    if (avatar) setAvatarUrl(avatar);

    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    fetchReportsHistory();
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchReportsHistory();
    }, refreshInterval * 1000);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, selectedMonth, selectedYear]);

  const fetchReportsHistory = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }

      const response = await fetch(
        `/api/reports/history?month=${selectedMonth}&year=${selectedYear}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch reports history");
      }

      const data = await response.json();
      setReportsHistory(data);

      const submitted = data.reports.filter(
        (r: DailyReport) => r.status === "submitted"
      ).length;
      const missed = data.reports.filter(
        (r: DailyReport) => r.status === "missed"
      ).length;
      const pending = data.reports.filter(
        (r: DailyReport) => r.status === "pending"
      ).length;
      const total = data.reports.length;

      setStats({
        total_days: total,
        submitted,
        missed,
        pending,
        submission_rate: total > 0 ? Math.round((submitted / total) * 100) : 0,
      });

      setLastUpdated(new Date());
    } catch (error) {
      console.error("Error fetching reports history:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      submitted:
        "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
      missed: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
      pending:
        "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    };
    return badges[status as keyof typeof badges] || badges.pending;
  };

  const filteredReports =
    reportsHistory?.reports.filter((report) => {
      if (filterStatus !== "all" && report.status !== filterStatus)
        return false;
      return true;
    }) || [];

  const months = [
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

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
              <span className="material-symbols-outlined text-xl">home</span>
              <span className="text-sm font-medium">Dashboard</span>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/10 text-primary"
              href="/reports"
            >
              <span className="material-symbols-outlined text-xl">
                description
              </span>
              <span className="text-sm font-medium">Reports</span>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary"
              href="/goals"
            >
              <span className="material-symbols-outlined text-xl">flag</span>
              <span className="text-sm font-medium">Goals</span>
            </a>
          </div>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        {/* TopNavBar */}
        <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-border-light dark:border-border-dark px-10 py-4 sticky top-0 bg-surface-light dark:bg-surface-dark z-10">
          <label className="flex flex-col min-w-40 !h-10 w-full max-w-sm">
            <div className="flex w-full flex-1 items-stretch rounded-lg h-full">
              <div className="text-text-secondary-light dark:text-text-secondary-dark flex bg-background-light dark:bg-background-dark items-center justify-center pl-4 rounded-l-lg">
                <span className="material-symbols-outlined">search</span>
              </div>
              <input
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-text-primary-light dark:text-text-primary-dark focus:outline-0 focus:ring-0 border-none bg-background-light dark:bg-background-dark h-full placeholder:text-text-secondary-light dark:placeholder:text-text-secondary-dark px-4 rounded-l-none pl-2 text-base font-normal leading-normal"
                placeholder="Search history..."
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
            onClick={() => router.push("/reports")}
            className="mb-6 flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            <span className="material-symbols-outlined text-xl">
              arrow_back
            </span>
            <span className="font-medium">Back to Reports</span>
          </button>

          {/* Page Heading */}
          <div className="flex flex-col gap-1 mb-6">
            <p className="text-text-primary-light dark:text-text-primary-dark text-3xl font-bold leading-tight tracking-tight">
              Reports History
            </p>
            <p className="text-text-secondary-light dark:text-text-secondary-dark text-base font-normal">
              Track your daily report submissions and view your submission
              history
            </p>
          </div>

          {/* Month/Year Selector and Controls */}
          <div className="mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <label className="text-sm font-medium text-text-primary-light dark:text-text-primary-dark">
                Period:
              </label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-white dark:bg-[#233648] text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {months.map((month) => (
                  <option key={month.value} value={month.value}>
                    {month.label}
                  </option>
                ))}
              </select>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-white dark:bg-[#233648] text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
              {lastUpdated && (
                <span className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                  Updated: {lastUpdated.toLocaleTimeString()}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => fetchReportsHistory()}
                disabled={isLoading}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-[#1a2732] border border-gray-300 dark:border-[#324d67] rounded-lg hover:bg-gray-50 dark:hover:bg-[#233648] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <span
                  className={`material-icons text-base ${
                    isLoading ? "animate-spin" : ""
                  }`}
                >
                  {isLoading ? "sync" : "refresh"}
                </span>
                Refresh
              </button>
              <button
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`px-4 py-2 text-sm font-medium rounded-lg border flex items-center gap-2 ${
                  autoRefresh
                    ? "text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/20 border-green-300 dark:border-green-700 hover:bg-green-100 dark:hover:bg-green-900/30"
                    : "text-gray-700 dark:text-gray-300 bg-white dark:bg-[#1a2732] border-gray-300 dark:border-[#324d67] hover:bg-gray-50 dark:hover:bg-[#233648]"
                }`}
              >
                <span className="material-icons text-base">
                  {autoRefresh ? "pause" : "play_arrow"}
                </span>
                {autoRefresh ? `Auto (${refreshInterval}s)` : "Auto OFF"}
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  Total Days
                </span>
                <span className="material-icons text-slate-400 text-2xl">
                  calendar_month
                </span>
              </div>
              <p className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark">
                {stats.total_days}
              </p>
            </div>

            <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  Submitted
                </span>
                <span className="material-icons text-green-500 text-2xl">
                  check_circle
                </span>
              </div>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                {stats.submitted}
              </p>
            </div>

            <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  Missed
                </span>
                <span className="material-icons text-red-500 text-2xl">
                  cancel
                </span>
              </div>
              <p className="text-3xl font-bold text-red-600 dark:text-red-400">
                {stats.missed}
              </p>
            </div>

            <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  Pending
                </span>
                <span className="material-icons text-yellow-500 text-2xl">
                  schedule
                </span>
              </div>
              <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
                {stats.pending}
              </p>
            </div>

            <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  Completion
                </span>
                <span className="material-icons text-blue-500 text-2xl">
                  analytics
                </span>
              </div>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                {stats.submission_rate}%
              </p>
            </div>
          </div>

          {/* Filter */}
          <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67] mb-6">
            <div className="flex items-center gap-4">
              <label className="text-sm font-medium text-text-primary-light dark:text-text-primary-dark">
                Filter:
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">All Reports</option>
                <option value="submitted">Submitted</option>
                <option value="missed">Missed</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          </div>

          {/* Reports Table */}
          <div className="bg-white dark:bg-[#233648] rounded-xl border border-gray-200 dark:border-[#324d67] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 dark:bg-[#111a22]">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
                      Date
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
                      Achievements
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
                      Challenges
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-[#233648]">
                  {isLoading ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center">
                        <div className="flex justify-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                        </div>
                      </td>
                    </tr>
                  ) : filteredReports.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-6 py-12 text-center text-text-secondary-light dark:text-text-secondary-dark"
                      >
                        No reports found for this period.
                      </td>
                    </tr>
                  ) : (
                    filteredReports.map((report) => (
                      <tr
                        key={report.date}
                        className="hover:bg-slate-50 dark:hover:bg-[#1a2732]"
                      >
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-text-primary-light dark:text-text-primary-dark">
                            {formatDate(report.date)}
                          </div>
                          <div className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                            {report.date}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(
                              report.status
                            )}`}
                          >
                            {report.status.charAt(0).toUpperCase() +
                              report.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-text-secondary-light dark:text-text-secondary-dark max-w-xs truncate">
                            {report.achievements || "—"}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-text-secondary-light dark:text-text-secondary-dark max-w-xs truncate">
                            {report.challenges || "—"}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {report.status === "submitted" ? (
                            <button
                              onClick={() => {
                                setSelectedReport(report);
                                setShowDetailModal(true);
                              }}
                              className="text-primary hover:text-primary/80 text-sm font-medium"
                            >
                              View Details
                            </button>
                          ) : report.status === "pending" ? (
                            <button
                              onClick={() => router.push("/reports")}
                              className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm font-medium"
                            >
                              Submit Now
                            </button>
                          ) : (
                            <span className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                              No data
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Report Detail Modal */}
      {showDetailModal && selectedReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#233648] rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 dark:border-[#324d67] flex justify-between items-center">
              <h2 className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
                Report Details - {formatDate(selectedReport.date)}
              </h2>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-text-secondary-light dark:text-text-secondary-dark hover:text-text-primary-light dark:hover:text-text-primary-dark"
              >
                <span className="material-icons text-2xl">close</span>
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-text-secondary-light dark:text-text-secondary-dark mb-2">
                  Status
                </h3>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(
                    selectedReport.status
                  )}`}
                >
                  {selectedReport.status.charAt(0).toUpperCase() +
                    selectedReport.status.slice(1)}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-text-secondary-light dark:text-text-secondary-dark mb-2">
                  Achievements
                </h3>
                <p className="text-text-primary-light dark:text-text-primary-dark whitespace-pre-wrap">
                  {selectedReport.achievements || "No achievements recorded"}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-text-secondary-light dark:text-text-secondary-dark mb-2">
                  Challenges
                </h3>
                <p className="text-text-primary-light dark:text-text-primary-dark whitespace-pre-wrap">
                  {selectedReport.challenges || "No challenges recorded"}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-text-secondary-light dark:text-text-secondary-dark mb-2">
                  Completed Tasks
                </h3>
                <p className="text-text-primary-light dark:text-text-primary-dark whitespace-pre-wrap">
                  {selectedReport.completed_tasks || "No tasks recorded"}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-text-secondary-light dark:text-text-secondary-dark mb-2">
                  Plans for Tomorrow
                </h3>
                <p className="text-text-primary-light dark:text-text-primary-dark whitespace-pre-wrap">
                  {selectedReport.plans_for_tomorrow || "No plans recorded"}
                </p>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 dark:border-[#324d67] flex justify-end gap-3">
              {selectedReport.status === "pending" && (
                <button
                  onClick={() => router.push("/reports")}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Submit Report
                </button>
              )}
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
