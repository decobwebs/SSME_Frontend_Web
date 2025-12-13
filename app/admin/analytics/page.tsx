"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileDropdown from "@/components/ProfileDropdown";

interface AnalyticsData {
  attendance: {
    weekly_average: number;
    monthly_average: number;
    trend: "up" | "down" | "stable";
    on_time_rate: number;
    late_rate: number;
    absent_rate: number;
  };
  tasks: {
    completion_rate: number;
    average_completion_time: number;
    overdue_rate: number;
    total_completed: number;
    total_pending: number;
  };
  reports: {
    submission_rate: number;
    on_time_submission: number;
    late_submission: number;
    average_quality_score: number;
  };
  productivity: {
    top_performers: Array<{
      id: number;
      name: string;
      score: number;
      tasks_completed: number;
      attendance_rate: number;
    }>;
    department_performance: Array<{
      department: string;
      score: number;
      staff_count: number;
    }>;
  };
  trends: {
    labels: string[];
    attendance: number[];
    task_completion: number[];
    report_submission: number[];
  };
}

export default function AdminAnalyticsPage() {
  const router = useRouter();
  const [userName, setUserName] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("");
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<"week" | "month" | "quarter">(
    "month"
  );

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

    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      // TODO: Implement actual API call to fetch analytics
      // const response = await fetch(`/api/admin/analytics?range=${timeRange}`, {
      //   headers: { Authorization: `Bearer ${token}` }
      // });
      // const analytics = await response.json();
      // setAnalyticsData(analytics);
      // setIsLoading(false);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      setIsLoading(false);
    }
  };

  const getTrendIcon = (trend: "up" | "down" | "stable") => {
    if (trend === "up") return { icon: "trending_up", color: "text-green-500" };
    if (trend === "down")
      return { icon: "trending_down", color: "text-red-500" };
    return { icon: "trending_flat", color: "text-yellow-500" };
  };

  const getPerformanceColor = (score: number) => {
    if (score >= 90) return "text-green-500";
    if (score >= 75) return "text-blue-500";
    if (score >= 60) return "text-yellow-500";
    return "text-red-500";
  };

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
              className="flex items-center gap-3 px-4 py-3 rounded-lg bg-slate-100 dark:bg-[#1a2732] text-primary font-medium"
            >
              <span className="material-symbols-outlined text-2xl leading-normal">
                analytics
              </span>
              <span className="leading-normal">Analytics</span>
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
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark mb-2">
                Analytics Dashboard
              </h1>
              <p className="text-text-secondary-light dark:text-text-secondary-dark">
                Track performance metrics and organizational trends
              </p>
            </div>
            <div>
              <select
                value={timeRange}
                onChange={(e) =>
                  setTimeRange(e.target.value as "week" | "month" | "quarter")
                }
                className="px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-white dark:bg-[#233648] text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="week">Last Week</option>
                <option value="month">Last Month</option>
                <option value="quarter">Last Quarter</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : analyticsData ? (
            <div className="space-y-8">
              {/* Key Metrics Overview */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Attendance Metric */}
                <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
                  <div className="flex items-center justify-between mb-4">
                    <span className="material-symbols-outlined text-blue-500 text-3xl">
                      event_available
                    </span>
                    <span
                      className={`material-symbols-outlined text-2xl ${
                        getTrendIcon(analyticsData.attendance.trend).color
                      }`}
                    >
                      {getTrendIcon(analyticsData.attendance.trend).icon}
                    </span>
                  </div>
                  <h3 className="text-text-secondary-light dark:text-text-secondary-dark text-sm mb-1">
                    Avg Attendance
                  </h3>
                  <p className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark">
                    {analyticsData.attendance.monthly_average}%
                  </p>
                  <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-2">
                    On-time: {analyticsData.attendance.on_time_rate}%
                  </p>
                </div>

                {/* Task Completion Metric */}
                <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
                  <div className="flex items-center justify-between mb-4">
                    <span className="material-symbols-outlined text-green-500 text-3xl">
                      task_alt
                    </span>
                    <div className="text-right">
                      <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                        Completed
                      </p>
                      <p className="text-sm font-medium text-green-500">
                        {analyticsData.tasks.total_completed}
                      </p>
                    </div>
                  </div>
                  <h3 className="text-text-secondary-light dark:text-text-secondary-dark text-sm mb-1">
                    Task Completion
                  </h3>
                  <p className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark">
                    {analyticsData.tasks.completion_rate}%
                  </p>
                  <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-2">
                    Avg time: {analyticsData.tasks.average_completion_time} days
                  </p>
                </div>

                {/* Report Submission Metric */}
                <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
                  <div className="flex items-center justify-between mb-4">
                    <span className="material-symbols-outlined text-purple-500 text-3xl">
                      description
                    </span>
                    <div className="text-right">
                      <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                        Quality
                      </p>
                      <p className="text-sm font-medium text-purple-500">
                        {analyticsData.reports.average_quality_score}/5
                      </p>
                    </div>
                  </div>
                  <h3 className="text-text-secondary-light dark:text-text-secondary-dark text-sm mb-1">
                    Report Submission
                  </h3>
                  <p className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark">
                    {analyticsData.reports.submission_rate}%
                  </p>
                  <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-2">
                    On-time: {analyticsData.reports.on_time_submission}%
                  </p>
                </div>

                {/* Overdue Tasks Alert */}
                <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
                  <div className="flex items-center justify-between mb-4">
                    <span className="material-symbols-outlined text-red-500 text-3xl">
                      error
                    </span>
                    <div className="text-right">
                      <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                        Pending
                      </p>
                      <p className="text-sm font-medium text-yellow-500">
                        {analyticsData.tasks.total_pending}
                      </p>
                    </div>
                  </div>
                  <h3 className="text-text-secondary-light dark:text-text-secondary-dark text-sm mb-1">
                    Overdue Rate
                  </h3>
                  <p className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark">
                    {analyticsData.tasks.overdue_rate}%
                  </p>
                  <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-2">
                    Requires attention
                  </p>
                </div>
              </div>

              {/* Trends Chart */}
              <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
                <h3 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark mb-6">
                  Performance Trends
                </h3>
                <div className="space-y-6">
                  {analyticsData.trends.labels.map((label, index) => (
                    <div key={label}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-text-primary-light dark:text-text-primary-dark">
                          {label}
                        </span>
                        <div className="flex gap-6 text-xs">
                          <span className="text-blue-500">
                            Att: {analyticsData.trends.attendance[index]}%
                          </span>
                          <span className="text-green-500">
                            Tasks: {analyticsData.trends.task_completion[index]}
                            %
                          </span>
                          <span className="text-purple-500">
                            Reports:{" "}
                            {analyticsData.trends.report_submission[index]}%
                          </span>
                        </div>
                      </div>
                      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden flex">
                        <div
                          className="bg-blue-500 h-full"
                          style={{
                            width: `${
                              analyticsData.trends.attendance[index] / 3
                            }%`,
                          }}
                        />
                        <div
                          className="bg-green-500 h-full"
                          style={{
                            width: `${
                              analyticsData.trends.task_completion[index] / 3
                            }%`,
                          }}
                        />
                        <div
                          className="bg-purple-500 h-full"
                          style={{
                            width: `${
                              analyticsData.trends.report_submission[index] / 3
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Performers & Department Performance */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Performers */}
                <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="material-symbols-outlined text-yellow-500 text-2xl">
                      emoji_events
                    </span>
                    <h3 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
                      Top Performers
                    </h3>
                  </div>
                  <div className="space-y-4">
                    {analyticsData.productivity.top_performers.map(
                      (performer, index) => (
                        <div
                          key={performer.id}
                          className="flex items-center gap-4 p-3 rounded-lg bg-background-light dark:bg-background-dark"
                        >
                          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary font-bold">
                            #{index + 1}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-text-primary-light dark:text-text-primary-dark">
                              {performer.name}
                            </p>
                            <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                              {performer.tasks_completed} tasks •{" "}
                              {performer.attendance_rate}% attendance
                            </p>
                          </div>
                          <div
                            className={`text-2xl font-bold ${getPerformanceColor(
                              performer.score
                            )}`}
                          >
                            {performer.score}
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* Department Performance */}
                <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="material-symbols-outlined text-blue-500 text-2xl">
                      corporate_fare
                    </span>
                    <h3 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
                      Department Performance
                    </h3>
                  </div>
                  <div className="space-y-4">
                    {analyticsData.productivity.department_performance.map(
                      (dept) => (
                        <div key={dept.department} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-text-primary-light dark:text-text-primary-dark">
                                {dept.department}
                              </p>
                              <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                                {dept.staff_count} staff members
                              </p>
                            </div>
                            <span
                              className={`text-xl font-bold ${getPerformanceColor(
                                dept.score
                              )}`}
                            >
                              {dept.score}%
                            </span>
                          </div>
                          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all"
                              style={{ width: `${dept.score}%` }}
                            />
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>

              {/* Detailed Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Attendance Breakdown */}
                <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
                  <h4 className="font-semibold text-text-primary-light dark:text-text-primary-dark mb-4">
                    Attendance Breakdown
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-green-500"></div>
                        <span className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                          On Time
                        </span>
                      </div>
                      <span className="font-medium text-text-primary-light dark:text-text-primary-dark">
                        {analyticsData.attendance.on_time_rate}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                        <span className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                          Late
                        </span>
                      </div>
                      <span className="font-medium text-text-primary-light dark:text-text-primary-dark">
                        {analyticsData.attendance.late_rate}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                        <span className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                          Absent
                        </span>
                      </div>
                      <span className="font-medium text-text-primary-light dark:text-text-primary-dark">
                        {analyticsData.attendance.absent_rate}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Task Status */}
                <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
                  <h4 className="font-semibold text-text-primary-light dark:text-text-primary-dark mb-4">
                    Task Status
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                        Completed
                      </span>
                      <span className="font-medium text-green-500">
                        {analyticsData.tasks.total_completed}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                        Pending
                      </span>
                      <span className="font-medium text-yellow-500">
                        {analyticsData.tasks.total_pending}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                        Completion Rate
                      </span>
                      <span className="font-medium text-text-primary-light dark:text-text-primary-dark">
                        {analyticsData.tasks.completion_rate}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Report Statistics */}
                <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
                  <h4 className="font-semibold text-text-primary-light dark:text-text-primary-dark mb-4">
                    Report Statistics
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                        On Time
                      </span>
                      <span className="font-medium text-green-500">
                        {analyticsData.reports.on_time_submission}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                        Late
                      </span>
                      <span className="font-medium text-yellow-500">
                        {analyticsData.reports.late_submission}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                        Quality Score
                      </span>
                      <span className="font-medium text-text-primary-light dark:text-text-primary-dark">
                        {analyticsData.reports.average_quality_score}/5
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Info Note */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-blue-600 dark:text-blue-400 text-xl">
                    info
                  </span>
                  <div>
                    {/* Note: This dashboard will show real-time metrics and trends once the backend endpoint is ready. */}
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </main>
    </div>
  );
}
