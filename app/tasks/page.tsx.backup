"use client";

import { useState } from "react";

export default function TasksPage() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="flex h-screen">
      {/* SideNavBar */}
      <aside className="flex-shrink-0 w-64 bg-[#111a22] p-4 flex flex-col justify-between">
        <div className="flex flex-col gap-4">
          <div className="flex gap-3 items-center p-2">
            <div
              className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10"
              style={{
                backgroundImage:
                  'url("https://lh3.googleusercontent.com/aida-public/AB6AXuAPBBWi-bCrigSDpAxc7uBOcYt5K7iV8XeHED4u59GCbDBXwT6LQp8SqCxao2Dvac7VqWpadBAkSNz8CSg02g5VJhPFJR46xlGWNvMC6aHdRK2-nblpWg2QcjqkarUViycb3tnKRj3M4A7D3b8DDvcbNyluAJ0k1FFvLSbSiDIQw_lv--jKWIVlPqwUvtvIaGzBMWDmjGET3MFWUuvnzjL5v6-UW-qhT_mbMe6gzOGlpRtdw_lKivBI2Uj1UMPbKl8LEROcHRDAHPTK");',
              }}
              data-alt="User avatar for Alex Johnson"
            ></div>
            <div className="flex flex-col">
              <h1 className="text-white text-base font-medium leading-normal">
                Alex Johnson
              </h1>
              <p className="text-[#92adc9] text-sm font-normal leading-normal">
                Product Manager
              </p>
            </div>
          </div>
          <nav className="flex flex-col gap-2 mt-4">
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-white/70 hover:bg-[#233648] hover:text-white transition-colors duration-200"
              href="/dashboard"
            >
              <span className="material-symbols-outlined">dashboard</span>
              <p className="text-sm font-medium leading-normal">Dashboard</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary text-white"
              href="/tasks"
            >
              <span
                className="material-symbols-outlined"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                task_alt
              </span>
              <p className="text-sm font-medium leading-normal">My Tasks</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-white/70 hover:bg-[#233648] hover:text-white transition-colors duration-200"
              href="#"
            >
              <span className="material-symbols-outlined">folder</span>
              <p className="text-sm font-medium leading-normal">Projects</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-white/70 hover:bg-[#233648] hover:text-white transition-colors duration-200"
              href="#"
            >
              <span className="material-symbols-outlined">group</span>
              <p className="text-sm font-medium leading-normal">Team</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-white/70 hover:bg-[#233648] hover:text-white transition-colors duration-200"
              href="#"
            >
              <span className="material-symbols-outlined">bar_chart</span>
              <p className="text-sm font-medium leading-normal">Reports</p>
            </a>
          </nav>
        </div>
        <div className="flex flex-col gap-1">
          <a
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-white/70 hover:bg-[#233648] hover:text-white transition-colors duration-200"
            href="#"
          >
            <span className="material-symbols-outlined">settings</span>
            <p className="text-sm font-medium leading-normal">Settings</p>
          </a>
          <a
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-white/70 hover:bg-[#233648] hover:text-white transition-colors duration-200"
            href="#"
          >
            <span className="material-symbols-outlined">logout</span>
            <p className="text-sm font-medium leading-normal">Logout</p>
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-8 max-w-7xl mx-auto">
          {/* PageHeading */}
          <header className="flex flex-wrap justify-between items-center gap-4 mb-6">
            <h1 className="text-gray-900 dark:text-white text-4xl font-black leading-tight tracking-[-0.033em]">
              My Tasks
            </h1>
            <button className="flex items-center justify-center gap-2 min-w-[84px] cursor-pointer overflow-hidden rounded-lg h-10 px-4 bg-primary text-white text-sm font-bold leading-normal tracking-[0.015em] hover:bg-primary/90 transition-colors duration-200">
              <span className="material-symbols-outlined">add</span>
              <span className="truncate">Add New Task</span>
            </button>
          </header>

          {/* Toolbar & Filters */}
          <div className="mb-6 p-4 bg-white dark:bg-[#1C2938] rounded-xl border border-gray-200 dark:border-gray-700">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* SearchBar */}
              <div className="md:col-span-2">
                <label className="flex flex-col min-w-40 h-11 w-full">
                  <div className="flex w-full flex-1 items-stretch rounded-lg h-full">
                    <div className="text-gray-400 dark:text-[#92adc9] flex bg-gray-100 dark:bg-[#233648] items-center justify-center pl-4 rounded-l-lg border border-r-0 border-gray-300 dark:border-[#233648]">
                      <span className="material-symbols-outlined">search</span>
                    </div>
                    <input
                      className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-r-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50 border border-l-0 border-gray-300 dark:border-[#233648] bg-gray-100 dark:bg-[#233648] h-full placeholder:text-gray-400 dark:placeholder:text-[#92adc9] px-4 text-sm font-normal"
                      placeholder="Search tasks..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </label>
              </div>
              {/* Filters */}
              <div className="flex gap-2 items-center justify-start md:justify-end">
                <button className="flex h-11 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-gray-100 dark:bg-[#233648] px-4 text-sm font-medium hover:bg-gray-200 dark:hover:bg-[#304459] transition-colors duration-200">
                  <span className="material-symbols-outlined text-base">
                    filter_list
                  </span>
                  <span>Filter</span>
                </button>
                <button className="flex h-11 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-gray-100 dark:bg-[#233648] px-4 text-sm font-medium hover:bg-gray-200 dark:hover:bg-[#304459] transition-colors duration-200">
                  <span className="material-symbols-outlined text-base">
                    swap_vert
                  </span>
                  <span>Sort</span>
                </button>
                <button className="flex h-11 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-gray-100 dark:bg-[#233648] px-4 text-sm font-medium hover:bg-gray-200 dark:hover:bg-[#304459] transition-colors duration-200">
                  <span className="material-symbols-outlined text-base">
                    calendar_today
                  </span>
                  <span>Date</span>
                </button>
              </div>
            </div>
          </div>

          {/* Task List Table */}
          <div className="bg-white dark:bg-[#1C2938] rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-500 dark:text-gray-400 uppercase bg-gray-50 dark:bg-[#233648]">
                  <tr>
                    <th scope="col" className="p-4 w-4">
                      <input
                        className="w-4 h-4 text-primary bg-gray-100 border-gray-300 rounded focus:ring-primary dark:focus:ring-primary dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                        type="checkbox"
                      />
                    </th>
                    <th scope="col" className="px-6 py-3">
                      Task Title
                    </th>
                    <th scope="col" className="px-6 py-3">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-3">
                      Priority
                    </th>
                    <th scope="col" className="px-6 py-3">
                      Due Date
                    </th>
                    <th scope="col" className="px-6 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-[#233648]">
                    <td className="p-4 w-4">
                      <input
                        className="w-4 h-4 text-primary bg-gray-100 border-gray-300 rounded focus:ring-primary dark:focus:ring-primary dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                        type="checkbox"
                      />
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                      Finalize Q4 Marketing Report
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center text-xs font-medium px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300">
                        In Progress
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 text-red-600 dark:text-red-400 font-medium">
                        <span
                          className="material-symbols-outlined !text-base"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          priority_high
                        </span>
                        High
                      </span>
                    </td>
                    <td className="px-6 py-4">Oct 28, 2024</td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-full hover:bg-gray-100 dark:hover:bg-gray-600">
                        <span className="material-symbols-outlined">
                          more_vert
                        </span>
                      </button>
                    </td>
                  </tr>
                  <tr className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-[#233648]">
                    <td className="p-4 w-4">
                      <input
                        checked
                        className="w-4 h-4 text-primary bg-gray-100 border-gray-300 rounded focus:ring-primary dark:focus:ring-primary dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                        type="checkbox"
                      />
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white line-through opacity-60">
                      Prepare slides for client presentation
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center text-xs font-medium px-2.5 py-0.5 rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                        Completed
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 text-orange-600 dark:text-orange-400 font-medium">
                        <span className="material-symbols-outlined !text-base">
                          horizontal_rule
                        </span>
                        Medium
                      </span>
                    </td>
                    <td className="px-6 py-4">Oct 22, 2024</td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-full hover:bg-gray-100 dark:hover:bg-gray-600">
                        <span className="material-symbols-outlined">
                          more_vert
                        </span>
                      </button>
                    </td>
                  </tr>
                  <tr className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-[#233648]">
                    <td className="p-4 w-4">
                      <input
                        className="w-4 h-4 text-primary bg-gray-100 border-gray-300 rounded focus:ring-primary dark:focus:ring-primary dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                        type="checkbox"
                      />
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                      Review and approve new design mockups
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center text-xs font-medium px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                        To Do
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 text-red-600 dark:text-red-400 font-medium">
                        <span
                          className="material-symbols-outlined !text-base"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          priority_high
                        </span>
                        High
                      </span>
                    </td>
                    <td className="px-6 py-4 text-red-500 dark:text-red-400 font-bold">
                      Oct 25, 2024
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-full hover:bg-gray-100 dark:hover:bg-gray-600">
                        <span className="material-symbols-outlined">
                          more_vert
                        </span>
                      </button>
                    </td>
                  </tr>
                  <tr className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-[#233648]">
                    <td className="p-4 w-4">
                      <input
                        className="w-4 h-4 text-primary bg-gray-100 border-gray-300 rounded focus:ring-primary dark:focus:ring-primary dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                        type="checkbox"
                      />
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                      Onboard new marketing intern
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center text-xs font-medium px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                        To Do
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 text-gray-500 dark:text-gray-400 font-medium">
                        <span className="material-symbols-outlined !text-base">
                          arrow_downward
                        </span>
                        Low
                      </span>
                    </td>
                    <td className="px-6 py-4">Nov 01, 2024</td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-full hover:bg-gray-100 dark:hover:bg-gray-600">
                        <span className="material-symbols-outlined">
                          more_vert
                        </span>
                      </button>
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50 dark:hover:bg-[#233648]">
                    <td className="p-4 w-4">
                      <input
                        className="w-4 h-4 text-primary bg-gray-100 border-gray-300 rounded focus:ring-primary dark:focus:ring-primary dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                        type="checkbox"
                      />
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                      Plan team offsite event for Q1 2025
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center text-xs font-medium px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300">
                        In Progress
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 text-orange-600 dark:text-orange-400 font-medium">
                        <span className="material-symbols-outlined !text-base">
                          horizontal_rule
                        </span>
                        Medium
                      </span>
                    </td>
                    <td className="px-6 py-4">Nov 15, 2024</td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-full hover:bg-gray-100 dark:hover:bg-gray-600">
                        <span className="material-symbols-outlined">
                          more_vert
                        </span>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            {/* Pagination */}
            <nav
              aria-label="Table navigation"
              className="flex items-center justify-between p-4"
            >
              <span className="text-sm font-normal text-gray-500 dark:text-gray-400">
                Showing{" "}
                <span className="font-semibold text-gray-900 dark:text-white">
                  1-5
                </span>{" "}
                of{" "}
                <span className="font-semibold text-gray-900 dark:text-white">
                  100
                </span>
              </span>
              <ul className="inline-flex items-center -space-x-px">
                <li>
                  <a
                    className="px-3 h-8 ml-0 leading-tight text-gray-500 bg-white border border-gray-300 rounded-l-lg hover:bg-gray-100 hover:text-gray-700 dark:bg-[#1C2938] dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white flex items-center"
                    href="#"
                  >
                    Previous
                  </a>
                </li>
                <li>
                  <a
                    className="px-3 h-8 leading-tight text-gray-500 bg-white border border-gray-300 hover:bg-gray-100 hover:text-gray-700 dark:bg-[#1C2938] dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white flex items-center"
                    href="#"
                  >
                    1
                  </a>
                </li>
                <li>
                  <a
                    className="px-3 h-8 leading-tight text-gray-500 bg-white border border-gray-300 hover:bg-gray-100 hover:text-gray-700 dark:bg-[#1C2938] dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white flex items-center"
                    href="#"
                  >
                    2
                  </a>
                </li>
                <li>
                  <a
                    aria-current="page"
                    className="z-10 px-3 h-8 leading-tight text-primary border border-primary bg-primary/10 hover:bg-primary/20 dark:border-gray-700 dark:bg-gray-700 dark:text-white flex items-center"
                    href="#"
                  >
                    3
                  </a>
                </li>
                <li>
                  <a
                    className="px-3 h-8 leading-tight text-gray-500 bg-white border border-gray-300 rounded-r-lg hover:bg-gray-100 hover:text-gray-700 dark:bg-[#1C2938] dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white flex items-center"
                    href="#"
                  >
                    Next
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </main>
    </div>
  );
}
