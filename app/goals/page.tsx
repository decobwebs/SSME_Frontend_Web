"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileDropdown from "@/components/ProfileDropdown";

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
}

interface GoalUpdate {
  id: number;
  note: string;
  progress_percent: number;
  created_at: string;
}

interface GoalDetail extends Goal {
  updates: GoalUpdate[];
}

interface GoalDashboard {
  achieved: Goal[];
  ongoing: Goal[];
  overdue: Goal[];
}

export default function GoalsPage() {
  const router = useRouter();
  const [userName, setUserName] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("");
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [attendanceStatus, setAttendanceStatus] = useState<string>("");
  const [goalsData, setGoalsData] = useState<GoalDashboard | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<GoalDetail | null>(null);
  const [selectedGoalForUpdate, setSelectedGoalForUpdate] =
    useState<Goal | null>(null);

  // Create form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [frequency, setFrequency] = useState("monthly");
  const [priority, setPriority] = useState("medium");
  const [targetDate, setTargetDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Update form states
  const [updateNote, setUpdateNote] = useState("");
  const [progressPercent, setProgressPercent] = useState(0);
  const [isUpdating, setIsUpdating] = useState(false);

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

    const token = localStorage.getItem("access_token");
    if (!token) {
      router.push("/");
      return;
    }

    // Always fetch attendance status from backend
    const fetchAttendanceStatus = async () => {
      try {
        const response = await fetch("/api/attendance/status", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          if (data.status) {
            setAttendanceStatus(data.status);
            localStorage.setItem("attendanceStatus", data.status);
          } else {
            // fallback to localStorage if backend returns no status
            const status = localStorage.getItem("attendanceStatus") || "";
            setAttendanceStatus(status);
          }
        } else {
          // fallback to localStorage if backend fails
          const status = localStorage.getItem("attendanceStatus") || "";
          setAttendanceStatus(status);
        }
      } catch {
        // fallback to localStorage if fetch fails
        const status = localStorage.getItem("attendanceStatus") || "";
        setAttendanceStatus(status);
      }
    };
    fetchAttendanceStatus();
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("access_token");
      if (!token) {
        router.push("/");
        return;
      }

      const response = await fetch("/api/goals", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setGoalsData(data);
      } else {
        console.error("Failed to fetch goals");
      }
    } catch (error) {
      console.error("Error fetching goals:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch("/api/goals", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          description,
          frequency,
          priority,
          target_date: targetDate,
        }),
      });

      if (response.ok) {
        // Reset form
        setTitle("");
        setDescription("");
        setFrequency("monthly");
        setPriority("medium");
        setTargetDate("");
        setShowCreateModal(false);
        // Refresh goals
        await fetchGoals();
      } else {
        const errorData = await response.json();
        alert(`Failed to create goal: ${JSON.stringify(errorData)}`);
      }
    } catch (error) {
      console.error("Error creating goal:", error);
      alert("An error occurred while creating the goal");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewGoal = async (goalId: number) => {
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`/api/goals/${goalId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setSelectedGoal(data);
        setShowDetailModal(true);
      } else {
        alert("Failed to load goal details");
      }
    } catch (error) {
      console.error("Error fetching goal detail:", error);
      alert("An error occurred while loading goal details");
    }
  };

  const handleOpenUpdateModal = (goal: Goal) => {
    setSelectedGoalForUpdate(goal);
    setProgressPercent(goal.latest_progress);
    setUpdateNote("");
    setShowUpdateModal(true);
  };

  const handleUpdateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGoalForUpdate) return;

    setIsUpdating(true);

    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`/api/goals/${selectedGoalForUpdate.id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          note: updateNote,
          progress_percent: progressPercent,
        }),
      });

      if (response.ok) {
        setShowUpdateModal(false);
        setUpdateNote("");
        setProgressPercent(0);
        setSelectedGoalForUpdate(null);
        await fetchGoals();
      } else {
        const errorData = await response.json();
        alert(`Failed to update goal: ${JSON.stringify(errorData)}`);
      }
    } catch (error) {
      console.error("Error updating goal:", error);
      alert("An error occurred while updating the goal");
    } finally {
      setIsUpdating(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      low: "bg-gray-500/20 text-gray-400 border-gray-500/30",
      medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
      high: "bg-red-500/20 text-red-400 border-red-500/30",
    };
    return colors[priority] || colors.medium;
  };

  const getFrequencyIcon = (frequency: string) => {
    const icons: Record<string, string> = {
      daily: "today",
      weekly: "date_range",
      monthly: "calendar_month",
      quarterly: "event_note",
      yearly: "calendar_today",
    };
    return icons[frequency] || "event";
  };

  const getDaysUntil = (targetDate: string) => {
    const target = new Date(targetDate);
    const today = new Date();
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const GoalCard = ({ goal, category }: { goal: Goal; category: string }) => {
    const daysUntil = getDaysUntil(goal.target_date);
    const isOverdue = daysUntil < 0;

    return (
      <div className="bg-white dark:bg-[#1a2937] rounded-lg border border-border-light dark:border-border-dark p-4 hover:shadow-lg transition-shadow">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="font-semibold text-text-primary-light dark:text-text-primary-dark mb-1">
              {goal.title}
            </h3>
            <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark line-clamp-2">
              {goal.description}
            </p>
          </div>
          <span
            className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(
              goal.priority
            )} ml-2`}
          >
            {goal.priority}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="mb-3">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-text-secondary-light dark:text-text-secondary-dark">
              Progress
            </span>
            <span className="font-medium text-text-primary-light dark:text-text-primary-dark">
              {goal.latest_progress}%
            </span>
          </div>
          <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${
                category === "achieved"
                  ? "bg-green-500"
                  : category === "overdue"
                  ? "bg-red-500"
                  : "bg-blue-500"
              }`}
              style={{ width: `${goal.latest_progress}%` }}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-text-secondary-light dark:text-text-secondary-dark">
            <span className="material-symbols-outlined text-sm">
              {getFrequencyIcon(goal.frequency)}
            </span>
            <span>{goal.frequency}</span>
            <span>•</span>
            <span className={isOverdue ? "text-red-500" : ""}>
              {isOverdue
                ? `${Math.abs(daysUntil)} days overdue`
                : daysUntil === 0
                ? "Due today"
                : `${daysUntil} days left`}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => handleViewGoal(goal.id)}
              className="size-7 flex items-center justify-center rounded hover:bg-background-light dark:hover:bg-background-dark text-primary"
              title="View Details"
            >
              <span className="material-symbols-outlined text-sm">
                visibility
              </span>
            </button>
            {category !== "achieved" && attendanceStatus === "checked_in" && (
              <button
                onClick={() => handleOpenUpdateModal(goal)}
                className="size-7 flex items-center justify-center rounded hover:bg-background-light dark:hover:bg-background-dark text-green-500"
                title="Update Progress"
              >
                <span className="material-symbols-outlined text-sm">
                  update
                </span>
              </button>
            )}
            {category !== "achieved" && attendanceStatus !== "checked_in" && (
              <button
                className="size-7 flex items-center justify-center rounded text-gray-400 cursor-not-allowed opacity-50"
                title="Check in to update progress"
                disabled
              >
                <span className="material-symbols-outlined text-sm">lock</span>
              </button>
            )}
          </div>
        </div>
      </div>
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
              href="/dashboard"
            >
              <span className="material-symbols-outlined text-xl">home</span>
              <span className="text-sm font-medium">Dashboard</span>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary"
              href="/reports"
            >
              <span className="material-symbols-outlined text-xl">
                description
              </span>
              <span className="text-sm font-medium">Reports</span>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/10 text-primary"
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
                placeholder="Search goals..."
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
                Goals
              </p>
              <p className="text-text-secondary-light dark:text-text-secondary-dark text-base font-normal">
                Set and track your professional goals
              </p>
            </div>
            {userRole === "staff" && attendanceStatus === "checked_in" && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 font-medium flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-base">add</span>
                Create Goal
              </button>
            )}
            {userRole !== "staff" && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 font-medium flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-base">add</span>
                Create Goal
              </button>
            )}
          </div>

          {/* Access Denied Banner for Staff Not Checked In */}
          {userRole === "staff" && attendanceStatus !== "checked_in" && (
            <div className="mb-6 bg-orange-500/10 border border-orange-500/30 rounded-xl p-6">
              <div className="flex items-start gap-4">
                <div className="size-12 rounded-full bg-orange-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-orange-500 text-2xl">
                    lock
                  </span>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-orange-700 dark:text-orange-400 mb-2">
                    {attendanceStatus === "checked_out"
                      ? "Goals Locked - Day Completed"
                      : "Check In Required"}
                  </h3>
                  <p className="text-orange-600 dark:text-orange-300 mb-3">
                    {attendanceStatus === "checked_out"
                      ? "You've checked out for today. You can view your goals but cannot create or update them until you check in tomorrow."
                      : "Please check in for the day to create or update your goals. You can view existing goals below."}
                  </p>
                  <button
                    onClick={() => router.push("/attendance")}
                    className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-medium flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-base">
                      schedule
                    </span>
                    {attendanceStatus === "checked_out"
                      ? "View Attendance"
                      : "Go to Attendance"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Loading State */}
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="size-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Ongoing Goals */}
              <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="material-symbols-outlined text-blue-500">
                    schedule
                  </span>
                  <h2 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
                    Ongoing
                  </h2>
                  <span className="ml-auto bg-blue-500/20 text-blue-400 px-2 py-1 rounded text-sm font-medium">
                    {goalsData?.ongoing.length || 0}
                  </span>
                </div>
                <div className="space-y-3">
                  {goalsData?.ongoing.length === 0 ? (
                    <p className="text-center text-text-secondary-light dark:text-text-secondary-dark py-8 text-sm">
                      No ongoing goals
                    </p>
                  ) : (
                    goalsData?.ongoing.map((goal) => (
                      <GoalCard key={goal.id} goal={goal} category="ongoing" />
                    ))
                  )}
                </div>
              </div>

              {/* Achieved Goals */}
              <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="material-symbols-outlined text-green-500">
                    check_circle
                  </span>
                  <h2 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
                    Achieved
                  </h2>
                  <span className="ml-auto bg-green-500/20 text-green-400 px-2 py-1 rounded text-sm font-medium">
                    {goalsData?.achieved.length || 0}
                  </span>
                </div>
                <div className="space-y-3">
                  {goalsData?.achieved.length === 0 ? (
                    <p className="text-center text-text-secondary-light dark:text-text-secondary-dark py-8 text-sm">
                      No achieved goals yet
                    </p>
                  ) : (
                    goalsData?.achieved.map((goal) => (
                      <GoalCard key={goal.id} goal={goal} category="achieved" />
                    ))
                  )}
                </div>
              </div>

              {/* Overdue Goals */}
              <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="material-symbols-outlined text-red-500">
                    warning
                  </span>
                  <h2 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
                    Overdue
                  </h2>
                  <span className="ml-auto bg-red-500/20 text-red-400 px-2 py-1 rounded text-sm font-medium">
                    {goalsData?.overdue.length || 0}
                  </span>
                </div>
                <div className="space-y-3">
                  {goalsData?.overdue.length === 0 ? (
                    <p className="text-center text-text-secondary-light dark:text-text-secondary-dark py-8 text-sm">
                      No overdue goals
                    </p>
                  ) : (
                    goalsData?.overdue.map((goal) => (
                      <GoalCard key={goal.id} goal={goal} category="overdue" />
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Goal Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#233648] rounded-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-border-light dark:border-border-dark flex items-center justify-between">
              <h2 className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
                Create New Goal
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="size-8 flex items-center justify-center rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-text-secondary-light dark:text-text-secondary-dark"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form
              onSubmit={handleCreateGoal}
              className="flex-1 overflow-y-auto p-6 space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Enter goal title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Description *
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  rows={4}
                  className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  placeholder="Describe your goal"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                    Frequency *
                  </label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                    Priority *
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Target Date *
                </label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  required
                  className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </form>
            <div className="px-6 py-4 border-t border-border-light dark:border-border-dark flex gap-3">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="flex-1 px-4 py-2 rounded-lg border border-border-light dark:border-border-dark text-text-primary-light dark:text-text-primary-dark hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                onClick={handleCreateGoal}
                disabled={isSubmitting}
                className="flex-1 px-4 py-2 rounded-lg bg-primary text-white font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Creating..." : "Create Goal"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Update Progress Modal */}
      {showUpdateModal && selectedGoalForUpdate && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#233648] rounded-xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-border-light dark:border-border-dark flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
                  Update Progress
                </h2>
                <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
                  {selectedGoalForUpdate.title}
                </p>
              </div>
              <button
                onClick={() => setShowUpdateModal(false)}
                className="size-8 flex items-center justify-center rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-text-secondary-light dark:text-text-secondary-dark"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form
              onSubmit={handleUpdateGoal}
              className="flex-1 overflow-y-auto p-6 space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Progress Percentage *
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={progressPercent}
                    onChange={(e) => setProgressPercent(Number(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-2xl font-bold text-primary w-16 text-right">
                    {progressPercent}%
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mt-2">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Update Note *
                </label>
                <textarea
                  value={updateNote}
                  onChange={(e) => setUpdateNote(e.target.value)}
                  required
                  rows={4}
                  className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  placeholder="What progress have you made?"
                />
              </div>
            </form>
            <div className="px-6 py-4 border-t border-border-light dark:border-border-dark flex gap-3">
              <button
                type="button"
                onClick={() => setShowUpdateModal(false)}
                className="flex-1 px-4 py-2 rounded-lg border border-border-light dark:border-border-dark text-text-primary-light dark:text-text-primary-dark hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                onClick={handleUpdateGoal}
                disabled={isUpdating}
                className="flex-1 px-4 py-2 rounded-lg bg-primary text-white font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUpdating ? "Updating..." : "Update Progress"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Goal Detail Modal */}
      {showDetailModal && selectedGoal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#233648] rounded-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-border-light dark:border-border-dark flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
                  {selectedGoal.title}
                </h2>
                <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
                  {selectedGoal.description}
                </p>
              </div>
              <button
                onClick={() => setShowDetailModal(false)}
                className="size-8 flex items-center justify-center rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-text-secondary-light dark:text-text-secondary-dark"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Goal Info */}
              <div className="grid grid-cols-4 gap-4">
                <div className="bg-background-light dark:bg-background-dark rounded-lg p-3">
                  <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1">
                    Priority
                  </p>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(
                      selectedGoal.priority
                    )}`}
                  >
                    {selectedGoal.priority}
                  </span>
                </div>
                <div className="bg-background-light dark:bg-background-dark rounded-lg p-3">
                  <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1">
                    Frequency
                  </p>
                  <p className="font-medium text-text-primary-light dark:text-text-primary-dark">
                    {selectedGoal.frequency}
                  </p>
                </div>
                <div className="bg-background-light dark:bg-background-dark rounded-lg p-3">
                  <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1">
                    Progress
                  </p>
                  <p className="font-medium text-primary">
                    {selectedGoal.latest_progress}%
                  </p>
                </div>
                <div className="bg-background-light dark:bg-background-dark rounded-lg p-3">
                  <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1">
                    Target Date
                  </p>
                  <p className="font-medium text-text-primary-light dark:text-text-primary-dark">
                    {new Date(selectedGoal.target_date).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Progress Timeline */}
              <div>
                <h3 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark mb-4">
                  Progress Updates
                </h3>
                {selectedGoal.updates.length === 0 ? (
                  <p className="text-center text-text-secondary-light dark:text-text-secondary-dark py-8">
                    No updates yet
                  </p>
                ) : (
                  <div className="space-y-3">
                    {selectedGoal.updates.map((update) => (
                      <div
                        key={update.id}
                        className="bg-background-light dark:bg-background-dark rounded-lg p-4 border-l-4 border-primary"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <span className="text-sm font-medium text-primary">
                            {update.progress_percent}% Complete
                          </span>
                          <span className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                            {new Date(update.created_at).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-sm text-text-primary-light dark:text-text-primary-dark">
                          {update.note}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="px-6 py-4 border-t border-border-light dark:border-border-dark">
              <button
                onClick={() => setShowDetailModal(false)}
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
