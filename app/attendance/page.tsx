"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface AttendanceDay {
  date: string;
  status: string;
  check_in_time: string | null;
  check_out_time: string | null;
  total_work_time_minutes: number | null;
}

export default function AttendancePage() {
  const router = useRouter();
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [checkInTime, setCheckInTime] = useState<string | null>(null);
  const [checkOutTime, setCheckOutTime] = useState<string | null>(null);
  const [totalWorkTime, setTotalWorkTime] = useState<number | null>(null);
  const [attendanceHistory, setAttendanceHistory] = useState<AttendanceDay[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch attendance status and history
  useEffect(() => {
    fetchAttendanceStatus();
    fetchAttendanceHistory();
  }, []);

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
        setIsCheckedIn(data.status === "checked_in");
        setCheckInTime(data.check_in_time);
        setCheckOutTime(data.check_out_time);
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
    setIsLoading(true);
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
        alert(data.error || "Failed to check in");
        return;
      }

      // Refresh status
      await fetchAttendanceStatus();
      await fetchAttendanceHistory();
    } catch (error: any) {
      console.error("Check-in error:", error);
      alert("Failed to check in. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setIsLoading(true);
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
        alert(data.error || "Failed to check out");
        return;
      }

      // Refresh status
      await fetchAttendanceStatus();
      await fetchAttendanceHistory();
    } catch (error: any) {
      console.error("Check-out error:", error);
      alert("Failed to check out. Please try again.");
    } finally {
      setIsLoading(false);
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

  const getStatusBadge = (status: string) => {
    const badges: { [key: string]: { color: string; text: string } } = {
      checked_in: {
        color:
          "bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-300",
        text: "Checked In",
      },
      checked_out: {
        color:
          "bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300",
        text: "Completed",
      },
      missed: {
        color: "bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-300",
        text: "Missed",
      },
      not_checked_in: {
        color:
          "bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-300",
        text: "Not Checked In",
      },
    };

    const badge = badges[status] || badges["missed"];
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${badge.color}`}
      >
        <span
          className={`size-1.5 rounded-full ${
            status === "checked_in"
              ? "bg-green-500 animate-pulse"
              : status === "checked_out"
              ? "bg-blue-500"
              : "bg-red-500"
          }`}
        ></span>
        {badge.text}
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
            <div
              className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10"
              data-alt="User avatar placeholder"
              style={{
                backgroundImage:
                  'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDZ1meLE_AnvgwomUnNJCmzUwEjs7sBGO186gZZKAqY4RICSjqc7NwAQmrbcPqmkBf_M4UW8vYzPAOP7xiPeJ2HrZTWsfCRdG_tUaAS6uRcDLqyJuATesYeFbDVJGC-v3s_rSrw5DKmi-kqUPREX654zGgjSJMZpccZzNQjZ69BdAEzMhu6d3LFUQQXBDRyhJXHLxcb-qLtTzBFX6_rPceGuqyT3CJHu8D-ehrnpIAgVOg9U7pebQJ_k_B1zzGx8cmi4g4sNU_QSPgC")',
              }}
            ></div>
          </div>
        </header>

        <main className="flex flex-1 justify-center py-5 lg:py-10 px-4 sm:px-6 lg:px-8">
          <div className="layout-content-container flex flex-col w-full max-w-7xl">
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
                        {currentTime.toLocaleDateString("en-US", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                      <p className="text-gray-900 dark:text-white text-3xl font-bold leading-tight tracking-[-0.015em]">
                        {currentTime.toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                        })}
                      </p>
                      <div
                        className={`mt-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${
                          isCheckedIn
                            ? "bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-300"
                            : "bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-300"
                        }`}
                      >
                        <span
                          className={`size-2 rounded-full ${
                            isCheckedIn
                              ? "bg-green-500 animate-pulse"
                              : "bg-orange-500"
                          }`}
                        ></span>
                        {isCheckedIn
                          ? "You are currently Checked In"
                          : "You are currently Checked Out"}
                      </div>
                      {isCheckedIn && checkInTime && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          Checked in at {formatTime(checkInTime)}
                        </p>
                      )}
                    </div>
                    <div className="w-full flex px-4 pb-4 justify-center mt-4">
                      {isCheckedIn ? (
                        <button
                          onClick={handleCheckOut}
                          disabled={isLoading}
                          className="flex w-full min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-5 bg-red-600 hover:bg-red-700 text-white text-base font-bold leading-normal tracking-[0.015em] gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <span className="material-symbols-outlined">
                            logout
                          </span>
                          <span className="truncate">
                            {isLoading ? "Processing..." : "Check Out Now"}
                          </span>
                        </button>
                      ) : (
                        <button
                          onClick={handleCheckIn}
                          disabled={isLoading}
                          className="flex w-full min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-5 bg-primary hover:bg-primary/90 text-white text-base font-bold leading-normal tracking-[0.015em] gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <span className="material-symbols-outlined">
                            login
                          </span>
                          <span className="truncate">
                            {isLoading ? "Processing..." : "Check In Now"}
                          </span>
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
                        </tr>
                      </thead>
                      <tbody>
                        {attendanceHistory.length === 0 ? (
                          <tr>
                            <td
                              colSpan={5}
                              className="px-6 py-8 text-center text-gray-500 dark:text-gray-400"
                            >
                              No attendance records found
                            </td>
                          </tr>
                        ) : (
                          attendanceHistory.slice(0, 10).map((day) => (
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
                                {getStatusBadge(day.status)}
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
                        1
                      </span>{" "}
                      to{" "}
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {Math.min(10, attendanceHistory.length)}
                      </span>{" "}
                      of{" "}
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {attendanceHistory.length}
                      </span>{" "}
                      Entries
                    </span>
                    <div className="inline-flex -space-x-px rounded-md text-sm">
                      <button
                        className="flex h-8 items-center justify-center rounded-l-lg border border-gray-300 bg-white px-3 leading-tight text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled
                      >
                        Prev
                      </button>
                      <button
                        className="flex h-8 items-center justify-center border border-gray-300 bg-white px-3 leading-tight text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={attendanceHistory.length <= 10}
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
