"use client";

export default function AdminReportsPage() {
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
              href="/admin"
            >
              <span className="material-symbols-outlined">dashboard</span>
              <p className="text-sm font-medium">Dashboard</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary"
              href="#"
            >
              <span className="material-symbols-outlined">group</span>
              <p className="text-sm font-medium">Staff</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary"
              href="/tasks"
            >
              <span className="material-symbols-outlined">task_alt</span>
              <p className="text-sm font-medium">Tasks</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/10 text-primary"
              href="/admin/reports"
            >
              <span
                className="material-symbols-outlined"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                assessment
              </span>
              <p className="text-sm font-medium">Reports</p>
            </a>
          </div>
          <div className="flex flex-col gap-2">
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary"
              href="#"
            >
              <span className="material-symbols-outlined">settings</span>
              <p className="text-sm font-medium">Settings</p>
            </a>
            <div className="flex gap-3 px-3 py-2">
              <div
                className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10"
                data-alt="Admin avatar"
                style={{
                  backgroundImage:
                    'url("https://lh3.googleusercontent.com/aida-public/AB6AXuAIlh5AB4uBueeuGne7vDhU7mBYLo2a3toMQ-PQKHnW_yPYjU_BbqZrCNXtibF-yAyHvfPbU9iMQVXtfVow4fS94NYUadC3uaT_0PL7s5otY9Y9GhoeefjabrB_IEsCX0yubmCDbsGZ2_TMe6ysMzuJQdi5Bpy4qa-KFlzFoho2lya_8s2LCDEY3HJWqQIXMZAdBLbK6jtsAJtraH6v4LteTrRK2abD6_8nTECY6yS_zf8ZJPxcERvzHGVN_PZ9HRtdH_T5L5AIFwJF");',
                }}
              ></div>
              <div className="flex flex-col">
                <h1 className="text-text-primary-light dark:text-text-primary-dark text-sm font-medium">
                  Admin Name
                </h1>
                <p className="text-text-secondary-light dark:text-text-secondary-dark text-xs">
                  Administrator
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex-col overflow-y-auto">
        {/* TopNavBar */}
        <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-border-light dark:border-border-dark px-10 py-4 sticky top-0 bg-surface-light dark:bg-surface-dark z-10">
          <label className="flex flex-col min-w-40 !h-10 w-full max-w-sm">
            <div className="flex w-full flex-1 items-stretch rounded-lg h-full">
              <div className="text-text-secondary-light dark:text-text-secondary-dark flex bg-background-light dark:bg-background-dark items-center justify-center pl-4 rounded-l-lg">
                <span className="material-symbols-outlined">search</span>
              </div>
              <input
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-text-primary-light dark:text-text-primary-dark focus:outline-0 focus:ring-0 border-none bg-background-light dark:bg-background-dark h-full placeholder:text-text-secondary-light dark:placeholder:text-text-secondary-dark px-4 rounded-l-none pl-2 text-base font-normal leading-normal"
                placeholder="Search reports..."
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
            <div
              className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10"
              data-alt="Admin avatar"
              style={{
                backgroundImage:
                  'url("https://lh3.googleusercontent.com/aida-public/AB6AXuB0CKLFiSVRi05gCgBzDsobzJ5q4nUMk9wjBQFVcTlErRtN9Tc1d-Qyz7c_K0OH5sLhAsyVhNfCw5dClPCWefkENFdV9gzV7YuGIyZFMaulpDsMT5Spiah4_kWWMtxbNrUGKqCd-23dKuCMhQvt0FLM81PAiXmPknTeGYhUdwyWdcGpGTbC3kP6S1JUKw2YRAVY3bXIrnGoWA-YrjuSZgPt8TlfwJRnGb-DP-5smkHT8OruCmeGuTwz998gvPt8v6271I6Kn15xrYjl");',
              }}
            ></div>
          </div>
        </header>

        <div className="p-6 md:p-10">
          {/* Page Heading & Action Buttons */}
          <div className="flex flex-wrap justify-between gap-4 items-center mb-6">
            <div className="flex flex-col gap-1">
              <p className="text-text-primary-light dark:text-text-primary-dark text-3xl font-bold leading-tight tracking-tight">
                Report Management
              </p>
              <p className="text-text-secondary-light dark:text-text-secondary-dark text-base font-normal">
                View, filter, and manage all submitted reports.
              </p>
            </div>
            <div className="flex gap-3">
              <button className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark text-text-primary-light dark:text-text-primary-dark text-sm font-bold gap-2">
                <span className="material-symbols-outlined text-base">
                  filter_list
                </span>
                <span className="truncate">Filter</span>
              </button>
              <button className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-primary text-white text-sm font-bold gap-2">
                <span className="material-symbols-outlined text-base">
                  download
                </span>
                <span className="truncate">Export</span>
              </button>
            </div>
          </div>

          {/* Reports Table */}
          <div className="w-full flex flex-col rounded-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-text-secondary-light dark:text-text-secondary-dark uppercase bg-background-light dark:bg-background-dark">
                  <tr>
                    <th scope="col" className="px-6 py-4">
                      Report Title
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Submitter
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Date Submitted
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-4">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border-light dark:border-border-dark">
                    <td className="px-6 py-4 font-medium text-text-primary-light dark:text-text-primary-dark whitespace-nowrap">
                      Q2 Financial Summary
                    </td>
                    <td className="px-6 py-4 text-text-secondary-light dark:text-text-secondary-dark">
                      John Doe
                    </td>
                    <td className="px-6 py-4 text-text-secondary-light dark:text-text-secondary-dark">
                      2023-08-15
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-green-500/20 text-green-400">
                        Approved
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="flex items-center justify-center size-8 rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-text-secondary-light dark:text-text-secondary-dark">
                          <span className="material-symbols-outlined text-base">
                            visibility
                          </span>
                        </button>
                        <button className="flex items-center justify-center size-8 rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-text-secondary-light dark:text-text-secondary-dark">
                          <span className="material-symbols-outlined text-base">
                            edit
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr className="border-b border-border-light dark:border-border-dark">
                    <td className="px-6 py-4 font-medium text-text-primary-light dark:text-text-primary-dark whitespace-nowrap">
                      Marketing Campaign Analysis
                    </td>
                    <td className="px-6 py-4 text-text-secondary-light dark:text-text-secondary-dark">
                      Jane Smith
                    </td>
                    <td className="px-6 py-4 text-text-secondary-light dark:text-text-secondary-dark">
                      2023-08-14
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-yellow-500/20 text-yellow-400">
                        Pending
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="flex items-center justify-center size-8 rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-text-secondary-light dark:text-text-secondary-dark">
                          <span className="material-symbols-outlined text-base">
                            visibility
                          </span>
                        </button>
                        <button className="flex items-center justify-center size-8 rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-text-secondary-light dark:text-text-secondary-dark">
                          <span className="material-symbols-outlined text-base">
                            edit
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr className="border-b border-border-light dark:border-border-dark">
                    <td className="px-6 py-4 font-medium text-text-primary-light dark:text-text-primary-dark whitespace-nowrap">
                      IT Infrastructure Audit
                    </td>
                    <td className="px-6 py-4 text-text-secondary-light dark:text-text-secondary-dark">
                      Sam Wilson
                    </td>
                    <td className="px-6 py-4 text-text-secondary-light dark:text-text-secondary-dark">
                      2023-08-12
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-red-500/20 text-red-400">
                        Rejected
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="flex items-center justify-center size-8 rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-text-secondary-light dark:text-text-secondary-dark">
                          <span className="material-symbols-outlined text-base">
                            visibility
                          </span>
                        </button>
                        <button className="flex items-center justify-center size-8 rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-text-secondary-light dark:text-text-secondary-dark">
                          <span className="material-symbols-outlined text-base">
                            edit
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr className="border-b border-border-light dark:border-border-dark">
                    <td className="px-6 py-4 font-medium text-text-primary-light dark:text-text-primary-dark whitespace-nowrap">
                      Monthly Sales Performance
                    </td>
                    <td className="px-6 py-4 text-text-secondary-light dark:text-text-secondary-dark">
                      Emily Clark
                    </td>
                    <td className="px-6 py-4 text-text-secondary-light dark:text-text-secondary-dark">
                      2023-08-11
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-green-500/20 text-green-400">
                        Approved
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="flex items-center justify-center size-8 rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-text-secondary-light dark:text-text-secondary-dark">
                          <span className="material-symbols-outlined text-base">
                            visibility
                          </span>
                        </button>
                        <button className="flex items-center justify-center size-8 rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-text-secondary-light dark:text-text-secondary-dark">
                          <span className="material-symbols-outlined text-base">
                            edit
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr className="border-b border-border-light dark:border-border-dark">
                    <td className="px-6 py-4 font-medium text-text-primary-light dark:text-text-primary-dark whitespace-nowrap">
                      Project Alpha Completion Report
                    </td>
                    <td className="px-6 py-4 text-text-secondary-light dark:text-text-secondary-dark">
                      Michael Brown
                    </td>
                    <td className="px-6 py-4 text-text-secondary-light dark:text-text-secondary-dark">
                      2023-08-10
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-yellow-500/20 text-yellow-400">
                        Pending
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="flex items-center justify-center size-8 rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-text-secondary-light dark:text-text-secondary-dark">
                          <span className="material-symbols-outlined text-base">
                            visibility
                          </span>
                        </button>
                        <button className="flex items-center justify-center size-8 rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-text-secondary-light dark:text-text-secondary-dark">
                          <span className="material-symbols-outlined text-base">
                            edit
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-medium text-text-primary-light dark:text-text-primary-dark whitespace-nowrap">
                      Customer Feedback Analysis
                    </td>
                    <td className="px-6 py-4 text-text-secondary-light dark:text-text-secondary-dark">
                      Jessica Davis
                    </td>
                    <td className="px-6 py-4 text-text-secondary-light dark:text-text-secondary-dark">
                      2023-08-09
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-green-500/20 text-green-400">
                        Approved
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="flex items-center justify-center size-8 rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-text-secondary-light dark:text-text-secondary-dark">
                          <span className="material-symbols-outlined text-base">
                            visibility
                          </span>
                        </button>
                        <button className="flex items-center justify-center size-8 rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-text-secondary-light dark:text-text-secondary-dark">
                          <span className="material-symbols-outlined text-base">
                            edit
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="p-4 flex items-center justify-between">
              <span className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                Showing 1-6 of 24 reports
              </span>
              <div className="flex items-center gap-2">
                <button className="flex items-center justify-center h-8 px-3 rounded-lg border border-border-light dark:border-border-dark text-text-secondary-light dark:text-text-secondary-dark hover:bg-background-light dark:hover:bg-background-dark text-sm">
                  Previous
                </button>
                <button className="flex items-center justify-center h-8 px-3 rounded-lg border border-border-light dark:border-border-dark text-text-secondary-light dark:text-text-secondary-dark hover:bg-background-light dark:hover:bg-background-dark text-sm">
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
