"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const router = useRouter();
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [checkInTime, setCheckInTime] = useState<string | null>(null);
  const [showCheckOutReminder, setShowCheckOutReminder] = useState(false);
  const [userName, setUserName] = useState("Alex Doe");

  useEffect(() => {
    // Get user info from localStorage
    const name = localStorage.getItem("userName");
    if (name) setUserName(name);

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

          const checkedIn = data.status === "checked_in";
          setIsCheckedIn(checkedIn);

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

          // Check if it's end of day (after 5 PM) and user hasn't checked out
          if (checkedIn) {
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

    fetchAttendanceStatus();

    // Check every 5 minutes
    const interval = setInterval(fetchAttendanceStatus, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  const handleCheckIn = async () => {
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
        alert(data.error || "Failed to check in");
        return;
      }

      // Success - update UI
      const time = new Date(data.check_in_at).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });

      setIsCheckedIn(true);
      setCheckInTime(time);
    } catch (error: any) {
      console.error("Check-in error:", error);
      alert("Failed to check in. Please try again.");
    }
  };

  const handleCheckOut = () => {
    setShowCheckOutReminder(false);
    // Navigate to attendance page to check out
    router.push("/attendance");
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
              <div className="mb-2 p-3 rounded-lg bg-gradient-to-r from-primary/10 to-transparent border-l-4 border-primary">
                <div className="flex items-center gap-2">
                  <div
                    className={`size-2 rounded-full animate-pulse ${
                      isCheckedIn ? "bg-green-500" : "bg-orange-500"
                    }`}
                  ></div>
                  <p className="text-xs font-semibold text-slate-700 dark:text-white">
                    {isCheckedIn ? "Checked In" : "Not Checked In"}
                  </p>
                </div>
                {isCheckedIn && checkInTime && (
                  <p className="text-xs text-slate-500 dark:text-[#92adc9] mt-1">
                    Since {checkInTime}
                  </p>
                )}
              </div>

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
                <span
                  className="material-symbols-outlined text-2xl"
                  style={{ fontVariationSettings: "'FILL' 0" }}
                >
                  schedule
                </span>
                <p className="text-sm font-medium leading-normal">Attendance</p>
              </div>
              <div className="flex items-center gap-3 px-3 py-2 text-slate-500 dark:text-[#92adc9] hover:bg-gray-100 dark:hover:bg-gray-800/50 rounded-lg cursor-pointer">
                <span
                  className="material-symbols-outlined text-2xl"
                  style={{ fontVariationSettings: "'FILL' 0" }}
                >
                  group
                </span>
                <p className="text-sm font-medium leading-normal">Staff</p>
              </div>
              <div className="flex items-center gap-3 px-3 py-2 text-slate-500 dark:text-[#92adc9] hover:bg-gray-100 dark:hover:bg-gray-800/50 rounded-lg cursor-pointer">
                <span
                  className="material-symbols-outlined text-2xl"
                  style={{ fontVariationSettings: "'FILL' 0" }}
                >
                  task_alt
                </span>
                <p className="text-sm font-medium leading-normal">Tasks</p>
              </div>
              <div className="flex items-center gap-3 px-3 py-2 text-slate-500 dark:text-[#92adc9] hover:bg-gray-100 dark:hover:bg-gray-800/50 rounded-lg cursor-pointer">
                <span
                  className="material-symbols-outlined text-2xl"
                  style={{ fontVariationSettings: "'FILL' 0" }}
                >
                  assessment
                </span>
                <p className="text-sm font-medium leading-normal">Reports</p>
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
            <div
              className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10"
              data-alt="Avatar of Alex Doe"
              style={{
                backgroundImage:
                  'url("https://lh3.googleusercontent.com/aida-public/AB6AXuAAB6nTYZsoTCPPl4pf96SDrFtBygqKoUVXFU2n4VXfB8nWqE5cxLmE5-UdNiGXlP5NII5BedzcBnGRYyofnBsZSrdmHZrn-Sj1PFBD_H9O44vQ8e1bIMltZuMfmGbOa_M5FzU-REVX61JTw5Sv49GvFoc-gXOuy5ifv_NbBY38jgRNJSyNAhbdccXGDtmM7XGmLJaZGQxBj_KlGqrh0ADHvUms7-32manu2PKVDVifY7x-XhKA2qa7vzS8W5ZBBmWQ9MMjHfgteeaO")',
              }}
            ></div>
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

          {/* Check-in Status Banner */}
          {!isCheckedIn && (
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
                className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-primary hover:bg-primary/90 rounded-lg transition-colors"
              >
                <span className="material-symbols-outlined text-xl">login</span>
                Check In Now
              </button>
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
                    isCheckedIn ? "bg-green-500/20" : "bg-orange-500/20"
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-2xl ${
                      isCheckedIn
                        ? "text-green-600 dark:text-green-400"
                        : "text-orange-600 dark:text-orange-400"
                    }`}
                  >
                    {isCheckedIn ? "check_circle" : "cancel"}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-[#92adc9]">
                    Status
                  </p>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">
                    {isCheckedIn ? "Checked In" : "Not Checked In"}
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
                    Check-in Time
                  </p>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">
                    {isCheckedIn && checkInTime ? checkInTime : "--:--"}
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
                    Hours Today
                  </p>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">
                    {isCheckedIn ? "0.0 hrs" : "0.0 hrs"}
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
                  78%
                </p>
                <div className="flex gap-1 items-center">
                  <span className="material-symbols-outlined text-green-500 text-lg">
                    arrow_upward
                  </span>
                  <p className="text-green-500 text-base font-medium leading-normal">
                    +5%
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

            {/* Upcoming Tasks Card */}
            <div className="col-span-3 flex flex-col gap-4 p-6 rounded-xl border border-gray-200 dark:border-[#324d67] bg-white dark:bg-[#111a22]">
              <h3 className="text-slate-800 dark:text-white text-lg font-bold leading-normal">
                Upcoming Tasks
              </h3>
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-4 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <div
                    className="size-3 rounded-full bg-orange-400"
                    data-alt="High priority indicator"
                  ></div>
                  <p className="text-slate-800 dark:text-white font-medium truncate">
                    Finalize Q3 financial report
                  </p>
                  <p className="text-slate-500 dark:text-[#92adc9] text-sm">
                    Due: Oct 28
                  </p>
                  <div className="flex -space-x-2">
                    <div
                      className="size-8 rounded-full bg-cover bg-center border-2 border-white dark:border-[#111a22]"
                      data-alt="Avatar of team member 1"
                      style={{
                        backgroundImage:
                          "url('https://lh3.googleusercontent.com/aida-public/AB6AXuD2M2hnhcWVAf9Ft3MQJFJarmSicsxqprIk4qpRyGlCrMDcffmCUfhO6G1pIX_LD1HJ9dkxpy5hbCRf_qYl6rsA_upZTFNr5GwhfG-rN0UbYBoe1YhADE-q3HIBRD8QKmiJzboW5TZFrFPoIY8WvbN0uDz-C1IKirQFFZcMWdxZzeWPybOW2uKV5AwLYFgZmI3LnznDk33xS9V354JjzClxRJaoKoWwAMaisTCufbjrKz5nmotsS6m03ddwMPSZa8QybhZzZEF3Z0Fl')",
                      }}
                    ></div>
                    <div
                      className="size-8 rounded-full bg-cover bg-center border-2 border-white dark:border-[#111a22]"
                      data-alt="Avatar of team member 2"
                      style={{
                        backgroundImage:
                          "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDSW4XHCsQMII6V2xfyME2CNvRsS3MMjjP7sbvPnOh_kLPCCVvZt-trdh2NgtUr7pxI3GtyO7u1Sd_W0u17b86BfOl9RNqG5Xsjadvn2AtLvScLilnnkfgjXaff5PYiI0THqCxKxY_uWFW9bx0RTOcEY5Es5HhOFJmMoK1270aWx0dO_WOarTW3M1DMBaJl9SfodVcNdhVkve7ob2ojnr-ihr_7Qldt_tck3m5q5RM1SZj0jsZB-ypC_fQTzsS4APC-EPhew6F5qsQ9')",
                      }}
                    ></div>
                  </div>
                </div>
                <div className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-4 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <div
                    className="size-3 rounded-full bg-green-500"
                    data-alt="Medium priority indicator"
                  ></div>
                  <p className="text-slate-800 dark:text-white font-medium truncate">
                    Onboard new marketing intern
                  </p>
                  <p className="text-slate-500 dark:text-[#92adc9] text-sm">
                    Due: Oct 30
                  </p>
                  <div className="flex -space-x-2">
                    <div
                      className="size-8 rounded-full bg-cover bg-center border-2 border-white dark:border-[#111a22]"
                      data-alt="Avatar of team member 1"
                      style={{
                        backgroundImage:
                          "url('https://lh3.googleusercontent.com/aida-public/AB6AXuB7Fbr0gzB3R8PiN-EqmZplkbx9-ZQGoFjx8jJN3VrBcPqJlou7SqMtEgaSZTE8klT5RPfQa7QduhsJiUhJe4Aoe-HQgQcDcDHM8Foxqk_2gPSS2Z5_LT18PSER5ddKbT-4vx6k5MW0DhmR3YoJ31EOZAq6yb9Vm5mJZ4Bymz3psrMKp15Bq2UbthbH-h3Q9aR8udpK0eR38q3NTHa3FxUh8_fwjf5tNM7bMlFgsldJZJYO9N5SQpZM9jYR4cKbQYTuCxAcTBHyUtjm')",
                      }}
                    ></div>
                  </div>
                </div>
                <div className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-4 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <div
                    className="size-3 rounded-full bg-orange-400"
                    data-alt="High priority indicator"
                  ></div>
                  <p className="text-slate-800 dark:text-white font-medium truncate">
                    Prepare presentation for client meeting
                  </p>
                  <p className="text-slate-500 dark:text-[#92adc9] text-sm">
                    Due: Nov 02
                  </p>
                  <div className="flex -space-x-2">
                    <div
                      className="size-8 rounded-full bg-cover bg-center border-2 border-white dark:border-[#111a22]"
                      data-alt="Avatar of team member 1"
                      style={{
                        backgroundImage:
                          "url('https://lh3.googleusercontent.com/aida-public/AB6AXuC6Cl0ezI6bImlj2eymGzuR_pOW_ZKbi9D6qvJyufNv0Hgbq6WovyXub-W_wze3dlKVU3powCTcwWYOmfmVRMfjU-WXJ1sXzhGnO386GWRuEsKFTyGftndt9uaJknMuXbxGpI7TkNheTrjwyJJidQngx_VQqEZ5F9_RqUmLDATFKBVqKQCf3GCXwiSWnYkxeYf6YSjAt2Tf1Lq0tTC0AwiBj5oKWlenVRtbplqCKfDuwrdUTYGtXfDs_6WLGAABW5vMdaIsU-1DaUtM')",
                      }}
                    ></div>
                    <div
                      className="size-8 rounded-full bg-cover bg-center border-2 border-white dark:border-[#111a22]"
                      data-alt="Avatar of team member 2"
                      style={{
                        backgroundImage:
                          "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDG8RFWDlesXctojsMFe7QgpwJgYVdzvAO-sHIl8bkSW70emvjK6bGbPEvm5rdeEUtZaEdHQod4CWRKEr29rtZs7nl5_PRHEPgF_ktnv_M8mBEdJ5cyHjGGLG1ixgWpOjTRnz8bp8D-X3oo9P_ehwSLWOYCfNT497RJjJcxmMdBvH5vrRrcKcf4gA76Oho1fffVsYnlxnyQPJsrFfiwbTrcgHqLjSK9SfCFIIooCfTh2ZmIF29H1gH0EHQGlt4gCq1BedMZlI1yrMDD')",
                      }}
                    ></div>
                    <div
                      className="size-8 rounded-full bg-cover bg-center border-2 border-white dark:border-[#111a22]"
                      data-alt="Avatar of team member 3"
                      style={{
                        backgroundImage:
                          "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCy6adsfJbz2-IwbRQwwSanK0_-yR2Sn4Z9V5dRLqZUJC1CGFWv00FexaYriFZRI6iywcHttC7JFSUIlNDIs7aa_Kkcpq39kD7vOi411Iwkn2MYhW5DnnnYw_2N4X5pSkDXg6Hnv44x1Ixwnt82Vcs_unBwLh5IjZ9H5JNxRmPTeXK1upx6q7GMRZgSlLDOKuU4Z1w46RbZ0488GDiue4r6zZFekcRSFT8hTqtEUT5rGYoUUXwT86S4TaVGGN5EwRqzCpH8FneHKGfn')",
                      }}
                    ></div>
                  </div>
                </div>
                <div className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-4 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <div
                    className="size-3 rounded-full bg-gray-400"
                    data-alt="Low priority indicator"
                  ></div>
                  <p className="text-slate-800 dark:text-white font-medium truncate">
                    Update software licenses
                  </p>
                  <p className="text-slate-500 dark:text-[#92adc9] text-sm">
                    Due: Nov 15
                  </p>
                  <div className="flex -space-x-2">
                    <div
                      className="size-8 rounded-full bg-cover bg-center border-2 border-white dark:border-[#111a22]"
                      data-alt="Avatar of team member 1"
                      style={{
                        backgroundImage:
                          "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDK8YMgm5KYCUS3fERFETV-UW1IUQ3fwo-D3OvfQWXAAFz-X70vodXBJ4UnZteviNiFZKl8Yuxnyjyj_dDxsTUlyCrApYVdN5IkXitO4brCl-0zs1-_jykMRURuQaur_OjL5XJELRNziqI2h4X2yvHAniBe-6CUdA3871Hn9ejfayzUFMcdJ4Ikpbmb_r1Ezd4Ilcl63U6z4zutWoQJ7_SvsryzPMJfoiuEcl4dGANHHAmEoyeBlIUEC3tNkS63gzQbF9VHRUPyXN2N')",
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
