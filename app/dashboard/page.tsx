"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileDropdown from "@/components/ProfileDropdown";

export default function DashboardPage() {
  const router = useRouter();
  const [attendanceStatus, setAttendanceStatus] = useState<
    "not_checked_in" | "checked_in" | "checked_out"
  >("not_checked_in");
  const [checkInTime, setCheckInTime] = useState<string | null>(null);
  const [checkOutTime, setCheckOutTime] = useState<string | null>(null);
  const [totalWorkMinutes, setTotalWorkMinutes] = useState<number>(0);
  const [elapsedTime, setElapsedTime] = useState<string>("0h 0m");
  const [currentTime, setCurrentTime] = useState<string>("");
  const [showCheckOutReminder, setShowCheckOutReminder] = useState(false);
  const [userName, setUserName] = useState("Alex Doe");
  const [userEmail, setUserEmail] = useState("");
  const [userRole, setUserRole] = useState<string>("");
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [lateCheckIns, setLateCheckIns] = useState<number>(0);
  const [lateCheckOuts, setLateCheckOuts] = useState<number>(0);
  const [missedCheckOuts, setMissedCheckOuts] = useState<number>(0);
  const [performanceData, setPerformanceData] = useState<{
    score: number;
    breakdown: {
      report_consistency: number;
      task_score: number;
      attendance_rate: number;
      training_score: number;
      achievement_count: number;
    };
  } | null>(null);
  const [announcements, setAnnouncements] = useState<
    Array<{
      id: number;
      title: string;
      content: string;
      created_at: string;
    }>
  >([]);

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

    // Fetch announcements
    fetchAnnouncements();

    // Redirect admin users to admin dashboard
    if (
      role?.toLowerCase() === "admin" ||
      role?.toLowerCase() === "super_admin"
    ) {
      router.push("/admin");
      return;
    }

    // Update current time every second
    const updateCurrentTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };

    updateCurrentTime();
    const timeInterval = setInterval(updateCurrentTime, 1000);

    // Fetch real attendance status from API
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

          if (data.check_in_time) {
            const time = new Date(data.check_in_time).toLocaleTimeString(
              "en-US",
              {
                hour: "2-digit",
                minute: "2-digit",
              }
            );
            setCheckInTime(time);
          }

          if (data.check_out_time) {
            const time = new Date(data.check_out_time).toLocaleTimeString(
              "en-US",
              {
                hour: "2-digit",
                minute: "2-digit",
              }
            );
            setCheckOutTime(time);
          }

          if (data.total_work_time_minutes) {
            setTotalWorkMinutes(data.total_work_time_minutes);
          }

          // Check if it's end of day (after 5 PM) and user hasn't checked out
          if (data.status === "checked_in") {
            const now = new Date();
            const hour = now.getHours();

            // Show reminder between 5 PM and midnight if checked in
            if (hour >= 17 && hour < 24) {
              setShowCheckOutReminder(true);
            }
          }
        }
      } catch (error) {
        console.error("Failed to fetch attendance status:", error);
      }
    };

    const fetchComplianceData = async () => {
      try {
        const token = localStorage.getItem("access_token");
        if (!token) return;

        const now = new Date();
        const month = now.getMonth() + 1;
        const year = now.getFullYear();

        const response = await fetch(
          `/api/attendance/history?month=${month}&year=${year}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.ok) {
          const data = await response.json();

          // Count late check-ins, late checkouts, and missed checkouts
          let lateCheckInCount = 0;
          let lateCheckOutCount = 0;
          let missedCount = 0;

          data.days.forEach((day: any) => {
            if (day.is_late) lateCheckInCount++;
            if (day.is_late_checkout) lateCheckOutCount++;
            if (day.missed_checkout) missedCount++;
          });

          setLateCheckIns(lateCheckInCount);
          setLateCheckOuts(lateCheckOutCount);
          setMissedCheckOuts(missedCount);
        }
      } catch (error) {
        console.error("Failed to fetch compliance data:", error);
      }
    };

    fetchAttendanceStatus();
    fetchComplianceData();
    fetchPerformanceData();

    // Check every minute
    const statusInterval = setInterval(fetchAttendanceStatus, 60 * 1000);

    return () => {
      clearInterval(timeInterval);
      clearInterval(statusInterval);
    };
  }, []);

  const fetchPerformanceData = async () => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) return;

      console.log("Fetching performance data...");
      const response = await fetch("/api/performance/my", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("Performance response status:", response.status);
      if (response.ok) {
        const data = await response.json();
        console.log("Performance data received:", data);
        setPerformanceData(data);
      } else {
        console.error(
          "Performance API error:",
          response.status,
          await response.text()
        );
      }
    } catch (error) {
      console.error("Failed to fetch performance data:", error);
    }
  };

  const fetchAnnouncements = async () => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) return;

      const response = await fetch("/api/announcements", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setAnnouncements(data);
      }
    } catch (error) {
      console.error("Failed to fetch announcements:", error);
    }
  };

  // Calculate elapsed time for checked-in status
  useEffect(() => {
    if (attendanceStatus !== "checked_in" || !checkInTime) return;

    const calculateElapsed = () => {
      const checkIn = new Date();
      const [time, period] = checkInTime.split(" ");
      const [hours, minutes] = time.split(":").map(Number);

      let hour24 = hours;
      if (period === "PM" && hours !== 12) hour24 += 12;
      if (period === "AM" && hours === 12) hour24 = 0;

      checkIn.setHours(hour24, minutes, 0, 0);

      const now = new Date();
      const diffMs = now.getTime() - checkIn.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const hrs = Math.floor(diffMins / 60);
      const mins = diffMins % 60;

      setElapsedTime(`${hrs}h ${mins}m`);
    };

    calculateElapsed();
    const interval = setInterval(calculateElapsed, 60000);

    return () => clearInterval(interval);
  }, [attendanceStatus, checkInTime]);

  const handleCheckIn = async () => {
    setIsCheckingIn(true);
    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        alert("Please login first");
        return;
      }

      const response = await fetch("/api/attendance/check-in", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle IP restriction or other errors
        alert(data.error || data.detail || "Failed to check in");
        return;
      }

      // Success - update UI
      const time = new Date(data.check_in_at).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });

      setAttendanceStatus("checked_in");
      setCheckInTime(time);
    } catch (error: any) {
      console.error("Check-in error:", error);
      alert(error.message || "Failed to check in. Please try again.");
    } finally {
      setIsCheckingIn(false);
    }
  };

  const handleCheckOut = async () => {
    if (!confirm("Are you sure you want to check out for today?")) {
      return;
    }

    setIsCheckingOut(true);
    setShowCheckOutReminder(false);

    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        alert("Please login first");
        return;
      }

      const response = await fetch("/api/attendance/check-out", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || data.detail || "Failed to check out");
        return;
      }

      // Success - update UI
      const time = new Date(data.check_out_at).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });

      setAttendanceStatus("checked_out");
      setCheckOutTime(time);

      // Calculate total work time
      if (data.check_in_at && data.check_out_at) {
        const checkIn = new Date(data.check_in_at);
        const checkOut = new Date(data.check_out_at);
        const diffMs = checkOut.getTime() - checkIn.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        setTotalWorkMinutes(diffMins);
      }
    } catch (error: any) {
      console.error("Check-out error:", error);
      alert(error.message || "Failed to check out. Please try again.");
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="flex h-screen w-full">
      {/* SideNavBar */}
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
              {/* Check-in Status Indicator */}
              <div
                className={`mb-2 p-3 rounded-lg border-l-4 ${
                  attendanceStatus === "checked_out"
                    ? "bg-gradient-to-r from-purple-500/10 to-transparent border-purple-500"
                    : attendanceStatus === "checked_in"
                    ? "bg-gradient-to-r from-green-500/10 to-transparent border-green-500"
                    : "bg-gradient-to-r from-orange-500/10 to-transparent border-orange-500"
                }`}
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`size-2 rounded-full ${
                      attendanceStatus === "checked_in"
                        ? "animate-pulse bg-green-500"
                        : attendanceStatus === "checked_out"
                        ? "bg-purple-500"
                        : "bg-orange-500"
                    }`}
                  ></div>
                  <p className="text-xs font-semibold text-slate-700 dark:text-white">
                    {attendanceStatus === "checked_out"
                      ? "Completed"
                      : attendanceStatus === "checked_in"
                      ? "Checked In"
                      : "Not Checked In"}
                  </p>
                </div>
                {attendanceStatus === "checked_in" && checkInTime && (
                  <p className="text-xs text-slate-500 dark:text-[#92adc9] mt-1">
                    Since {checkInTime} • {elapsedTime}
                  </p>
                )}
                {attendanceStatus === "checked_out" && (
                  <p className="text-xs text-slate-500 dark:text-[#92adc9] mt-1">
                    {Math.floor(totalWorkMinutes / 60)}h {totalWorkMinutes % 60}
                    m today
                  </p>
                )}
              </div>
              {/* Navigation links for staff */}
              {userRole === "staff" && (
                <>
                  <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/10 dark:bg-[#233648]">
                    <span className="material-symbols-outlined text-primary text-2xl">
                      grid_view
                    </span>
                    <p className="text-primary text-sm font-medium leading-normal">
                      Dashboard
                    </p>
                  </div>
                  <div
                    onClick={() => router.push("/attendance")}
                    className="flex items-center gap-3 px-3 py-2 text-slate-500 dark:text-[#92adc9] hover:bg-gray-100 dark:hover:bg-gray-800/50 rounded-lg cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-2xl">
                      schedule
                    </span>
                    <p className="text-sm font-medium leading-normal">
                      Attendance
                    </p>
                  </div>
                  <div
                    onClick={() => router.push("/tasks")}
                    className="flex items-center gap-3 px-3 py-2 text-slate-500 dark:text-[#92adc9] hover:bg-gray-100 dark:hover:bg-gray-800/50 rounded-lg cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-2xl">
                      task_alt
                    </span>
                    <p className="text-sm font-medium leading-normal">
                      My Tasks
                    </p>
                  </div>
                  <div
                    onClick={() => router.push("/reports")}
                    className="flex items-center gap-3 px-3 py-2 text-slate-500 dark:text-[#92adc9] hover:bg-gray-100 dark:hover:bg-gray-800/50 rounded-lg cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-2xl">
                      description
                    </span>
                    <p className="text-sm font-medium leading-normal">
                      My Reports
                    </p>
                  </div>
                  <div
                    onClick={() => router.push("/performance")}
                    className="flex items-center gap-3 px-3 py-2 text-slate-500 dark:text-[#92adc9] hover:bg-gray-100 dark:hover:bg-gray-800/50 rounded-lg cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-2xl">
                      analytics
                    </span>
                    <p className="text-sm font-medium leading-normal">
                      Performance
                    </p>
                  </div>
                  <div
                    onClick={() => router.push("/messages")}
                    className="flex items-center gap-3 px-3 py-2 text-slate-500 dark:text-[#92adc9] hover:bg-gray-100 dark:hover:bg-gray-800/50 rounded-lg cursor-pointer"
                  ></div>
                </>
              )}

              {/* Admin navigation items */}
              {(userRole === "admin" || userRole === "super_admin") && (
                <>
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
                  <div
                    onClick={() => router.push("/tasks")}
                    className="flex items-center gap-3 px-3 py-2 text-slate-500 dark:text-[#92adc9] hover:bg-gray-100 dark:hover:bg-gray-800/50 rounded-lg cursor-pointer"
                  >
                    <span
                      className="material-symbols-outlined text-2xl"
                      style={{ fontVariationSettings: "'FILL' 0" }}
                    >
                      task_alt
                    </span>
                    <p className="text-sm font-medium leading-normal">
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
                </>
              )}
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
          <div className="flex flex-col gap-4">
            <div className="flex gap-3 items-center">
              <div
                className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10"
                data-alt="Avatar of Alex Doe"
                style={{
                  backgroundImage:
                    'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCEAkvmxyEsA5VNqICFtb0kj9_200juaaGf_ryW6nkSaS-TkW5esIAxlftsilhLYwy12JbU02T1DSNFW5muUbswjNwkkhXEsAYZlTC56mKmJLyblCSTCsWi0rHQ2t9zlUi95wkQfrOTW7mXUSsjB64yIppLYg-PcIMsVTeoNT3ZpdCi161uLWCF2JoXbXnCBZ-XUdjv0_UJa3IZzsXvGv6NmG8jkS-ChkIDtBnNxi8eiXOeQ3ffWjZLftvVF-iCwOWz7odN_S6fwyz-")',
                }}
              ></div>
              <div className="flex flex-col">
                <h1 className="text-slate-800 dark:text-white text-base font-medium leading-normal">
                  {userName}
                </h1>
                <p className="text-slate-500 dark:text-[#92adc9] text-sm font-normal leading-normal">
                  Staff Member
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {/* TopNavBar / Header */}
        <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-gray-200 dark:border-b-[#233648] px-10 py-4 sticky top-0 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-sm">
          <div className="flex items-center gap-8">
            <p className="text-slate-900 dark:text-white text-2xl font-bold leading-tight">
              Dashboard Overview
            </p>
          </div>
          <div className="flex flex-1 justify-end gap-4 items-center">
            <label className="flex flex-col w-full max-w-sm">
              <div className="flex w-full flex-1 items-stretch rounded-lg h-10">
                <div className="text-slate-400 dark:text-[#92adc9] flex bg-white dark:bg-[#233648] items-center justify-center pl-4 rounded-l-lg border-y border-l border-gray-200 dark:border-[#324d67]">
                  <span
                    className="material-symbols-outlined text-xl"
                    style={{ fontVariationSettings: "'FILL' 0" }}
                  >
                    search
                  </span>
                </div>
                <input
                  className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-r-lg text-slate-800 dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary/50 ring-inset border border-gray-200 dark:border-[#324d67] bg-white dark:bg-[#233648] h-full placeholder:text-slate-400 dark:placeholder:text-[#92adc9] px-4 text-sm font-normal leading-normal"
                  placeholder="Search anything..."
                  defaultValue=""
                />
              </div>
            </label>
            <button className="flex max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg size-10 bg-white dark:bg-[#233648] text-slate-500 dark:text-white gap-2 border border-gray-200 dark:border-[#324d67]">
              <span
                className="material-symbols-outlined"
                style={{ fontVariationSettings: "'FILL' 0" }}
              >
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

        <div className="p-8">
          {/* Check-out Reminder (End of Day) */}
          {showCheckOutReminder && (
            <div className="mb-6 rounded-lg bg-amber-500/10 border border-amber-500/30 p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-amber-600 dark:text-amber-400 text-3xl">
                  schedule
                </span>
                <div>
                  <p className="font-bold text-amber-900 dark:text-amber-300">
                    Don't forget to check out!
                  </p>
                  <p className="text-sm text-amber-700 dark:text-amber-400">
                    You've been checked in since {checkInTime}. Please check out
                    before leaving.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowCheckOutReminder(false)}
                  className="px-4 py-2 text-sm font-medium text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 rounded-lg"
                >
                  Dismiss
                </button>
                <button
                  onClick={handleCheckOut}
                  className="px-4 py-2 text-sm font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-lg"
                >
                  Check Out Now
                </button>
              </div>
            </div>
          )}

          {/* Real-Time Clock */}
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">
                schedule
              </span>
              <span className="text-lg font-mono font-bold text-slate-800 dark:text-white">
                {currentTime}
              </span>
            </div>
          </div>

          {/* Compliance Warnings Widget */}
          {(lateCheckIns > 0 || lateCheckOuts > 0 || missedCheckOuts > 0) &&
            userRole === "staff" && (
              <div className="mb-6 rounded-lg bg-orange-500/10 border border-orange-500/30 p-4">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-orange-600 dark:text-orange-400 text-2xl">
                    warning
                  </span>
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-900 dark:text-white mb-2">
                      Attendance Warnings This Month
                    </h3>
                    <div className="space-y-2">
                      {lateCheckIns > 0 && (
                        <div className="flex items-center gap-2 text-sm">
                          <span className="material-symbols-outlined text-orange-600 dark:text-orange-400 text-base">
                            schedule
                          </span>
                          <span className="text-slate-700 dark:text-slate-300">
                            <strong className="font-semibold">
                              {lateCheckIns}
                            </strong>{" "}
                            Late Check-in{lateCheckIns > 1 ? "s" : ""}
                          </span>
                        </div>
                      )}
                      {lateCheckOuts > 0 && (
                        <div className="flex items-center gap-2 text-sm">
                          <span className="material-symbols-outlined text-yellow-600 dark:text-yellow-400 text-base">
                            logout
                          </span>
                          <span className="text-slate-700 dark:text-slate-300">
                            <strong className="font-semibold">
                              {lateCheckOuts}
                            </strong>{" "}
                            Late Checkout{lateCheckOuts > 1 ? "s" : ""}
                          </span>
                        </div>
                      )}
                      {missedCheckOuts > 0 && (
                        <div className="flex items-center gap-2 text-sm">
                          <span className="material-symbols-outlined text-red-600 dark:text-red-400 text-base">
                            error
                          </span>
                          <span className="text-slate-700 dark:text-slate-300">
                            <strong className="font-semibold">
                              {missedCheckOuts}
                            </strong>{" "}
                            Missed Checkout{missedCheckOuts > 1 ? "s" : ""}
                          </span>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => router.push("/attendance")}
                      className="mt-3 text-xs font-semibold text-primary hover:underline"
                    >
                      View Full Attendance History →
                    </button>
                  </div>
                </div>
              </div>
            )}

          {/* Check-in Status Banner */}
          {attendanceStatus === "not_checked_in" && (
            <div className="mb-6 rounded-lg bg-blue-500/10 border border-blue-500/30 p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary text-3xl">
                  login
                </span>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">
                    You haven't checked in today
                  </p>
                  <p className="text-sm text-slate-600 dark:text-[#92adc9]">
                    Check in now to start tracking your time for today.
                  </p>
                </div>
              </div>
              <button
                onClick={handleCheckIn}
                disabled={isCheckingIn}
                className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-primary hover:bg-primary/90 disabled:bg-primary/50 disabled:cursor-not-allowed rounded-lg transition-colors"
              >
                {isCheckingIn ? (
                  <>
                    <div className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Checking In...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-xl">
                      login
                    </span>
                    Check In Now
                  </>
                )}
              </button>
            </div>
          )}

          {/* Checked In Banner - with Check Out Button */}
          {attendanceStatus === "checked_in" && (
            <div className="mb-6 rounded-lg bg-green-500/10 border border-green-500/30 p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-green-600 dark:text-green-400 text-3xl">
                  check_circle
                </span>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">
                    You're checked in!
                  </p>
                  <p className="text-sm text-slate-600 dark:text-[#92adc9]">
                    Checked in at {checkInTime} • Working for {elapsedTime}
                  </p>
                </div>
              </div>
              <button
                onClick={handleCheckOut}
                disabled={isCheckingOut}
                className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-orange-600 hover:bg-orange-700 disabled:bg-orange-600/50 disabled:cursor-not-allowed rounded-lg transition-colors"
              >
                {isCheckingOut ? (
                  <>
                    <div className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Checking Out...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-xl">
                      logout
                    </span>
                    Check Out
                  </>
                )}
              </button>
            </div>
          )}

          {/* Checked Out Banner - Completed */}
          {attendanceStatus === "checked_out" && (
            <div className="mb-6 rounded-lg bg-purple-500/10 border border-purple-500/30 p-4">
              <div className="flex items-center gap-3 mb-2">
                <span className="material-symbols-outlined text-purple-600 dark:text-purple-400 text-3xl">
                  task_alt
                </span>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">
                    Attendance Complete for Today
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-6 ml-12 text-sm text-slate-600 dark:text-[#92adc9]">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-base text-green-600 dark:text-green-400">
                    login
                  </span>
                  <span>In: {checkInTime}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-base text-orange-600 dark:text-orange-400">
                    logout
                  </span>
                  <span>Out: {checkOutTime}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-base text-primary">
                    schedule
                  </span>
                  <span className="font-bold">
                    Total: {Math.floor(totalWorkMinutes / 60)}h{" "}
                    {totalWorkMinutes % 60}m
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Attendance Widget */}
          <div className="mb-6 rounded-xl border border-gray-200 dark:border-[#324d67] bg-white dark:bg-[#111a22] p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-slate-800 dark:text-white text-lg font-bold leading-normal">
                Today's Attendance
              </h3>
              <button
                onClick={() => router.push("/attendance")}
                className="text-sm font-medium text-primary hover:underline"
              >
                View Details →
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-3 p-4 rounded-lg bg-gray-50 dark:bg-[#233648]">
                <div
                  className={`flex items-center justify-center size-12 rounded-full ${
                    attendanceStatus === "checked_out"
                      ? "bg-purple-500/20"
                      : attendanceStatus === "checked_in"
                      ? "bg-green-500/20"
                      : "bg-orange-500/20"
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-2xl ${
                      attendanceStatus === "checked_out"
                        ? "text-purple-600 dark:text-purple-400"
                        : attendanceStatus === "checked_in"
                        ? "text-green-600 dark:text-green-400"
                        : "text-orange-600 dark:text-orange-400"
                    }`}
                  >
                    {attendanceStatus === "checked_out"
                      ? "task_alt"
                      : attendanceStatus === "checked_in"
                      ? "check_circle"
                      : "cancel"}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-[#92adc9]">
                    Status
                  </p>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">
                    {attendanceStatus === "checked_out"
                      ? "Completed"
                      : attendanceStatus === "checked_in"
                      ? "Checked In"
                      : "Not Checked In"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-lg bg-gray-50 dark:bg-[#233648]">
                <div className="flex items-center justify-center size-12 rounded-full bg-primary/20">
                  <span className="material-symbols-outlined text-primary text-2xl">
                    schedule
                  </span>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-[#92adc9]">
                    {attendanceStatus === "checked_out"
                      ? "In/Out Time"
                      : "Check-in Time"}
                  </p>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">
                    {attendanceStatus === "checked_out" &&
                    checkInTime &&
                    checkOutTime
                      ? `${checkInTime} - ${checkOutTime}`
                      : attendanceStatus === "checked_in" && checkInTime
                      ? checkInTime
                      : "--:--"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-lg bg-gray-50 dark:bg-[#233648]">
                <div className="flex items-center justify-center size-12 rounded-full bg-purple-500/20">
                  <span className="material-symbols-outlined text-purple-600 dark:text-purple-400 text-2xl">
                    timer
                  </span>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-[#92adc9]">
                    {attendanceStatus === "checked_in"
                      ? "Working Time"
                      : "Hours Today"}
                  </p>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">
                    {attendanceStatus === "checked_out"
                      ? `${Math.floor(totalWorkMinutes / 60)}h ${
                          totalWorkMinutes % 60
                        }m`
                      : attendanceStatus === "checked_in"
                      ? elapsedTime
                      : "0h 0m"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex min-w-[158px] flex-1 flex-col gap-2 rounded-xl p-6 border border-gray-200 dark:border-[#324d67] bg-white dark:bg-[#111a22]">
              <p className="text-slate-500 dark:text-[#92adc9] text-base font-medium leading-normal">
                Present
              </p>
              <p className="text-slate-800 dark:text-white tracking-light text-3xl font-bold leading-tight">
                32
              </p>
            </div>
            <div className="flex min-w-[158px] flex-1 flex-col gap-2 rounded-xl p-6 border border-gray-200 dark:border-[#324d67] bg-white dark:bg-[#111a22]">
              <p className="text-slate-500 dark:text-[#92adc9] text-base font-medium leading-normal">
                On Leave
              </p>
              <p className="text-slate-800 dark:text-white tracking-light text-3xl font-bold leading-tight">
                4
              </p>
            </div>
            <div className="flex min-w-[158px] flex-1 flex-col gap-2 rounded-xl p-6 border border-gray-200 dark:border-[#324d67] bg-white dark:bg-[#111a22]">
              <p className="text-slate-500 dark:text-[#92adc9] text-base font-medium leading-normal">
                Absent
              </p>
              <p className="text-slate-800 dark:text-white tracking-light text-3xl font-bold leading-tight">
                1
              </p>
            </div>
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-3 gap-6 mt-6">
            {/* Team Performance Chart */}
            <div className="col-span-3 lg:col-span-2 flex min-w-72 flex-col gap-4 p-6 rounded-xl border border-gray-200 dark:border-[#324d67] bg-white dark:bg-[#111a22]">
              <p className="text-slate-800 dark:text-white text-lg font-bold leading-normal">
                Team Performance
              </p>
              <div className="flex items-baseline gap-2">
                <p className="text-slate-800 dark:text-white tracking-light text-4xl font-bold leading-tight truncate">
                  {performanceData ? `${performanceData.score}%` : '--'}
                </p>
                <div className="flex gap-1 items-center">
                  <span className="material-symbols-outlined text-green-500 text-lg">
                    arrow_upward
                  </span>
                  <p className="text-green-500 text-base font-medium leading-normal">
                    {/* Example: show change if available, else placeholder */}
                    {performanceData && performanceData.breakdown && performanceData.breakdown.task_score !== undefined ? `+${performanceData.breakdown.task_score}%` : '+0%'}
                  </p>
                  <p className="text-slate-500 dark:text-[#92adc9] text-base font-normal leading-normal">
                    This Week
                  </p>
                </div>
              </div>
              <div className="grid min-h-[180px] grid-flow-col gap-6 grid-rows-[1fr_auto] items-end justify-items-center px-3 pt-4">
                <div
                  className="bg-primary/20 dark:bg-primary/30 w-full rounded-t-lg"
                  style={{ height: "10%" }}
                ></div>
                <div
                  className="bg-primary/20 dark:bg-primary/30 w-full rounded-t-lg"
                  style={{ height: "60%" }}
                ></div>
                <div
                  className="bg-primary w-full rounded-t-lg"
                  style={{ height: "100%" }}
                ></div>
                <div
                  className="bg-primary/20 dark:bg-primary/30 w-full rounded-t-lg"
                  style={{ height: "40%" }}
                ></div>
                <div
                  className="bg-primary/20 dark:bg-primary/30 w-full rounded-t-lg"
                  style={{ height: "60%" }}
                ></div>
                <div
                  className="bg-primary/20 dark:bg-primary/30 w-full rounded-t-lg"
                  style={{ height: "20%" }}
                ></div>
                <div
                  className="bg-primary/20 dark:bg-primary/30 w-full rounded-t-lg"
                  style={{ height: "30%" }}
                ></div>
                <p className="text-slate-400 dark:text-[#92adc9] text-[13px] font-bold leading-normal tracking-[0.015em]">
                  Mon
                </p>
                <p className="text-slate-400 dark:text-[#92adc9] text-[13px] font-bold leading-normal tracking-[0.015em]">
                  Tue
                </p>
                <p className="text-slate-400 dark:text-[#92adc9] text-[13px] font-bold leading-normal tracking-[0.015em]">
                  Wed
                </p>
                <p className="text-slate-400 dark:text-[#92adc9] text-[13px] font-bold leading-normal tracking-[0.015em]">
                  Thu
                </p>
                <p className="text-slate-400 dark:text-[#92adc9] text-[13px] font-bold leading-normal tracking-[0.015em]">
                  Fri
                </p>
                <p className="text-slate-400 dark:text-[#92adc9] text-[13px] font-bold leading-normal tracking-[0.015em]">
                  Sat
                </p>
                <p className="text-slate-400 dark:text-[#92adc9] text-[13px] font-bold leading-normal tracking-[0.015em]">
                  Sun
                </p>
              </div>
            </div>

            {/* Performance Score Card */}
            <div className="col-span-3 lg:col-span-1 flex flex-col gap-4 p-6 rounded-xl border border-gray-200 dark:border-[#324d67] bg-gradient-to-br from-primary/10 to-blue-500/10 dark:from-primary/20 dark:to-blue-500/20">
              <div className="flex items-center justify-between">
                <h3 className="text-slate-800 dark:text-white text-lg font-bold leading-normal">
                  My Performance
                </h3>
                <span className="material-symbols-outlined text-primary text-3xl">
                  emoji_events
                </span>
              </div>

              {performanceData ? (
                <>
                  <div className="flex flex-col items-center justify-center py-4">
                    <div className="relative w-32 h-32">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="64"
                          cy="64"
                          r="56"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="none"
                          className="text-gray-200 dark:text-gray-700"
                        />
                        <circle
                          cx="64"
                          cy="64"
                          r="56"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="none"
                          strokeDasharray={`${2 * Math.PI * 56}`}
                          strokeDashoffset={`${
                            2 * Math.PI * 56 * (1 - performanceData.score / 100)
                          }`}
                          className="text-primary transition-all duration-1000"
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-bold text-slate-800 dark:text-white">
                          {performanceData.score.toFixed(1)}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-[#92adc9]">
                          Score
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-600 dark:text-[#92adc9]">
                        Reports
                      </span>
                      <span className="font-semibold text-slate-800 dark:text-white">
                        {performanceData.breakdown.report_consistency.toFixed(
                          0
                        )}
                        %
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-600 dark:text-[#92adc9]">
                        Tasks
                      </span>
                      <span className="font-semibold text-slate-800 dark:text-white">
                        {performanceData.breakdown.task_score.toFixed(0)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-600 dark:text-[#92adc9]">
                        Attendance
                      </span>
                      <span className="font-semibold text-slate-800 dark:text-white">
                        {performanceData.breakdown.attendance_rate.toFixed(0)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-600 dark:text-[#92adc9]">
                        Achievements
                      </span>
                      <span className="font-semibold text-slate-800 dark:text-white">
                        {performanceData.breakdown.achievement_count}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if (attendanceStatus === "checked_in") {
                        router.push("/performance");
                      }
                    }}
                    disabled={attendanceStatus !== "checked_in"}
                    className={`w-full mt-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                      attendanceStatus === "checked_in"
                        ? "bg-primary text-white hover:bg-primary/90 cursor-pointer"
                        : "bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                    }`}
                  >
                    {attendanceStatus === "checked_in"
                      ? "View Details"
                      : "Check In to View"}
                  </button>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-2"></div>
                  <p className="text-sm text-slate-500 dark:text-[#92adc9]">
                    Loading performance...
                  </p>
                </div>
              )}
            </div>

            {/* Announcements Widget */}
            <div className="col-span-3 lg:col-span-1 flex flex-col gap-4 p-6 rounded-xl border border-gray-200 dark:border-[#324d67] bg-white dark:bg-[#111a22]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">
                    campaign
                  </span>
                  <h3 className="text-slate-800 dark:text-white text-lg font-bold leading-normal">
                    Announcements
                  </h3>
                </div>
                {userRole === "staff" && announcements.length > 0 && (
                  <button
                    onClick={() => router.push("/announcements")}
                    className="text-xs text-primary hover:underline"
                  >
                    View All
                  </button>
                )}
              </div>
              <div className="flex-1 overflow-y-auto space-y-3 max-h-[300px]">
                {announcements.length === 0 ? (
                  <div className="text-center py-8">
                    <span className="material-symbols-outlined text-4xl text-gray-300 dark:text-gray-600 mb-2">
                      campaign
                    </span>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      No announcements yet
                    </p>
                  </div>
                ) : (
                  announcements.slice(0, 3).map((announcement) => (
                    <div
                      key={announcement.id}
                      className="p-3 rounded-lg bg-gray-50 dark:bg-[#233648] hover:bg-gray-100 dark:hover:bg-[#324d67] transition-colors"
                    >
                      <h4 className="text-sm font-semibold text-slate-800 dark:text-white mb-1">
                        {announcement.title}
                      </h4>
                      <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                        {announcement.content}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        {new Date(announcement.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Quick Actions Card */}
            <div className="col-span-3 lg:col-span-1 flex flex-col gap-4 p-6 rounded-xl border border-gray-200 dark:border-[#324d67] bg-white dark:bg-[#111a22]">
              <h3 className="text-slate-800 dark:text-white text-lg font-bold leading-normal">
                Quick Actions
              </h3>
              <div className="flex flex-col gap-3">
                <button className="flex items-center gap-4 p-4 rounded-lg bg-gray-100 dark:bg-[#233648] hover:bg-gray-200 dark:hover:bg-[#324d67]">
                  <div className="flex items-center justify-center size-10 bg-primary/20 rounded-lg">
                    <span className="material-symbols-outlined text-primary">
                      add
                    </span>
                  </div>
                  <span className="text-slate-800 dark:text-white font-medium">
                    Add New Task
                  </span>
                </button>
                <button className="flex items-center gap-4 p-4 rounded-lg bg-gray-100 dark:bg-[#233648] hover:bg-gray-200 dark:hover:bg-[#324d67]">
                  <div className="flex items-center justify-center size-10 bg-primary/20 rounded-lg">
                    <span className="material-symbols-outlined text-primary">
                      logout
                    </span>
                  </div>
                  <span className="text-slate-800 dark:text-white font-medium">
                    Request Leave
                  </span>
                </button>
                <button className="flex items-center gap-4 p-4 rounded-lg bg-gray-100 dark:bg-[#233648] hover:bg-gray-200 dark:hover:bg-[#324d67]">
                  <div className="flex items-center justify-center size-10 bg-primary/20 rounded-lg">
                    <span className="material-symbols-outlined text-primary">
                      timer
                    </span>
                  </div>
                  <span className="text-slate-800 dark:text-white font-medium">
                    Log Time
                  </span>
                </button>
                <button className="flex items-center gap-4 p-4 rounded-lg bg-gray-100 dark:bg-[#233648] hover:bg-gray-200 dark:hover:bg-[#324d67]">
                  <div className="flex items-center justify-center size-10 bg-primary/20 rounded-lg">
                    <span className="material-symbols-outlined text-primary">
                      calendar_month
                    </span>
                  </div>
                  <span className="text-slate-800 dark:text-white font-medium">
                    View Calendar
                  </span>
                </button>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
