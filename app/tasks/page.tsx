"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileDropdown from "@/components/ProfileDropdown";

interface Task {
  id: number;
  title: string;
  description: string;
  creator_id: number;
  assigned_to_id: number;
  assigned_to_name?: string;
  rater_id: number | null;
  status: string;
  rating: number | null;
  deadline: string;
  created_at: string;
  completed_at: string | null;
}

interface Staff {
  id: number;
  name: string;
  email: string;
  role: string;
}

export default function TasksPage() {
  const router = useRouter();
  const [userRole, setUserRole] = useState<string>("");
  const [userName, setUserName] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [tasksStats, setTasksStats] = useState({
    total_tasks: 0,
    completed_tasks: 0,
    overdue_tasks: 0,
    pending_tasks: 0,
  });
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [completingTaskId, setCompletingTaskId] = useState<number | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState("");
  const [assignedToFilter, setAssignedToFilter] = useState("");
  const [overdueFilter, setOverdueFilter] = useState(false);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // Create Task Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    assigned_to_id: "",
    rater_id: "",
    deadline: "",
  });

  // Rate Task Modal
  const [showRateModal, setShowRateModal] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [rating, setRating] = useState(0);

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

    // Check authentication
    const token = localStorage.getItem("access_token");
    if (!token) {
      router.push("/");
      return;
    }

    fetchStaffList();
    fetchTasks();
  }, [router]);

  useEffect(() => {
    fetchTasks();
  }, [statusFilter, assignedToFilter, overdueFilter, dateFrom, dateTo]);

  const fetchStaffList = async () => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        console.error("No access token found");
        return;
      }

      const response = await fetch("/api/staff/list", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Staff list fetched:", data);
        setStaffList(data);
      } else {
        const errorData = await response.json();
        console.error(
          "Failed to fetch staff list:",
          response.status,
          errorData
        );
      }
    } catch (error) {
      console.error("Error fetching staff:", error);
    }
  };

  const fetchTasks = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("access_token");
      if (!token) {
        router.push("/");
        return;
      }

      const role = localStorage.getItem("userRole")?.toLowerCase();
      const isAdmin = role === "admin" || role === "super_admin";

      let response;

      if (isAdmin) {
        // Admin: Fetch all tasks with filters
        const params = new URLSearchParams();
        if (statusFilter) params.append("status", statusFilter);
        if (assignedToFilter) params.append("assigned_to_id", assignedToFilter);
        if (overdueFilter) params.append("overdue", "true");
        if (dateFrom) params.append("date_from", dateFrom);
        if (dateTo) params.append("date_to", dateTo);

        response = await fetch(`/api/admin/tasks?${params}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          const data = await response.json();
          setTasks(data);
        }
      } else {
        // Staff: Fetch only their assigned tasks
        response = await fetch("/api/tasks", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          const data = await response.json();
          setTasksStats({
            total_tasks: data.total_tasks,
            completed_tasks: data.completed_tasks,
            overdue_tasks: data.overdue_tasks,
            pending_tasks: data.pending_tasks,
          });
          setTasks(data.tasks || []);
        }
      }
    } catch (error) {
      console.error("Error fetching tasks:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("access_token");
      if (!token) return;

      // Convert datetime-local to ISO format
      const deadlineISO = new Date(newTask.deadline).toISOString();

      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: newTask.title,
          description: newTask.description,
          assigned_to_id: parseInt(newTask.assigned_to_id),
          rater_id: newTask.rater_id ? parseInt(newTask.rater_id) : null,
          deadline: deadlineISO,
        }),
      });

      if (response.ok) {
        setShowCreateModal(false);
        setNewTask({
          title: "",
          description: "",
          assigned_to_id: "",
          rater_id: "",
          deadline: "",
        });
        fetchTasks();
        alert("Task created successfully!");
      } else {
        alert("Failed to create task");
      }
    } catch (error) {
      console.error("Error creating task:", error);
      alert("Error creating task");
    }
  };

  const handleCompleteTask = async (taskId: number) => {
    try {
      setCompletingTaskId(taskId);
      const token = localStorage.getItem("access_token");

      const response = await fetch(`/api/tasks/${taskId}/complete`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        fetchTasks();
        alert("Task completed successfully!");
      } else {
        alert("Failed to complete task");
      }
    } catch (error) {
      console.error("Error completing task:", error);
      alert("Error completing task");
    } finally {
      setCompletingTaskId(null);
    }
  };

  const handleRateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTaskId || rating === 0) return;

    try {
      const token = localStorage.getItem("access_token");
      if (!token) return;

      const response = await fetch(`/api/tasks/${selectedTaskId}/rate`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ rating }),
      });

      if (response.ok) {
        setShowRateModal(false);
        setSelectedTaskId(null);
        setRating(0);
        fetchTasks();
        alert("Task rated successfully!");
      } else {
        alert("Failed to rate task");
      }
    } catch (error) {
      console.error("Error rating task:", error);
      alert("Error rating task");
    }
  };

  const isOverdue = (deadline: string, status: string) => {
    if (status.toLowerCase() === "completed") return false;
    return new Date(deadline) < new Date();
  };

  const openRateModal = (taskId: number) => {
    setSelectedTaskId(taskId);
    setShowRateModal(true);
  };

  const getStatusBadge = (status: string) => {
    const config: Record<
      string,
      { bg: string; text: string; label: string; dot: string }
    > = {
      pending: {
        bg: "bg-amber-100 dark:bg-amber-500/20",
        text: "text-amber-600 dark:text-amber-300",
        dot: "bg-amber-500",
        label: "Pending",
      },
      in_progress: {
        bg: "bg-blue-100 dark:bg-blue-500/20",
        text: "text-blue-600 dark:text-blue-300",
        dot: "bg-blue-500",
        label: "In Progress",
      },
      completed: {
        bg: "bg-green-100 dark:bg-green-500/20",
        text: "text-green-600 dark:text-green-300",
        dot: "bg-green-500",
        label: "Completed",
      },
      cancelled: {
        bg: "bg-red-100 dark:bg-red-500/20",
        text: "text-red-600 dark:text-red-300",
        dot: "bg-red-500",
        label: "Cancelled",
      },
    };
    const c = config[status] || config.pending;
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${c.bg} ${c.text}`}
      >
        <span className={`size-1.5 rounded-full ${c.dot}`}></span>
        {c.label}
      </span>
    );
  };

  const filteredTasks = tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="relative flex min-h-screen w-full bg-background-light dark:bg-background-dark">
      {/* Sidebar for Admin */}
      {(userRole === "admin" || userRole === "super_admin") && (
        <aside className="flex h-full w-64 flex-col bg-white dark:bg-[#111a22] border-r border-gray-200 dark:border-[#233648]">
          <div className="flex h-full min-h-[700px] flex-col justify-between p-4">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-4 text-white p-2">
                <div className="size-8 text-primary">
                  <svg
                    fill="currentColor"
                    viewBox="0 0 48 48"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      clipRule="evenodd"
                      d="M24 18.4228L42 11.475V34.3663C42 34.7796 41.7457 35.1504 41.3601 35.2992L24 42V18.4228Z"
                      fillRule="evenodd"
                    ></path>
                    <path
                      clipRule="evenodd"
                      d="M24 8.18819L33.4123 11.574L24 15.2071L14.5877 11.574L24 8.18819ZM9 15.8487L21 20.4805V37.6263L9 32.9945V15.8487ZM27 37.6263V20.4805L39 15.8487V32.9945L27 37.6263ZM25.354 2.29885C24.4788 1.98402 23.5212 1.98402 22.646 2.29885L4.98454 8.65208C3.7939 9.08038 3 10.2097 3 11.475V34.3663C3 36.0196 4.01719 37.5026 5.55962 38.098L22.9197 44.7987C23.6149 45.0671 24.3851 45.0671 25.0803 44.7987L42.4404 38.098C43.9828 37.5026 45 36.0196 45 34.3663V11.475C45 10.2097 44.2061 9.08038 43.0155 8.65208L25.354 2.29885Z"
                      fillRule="evenodd"
                    ></path>
                  </svg>
                </div>
                <h2 className="text-slate-800 dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">
                  Smart Staff
                </h2>
              </div>
              <div className="flex flex-col gap-2 mt-4">
                <div
                  onClick={() => router.push("/dashboard")}
                  className="flex items-center gap-3 px-3 py-2 text-slate-500 dark:text-[#92adc9] hover:bg-gray-100 dark:hover:bg-gray-800/50 rounded-lg cursor-pointer"
                >
                  <span
                    className="material-symbols-outlined text-2xl"
                    style={{ fontVariationSettings: "'FILL' 0" }}
                  >
                    grid_view
                  </span>
                  <p className="text-sm font-medium leading-normal">
                    Dashboard
                  </p>
                </div>
                <div
                  onClick={() => router.push("/admin/staff")}
                  className="flex items-center gap-3 px-3 py-2 text-slate-500 dark:text-[#92adc9] hover:bg-gray-100 dark:hover:bg-gray-800/50 rounded-lg cursor-pointer"
                >
                  <span
                    className="material-symbols-outlined text-2xl"
                    style={{ fontVariationSettings: "'FILL' 0" }}
                  >
                    group
                  </span>
                  <p className="text-sm font-medium leading-normal">
                    Staff Management
                  </p>
                </div>
                <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/10 dark:bg-[#233648]">
                  <span
                    className="material-symbols-outlined text-primary text-2xl"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    task_alt
                  </span>
                  <p className="text-primary text-sm font-medium leading-normal">
                    All Tasks
                  </p>
                </div>
                <div
                  onClick={() => router.push("/admin/reports")}
                  className="flex items-center gap-3 px-3 py-2 text-slate-500 dark:text-[#92adc9] hover:bg-gray-100 dark:hover:bg-gray-800/50 rounded-lg cursor-pointer"
                >
                  <span
                    className="material-symbols-outlined text-2xl"
                    style={{ fontVariationSettings: "'FILL' 0" }}
                  >
                    assessment
                  </span>
                  <p className="text-sm font-medium leading-normal">
                    All Reports
                  </p>
                </div>
                <div
                  onClick={() => router.push("/admin")}
                  className="flex items-center gap-3 px-3 py-2 text-slate-500 dark:text-[#92adc9] hover:bg-gray-100 dark:hover:bg-gray-800/50 rounded-lg cursor-pointer"
                >
                  <span
                    className="material-symbols-outlined text-2xl"
                    style={{ fontVariationSettings: "'FILL' 0" }}
                  >
                    admin_panel_settings
                  </span>
                  <p className="text-sm font-medium leading-normal">
                    Admin Panel
                  </p>
                </div>
                <div className="flex items-center gap-3 px-3 py-2 text-slate-500 dark:text-[#92adc9] hover:bg-gray-100 dark:hover:bg-gray-800/50 rounded-lg cursor-pointer">
                  <span
                    className="material-symbols-outlined text-2xl"
                    style={{ fontVariationSettings: "'FILL' 0" }}
                  >
                    settings
                  </span>
                  <p className="text-sm font-medium leading-normal">Settings</p>
                </div>
              </div>
            </div>
            <div>
              <div
                className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10"
                style={{
                  backgroundImage: `url("https://cdn.usegalileo.ai/stability/d72ffa57-f616-4223-b14f-d42928ba407c.png")`,
                }}
              ></div>
            </div>
          </div>
        </aside>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header for Staff */}
        {userRole === "staff" && (
          <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-gray-200 dark:border-[#233648] px-10 py-4 sticky top-0 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-sm z-50">
            <div className="flex items-center gap-2">
              <button
                onClick={() => router.back()}
                className="flex items-center justify-center size-10 rounded-lg bg-white dark:bg-[#233648] text-slate-500 dark:text-white border border-gray-200 dark:border-[#324d67] hover:bg-gray-50 dark:hover:bg-[#2a3f54] transition-colors"
                title="Go back"
              >
                <span className="material-symbols-outlined text-xl">
                  arrow_back
                </span>
              </button>
              <div className="text-slate-400 dark:text-[#92adc9] flex bg-white dark:bg-[#233648] items-center justify-center pl-4 rounded-l-lg border-y border-l border-gray-200 dark:border-[#324d67]">
                <span className="material-symbols-outlined text-base">
                  search
                </span>
              </div>
              <input
                placeholder="Search tasks..."
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-r-lg text-slate-800 dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary/50 ring-inset border border-gray-200 dark:border-[#324d67] bg-white dark:bg-[#233648] h-full placeholder:text-slate-400 dark:placeholder:text-[#92adc9] px-4 text-sm font-normal leading-normal"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-4">
              <button className="flex max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg size-10 bg-white dark:bg-[#233648] text-slate-500 dark:text-white gap-2 border border-gray-200 dark:border-[#324d67]">
                <span className="material-symbols-outlined">notifications</span>
              </button>
              <a
                href="/messages"
                className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
              ></a>
              <ProfileDropdown
                userName={userName}
                userEmail={userEmail}
                userRole={userRole}
                avatarUrl={avatarUrl}
              />
            </div>
          </header>
        )}

        {/* Admin Header */}
        {(userRole === "admin" || userRole === "super_admin") && (
          <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-gray-200 dark:border-b-[#233648] px-10 py-4 sticky top-0 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-sm z-10">
            <div className="flex items-center gap-2">
              <button
                onClick={() => router.back()}
                className="flex items-center justify-center size-10 rounded-lg bg-white dark:bg-[#233648] text-slate-500 dark:text-white border border-gray-200 dark:border-[#324d67] hover:bg-gray-50 dark:hover:bg-[#2a3f54] transition-colors"
                title="Go back"
              >
                <span className="material-symbols-outlined text-xl">
                  arrow_back
                </span>
              </button>
              <div className="text-slate-400 dark:text-[#92adc9] flex bg-white dark:bg-[#233648] items-center justify-center pl-4 rounded-l-lg border-y border-l border-gray-200 dark:border-[#324d67]">
                <span className="material-symbols-outlined text-base">
                  search
                </span>
              </div>
              <input
                placeholder="Search tasks..."
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-r-lg text-slate-800 dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary/50 ring-inset border border-gray-200 dark:border-[#324d67] bg-white dark:bg-[#233648] h-full placeholder:text-slate-400 dark:placeholder:text-[#92adc9] px-4 text-sm font-normal leading-normal"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-4">
              {userRole === "admin" && (
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                >
                  <span className="material-symbols-outlined text-base">
                    add
                  </span>
                  <span className="text-sm font-medium">Create Task</span>
                </button>
              )}
              <ProfileDropdown
                userName={userName}
                userEmail={userEmail}
                userRole={userRole}
                avatarUrl={avatarUrl}
              />
            </div>
          </header>
        )}

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto px-10 py-6">
          <div>
            {/* Stats Cards for Staff */}
            {userRole === "staff" && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white dark:bg-[#233648] rounded-lg p-6 border border-gray-200 dark:border-[#324d67]">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500 dark:text-[#92adc9] font-medium">
                        Total Tasks
                      </p>
                      <p className="text-3xl font-bold text-slate-800 dark:text-white mt-2">
                        {tasksStats.total_tasks}
                      </p>
                    </div>
                    <span className="material-symbols-outlined text-4xl text-primary">
                      task_alt
                    </span>
                  </div>
                </div>

                <div className="bg-white dark:bg-[#233648] rounded-lg p-6 border border-gray-200 dark:border-[#324d67]">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500 dark:text-[#92adc9] font-medium">
                        Pending
                      </p>
                      <p className="text-3xl font-bold text-slate-800 dark:text-white mt-2">
                        {tasksStats.pending_tasks}
                      </p>
                    </div>
                    <span className="material-symbols-outlined text-4xl text-amber-500">
                      pending_actions
                    </span>
                  </div>
                </div>

                <div className="bg-white dark:bg-[#233648] rounded-lg p-6 border border-gray-200 dark:border-[#324d67]">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500 dark:text-[#92adc9] font-medium">
                        Completed
                      </p>
                      <p className="text-3xl font-bold text-slate-800 dark:text-white mt-2">
                        {tasksStats.completed_tasks}
                      </p>
                    </div>
                    <span className="material-symbols-outlined text-4xl text-green-500">
                      check_circle
                    </span>
                  </div>
                </div>

                <div className="bg-white dark:bg-[#233648] rounded-lg p-6 border border-gray-200 dark:border-[#324d67]">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500 dark:text-[#92adc9] font-medium">
                        Overdue
                      </p>
                      <p className="text-3xl font-bold text-slate-800 dark:text-white mt-2">
                        {tasksStats.overdue_tasks}
                      </p>
                    </div>
                    <span className="material-symbols-outlined text-4xl text-red-500">
                      warning
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Filters */}
            {(userRole === "admin" || userRole === "super_admin") && (
              <div className="mb-6 p-4 bg-white dark:bg-[#233648] rounded-lg border border-gray-200 dark:border-[#324d67]">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-800 dark:text-white mb-2">
                      Status
                    </label>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-[#111a22] border border-gray-200 dark:border-[#324d67] rounded-lg text-slate-800 dark:text-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    >
                      <option value="">All Statuses</option>
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-800 dark:text-white mb-2">
                      Assigned To
                    </label>
                    <select
                      value={assignedToFilter}
                      onChange={(e) => setAssignedToFilter(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-[#111a22] border border-gray-200 dark:border-[#324d67] rounded-lg text-slate-800 dark:text-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    >
                      <option value="">All Staff</option>
                      {staffList.map((staff) => (
                        <option key={staff.id} value={staff.id}>
                          {staff.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-800 dark:text-white mb-2">
                      Date From
                    </label>
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-[#111a22] border border-gray-200 dark:border-[#324d67] rounded-lg text-slate-800 dark:text-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-800 dark:text-white mb-2">
                      Date To
                    </label>
                    <input
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-[#111a22] border border-gray-200 dark:border-[#324d67] rounded-lg text-slate-800 dark:text-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-4 mt-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={overdueFilter}
                      onChange={(e) => setOverdueFilter(e.target.checked)}
                      className="w-4 h-4 text-primary rounded focus:ring-2 focus:ring-primary"
                    />
                    <span className="text-sm font-medium text-slate-800 dark:text-white">
                      Show Overdue Only
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* Tasks List */}
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-lg font-medium text-slate-600 dark:text-slate-400">
                    Loading tasks...
                  </span>
                </div>
              </div>
            ) : userRole === "staff" ? (
              <div className="space-y-4">
                {filteredTasks.length === 0 ? (
                  <div className="text-center py-16 bg-white dark:bg-[#233648] rounded-lg border border-gray-200 dark:border-[#324d67]">
                    <span className="material-symbols-outlined text-6xl text-slate-300 dark:text-[#92adc9] mb-4">
                      task_alt
                    </span>
                    <p className="text-lg font-semibold text-slate-600 dark:text-[#92adc9]">
                      No tasks found
                    </p>
                    <p className="text-sm text-slate-500 dark:text-[#92adc9] mt-2">
                      Check back later for new assignments
                    </p>
                  </div>
                ) : (
                  filteredTasks.map((task) => (
                    <div
                      key={task.id}
                      className="bg-white dark:bg-[#233648] rounded-lg border border-gray-200 dark:border-[#324d67] p-6 hover:border-primary/50 transition-all"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                              {task.title}
                            </h3>
                            {getStatusBadge(task.status)}
                            {isOverdue(task.deadline, task.status) && (
                              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300">
                                <span className="material-symbols-outlined text-base">
                                  warning
                                </span>
                                OVERDUE
                              </span>
                            )}
                          </div>
                          <p className="text-base text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
                            {task.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-4 text-sm">
                            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                              <span className="material-symbols-outlined text-lg text-blue-500">
                                event
                              </span>
                              <span className="font-medium">Due:</span>{" "}
                              {new Date(task.deadline).toLocaleString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                                hour: "numeric",
                                minute: "2-digit",
                              })}
                            </span>
                            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                              <span className="material-symbols-outlined text-lg text-purple-500">
                                schedule
                              </span>
                              <span className="font-medium">Created:</span>{" "}
                              {new Date(task.created_at).toLocaleDateString(
                                "en-US",
                                {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                }
                              )}
                            </span>
                            {task.completed_at && (
                              <span className="flex items-center gap-1.5 text-green-600 dark:text-green-400">
                                <span className="material-symbols-outlined text-lg">
                                  check_circle
                                </span>
                                <span className="font-medium">Completed:</span>{" "}
                                {new Date(task.completed_at).toLocaleDateString(
                                  "en-US",
                                  {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                  }
                                )}
                              </span>
                            )}
                            {task.rating !== null && (
                              <span className="flex items-center gap-1.5 px-3 py-1 bg-amber-100 dark:bg-amber-900/30 rounded-full">
                                <span
                                  className="material-symbols-outlined text-lg text-amber-600 dark:text-amber-400"
                                  style={{ fontVariationSettings: "'FILL' 1" }}
                                >
                                  star
                                </span>
                                <span className="font-bold text-amber-700 dark:text-amber-300">
                                  Rating: {task.rating}/5
                                </span>
                              </span>
                            )}
                          </div>
                        </div>
                        {task.status.toLowerCase() === "pending" && (
                          <button
                            onClick={() => handleCompleteTask(task.id)}
                            disabled={completingTaskId === task.id}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 disabled:bg-gray-400 text-white font-medium rounded-lg transition-all disabled:cursor-not-allowed"
                          >
                            {completingTaskId === task.id ? (
                              <>
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                <span>Completing...</span>
                              </>
                            ) : (
                              <>
                                <span className="material-symbols-outlined text-xl">
                                  check_circle
                                </span>
                                <span>Mark Complete</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="bg-white dark:bg-[#233648] rounded-lg border border-gray-200 dark:border-[#324d67] overflow-hidden">
                <table className="w-full">
                  <thead className="bg-slate-50 dark:bg-[#111a22] border-b border-gray-200 dark:border-[#324d67]">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 dark:text-white uppercase tracking-wider">
                        Task Details
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 dark:text-white uppercase tracking-wider">
                        Assigned To
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 dark:text-white uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 dark:text-white uppercase tracking-wider">
                        Deadline
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 dark:text-white uppercase tracking-wider">
                        Rating
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 dark:text-white uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-[#324d67]">
                    {filteredTasks.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center">
                          <div className="flex flex-col items-center gap-3">
                            <span className="material-symbols-outlined text-6xl text-slate-300 dark:text-[#92adc9]">
                              task_alt
                            </span>
                            <p className="text-lg font-medium text-slate-600 dark:text-[#92adc9]">
                              No tasks found
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredTasks.map((task) => (
                        <tr
                          key={task.id}
                          className="hover:bg-slate-50 dark:hover:bg-[#111a22] transition-colors"
                        >
                          <td className="px-6 py-4">
                            <div className="text-slate-900 dark:text-white font-semibold text-sm">
                              {task.title}
                            </div>
                            <div className="text-slate-500 dark:text-[#92adc9] text-sm mt-1 line-clamp-2">
                              {task.description}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm font-medium text-slate-800 dark:text-white">
                              ID: {task.assigned_to_id}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            {getStatusBadge(task.status)}
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm font-medium text-slate-700 dark:text-white">
                              {new Date(task.deadline).toLocaleDateString()}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            {task.rating ? (
                              <div className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                                <span
                                  className="material-symbols-outlined text-base"
                                  style={{ fontVariationSettings: "'FILL' 1" }}
                                >
                                  star
                                </span>
                                <span className="text-sm font-black text-amber-900 dark:text-amber-200">
                                  {task.rating}/5
                                </span>
                              </div>
                            ) : (
                              <span className="text-slate-500 dark:text-slate-500 text-sm font-medium">
                                Not rated
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              {/* Staff: Complete button for pending tasks */}
                              {userRole === "staff" &&
                                task.status.toLowerCase() === "pending" && (
                                  <button
                                    onClick={() => handleCompleteTask(task.id)}
                                    disabled={completingTaskId === task.id}
                                    className="inline-flex items-center gap-1 px-3 py-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white text-sm rounded-lg"
                                  >
                                    {completingTaskId === task.id ? (
                                      <>
                                        <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                                        <span>...</span>
                                      </>
                                    ) : (
                                      <>
                                        <span className="material-symbols-outlined text-sm">
                                          check
                                        </span>
                                        <span>Complete</span>
                                      </>
                                    )}
                                  </button>
                                )}

                              {/* Admin: Rate button for completed tasks */}
                              {(userRole === "admin" ||
                                userRole === "super_admin") &&
                                task.status === "completed" &&
                                !task.rating && (
                                  <button
                                    onClick={() => openRateModal(task.id)}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold text-sm rounded-lg shadow-md hover:shadow-lg transition-all"
                                  >
                                    <span className="material-symbols-outlined text-base">
                                      star
                                    </span>
                                    <span>Rate</span>
                                  </button>
                                )}

                              {/* Show overdue badge */}
                              {isOverdue(task.deadline, task.status) && (
                                <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 text-xs rounded-full">
                                  <span className="material-symbols-outlined text-xs">
                                    warning
                                  </span>
                                  Overdue
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>

        {/* Create Task Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-[#233648] rounded-lg max-w-2xl w-full border border-gray-200 dark:border-[#324d67] my-8 max-h-[90vh] flex flex-col">
              {/* Fixed Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-[#324d67] flex-shrink-0">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                  Create New Task
                </h2>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="text-slate-500 dark:text-[#92adc9] hover:text-slate-700 dark:hover:text-white"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="overflow-y-auto px-6 py-4 flex-1">
                <form onSubmit={handleCreateTask}>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-800 dark:text-white mb-2">
                        Title *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Enter task title..."
                        value={newTask.title}
                        onChange={(e) =>
                          setNewTask({ ...newTask, title: e.target.value })
                        }
                        className="w-full px-3 py-2 bg-white dark:bg-[#111a22] border border-gray-200 dark:border-[#324d67] rounded-lg text-slate-800 dark:text-white text-sm placeholder-slate-400 dark:placeholder-[#92adc9] focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-800 dark:text-white mb-2">
                        Description *
                      </label>
                      <textarea
                        required
                        rows={4}
                        placeholder="Enter detailed task description..."
                        value={newTask.description}
                        onChange={(e) =>
                          setNewTask({
                            ...newTask,
                            description: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 bg-white dark:bg-[#111a22] border border-gray-200 dark:border-[#324d67] rounded-lg text-slate-800 dark:text-white text-sm placeholder-slate-400 dark:placeholder-[#92adc9] focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-800 dark:text-white mb-2">
                          Assign To *
                        </label>
                        <select
                          required
                          value={newTask.assigned_to_id}
                          onChange={(e) =>
                            setNewTask({
                              ...newTask,
                              assigned_to_id: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 bg-white dark:bg-[#111a22] border border-gray-200 dark:border-[#324d67] rounded-lg text-slate-800 dark:text-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        >
                          <option value="">Select Staff</option>
                          {staffList.map((staff) => (
                            <option key={staff.id} value={staff.id}>
                              {staff.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-800 dark:text-white mb-2">
                          Rater (Optional)
                        </label>
                        <select
                          value={newTask.rater_id}
                          onChange={(e) =>
                            setNewTask({ ...newTask, rater_id: e.target.value })
                          }
                          className="w-full px-3 py-2 bg-white dark:bg-[#111a22] border border-gray-200 dark:border-[#324d67] rounded-lg text-slate-800 dark:text-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        >
                          <option value="">Select Rater</option>
                          {staffList
                            .filter((s) => s.role === "admin")
                            .map((staff) => (
                              <option key={staff.id} value={staff.id}>
                                {staff.name}
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-800 dark:text-white mb-2">
                        Deadline *
                      </label>
                      <input
                        type="datetime-local"
                        required
                        value={newTask.deadline}
                        onChange={(e) =>
                          setNewTask({ ...newTask, deadline: e.target.value })
                        }
                        className="w-full px-3 py-2 bg-white dark:bg-[#111a22] border border-gray-200 dark:border-[#324d67] rounded-lg text-slate-800 dark:text-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-[#324d67]">
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="px-4 py-2 border border-gray-200 dark:border-[#324d67] rounded-lg text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-[#111a22] transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-all"
                    >
                      Create Task
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Rate Task Modal */}
        {showRateModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-[#233648] rounded-lg max-w-md w-full p-6 border border-gray-200 dark:border-[#324d67]">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-4">
                Rate Task
              </h2>
              <form onSubmit={handleRateTask}>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-slate-800 dark:text-white mb-4">
                    Select Rating
                  </label>
                  <div className="flex gap-2 justify-center">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="text-4xl transition-colors"
                      >
                        <span
                          className={`material-symbols-outlined ${
                            star <= rating
                              ? "text-yellow-500"
                              : "text-gray-300 dark:text-gray-600"
                          }`}
                          style={{
                            fontVariationSettings:
                              star <= rating ? "'FILL' 1" : "'FILL' 0",
                          }}
                        >
                          star
                        </span>
                      </button>
                    ))}
                  </div>
                  <p className="text-center text-slate-800 dark:text-white mt-4 text-lg font-semibold">
                    {rating > 0 ? `${rating} / 5` : "No rating selected"}
                  </p>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowRateModal(false);
                      setRating(0);
                    }}
                    className="px-4 py-2 border border-gray-200 dark:border-[#324d67] rounded-lg text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-[#111a22] transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={rating === 0}
                    className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    Submit Rating
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
