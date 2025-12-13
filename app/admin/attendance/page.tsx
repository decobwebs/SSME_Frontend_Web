"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileDropdown from "@/components/ProfileDropdown";

interface AttendanceRecord {
  id: number;
  staff_id: number;
  staff_name: string;
  staff_email: string;
  date: string;
  check_in_time: string | null;
  check_out_time: string | null;
  status:
    | "present"
    | "absent"
    | "late"
    | "on_leave"
    | "checked_in"
    | "checked_out"
    | "not_checked_in";
  ip_address: string | null;
  location?: string | null;
  work_duration?: string | null;
}

interface AttendanceStats {
  total_staff: number;
  present: number;
  absent: number;
  late: number;
  on_leave: number;
  compliance_rate: number;
}

interface DailyAttendance {
  date: string;
  status: string;
  check_in_time: string | null;
  check_out_time: string | null;
  total_work_time_minutes: number;
  is_late: boolean;
  is_late_checkout: boolean;
  missed_checkout: boolean;
}

interface MonthlyAttendanceData {
  month: number;
  year: number;
  total_work_hours: number;
  days: DailyAttendance[];
}

export default function AdminAttendancePage() {
  const router = useRouter();
  const [userName, setUserName] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("");

  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [attendanceRecords, setAttendanceRecords] = useState<
    AttendanceRecord[]
  >([]);
  const [stats, setStats] = useState<AttendanceStats>({
    total_staff: 0,
    present: 0,
    absent: 0,
    late: 0,
    on_leave: 0,
    compliance_rate: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  // Monthly detail modal states
  const [showMonthlyDetail, setShowMonthlyDetail] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<{
    id: number;
    name: string;
    email: string;
  } | null>(null);
  const [monthlyData, setMonthlyData] = useState<MonthlyAttendanceData | null>(
    null
  );
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [isLoadingMonthly, setIsLoadingMonthly] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30); // seconds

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

    fetchAttendanceData();
  }, [selectedDate]);

  // Auto-refresh effect
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchAttendanceData();
    }, refreshInterval * 1000);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, selectedDate]);

  // Auto-refresh effect
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchAttendanceData();
    }, refreshInterval * 1000);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, selectedDate]);

  // Auto-refresh effect
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchAttendanceData();
    }, refreshInterval * 1000);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, selectedDate]);

  const fetchAttendanceData = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("access_token");

      console.log("Fetching attendance data for date:", selectedDate);
      console.log("Token exists:", !!token);

      const response = await fetch(
        `/api/admin/attendance?date=${selectedDate}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("Response status:", response.status);
      console.log("Response ok:", response.ok);

      if (response.status === 404) {
        console.warn(
          "Backend endpoint not found, fetching individual staff attendance"
        );
        await fetchStaffAttendance(token!);
        return;
      }

      if (!response.ok) {
        const errorText = await response.text();
        console.error("API Error Response:", errorText);
        await fetchStaffAttendance(token!);
        return;
      }

      const data = await response.json();
      console.log("Admin Attendance API Response:", data);
      console.log("Data type:", typeof data);
      console.log("Is array:", Array.isArray(data));

      // Handle different possible response structures
      let records: AttendanceRecord[] = [];

      if (Array.isArray(data)) {
        // If data is directly an array
        records = data.map((record: any) => ({
          id: record.id,
          staff_id: record.staff_id || record.user_id,
          staff_name:
            record.staff_name || record.name || record.user_name || "Unknown",
          staff_email:
            record.staff_email || record.email || record.user_email || "",
          date: record.date || selectedDate,
          check_in_time: record.check_in_time,
          check_out_time: record.check_out_time,
          status: record.status,
          ip_address: record.ip_address,
          location: record.location,
          work_duration:
            record.work_duration ||
            calculateWorkDuration(record.check_in_time, record.check_out_time),
        }));
      } else if (data.records && Array.isArray(data.records)) {
        // If data has a records property
        records = data.records.map((record: any) => ({
          id: record.id,
          staff_id: record.staff_id || record.user_id,
          staff_name:
            record.staff_name || record.name || record.user_name || "Unknown",
          staff_email:
            record.staff_email || record.email || record.user_email || "",
          date: record.date || selectedDate,
          check_in_time: record.check_in_time,
          check_out_time: record.check_out_time,
          status: record.status,
          ip_address: record.ip_address,
          location: record.location,
          work_duration:
            record.work_duration ||
            calculateWorkDuration(record.check_in_time, record.check_out_time),
        }));
      } else if (data.attendance && Array.isArray(data.attendance)) {
        // If data has an attendance property
        records = data.attendance.map((record: any) => ({
          id: record.id,
          staff_id: record.staff_id || record.user_id,
          staff_name:
            record.staff_name || record.name || record.user_name || "Unknown",
          staff_email:
            record.staff_email || record.email || record.user_email || "",
          date: record.date || selectedDate,
          check_in_time: record.check_in_time,
          check_out_time: record.check_out_time,
          status: record.status,
          ip_address: record.ip_address,
          location: record.location,
          work_duration:
            record.work_duration ||
            calculateWorkDuration(record.check_in_time, record.check_out_time),
        }));
      }

      console.log("Parsed records:", records);
      console.log("Records count:", records.length);
      setAttendanceRecords(records);

      // Set stats from API or calculate from records
      if (data.stats) {
        setStats(data.stats);
      } else {
        // Calculate stats from records
        const present = records.filter(
          (r) =>
            r.status === "present" ||
            r.status === "checked_in" ||
            r.status === "checked_out"
        ).length;
        const absent = records.filter(
          (r) => r.status === "absent" || r.status === "not_checked_in"
        ).length;
        const late = records.filter((r) => r.status === "late").length;
        const on_leave = records.filter((r) => r.status === "on_leave").length;
        const total = records.length;

        setStats({
          total_staff: total,
          present,
          absent,
          late,
          on_leave,
          compliance_rate:
            total > 0 ? Math.round(((present + late) / total) * 100) : 0,
        });
      }

      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching attendance:", error);
      const token = localStorage.getItem("access_token");
      if (token) {
        await fetchStaffAttendance(token);
      } else {
        setIsLoading(false);
      }
    }
  };

  const fetchStaffAttendance = async (token: string) => {
    try {
      // Fetch all staff
      const staffResponse = await fetch("/api/admin/staff", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!staffResponse.ok) {
        console.error("Failed to fetch staff list");
        setIsLoading(false);
        return;
      }

      const staffData = await staffResponse.json();
      console.log("Staff API response:", staffData);
      const staffList = staffData.users || staffData.staff || staffData || [];
      console.log("Staff list:", staffList);
      console.log("Staff list is array:", Array.isArray(staffList));
      console.log("Staff count:", staffList.length);

      if (!Array.isArray(staffList) || staffList.length === 0) {
        console.warn("No staff found");
        setIsLoading(false);
        return;
      }

      // Get current month and year from selectedDate
      const date = new Date(selectedDate);
      const month = date.getMonth() + 1;
      const year = date.getFullYear();

      // Fetch attendance for each staff member
      const attendancePromises = staffList.map(async (staff: any) => {
        try {
          const attendanceResponse = await fetch(
            `/api/admin/staff/${staff.id}/attendance?month=${month}&year=${year}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (!attendanceResponse.ok) {
            const errorData = await attendanceResponse.json().catch(() => ({}));
            console.log(
              `Staff ${staff.id} (${
                staff.name || staff.email
              }) attendance error (${attendanceResponse.status}):`,
              errorData
            );
            console.log("Error details:", errorData.details);
            console.log("Error message:", errorData.error);
            return {
              id: staff.id,
              staff_id: staff.id,
              staff_name:
                staff.name ||
                `${staff.first_name || ""} ${staff.last_name || ""}`.trim() ||
                staff.email,
              staff_email: staff.email,
              date: selectedDate,
              check_in_time: null,
              check_out_time: null,
              status: "absent" as const,
              ip_address: null,
              location: null,
              work_duration: "N/A",
            };
          }

          const attendanceData = await attendanceResponse.json();

          // Find the record for the selected date
          const dayRecord = attendanceData.days?.find(
            (day: any) => day.date === selectedDate
          );

          if (!dayRecord || dayRecord.status === "absent") {
            // No attendance for this date
            return {
              id: staff.id,
              staff_id: staff.id,
              staff_name:
                staff.name ||
                `${staff.first_name || ""} ${staff.last_name || ""}`.trim() ||
                staff.email,
              staff_email: staff.email,
              date: selectedDate,
              check_in_time: null,
              check_out_time: null,
              status: "absent" as const,
              ip_address: null,
              location: null,
              work_duration: "N/A",
            };
          }

          // Determine status based on backend values
          // Backend statuses: "completed", "checked_in_only", "absent"
          let status: "present" | "absent" | "late" | "on_leave" = "absent";

          if (dayRecord.status === "completed") {
            // Checked in and checked out
            status = dayRecord.is_late ? "late" : "present";
          } else if (dayRecord.status === "checked_in_only") {
            // Checked in but not checked out yet
            status = dayRecord.is_late ? "late" : "present";
          } else if (dayRecord.status === "absent") {
            status = "absent";
          }

          return {
            id: staff.id,
            staff_id: staff.id,
            staff_name:
              staff.name ||
              `${staff.first_name || ""} ${staff.last_name || ""}`.trim() ||
              staff.email,
            staff_email: staff.email,
            date: selectedDate,
            check_in_time: dayRecord.check_in_time,
            check_out_time: dayRecord.check_out_time,
            status: status,
            ip_address: null,
            location: null,
            work_duration: dayRecord.total_work_time_minutes
              ? formatWorkTime(dayRecord.total_work_time_minutes)
              : dayRecord.check_in_time && !dayRecord.check_out_time
              ? "In Progress"
              : "N/A",
          };
        } catch (error) {
          console.error(
            `Error fetching attendance for staff ${staff.id}:`,
            error
          );
          return {
            id: staff.id,
            staff_id: staff.id,
            staff_name:
              staff.name ||
              `${staff.first_name || ""} ${staff.last_name || ""}`.trim() ||
              staff.email,
            staff_email: staff.email,
            date: selectedDate,
            check_in_time: null,
            check_out_time: null,
            status: "absent" as const,
            ip_address: null,
            location: null,
            work_duration: "N/A",
          };
        }
      });

      const attendanceResults = await Promise.all(attendancePromises);
      const records = attendanceResults as AttendanceRecord[];

      console.log("Fetched attendance records:", records);

      setAttendanceRecords(records);

      // Calculate stats
      const present = records.filter((r) => r.status === "present").length;
      const absent = records.filter((r) => r.status === "absent").length;
      const late = records.filter((r) => r.status === "late").length;
      const on_leave = records.filter((r) => r.status === "on_leave").length;
      const total = records.length;

      setStats({
        total_staff: total,
        present,
        absent,
        late,
        on_leave,
        compliance_rate:
          total > 0 ? Math.round(((present + late) / total) * 100) : 0,
      });

      setLastUpdated(new Date());
      setIsLoading(false);
    } catch (error) {
      console.error("Error in fetchStaffAttendance:", error);
      setIsLoading(false);
    }
  };

  const calculateWorkDuration = (
    checkIn: string | null,
    checkOut: string | null
  ) => {
    if (!checkIn) return "N/A";
    if (!checkOut) return "In Progress";

    try {
      const start = new Date(checkIn);
      const end = new Date(checkOut);
      const diffMs = end.getTime() - start.getTime();
      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      return `${hours}h ${minutes}m`;
    } catch {
      return "N/A";
    }
  };

  const fetchMonthlyAttendance = async (
    staffId: number,
    month: number,
    year: number
  ) => {
    setIsLoadingMonthly(true);
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(
        `/api/admin/staff/${staffId}/attendance?month=${month}&year=${year}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch monthly attendance");
      }

      const data = await response.json();
      setMonthlyData(data);
    } catch (error) {
      console.error("Error fetching monthly attendance:", error);
      alert("Failed to load monthly attendance data");
    } finally {
      setIsLoadingMonthly(false);
    }
  };

  const handleViewMonthlyAttendance = (
    staffId: number,
    staffName: string,
    staffEmail: string
  ) => {
    setSelectedStaff({ id: staffId, name: staffName, email: staffEmail });
    setShowMonthlyDetail(true);
    fetchMonthlyAttendance(staffId, selectedMonth, selectedYear);
  };

  const formatTime = (timeString: string | null) => {
    if (!timeString) return "—";
    try {
      const date = new Date(timeString);
      return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return timeString;
    }
  };

  const formatWorkTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      present:
        "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
      absent: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
      late: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
      on_leave:
        "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    };
    return badges[status as keyof typeof badges] || badges.absent;
  };

  const filteredRecords = attendanceRecords.filter((record) => {
    if (filterStatus !== "all" && record.status !== filterStatus) return false;
    const safeSearch = typeof searchQuery === "string" ? searchQuery : "";
    if (
      safeSearch &&
      !record.staff_name.toLowerCase().includes(safeSearch.toLowerCase()) &&
      !record.staff_email.toLowerCase().includes(safeSearch.toLowerCase())
    )
      return false;
    return true;
  });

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
              className="flex items-center gap-3 px-4 py-3 rounded-lg bg-slate-100 dark:bg-[#1a2732] text-primary font-medium"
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
              href="/admin/announcements"
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-500 dark:text-[#92adc9] hover:bg-slate-100 dark:hover:bg-[#1a2732]"
            >
              <span className="material-symbols-outlined text-2xl leading-normal">
                campaign
              </span>
              <span className="leading-normal">Announcements</span>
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
      <main className="flex-1 p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark mb-2">
              Attendance Dashboard
            </h1>
            <p className="text-text-secondary-light dark:text-text-secondary-dark">
              Monitor daily staff attendance and track compliance
            </p>
          </div>

          {/* Date Selector and Controls */}
          <div className="mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <label className="text-sm font-medium text-text-primary-light dark:text-text-primary-dark">
                Select Date:
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                max={new Date().toISOString().split("T")[0]}
                className="px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-white dark:bg-[#233648] text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
              />
              {lastUpdated && (
                <span className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                  Updated: {lastUpdated.toLocaleTimeString()}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => fetchAttendanceData()}
                disabled={isLoading}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-[#1a2732] border border-gray-300 dark:border-[#324d67] rounded-lg hover:bg-gray-50 dark:hover:bg-[#233648] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <span
                  className={`material-symbols-outlined text-base ${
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
                <span className="material-symbols-outlined text-base">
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
                  Total Staff
                </span>
                <span className="material-symbols-outlined text-slate-400 text-2xl">
                  group
                </span>
              </div>
              <p className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark">
                {stats.total_staff}
              </p>
            </div>

            <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  Present
                </span>
                <span className="material-symbols-outlined text-green-500 text-2xl">
                  check_circle
                </span>
              </div>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                {stats.present}
              </p>
            </div>

            <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  Late
                </span>
                <span className="material-symbols-outlined text-yellow-500 text-2xl">
                  schedule
                </span>
              </div>
              <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
                {stats.late}
              </p>
            </div>

            <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  Absent
                </span>
                <span className="material-symbols-outlined text-red-500 text-2xl">
                  cancel
                </span>
              </div>
              <p className="text-3xl font-bold text-red-600 dark:text-red-400">
                {stats.absent}
              </p>
            </div>

            <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                  Compliance
                </span>
                <span className="material-symbols-outlined text-blue-500 text-2xl">
                  analytics
                </span>
              </div>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                {stats.compliance_rate}%
              </p>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="bg-white dark:bg-[#233648] rounded-xl p-6 border border-gray-200 dark:border-[#324d67] mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="all">All Status</option>
                  <option value="present">Present</option>
                  <option value="late">Late</option>
                  <option value="absent">Absent</option>
                  <option value="on_leave">On Leave</option>
                </select>
              </div>
            </div>
          </div>

          {/* Attendance Table */}
          <div className="bg-white dark:bg-[#233648] rounded-xl border border-gray-200 dark:border-[#324d67] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 dark:bg-[#111a22]">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
                      Staff Member
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
                      Check In
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
                      Check Out
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
                      Work Duration
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
                      Location
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
                      IP Address
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-[#233648]">
                  {isLoading ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center">
                        <div className="flex justify-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                        </div>
                      </td>
                    </tr>
                  ) : filteredRecords.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-6 py-12 text-center text-text-secondary-light dark:text-text-secondary-dark"
                      >
                        No attendance records found for this date.
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map((record) => (
                      <tr
                        key={record.id}
                        className="hover:bg-slate-50 dark:hover:bg-[#111a22] transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-text-primary-light dark:text-text-primary-dark">
                              {record.staff_name}
                            </span>
                            <span className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                              {record.staff_email}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-text-primary-light dark:text-text-primary-dark">
                            {record.check_in_time || "—"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-text-primary-light dark:text-text-primary-dark">
                            {record.check_out_time || "—"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-text-primary-light dark:text-text-primary-dark">
                            {record.work_duration || "N/A"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(
                              record.status
                            )}`}
                          >
                            {record.status.replace("_", " ").toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-text-primary-light dark:text-text-primary-dark">
                            {record.location || "—"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-text-secondary-light dark:text-text-secondary-dark font-mono">
                            {record.ip_address || "—"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() =>
                              handleViewMonthlyAttendance(
                                record.staff_id,
                                record.staff_name,
                                record.staff_email
                              )
                            }
                            className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/10 rounded-lg transition-colors"
                          >
                            <span className="material-symbols-outlined text-base">
                              calendar_month
                            </span>
                            View Monthly
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* Monthly Attendance Detail Modal */}
      {showMonthlyDetail && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#111a22] rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-200 dark:border-[#233648] flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
                  Monthly Attendance - {selectedStaff?.name}
                </h2>
                <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
                  {selectedStaff?.email}
                </p>
              </div>
              <button
                onClick={() => setShowMonthlyDetail(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-[#1a2732] rounded-lg transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Month/Year Selector */}
            <div className="px-6 py-4 bg-gray-50 dark:bg-[#0d1419] border-b border-gray-200 dark:border-[#233648] flex items-center gap-4">
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-text-primary-light dark:text-text-primary-dark">
                  Month:
                </label>
                <select
                  value={selectedMonth}
                  onChange={(e) => {
                    const newMonth = parseInt(e.target.value);
                    setSelectedMonth(newMonth);
                    if (selectedStaff)
                      fetchMonthlyAttendance(
                        selectedStaff.id,
                        newMonth,
                        selectedYear
                      );
                  }}
                  className="px-3 py-2 border border-gray-200 dark:border-[#324d67] rounded-lg bg-white dark:bg-[#233648] text-text-primary-light dark:text-text-primary-dark text-sm"
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {new Date(2000, i, 1).toLocaleString("default", {
                        month: "long",
                      })}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-text-primary-light dark:text-text-primary-dark">
                  Year:
                </label>
                <select
                  value={selectedYear}
                  onChange={(e) => {
                    const newYear = parseInt(e.target.value);
                    setSelectedYear(newYear);
                    if (selectedStaff)
                      fetchMonthlyAttendance(
                        selectedStaff.id,
                        selectedMonth,
                        newYear
                      );
                  }}
                  className="px-3 py-2 border border-gray-200 dark:border-[#324d67] rounded-lg bg-white dark:bg-[#233648] text-text-primary-light dark:text-text-primary-dark text-sm"
                >
                  {Array.from({ length: 5 }, (_, i) => (
                    <option key={i} value={new Date().getFullYear() - i}>
                      {new Date().getFullYear() - i}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {isLoadingMonthly ? (
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
              ) : monthlyData ? (
                <div className="space-y-6">
                  {/* Summary Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-600 rounded-lg">
                          <span className="material-symbols-outlined text-white text-2xl">
                            schedule
                          </span>
                        </div>
                        <div>
                          <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                            Total Work Hours
                          </p>
                          <p className="text-2xl font-bold text-blue-900 dark:text-blue-300">
                            {monthlyData.total_work_hours.toFixed(1)}h
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-600 rounded-lg">
                          <span className="material-symbols-outlined text-white text-2xl">
                            check_circle
                          </span>
                        </div>
                        <div>
                          <p className="text-xs text-green-600 dark:text-green-400 font-medium">
                            Days Attended
                          </p>
                          <p className="text-2xl font-bold text-green-900 dark:text-green-300">
                            {
                              monthlyData.days.filter((d) => d.check_in_time)
                                .length
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-600 rounded-lg">
                          <span className="material-symbols-outlined text-white text-2xl">
                            schedule
                          </span>
                        </div>
                        <div>
                          <p className="text-xs text-red-600 dark:text-red-400 font-medium">
                            Late Check-ins
                          </p>
                          <p className="text-2xl font-bold text-red-900 dark:text-red-300">
                            {monthlyData.days.filter((d) => d.is_late).length}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Daily Records Table */}
                  <div className="bg-white dark:bg-[#0d1419] rounded-lg border border-gray-200 dark:border-[#233648] overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-[#1a2732]">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-text-primary-light dark:text-text-primary-dark">
                              Date
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-text-primary-light dark:text-text-primary-dark">
                              Check In
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-text-primary-light dark:text-text-primary-dark">
                              Check Out
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-text-primary-light dark:text-text-primary-dark">
                              Work Time
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-text-primary-light dark:text-text-primary-dark">
                              Status
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-text-primary-light dark:text-text-primary-dark">
                              Issues
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-[#233648]">
                          {monthlyData.days.map((day, index) => (
                            <tr
                              key={index}
                              className="hover:bg-gray-50 dark:hover:bg-[#111a22]"
                            >
                              <td className="px-4 py-3 text-sm text-text-primary-light dark:text-text-primary-dark">
                                {new Date(day.date).toLocaleDateString(
                                  "en-US",
                                  {
                                    weekday: "short",
                                    month: "short",
                                    day: "numeric",
                                  }
                                )}
                              </td>
                              <td className="px-4 py-3 text-sm text-text-primary-light dark:text-text-primary-dark">
                                {formatTime(day.check_in_time)}
                              </td>
                              <td className="px-4 py-3 text-sm text-text-primary-light dark:text-text-primary-dark">
                                {formatTime(day.check_out_time)}
                              </td>
                              <td className="px-4 py-3 text-sm text-text-primary-light dark:text-text-primary-dark">
                                {day.total_work_time_minutes > 0
                                  ? formatWorkTime(day.total_work_time_minutes)
                                  : "—"}
                              </td>
                              <td className="px-4 py-3">
                                <span
                                  className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                                    day.status === "checked_out"
                                      ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                      : day.status === "checked_in"
                                      ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                                      : "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
                                  }`}
                                >
                                  {day.status.replace("_", " ")}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex gap-1">
                                  {day.is_late && (
                                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
                                      <span className="material-symbols-outlined text-xs">
                                        schedule
                                      </span>
                                      Late
                                    </span>
                                  )}
                                  {day.missed_checkout && (
                                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">
                                      <span className="material-symbols-outlined text-xs">
                                        logout
                                      </span>
                                      No Checkout
                                    </span>
                                  )}
                                  {!day.is_late &&
                                    !day.missed_checkout &&
                                    day.check_in_time && (
                                      <span className="text-xs text-green-600 dark:text-green-400">
                                        ✓
                                      </span>
                                    )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-text-secondary-light dark:text-text-secondary-dark">
                  No attendance data available for this period.
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-200 dark:border-[#233648] flex justify-end">
              <button
                onClick={() => setShowMonthlyDetail(false)}
                className="px-4 py-2 bg-gray-100 dark:bg-[#233648] text-text-primary-light dark:text-text-primary-dark rounded-lg hover:bg-gray-200 dark:hover:bg-[#2a3f54] transition-colors"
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
