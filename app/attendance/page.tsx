"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileDropdown from "@/components/ProfileDropdown";

interface AttendanceDay {
  date: string;
  status: string;
  check_in_time: string | null;
  check_out_time: string | null;
  total_work_time_minutes: number | null;
  is_late: boolean;
  is_late_checkout: boolean;
  missed_checkout: boolean;
}

export default function AttendancePage() {
  const router = useRouter();
  const [userName, setUserName] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("");
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [attendanceStatus, setAttendanceStatus] = useState<
    "not_checked_in" | "checked_in" | "checked_out"
  >("not_checked_in");
  const [checkInTime, setCheckInTime] = useState<string | null>(null);
  const [checkOutTime, setCheckOutTime] = useState<string | null>(null);
  const [totalWorkTime, setTotalWorkTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState<string>("0h 0m");
  const [attendanceHistory, setAttendanceHistory] = useState<AttendanceDay[]>(
    []
  );
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [currentPage, setCurrentPage] = useState(1);
  const [isMounted, setIsMounted] = useState(false);
  const itemsPerPage = 10;

  // Ensure client-side rendering for time display
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch attendance status and history
  useEffect(() => {
    const name = localStorage.getItem("userName");
    const email = localStorage.getItem("userEmail");
    const role = localStorage.getItem("userRole");
    const avatar = localStorage.getItem("userAvatar") || "";
    if (name) setUserName(name);
    if (email) setUserEmail(email);
    if (role) setUserRole(role.toLowerCase());
    if (avatar) setAvatarUrl(avatar);

    fetchAttendanceStatus();
    fetchAttendanceHistory();
  }, []);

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

  const fetchAttendanceStatus = async () => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        router.push("/");
        return;
      }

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

        setTotalWorkTime(data.total_work_time_minutes);
      }
    } catch (error) {
      console.error("Failed to fetch attendance status:", error);
    }
  };

  const fetchAttendanceHistory = async () => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) return;

      const response = await fetch("/api/attendance/history", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setAttendanceHistory(data.days || []);
      }
    } catch (error) {
      console.error("Failed to fetch attendance history:", error);
    }
  };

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
        alert(data.error || data.detail || "Failed to check in");
        return;
      }

      // Success - update local state
      const time = new Date(data.check_in_at).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });

      setAttendanceStatus("checked_in");
      setCheckInTime(time);

      // Refresh data
      await fetchAttendanceHistory();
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

      // Success - update local state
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
        setTotalWorkTime(diffMins);
      }

      // Refresh data
      await fetchAttendanceHistory();
    } catch (error: any) {
      console.error("Check-out error:", error);
      alert(error.message || "Failed to check out. Please try again.");
    } finally {
      setIsCheckingOut(false);
    }
  };

  const formatTime = (isoString: string | null) => {
    if (!isoString) return "--:--";
    return new Date(isoString).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatMinutesToHours = (minutes: number | null) => {
    if (!minutes) return "0.0 hrs";
    const hours = (minutes / 60).toFixed(1);
    return `${hours} hrs`;
  };

  const getStatusBadge = (day: AttendanceDay) => {
    // Determine actual status based on check-in/check-out data
    let actualStatus = day.status;
    let badgeColor = "";
    let badgeText = "";
    let dotColor = "";

    if (day.check_in_time && day.check_out_time) {
      // Completed - Both check in and out
      badgeColor =
        "bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-300";
      badgeText = "Present";
      dotColor = "bg-green-500";
    } else if (day.check_in_time && !day.check_out_time) {
      // Incomplete - Checked in but not out
      badgeColor =
        "bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-300";
      badgeText = "Incomplete";
      dotColor = "bg-orange-500";
    } else if (!day.check_in_time && !day.check_out_time) {
      // Missed - No check in at all
      badgeColor =
        "bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-300";
      badgeText = "Missed";
      dotColor = "bg-red-500";
    } else {
      // Fallback for any other case
      badgeColor =
        "bg-gray-100 dark:bg-gray-500/20 text-gray-600 dark:text-gray-300";
      badgeText = "Unknown";
      dotColor = "bg-gray-500";
    }

    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${badgeColor}`}
      >
        <span className={`size-1.5 rounded-full ${dotColor}`}></span>
        {badgeText}
      </span>
    );
  };

  // Calculate weekly stats from history
  const weeklyStats = attendanceHistory
    .filter((day) => {
      const dayDate = new Date(day.date);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return dayDate >= weekAgo;
    })
    .reduce(
      (acc, day) => {
        if (day.status !== "missed") acc.daysPresent++;
        if (day.total_work_time_minutes)
          acc.totalMinutes += day.total_work_time_minutes;
        // You could add logic for "late" based on check_in_time
        return acc;
      },
      { daysPresent: 0, totalMinutes: 0, daysLate: 0 }
    );

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col">
      <div className="layout-container flex h-full grow flex-col">
        <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-gray-200 dark:border-b-[#233648] px-4 sm:px-6 lg:px-10 py-3 bg-white dark:bg-[#192633]">
          <div className="flex items-center gap-4 text-black dark:text-white">
            <div className="text-primary size-7">
              <svg
                fill="none"
                viewBox="0 0 48 48"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  clipRule="evenodd"
                  d="M39.475 21.6262C40.358 21.4363 40.6863 21.5589 40.7581 21.5934C40.7876 21.655 40.8547 21.857 40.8082 22.3336C40.7408 23.0255 40.4502 24.0046 39.8572 25.2301C38.6799 27.6631 36.5085 30.6631 33.5858 33.5858C30.6631 36.5085 27.6632 38.6799 25.2301 39.8572C24.0046 40.4502 23.0255 40.7407 22.3336 40.8082C21.8571 40.8547 21.6551 40.7875 21.5934 40.7581C21.5589 40.6863 21.4363 40.358 21.6262 39.475C21.8562 38.4054 22.4689 36.9657 23.5038 35.2817C24.7575 33.2417 26.5497 30.9744 28.7621 28.762C30.9744 26.5497 33.2417 24.7574 35.2817 23.5037C36.9657 22.4689 38.4054 21.8562 39.475 21.6262ZM4.41189 29.2403L18.7597 43.5881C19.8813 44.7097 21.4027 44.9179 22.7217 44.7893C24.0585 44.659 25.5148 44.1631 26.9723 43.4579C29.9052 42.0387 33.2618 39.5667 36.4142 36.4142C39.5667 33.2618 42.0387 29.9052 43.4579 26.9723C44.1631 25.5148 44.659 24.0585 44.7893 22.7217C44.9179 21.4027 44.7097 19.8813 43.5881 18.7597L29.2403 4.41187C27.8527 3.02428 25.8765 3.02573 24.2861 3.36776C22.6081 3.72863 20.7334 4.58419 18.8396 5.74801C16.4978 7.18716 13.9881 9.18353 11.5858 11.5858C9.18354 13.988 7.18717 16.4978 5.74802 18.8396C4.58421 20.7334 3.72865 22.6081 3.36778 24.2861C3.02574 25.8765 3.02429 27.8527 4.41189 29.2403Z"
                  fill="currentColor"
                  fillRule="evenodd"
                ></path>
              </svg>
            </div>
            <h2 className="text-black dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">
              Smart Staff Management
            </h2>
          </div>
          <div className="flex flex-1 justify-end gap-4 items-center">
            <button className="flex max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg size-10 bg-gray-100 dark:bg-[#233648] text-gray-600 dark:text-white text-sm font-bold leading-normal tracking-[0.015em] min-w-0">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <ProfileDropdown
              userName={userName}
              userEmail={userEmail}
              userRole={userRole}
              avatarUrl={avatarUrl}
            />
          </div>
        </header>

        <main className="flex flex-1 justify-center py-5 lg:py-10 px-4 sm:px-6 lg:px-8">
          <div className="layout-content-container flex flex-col w-full max-w-7xl">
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

            <div className="flex flex-wrap justify-between gap-4 p-4">
              <div className="flex min-w-72 flex-col gap-2">
                <p className="text-gray-900 dark:text-white text-4xl font-black leading-tight tracking-[-0.033em]">
                  Attendance Management
                </p>
                <p className="text-gray-500 dark:text-[#92adc9] text-base font-normal leading-normal">
                  Check in, check out, and view your attendance history.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-4">
              <div className="lg:col-span-1 flex flex-col gap-6">
                <div className="p-4 @container bg-white dark:bg-[#192633] rounded-xl shadow-sm">
                  <div className="flex flex-col items-center text-center justify-start rounded-lg">
                    <div
                      className="w-full bg-center bg-no-repeat aspect-[16/7] bg-cover rounded-lg"
                      data-alt="Abstract gradient banner"
                      style={{
                        backgroundImage:
                          'url("https://lh3.googleusercontent.com/aida-public/AB6AXuAzNgpAEggevz3ZILdARGb9fioPKWflJBNRnwBSanxcaJFScMv8m_mO9sYypdqp6lfWbIUu2clOWxq5bbRHEDbUjSx_1gC9O7E6Q6mthP7XIV0NYm-JgzIpwVBDu3gjWZgVrEzH34zZbDQzsZGHyI4IQzOS4czPc9_sSjSKrhP4ay7jFJZBUL4ycy1n7CedplW6jcvM7pYU3wJFLjivq346iqrn3YnSp8OJq1fKmEFOtyOMh0nUv50w3bhHL8Z7NHufj23KAe8OMlur")',
                      }}
                    ></div>
                    <div className="flex w-full flex-col items-center justify-center gap-2 py-4 px-4 -mt-10">
                      <p className="text-gray-400 dark:text-[#92adc9] text-sm font-normal leading-normal">
                        {isMounted
                          ? currentTime.toLocaleDateString("en-US", {
                              weekday: "long",
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })
                          : "Loading..."}
                      </p>
                      <p className="text-gray-900 dark:text-white text-3xl font-bold leading-tight tracking-[-0.015em]">
                        {isMounted
                          ? currentTime.toLocaleTimeString("en-US", {
                              hour: "2-digit",
                              minute: "2-digit",
                              second: "2-digit",
                            })
                          : "--:--:--"}
                      </p>
                      <div
                        className={`mt-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${
                          attendanceStatus === "checked_out"
                            ? "bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-300"
                            : attendanceStatus === "checked_in"
                            ? "bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-300"
                            : "bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-300"
                        }`}
                      >
                        <span
                          className={`size-2 rounded-full ${
                            attendanceStatus === "checked_in"
                              ? "bg-green-500 animate-pulse"
                              : attendanceStatus === "checked_out"
                              ? "bg-purple-500"
                              : "bg-orange-500"
                          }`}
                        ></span>
                        {attendanceStatus === "checked_out"
                          ? "Attendance Complete for Today"
                          : attendanceStatus === "checked_in"
                          ? "You are currently Checked In"
                          : "You haven't Checked In today"}
                      </div>
                      {attendanceStatus === "checked_in" && checkInTime && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          Checked in at {checkInTime} • Working for{" "}
                          {elapsedTime}
                        </p>
                      )}
                      {attendanceStatus === "checked_out" &&
                        checkInTime &&
                        checkOutTime &&
                        totalWorkTime && (
                          <div className="text-sm text-gray-500 dark:text-gray-400 mt-1 space-y-1">
                            <p>
                              In: {checkInTime} • Out: {checkOutTime}
                            </p>
                            <p className="font-semibold text-primary">
                              Total: {Math.floor(totalWorkTime / 60)}h{" "}
                              {totalWorkTime % 60}m
                            </p>
                          </div>
                        )}
                    </div>
                    <div className="w-full flex px-4 pb-4 justify-center mt-4">
                      {attendanceStatus === "checked_out" ? (
                        <div className="flex flex-col items-center gap-2 w-full">
                          <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
                            <span className="material-symbols-outlined">
                              task_alt
                            </span>
                            <span className="text-sm font-semibold">
                              Attendance Completed
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                            You've successfully completed your attendance for
                            today
                          </p>
                        </div>
                      ) : attendanceStatus === "checked_in" ? (
                        <button
                          onClick={handleCheckOut}
                          disabled={isCheckingOut}
                          className="flex w-full min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-5 bg-orange-600 hover:bg-orange-700 text-white text-base font-bold leading-normal tracking-[0.015em] gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isCheckingOut ? (
                            <>
                              <div className="size-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              <span className="truncate">Checking Out...</span>
                            </>
                          ) : (
                            <>
                              <span className="material-symbols-outlined">
                                logout
                              </span>
                              <span className="truncate">Check Out Now</span>
                            </>
                          )}
                        </button>
                      ) : (
                        <button
                          onClick={handleCheckIn}
                          disabled={isCheckingIn}
                          className="flex w-full min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-5 bg-primary hover:bg-primary/90 text-white text-base font-bold leading-normal tracking-[0.015em] gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isCheckingIn ? (
                            <>
                              <div className="size-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              <span className="truncate">Checking In...</span>
                            </>
                          ) : (
                            <>
                              <span className="material-symbols-outlined">
                                login
                              </span>
                              <span className="truncate">Check In Now</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-white dark:bg-[#192633] rounded-xl shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                    Weekly Summary
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-sm">
                      <p className="text-gray-500 dark:text-gray-400">
                        Total Hours This Week
                      </p>
                      <p className="font-semibold text-gray-800 dark:text-gray-200">
                        {formatMinutesToHours(weeklyStats.totalMinutes)} / 40
                        hrs
                      </p>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <p className="text-gray-500 dark:text-gray-400">
                        Days Present
                      </p>
                      <p className="font-semibold text-gray-800 dark:text-gray-200">
                        {weeklyStats.daysPresent} / 5
                      </p>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <p className="text-gray-500 dark:text-gray-400">
                        Days Late
                      </p>
                      <p className="font-semibold text-gray-800 dark:text-gray-200">
                        {weeklyStats.daysLate}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2 flex flex-col gap-6">
                <div className="bg-white dark:bg-[#192633] rounded-xl shadow-sm overflow-hidden">
                  <h2 className="text-gray-900 dark:text-white text-[22px] font-bold leading-tight tracking-[-0.015em] px-6 pb-3 pt-5 border-b border-gray-200 dark:border-gray-700">
                    Attendance History
                  </h2>
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                          <span className="material-symbols-outlined text-gray-400">
                            search
                          </span>
                        </div>
                        <input
                          className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-200 pl-10 focus:ring-primary focus:border-primary"
                          placeholder="Search by date..."
                          type="text"
                        />
                      </div>
                      <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                          <span className="material-symbols-outlined text-gray-400">
                            calendar_today
                          </span>
                        </div>
                        <input
                          className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-200 pl-10 focus:ring-primary focus:border-primary"
                          placeholder="Select Date Range"
                          type="text"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
                      <thead className="bg-gray-50 dark:bg-gray-800 text-xs uppercase text-gray-700 dark:text-gray-400">
                        <tr>
                          <th className="px-6 py-3" scope="col">
                            Date
                          </th>
                          <th className="px-6 py-3" scope="col">
                            Check In
                          </th>
                          <th className="px-6 py-3" scope="col">
                            Check Out
                          </th>
                          <th className="px-6 py-3" scope="col">
                            Hours
                          </th>
                          <th className="px-6 py-3" scope="col">
                            Status
                          </th>
                          <th className="px-6 py-3" scope="col">
                            Warnings
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {attendanceHistory.length === 0 ? (
                          <tr>
                            <td
                              colSpan={6}
                              className="px-6 py-8 text-center text-gray-500 dark:text-gray-400"
                            >
                              No attendance records found
                            </td>
                          </tr>
                        ) : (
                          attendanceHistory
                            .filter((day) => {
                              const dayDate = new Date(day.date);
                              const today = new Date();
                              today.setHours(23, 59, 59, 999); // End of today
                              return dayDate <= today;
                            })
                            .slice(
                              (currentPage - 1) * itemsPerPage,
                              currentPage * itemsPerPage
                            )
                            .map((day) => (
                              <tr
                                key={day.date}
                                className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                              >
                                <td className="whitespace-nowrap px-6 py-4 font-medium text-gray-900 dark:text-white">
                                  {formatDate(day.date)}
                                </td>
                                <td className="px-6 py-4">
                                  {formatTime(day.check_in_time)}
                                </td>
                                <td className="px-6 py-4">
                                  {formatTime(day.check_out_time)}
                                </td>
                                <td className="px-6 py-4">
                                  {formatMinutesToHours(
                                    day.total_work_time_minutes
                                  )}
                                </td>
                                <td className="px-6 py-4">
                                  {getStatusBadge(day)}
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex flex-col gap-1">
                                    {day.is_late && (
                                      <span className="inline-flex items-center gap-1 text-xs font-medium text-orange-600 dark:text-orange-400">
                                        <span className="material-symbols-outlined text-sm">
                                          schedule
                                        </span>
                                        Late Check-in
                                      </span>
                                    )}
                                    {day.is_late_checkout && (
                                      <span className="inline-flex items-center gap-1 text-xs font-medium text-yellow-600 dark:text-yellow-400">
                                        <span className="material-symbols-outlined text-sm">
                                          logout
                                        </span>
                                        Late Checkout
                                      </span>
                                    )}
                                    {day.missed_checkout && (
                                      <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400">
                                        <span className="material-symbols-outlined text-sm">
                                          error
                                        </span>
                                        Missed Checkout
                                      </span>
                                    )}
                                    {!day.is_late &&
                                      !day.is_late_checkout &&
                                      !day.missed_checkout &&
                                      day.check_in_time && (
                                        <span className="text-xs text-gray-400 dark:text-gray-500">
                                          -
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

                  <div className="flex items-center justify-between p-4">
                    <span className="text-sm text-gray-700 dark:text-gray-400">
                      Showing{" "}
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {(currentPage - 1) * itemsPerPage + 1}
                      </span>{" "}
                      to{" "}
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {Math.min(
                          currentPage * itemsPerPage,
                          attendanceHistory.filter((day) => {
                            const dayDate = new Date(day.date);
                            const today = new Date();
                            today.setHours(23, 59, 59, 999);
                            return dayDate <= today;
                          }).length
                        )}
                      </span>{" "}
                      of{" "}
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {
                          attendanceHistory.filter((day) => {
                            const dayDate = new Date(day.date);
                            const today = new Date();
                            today.setHours(23, 59, 59, 999);
                            return dayDate <= today;
                          }).length
                        }
                      </span>{" "}
                      Entries
                    </span>
                    <div className="inline-flex -space-x-px rounded-md text-sm">
                      <button
                        onClick={() => setCurrentPage(currentPage - 1)}
                        className="flex h-8 items-center justify-center rounded-l-lg border border-gray-300 bg-white px-3 leading-tight text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={currentPage === 1}
                      >
                        Prev
                      </button>
                      <button
                        onClick={() => setCurrentPage(currentPage + 1)}
                        className="flex h-8 items-center justify-center border border-gray-300 bg-white px-3 leading-tight text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={
                          currentPage * itemsPerPage >=
                          attendanceHistory.filter((day) => {
                            const dayDate = new Date(day.date);
                            const today = new Date();
                            today.setHours(23, 59, 59, 999);
                            return dayDate <= today;
                          }).length
                        }
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
