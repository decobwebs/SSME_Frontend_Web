"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileDropdown from "@/components/ProfileDropdown";

interface StaffReportStatus {
  user_id: number;
  name: string;
  email: string;
  report_status: string;
  report_id: number | null;
  submitted_at: string | null;
}

interface ReportDetail {
  id: number;
  user_id: number;
  staff_name: string;
  staff_email: string;
  report_date: string;
  content: string;
  status: string;
  submitted_at: string;
  reviewed_at?: string | null;
  reviewed_by?: string | null;
  review_comment?: string | null;
}

interface ReportData {
  date: string;
  summary: {
    total_staff: number;
    submitted: number;
    pending: number;
    late: number;
  };
  staff: StaffReportStatus[];
}

interface MonthlyReport {
  date: string;
  status: string;
  achievements?: string;
  challenges?: string;
  completed_tasks?: string;
  plans_for_tomorrow?: string;
}

interface MonthlyReportsData {
  month: number;
  year: number;
  staff_name?: string;
  staff_email?: string;
  total_days: number;
  submitted: number;
  missed: number;
  pending: number;
  submission_rate: string;
  reports: MonthlyReport[];
}

export default function AdminReportsPage() {
  const router = useRouter();
  const [userName, setUserName] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("");
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [statusFilter, setStatusFilter] = useState("");
  const [viewingReport, setViewingReport] = useState<ReportDetail | null>(null);
  const [reviewComment, setReviewComment] = useState("");

  // Monthly history states
  const [showMonthlyHistory, setShowMonthlyHistory] = useState(false);
  const [monthlyHistoryData, setMonthlyHistoryData] =
    useState<MonthlyReportsData | null>(null);
  const [selectedStaffForHistory, setSelectedStaffForHistory] = useState<{
    id: number;
    name: string;
    email: string;
  } | null>(null);
  const [historyMonth, setHistoryMonth] = useState(new Date().getMonth() + 1);
  const [historyYear, setHistoryYear] = useState(new Date().getFullYear());
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [selectedReportDetail, setSelectedReportDetail] =
    useState<MonthlyReport | null>(null);

  useEffect(() => {
    // Get user info
    const name = localStorage.getItem("userName");
    const email = localStorage.getItem("userEmail");
    const role = localStorage.getItem("userRole")?.toLowerCase();
    if (name) setUserName(name);
    if (email) setUserEmail(email);
    if (role) setUserRole(role);

    // Check if user is admin
    if (role !== "admin" && role !== "super_admin") {
      alert("Access denied. Admin privileges required.");
      router.push("/dashboard");
      return;
    }
    fetchReports();
  }, [selectedDate, statusFilter]);

  const fetchReports = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("access_token");
      if (!token) {
        router.push("/");
        return;
      }

      const params = new URLSearchParams({ report_date: selectedDate });
      if (statusFilter) params.append("status_filter", statusFilter);

      const response = await fetch(`/api/admin/reports/status?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setReportData(data);
      }
    } catch (error) {
      console.error("Error fetching reports:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewReport = async (reportId: number) => {
    try {
      const token = localStorage.getItem("access_token");
      // TODO: Implement actual API call to fetch report details
      // const response = await fetch(`/api/admin/reports/${reportId}`, {
      //   headers: { Authorization: `Bearer ${token}` }
      // });
      // const report = await response.json();
      // setViewingReport(report);
      // setReviewComment("");
    } catch (error) {
      console.error("Error fetching report:", error);
      alert("Failed to load report details");
    }
  };

  const handleApproveReport = async () => {
    if (!viewingReport) return;

    try {
      const token = localStorage.getItem("access_token");
      // TODO: Implement actual API call to approve report
      // const response = await fetch(`/api/admin/reports/${viewingReport.id}/approve`, {
      //   method: "POST",
      //   headers: {
      //     "Content-Type": "application/json",
      //     Authorization: `Bearer ${token}`
      //   },
      //   body: JSON.stringify({ comment: reviewComment })
      // });
      // alert("Report approved successfully!");
      // setViewingReport(null);
      // setReviewComment("");
      // fetchReports();
    } catch (error) {
      console.error("Error approving report:", error);
      alert("Failed to approve report");
    }
  };

  const handleRejectReport = async () => {
    if (!viewingReport) return;

    if (!reviewComment.trim()) {
      alert("Please provide a reason for rejection");
      return;
    }

    try {
      const token = localStorage.getItem("access_token");
      // TODO: Implement actual API call to reject report
      // const response = await fetch(`/api/admin/reports/${viewingReport.id}/reject`, {
      //   method: "POST",
      //   headers: {
      //     "Content-Type": "application/json",
      //     Authorization: `Bearer ${token}`
      //   },
      //   body: JSON.stringify({ comment: reviewComment })
      // });

      alert("Report rejected with comment");
      setViewingReport(null);
      setReviewComment("");
      fetchReports();
    } catch (error) {
      console.error("Error rejecting report:", error);
      alert("Failed to reject report");
    }
  };

  const handleViewMonthlyHistory = async (
    userId: number,
    name: string,
    email: string
  ) => {
    setSelectedStaffForHistory({ id: userId, name, email });
    setShowMonthlyHistory(true);
    await fetchMonthlyHistory(userId, historyMonth, historyYear);
  };

  const fetchMonthlyHistory = async (
    userId: number,
    month: number,
    year: number
  ) => {
    try {
      setIsLoadingHistory(true);
      const token = localStorage.getItem("access_token");
      if (!token) {
        router.push("/");
        return;
      }

      const params = new URLSearchParams({
        month: month.toString(),
        year: year.toString(),
      });

      const response = await fetch(
        `/api/admin/staff/${userId}/reports?${params}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setMonthlyHistoryData(data);
      } else {
        console.error("Failed to fetch monthly history");
        setMonthlyHistoryData(null);
      }
    } catch (error) {
      console.error("Error fetching monthly history:", error);
      setMonthlyHistoryData(null);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  useEffect(() => {
    if (showMonthlyHistory && selectedStaffForHistory) {
      fetchMonthlyHistory(
        selectedStaffForHistory.id,
        historyMonth,
        historyYear
      );
    }
  }, [historyMonth, historyYear]);

  const getStatusBadge = (status: string | null | undefined) => {
    const config: Record<string, { bg: string; text: string }> = {
      submitted: { bg: "bg-green-500/20", text: "text-green-400" },
      pending: { bg: "bg-yellow-500/20", text: "text-yellow-400" },
      late: { bg: "bg-red-500/20", text: "text-red-400" },
      not_submitted: { bg: "bg-gray-500/20", text: "text-gray-400" },
      approved: { bg: "bg-blue-500/20", text: "text-blue-400" },
      rejected: { bg: "bg-red-500/20", text: "text-red-400" },
    };
    const statusKey = status || "not_submitted";
    const c = config[statusKey] || config.pending;
    return (
      <span
        className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${c.bg} ${c.text}`}
      >
        {statusKey.replace("_", " ").toUpperCase()}
      </span>
    );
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
              href="/admin"
            >
              <span className="material-symbols-outlined">dashboard</span>
              <p className="text-sm font-medium">Dashboard</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary"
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
              className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/10 text-primary"
              href="/admin/reports"
            >
              <span
                className="material-symbols-outlined"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                assessment
              </span>
              <p className="text-sm font-medium">Reports</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary"
              href="/admin/announcements"
            >
              <span className="material-symbols-outlined">campaign</span>
              <p className="text-sm font-medium">Announcements</p>
            </a>
          </div>
          <div className="flex flex-col gap-2">
            {/* Removed empty/placeholder navigation link */}
            <div className="flex gap-3 px-3 py-2">
              <div
                className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10"
                data-alt="Admin avatar"
                style={{
                  backgroundImage:
                    'url("https://lh3.googleusercontent.com/aida-public/AB6AXuAIlh5AB4uBueeuGne7vDhU7mBYLo2a3toMQ-PQKHnW_yPYjU_BbqZrCNXtibF-yAyHvfPbU9iMQVXtfVow4fS94NYUadC3uaT_0PL7s5otY9Y9GhoeefjabrB_IEsCX0yubmCDbsGZ2_TMe6ysMzuJQdi5Bpy4qa-KFlzFoho2lya_8s2LCDEY3HJWqQIXMZAdBLbK6jtsAJtraH6v4LteTrRK2abD6_8nTECY6yS_zf8ZJPxcERvzHGVN_PZ9HRtdH_T5L5AIFwJF");',
                }}
              ></div>
              <div className="flex flex-col">
                <h1 className="text-text-primary-light dark:text-text-primary-dark text-sm font-medium">
                  Admin Name
                </h1>
                <p className="text-text-secondary-light dark:text-text-secondary-dark text-xs">
                  Administrator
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
            />
          </div>
        </header>

        <div className="p-6 md:p-10">
          {/* Page Heading & Action Buttons */}
          <div className="flex flex-wrap justify-between gap-4 items-center mb-6">
            <div className="flex flex-col gap-1">
              <p className="text-text-primary-light dark:text-text-primary-dark text-3xl font-bold leading-tight tracking-tight">
                Report Management
              </p>
              <p className="text-text-secondary-light dark:text-text-secondary-dark text-base font-normal">
                View, filter, and manage all submitted reports.
              </p>
            </div>
          </div>

          {/* Date Picker & Filters */}
          <div className="mb-6 p-4 bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-2">
                  Select Date
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-border-light dark:border-border-dark rounded-lg text-text-primary-light dark:text-text-primary-dark"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-2">
                  Filter by Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-border-light dark:border-border-dark rounded-lg text-text-primary-light dark:text-text-primary-dark"
                >
                  <option value="">All Statuses</option>
                  <option value="submitted">Submitted</option>
                  <option value="pending">Pending</option>
                  <option value="late">Late</option>
                  <option value="not_submitted">Not Submitted</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={fetchReports}
                  className="w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
                >
                  Refresh
                </button>
              </div>
            </div>
          </div>

          {/* Summary Stats */}
          {reportData && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-4">
                <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  Total Staff
                </p>
                <p className="text-text-primary-light dark:text-text-primary-dark text-2xl font-bold mt-1">
                  {reportData.summary.total_staff}
                </p>
              </div>
              <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-4">
                <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  Submitted
                </p>
                <p className="text-green-500 text-2xl font-bold mt-1">
                  {reportData.summary.submitted}
                </p>
              </div>
              <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-4">
                <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  Pending
                </p>
                <p className="text-yellow-500 text-2xl font-bold mt-1">
                  {reportData.summary.pending}
                </p>
              </div>
              <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-4">
                <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  Late
                </p>
                <p className="text-red-500 text-2xl font-bold mt-1">
                  {reportData.summary.late}
                </p>
              </div>
            </div>
          )}

          {/* Staff Reports Table */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="flex items-center gap-2">
                <div className="size-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                <span className="text-text-primary-light dark:text-text-primary-dark">
                  Loading reports...
                </span>
              </div>
            </div>
          ) : (
            <div className="w-full flex flex-col rounded-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-text-secondary-light dark:text-text-secondary-dark uppercase bg-background-light dark:bg-background-dark">
                    <tr>
                      <th scope="col" className="px-6 py-4">
                        Staff Member
                      </th>
                      <th scope="col" className="px-6 py-4">
                        Email
                      </th>
                      <th scope="col" className="px-6 py-4">
                        Status
                      </th>
                      <th scope="col" className="px-6 py-4">
                        Submitted At
                      </th>
                      <th scope="col" className="px-6 py-4">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {!reportData || reportData.staff.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-6 py-8 text-center text-text-secondary-light dark:text-text-secondary-dark"
                        >
                          No staff reports found for this date
                        </td>
                      </tr>
                    ) : (
                      reportData.staff.map((staff) => (
                        <tr
                          key={staff.user_id}
                          className="border-b border-border-light dark:border-border-dark hover:bg-background-light dark:hover:bg-background-dark"
                        >
                          <td className="px-6 py-4 font-medium text-text-primary-light dark:text-text-primary-dark">
                            {staff.name}
                          </td>
                          <td className="px-6 py-4 text-text-secondary-light dark:text-text-secondary-dark">
                            {staff.email}
                          </td>
                          <td className="px-6 py-4">
                            {getStatusBadge(staff.report_status)}
                          </td>
                          <td className="px-6 py-4 text-text-secondary-light dark:text-text-secondary-dark">
                            {staff.submitted_at
                              ? new Date(staff.submitted_at).toLocaleString()
                              : "-"}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {staff.report_id && (
                                <button
                                  onClick={() =>
                                    handleViewReport(staff.report_id!)
                                  }
                                  className="flex items-center justify-center size-8 rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-primary hover:text-primary/80"
                                  title="View Report"
                                >
                                  <span className="material-symbols-outlined text-base">
                                    visibility
                                  </span>
                                </button>
                              )}
                              <button
                                onClick={() =>
                                  handleViewMonthlyHistory(
                                    staff.user_id,
                                    staff.name,
                                    staff.email
                                  )
                                }
                                className="flex items-center justify-center size-8 rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-accent-light dark:text-accent-dark hover:opacity-80"
                                title="View Monthly History"
                              >
                                <span className="material-symbols-outlined text-base">
                                  history
                                </span>
                              </button>
                            </div>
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

      {/* Report Review Modal */}
      {viewingReport && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#233648] rounded-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-border-light dark:border-border-dark flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
                  Review Report
                </h2>
                <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
                  {viewingReport.staff_name} •{" "}
                  {new Date(viewingReport.report_date).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={() => {
                  setViewingReport(null);
                  setReviewComment("");
                }}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-text-secondary-light dark:text-text-secondary-dark"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
              {/* Report Info */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-background-light dark:bg-background-dark rounded-lg">
                <div>
                  <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1">
                    Staff Member
                  </p>
                  <p className="text-sm font-medium text-text-primary-light dark:text-text-primary-dark">
                    {viewingReport.staff_name}
                  </p>
                  <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                    {viewingReport.staff_email}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1">
                    Submitted At
                  </p>
                  <p className="text-sm font-medium text-text-primary-light dark:text-text-primary-dark">
                    {new Date(viewingReport.submitted_at).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1">
                    Status
                  </p>
                  <div className="mt-1">
                    {getStatusBadge(viewingReport.status)}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1">
                    Report Date
                  </p>
                  <p className="text-sm font-medium text-text-primary-light dark:text-text-primary-dark">
                    {new Date(viewingReport.report_date).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Report Content */}
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Report Content
                </label>
                <div className="p-4 bg-background-light dark:bg-background-dark rounded-lg border border-border-light dark:border-border-dark">
                  <pre className="text-sm text-text-primary-light dark:text-text-primary-dark whitespace-pre-wrap font-sans">
                    {viewingReport.content}
                  </pre>
                </div>
              </div>

              {/* Previous Review (if exists) */}
              {viewingReport.reviewed_at && (
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <div className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-blue-600 dark:text-blue-400">
                      info
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-blue-900 dark:text-blue-300 mb-1">
                        Previously Reviewed
                      </p>
                      <p className="text-xs text-blue-800 dark:text-blue-400">
                        By {viewingReport.reviewed_by} on{" "}
                        {new Date(viewingReport.reviewed_at).toLocaleString()}
                      </p>
                      {viewingReport.review_comment && (
                        <p className="text-sm text-blue-900 dark:text-blue-300 mt-2">
                          "{viewingReport.review_comment}"
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Review Comment */}
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Review Comment{" "}
                  {viewingReport.status === "pending" && (
                    <span className="text-red-500">*</span>
                  )}
                  <span className="text-text-secondary-light dark:text-text-secondary-dark text-xs ml-2">
                    (Required for rejection, optional for approval)
                  </span>
                </label>
                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  rows={4}
                  placeholder="Add your review comment here..."
                  className="w-full px-4 py-3 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div className="px-6 py-4 border-t border-border-light dark:border-border-dark flex gap-3">
              <button
                onClick={() => {
                  setViewingReport(null);
                  setReviewComment("");
                }}
                className="flex-1 px-4 py-2 rounded-lg border border-border-light dark:border-border-dark text-text-primary-light dark:text-text-primary-dark hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                Close
              </button>
              {viewingReport.status === "pending" && (
                <>
                  <button
                    onClick={handleRejectReport}
                    className="flex-1 px-4 py-2 rounded-lg bg-red-500 text-white font-medium hover:bg-red-600 flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-lg">
                      close
                    </span>
                    Reject
                  </button>
                  <button
                    onClick={handleApproveReport}
                    className="flex-1 px-4 py-2 rounded-lg bg-green-500 text-white font-medium hover:bg-green-600 flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-lg">
                      check
                    </span>
                    Approve
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Monthly History Modal */}
      {showMonthlyHistory && selectedStaffForHistory && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#233648] rounded-xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-border-light dark:border-border-dark">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
                    Monthly Reports History
                  </h2>
                  <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
                    {selectedStaffForHistory.name} •{" "}
                    {selectedStaffForHistory.email}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowMonthlyHistory(false);
                    setMonthlyHistoryData(null);
                    setSelectedReportDetail(null);
                  }}
                  className="size-8 flex items-center justify-center rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-text-secondary-light dark:text-text-secondary-dark"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              {/* Month/Year Selector */}
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <label className="block text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1">
                    Month
                  </label>
                  <select
                    value={historyMonth}
                    onChange={(e) => setHistoryMonth(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={m}>
                        {new Date(2000, m - 1).toLocaleDateString("en-US", {
                          month: "long",
                        })}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex-1">
                  <label className="block text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1">
                    Year
                  </label>
                  <select
                    value={historyYear}
                    onChange={(e) => setHistoryYear(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {Array.from(
                      { length: 5 },
                      (_, i) => new Date().getFullYear() - i
                    ).map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {isLoadingHistory ? (
                <div className="flex items-center justify-center py-12">
                  <div className="size-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                </div>
              ) : monthlyHistoryData ? (
                <div className="space-y-6">
                  {/* Stats Cards */}
                  <div className="grid grid-cols-5 gap-4">
                    <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 dark:from-blue-500/20 dark:to-blue-600/20 border border-blue-500/30 rounded-xl p-4">
                      <div className="flex items-center gap-3">
                        <div className="size-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                          <span className="material-symbols-outlined text-blue-500">
                            calendar_month
                          </span>
                        </div>
                        <div>
                          <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                            Total Days
                          </p>
                          <p className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
                            {monthlyHistoryData.total_days}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-green-500/10 to-green-600/10 dark:from-green-500/20 dark:to-green-600/20 border border-green-500/30 rounded-xl p-4">
                      <div className="flex items-center gap-3">
                        <div className="size-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                          <span className="material-symbols-outlined text-green-500">
                            check_circle
                          </span>
                        </div>
                        <div>
                          <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                            Submitted
                          </p>
                          <p className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
                            {monthlyHistoryData.submitted}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-red-500/10 to-red-600/10 dark:from-red-500/20 dark:to-red-600/20 border border-red-500/30 rounded-xl p-4">
                      <div className="flex items-center gap-3">
                        <div className="size-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                          <span className="material-symbols-outlined text-red-500">
                            cancel
                          </span>
                        </div>
                        <div>
                          <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                            Missed
                          </p>
                          <p className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
                            {monthlyHistoryData.missed}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/10 dark:from-yellow-500/20 dark:to-yellow-600/20 border border-yellow-500/30 rounded-xl p-4">
                      <div className="flex items-center gap-3">
                        <div className="size-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                          <span className="material-symbols-outlined text-yellow-500">
                            schedule
                          </span>
                        </div>
                        <div>
                          <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                            Pending
                          </p>
                          <p className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
                            {monthlyHistoryData.pending}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/10 dark:from-purple-500/20 dark:to-purple-600/20 border border-purple-500/30 rounded-xl p-4">
                      <div className="flex items-center gap-3">
                        <div className="size-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                          <span className="material-symbols-outlined text-purple-500">
                            percent
                          </span>
                        </div>
                        <div>
                          <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                            Rate
                          </p>
                          <p className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
                            {monthlyHistoryData.submission_rate}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Reports Table */}
                  <div className="bg-white dark:bg-[#1a2937] rounded-xl border border-border-light dark:border-border-dark overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-background-light dark:bg-background-dark text-text-secondary-light dark:text-text-secondary-dark text-xs uppercase">
                          <tr>
                            <th className="px-6 py-4 text-left">Date</th>
                            <th className="px-6 py-4 text-left">Status</th>
                            <th className="px-6 py-4 text-left">
                              Achievements
                            </th>
                            <th className="px-6 py-4 text-left">Challenges</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {monthlyHistoryData.reports.length === 0 ? (
                            <tr>
                              <td
                                colSpan={5}
                                className="px-6 py-8 text-center text-text-secondary-light dark:text-text-secondary-dark"
                              >
                                No reports found for this period
                              </td>
                            </tr>
                          ) : (
                            monthlyHistoryData.reports.map((report) => (
                              <tr
                                key={report.date}
                                className="border-t border-border-light dark:border-border-dark hover:bg-background-light dark:hover:bg-background-dark"
                              >
                                <td className="px-6 py-4 font-medium text-text-primary-light dark:text-text-primary-dark">
                                  {new Date(report.date).toLocaleDateString(
                                    "en-US",
                                    {
                                      weekday: "short",
                                      month: "short",
                                      day: "numeric",
                                    }
                                  )}
                                </td>
                                <td className="px-6 py-4">
                                  {report.status === "submitted" && (
                                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-400 border border-green-500/30">
                                      Submitted
                                    </span>
                                  )}
                                  {report.status === "missed" && (
                                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-500/20 text-red-400 border border-red-500/30">
                                      Missed
                                    </span>
                                  )}
                                  {report.status === "pending" && (
                                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
                                      Pending
                                    </span>
                                  )}
                                </td>
                                <td className="px-6 py-4 text-text-secondary-light dark:text-text-secondary-dark max-w-xs truncate">
                                  {report.achievements || "-"}
                                </td>
                                <td className="px-6 py-4 text-text-secondary-light dark:text-text-secondary-dark max-w-xs truncate">
                                  {report.challenges || "-"}
                                </td>
                                <td className="px-6 py-4 text-right">
                                  {report.status === "submitted" && (
                                    <button
                                      onClick={() =>
                                        setSelectedReportDetail(report)
                                      }
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 border border-primary/30"
                                    >
                                      <span className="material-symbols-outlined text-sm">
                                        visibility
                                      </span>
                                      View Details
                                    </button>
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
              ) : (
                <div className="text-center py-12 text-text-secondary-light dark:text-text-secondary-dark">
                  No data available for this period
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Report Detail Modal (from Monthly History) */}
      {selectedReportDetail && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-white dark:bg-[#233648] rounded-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-border-light dark:border-border-dark flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
                  Report Details
                </h2>
                <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
                  {new Date(selectedReportDetail.date).toLocaleDateString(
                    "en-US",
                    {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    }
                  )}
                </p>
              </div>
              <button
                onClick={() => setSelectedReportDetail(null)}
                className="size-8 flex items-center justify-center rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-text-secondary-light dark:text-text-secondary-dark"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Achievements */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="material-symbols-outlined text-green-500">
                    emoji_events
                  </span>
                  <h3 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark">
                    Achievements
                  </h3>
                </div>
                <div className="p-4 bg-background-light dark:bg-background-dark rounded-lg border border-border-light dark:border-border-dark">
                  <p className="text-text-primary-light dark:text-text-primary-dark whitespace-pre-wrap">
                    {selectedReportDetail.achievements ||
                      "No achievements recorded"}
                  </p>
                </div>
              </div>

              {/* Challenges */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="material-symbols-outlined text-orange-500">
                    warning
                  </span>
                  <h3 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark">
                    Challenges
                  </h3>
                </div>
                <div className="p-4 bg-background-light dark:bg-background-dark rounded-lg border border-border-light dark:border-border-dark">
                  <p className="text-text-primary-light dark:text-text-primary-dark whitespace-pre-wrap">
                    {selectedReportDetail.challenges ||
                      "No challenges recorded"}
                  </p>
                </div>
              </div>

              {/* Completed Tasks */}
              {selectedReportDetail.completed_tasks && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="material-symbols-outlined text-blue-500">
                      task_alt
                    </span>
                    <h3 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark">
                      Completed Tasks
                    </h3>
                  </div>
                  <div className="p-4 bg-background-light dark:bg-background-dark rounded-lg border border-border-light dark:border-border-dark">
                    <p className="text-text-primary-light dark:text-text-primary-dark whitespace-pre-wrap">
                      {selectedReportDetail.completed_tasks}
                    </p>
                  </div>
                </div>
              )}

              {/* Plans for Tomorrow */}
              {selectedReportDetail.plans_for_tomorrow && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="material-symbols-outlined text-purple-500">
                      pending_actions
                    </span>
                    <h3 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark">
                      Plans for Tomorrow
                    </h3>
                  </div>
                  <div className="p-4 bg-background-light dark:bg-background-dark rounded-lg border border-border-light dark:border-border-dark">
                    <p className="text-text-primary-light dark:text-text-primary-dark whitespace-pre-wrap">
                      {selectedReportDetail.plans_for_tomorrow}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="px-6 py-4 border-t border-border-light dark:border-border-dark">
              <button
                onClick={() => setSelectedReportDetail(null)}
                className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark text-text-primary-light dark:text-text-primary-dark hover:bg-gray-100 dark:hover:bg-gray-800"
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
