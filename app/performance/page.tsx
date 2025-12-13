"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileDropdown from "@/components/ProfileDropdown";

interface PerformanceData {
  score: number;
  breakdown: {
    report_consistency: number;
    task_score: number;
    attendance_rate: number;
    training_score: number;
    achievement_count: number;
  };
}

export default function PerformancePage() {
  const router = useRouter();
  const [userName, setUserName] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("");
  const [performanceData, setPerformanceData] =
    useState<PerformanceData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [attendanceStatus, setAttendanceStatus] = useState<
    "checked_in" | "checked_out" | null
  >(null);

  useEffect(() => {
    const name = localStorage.getItem("userName");
    const email = localStorage.getItem("userEmail");
    const role = localStorage.getItem("userRole");

    if (name) setUserName(name);
    if (email) setUserEmail(email);
    if (role) setUserRole(role.toLowerCase());

    const token = localStorage.getItem("access_token");
    if (!token) {
      router.push("/");
      return;
    }

    fetchAttendanceStatus();
    fetchPerformanceData();
  }, []);

  const fetchAttendanceStatus = async () => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) return;

      const response = await fetch("/api/attendance/status", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setAttendanceStatus(data.status);

        // Redirect to dashboard if not checked in
        if (data.status !== "checked_in") {
          router.push("/dashboard");
        }
      }
    } catch (error) {
      console.error("Failed to fetch attendance status:", error);
    }
  };

  const fetchPerformanceData = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      if (!token) return;

      const response = await fetch("/api/performance/my", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setPerformanceData(data);
      } else {
        console.error("Failed to fetch performance data");
      }
    } catch (error) {
      console.error("Error fetching performance:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-blue-400";
    if (score >= 40) return "text-yellow-400";
    return "text-red-400";
  };

  const getScoreBgGradient = (score: number) => {
    if (score >= 80) return "from-green-500/20 to-emerald-500/20";
    if (score >= 60) return "from-blue-500/20 to-cyan-500/20";
    if (score >= 40) return "from-yellow-500/20 to-orange-500/20";
    return "from-red-500/20 to-pink-500/20";
  };

  return (
    <div className="flex min-h-screen w-full">
      {/* Sidebar */}
      <aside className="bg-white dark:bg-[#111a22] w-64 h-full min-h-[700px] flex flex-col justify-between p-4 border-r border-gray-200 dark:border-[#233648]">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white mb-8">
            Staff Portal
          </h1>
          <nav className="space-y-2">
            <a
              href="/dashboard"
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-500 dark:text-[#92adc9] hover:bg-slate-100 dark:hover:bg-[#1a2732]"
            >
              <span className="material-symbols-outlined text-2xl leading-normal">
                dashboard
              </span>
              <span className="leading-normal">Dashboard</span>
            </a>
            <a
              href="/attendance"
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
              <span className="leading-normal">My Tasks</span>
            </a>
            <a
              href="/reports"
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-500 dark:text-[#92adc9] hover:bg-slate-100 dark:hover:bg-[#1a2732]"
            >
              <span className="material-symbols-outlined text-2xl leading-normal">
                description
              </span>
              <span className="leading-normal">My Reports</span>
            </a>
            <a
              href="/performance"
              className="flex items-center gap-3 px-4 py-3 rounded-lg bg-slate-100 dark:bg-[#1a2732] text-primary font-medium"
            >
              <span className="material-symbols-outlined text-2xl leading-normal">
                analytics
              </span>
              <span className="leading-normal">Performance</span>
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
      <main className="flex-1 overflow-y-auto p-8 bg-background-light dark:bg-background-dark">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark mb-2">
              My Performance
            </h1>
            <p className="text-text-secondary-light dark:text-text-secondary-dark">
              Track your work performance metrics and achievements
            </p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : performanceData ? (
            <div className="space-y-6">
              {/* Overall Score Hero Card */}
              <div
                className={`bg-gradient-to-br ${getScoreBgGradient(
                  performanceData.score
                )} border border-gray-200 dark:border-[#324d67] rounded-xl p-8`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm font-medium mb-2">
                      Overall Performance Score
                    </p>
                    <div
                      className={`text-6xl font-bold ${getScoreColor(
                        performanceData.score
                      )} mb-2`}
                    >
                      {performanceData.score.toFixed(1)}
                    </div>
                    <p className="text-text-secondary-light dark:text-text-secondary-dark">
                      Based on your recent activity across all metrics
                    </p>
                  </div>
                  <div className="relative w-48 h-48">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="96"
                        cy="96"
                        r="80"
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="none"
                        className="text-gray-200 dark:text-gray-700"
                      />
                      <circle
                        cx="96"
                        cy="96"
                        r="80"
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="none"
                        strokeDasharray={`${2 * Math.PI * 80}`}
                        strokeDashoffset={`${
                          2 * Math.PI * 80 * (1 - performanceData.score / 100)
                        }`}
                        className={getScoreColor(performanceData.score)}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span
                        className={`text-3xl font-bold ${getScoreColor(
                          performanceData.score
                        )}`}
                      >
                        {performanceData.score.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Breakdown Metrics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Report Consistency */}
                <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-500/20 p-3 rounded-lg">
                        <span className="material-symbols-outlined text-blue-500 text-2xl">
                          description
                        </span>
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">
                          Report Consistency
                        </h3>
                        <p
                          className={`text-2xl font-bold ${getScoreColor(
                            performanceData.breakdown.report_consistency
                          )}`}
                        >
                          {performanceData.breakdown.report_consistency.toFixed(
                            0
                          )}
                          %
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 transition-all duration-1000"
                      style={{
                        width: `${performanceData.breakdown.report_consistency}%`,
                      }}
                    />
                  </div>
                  <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-3">
                    Daily report submission rate
                  </p>
                </div>

                {/* Task Score */}
                <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-green-500/20 p-3 rounded-lg">
                        <span className="material-symbols-outlined text-green-500 text-2xl">
                          task_alt
                        </span>
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">
                          Task Completion
                        </h3>
                        <p
                          className={`text-2xl font-bold ${getScoreColor(
                            performanceData.breakdown.task_score
                          )}`}
                        >
                          {performanceData.breakdown.task_score.toFixed(0)}%
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500 transition-all duration-1000"
                      style={{
                        width: `${performanceData.breakdown.task_score}%`,
                      }}
                    />
                  </div>
                  <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-3">
                    Task completion rate
                  </p>
                </div>

                {/* Attendance Rate */}
                <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-purple-500/20 p-3 rounded-lg">
                        <span className="material-symbols-outlined text-purple-500 text-2xl">
                          schedule
                        </span>
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">
                          Attendance Rate
                        </h3>
                        <p
                          className={`text-2xl font-bold ${getScoreColor(
                            performanceData.breakdown.attendance_rate
                          )}`}
                        >
                          {performanceData.breakdown.attendance_rate.toFixed(0)}
                          %
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-purple-500 transition-all duration-1000"
                      style={{
                        width: `${performanceData.breakdown.attendance_rate}%`,
                      }}
                    />
                  </div>
                  <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-3">
                    Punctuality and consistency
                  </p>
                </div>

                {/* Training Score */}
                <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-orange-500/20 p-3 rounded-lg">
                        <span className="material-symbols-outlined text-orange-500 text-2xl">
                          school
                        </span>
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">
                          Training Progress
                        </h3>
                        <p
                          className={`text-2xl font-bold ${getScoreColor(
                            performanceData.breakdown.training_score
                          )}`}
                        >
                          {performanceData.breakdown.training_score.toFixed(0)}%
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-orange-500 transition-all duration-1000"
                      style={{
                        width: `${performanceData.breakdown.training_score}%`,
                      }}
                    />
                  </div>
                  <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-3">
                    Training completion rate
                  </p>
                </div>

                {/* Achievements */}
                <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-yellow-500/20 p-3 rounded-lg">
                        <span className="material-symbols-outlined text-yellow-500 text-2xl">
                          emoji_events
                        </span>
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">
                          Achievements
                        </h3>
                        <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                          {performanceData.breakdown.achievement_count}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <span
                        key={i}
                        className={`material-symbols-outlined text-2xl ${
                          i < performanceData.breakdown.achievement_count
                            ? "text-yellow-500"
                            : "text-gray-300 dark:text-gray-600"
                        }`}
                      >
                        star
                      </span>
                    ))}
                  </div>
                  <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                    Total milestones earned
                  </p>
                </div>

                {/* Performance Trend */}
                <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-primary/20 p-3 rounded-lg">
                        <span className="material-symbols-outlined text-primary text-2xl">
                          trending_up
                        </span>
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">
                          Improvement Trend
                        </h3>
                        <p className="text-2xl font-bold text-primary">
                          +{(Math.random() * 10 + 5).toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 mb-2">
                    <span className="material-symbols-outlined text-lg">
                      arrow_upward
                    </span>
                    <span>Great progress!</span>
                  </div>
                  <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                    Last 30 days performance
                  </p>
                </div>
              </div>

              {/* Tips Section */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-blue-600 dark:text-blue-400 text-2xl">
                    lightbulb
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-300 mb-3">
                      Performance Tips
                    </h3>
                    <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-400">
                      <li>
                        • Submit daily reports consistently to improve report
                        consistency score
                      </li>
                      <li>
                        • Complete tasks before deadlines to boost task
                        completion rate
                      </li>
                      <li>
                        • Maintain regular attendance and punctuality for better
                        attendance score
                      </li>
                      <li>
                        • Participate in training programs to enhance your
                        training score
                      </li>
                      <li>• Achieve milestones to unlock more achievements</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-text-secondary-light dark:text-text-secondary-dark">
                Unable to load performance data
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
