'use client';

import { useState, FormEvent } from 'react';

export default function ReportsPage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    // TODO: Implement report submission
    console.log('Submitting report:', { title, description });
  };

  return (
    <div className="relative flex min-h-screen w-full">
      {/* SideNavBar */}
      <aside className="flex h-screen w-64 flex-col bg-surface-light dark:bg-surface-dark border-r border-border-light dark:border-border-dark">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-border-light dark:border-border-dark">
          <div className="text-primary size-8">
            <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
              <path clipRule="evenodd" d="M24 18.4228L42 11.475V34.3663C42 34.7796 41.7457 35.1504 41.3601 35.2992L24 42V18.4228Z" fill="currentColor" fillRule="evenodd"></path>
              <path clipRule="evenodd" d="M24 8.18819L33.4123 11.574L24 15.2071L14.5877 11.574L24 8.18819ZM9 15.8487L21 20.4805V37.6263L9 32.9945V15.8487ZM27 37.6263V20.4805L39 15.8487V32.9945L27 37.6263ZM25.354 2.29885C24.4788 1.98402 23.5212 1.98402 22.646 2.29885L4.98454 8.65208C3.7939 9.08038 3 10.2097 3 11.475V34.3663C3 36.0196 4.01719 37.5026 5.55962 38.098L22.9197 44.7987C23.6149 45.0671 24.3851 45.0671 25.0803 44.7987L42.4404 38.098C43.9828 37.5026 45 36.0196 45 34.3663V11.475C45 10.2097 44.2061 9.08038 43.0155 8.65208L25.354 2.29885Z" fill="currentColor" fillRule="evenodd"></path>
            </svg>
          </div>
          <h2 className="text-text-primary-light dark:text-text-primary-dark text-lg font-bold">Smart Staff</h2>
        </div>
        <div className="flex flex-1 flex-col justify-between p-4">
          <div className="flex flex-col gap-2">
            <a className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary" href="/dashboard">
              <span className="material-symbols-outlined">dashboard</span>
              <p className="text-sm font-medium">Dashboard</p>
            </a>
            <a className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary" href="/tasks">
              <span className="material-symbols-outlined">task_alt</span>
              <p className="text-sm font-medium">My Tasks</p>
            </a>
            <a className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/10 text-primary" href="/reports">
              <span className="material-symbols-outlined" style={{fontVariationSettings: "'FILL' 1"}}>assessment</span>
              <p className="text-sm font-medium">My Reports</p>
            </a>
          </div>
          <div className="flex flex-col gap-2">
            <a className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary" href="#">
              <span className="material-symbols-outlined">settings</span>
              <p className="text-sm font-medium">Settings</p>
            </a>
            <div className="flex gap-3 px-3 py-2">
              <div 
                className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10" 
                data-alt="Staff member avatar" 
                style={{backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuAIlh5AB4uBueeuGne7vDhU7mBYLo2a3toMQ-PQKHnW_yPYjU_BbqZrCNXtibF-yAyHvfPbU9iMQVXtfVow4fS94NYUadC3uaT_0PL7s5otY9Y9GhoeefjabrB_IEsCX0yubmCDbsGZ2_TMe6ysMzuJQdi5Bpy4qa-KFlzFoho2lya_8s2LCDEY3HJWqQIXMZAdBLbK6jtsAJtraH6v4LteTrRK2abD6_8nTECY6yS_zf8ZJPxcERvzHGVN_PZ9HRtdH_T5L5AIFwJF");'}}
              ></div>
              <div className="flex flex-col">
                <h1 className="text-text-primary-light dark:text-text-primary-dark text-sm font-medium">Jane Doe</h1>
                <p className="text-text-secondary-light dark:text-text-secondary-dark text-xs">Staff Member</p>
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
              <span className="material-symbols-outlined text-xl">notifications</span>
            </button>
            <div 
              className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10" 
              data-alt="Staff member avatar" 
              style={{backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuB0CKLFiSVRi05gCgBzDsobzJ5q4nUMk9wjBQFVcTlErRtN9Tc1d-Qyz7c_K0OH5sLhAsyVhNfCw5dClPCWefkENFdV9gzV7YuGIyZFMaulpDsMT5Spiah4_kWWMtxbNrUGKqCd-23dKuCMhQvt0FLM81PAiXmPknTeGYhUdwyWdcGpGTbC3kP6S1JUKw2YRAVY3bXIrnGoWA-YrjuSZgPt8TlfwJRnGb-DP-5smkHT8OruCmeGuTwz998gvPt8v6271I6Kn15xrYjl");'}}
            ></div>
          </div>
        </header>

        <div className="p-6 md:p-10">
          {/* Page Heading */}
          <div className="flex flex-col gap-1 mb-6">
            <p className="text-text-primary-light dark:text-text-primary-dark text-3xl font-bold leading-tight tracking-tight">My Reports</p>
            <p className="text-text-secondary-light dark:text-text-secondary-dark text-base font-normal">Submit a new report or view your submission history.</p>
          </div>

          {/* Grid Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Submit New Report Form */}
            <div className="lg:col-span-1 flex flex-col gap-6 rounded-xl p-6 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark h-fit">
              <h3 className="text-text-primary-light dark:text-text-primary-dark text-lg font-bold">Submit New Report</h3>
              <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
                <div>
                  <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1.5" htmlFor="report-title">Title</label>
                  <input 
                    className="form-input w-full rounded-lg text-text-primary-light dark:text-text-primary-dark bg-background-light dark:bg-background-dark border-border-light dark:border-border-dark focus:ring-primary focus:border-primary" 
                    id="report-title" 
                    placeholder="e.g., Q2 Financial Summary" 
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1.5" htmlFor="report-description">Description</label>
                  <textarea 
                    className="form-textarea w-full rounded-lg text-text-primary-light dark:text-text-primary-dark bg-background-light dark:bg-background-dark border-border-light dark:border-border-dark focus:ring-primary focus:border-primary" 
                    id="report-description" 
                    placeholder="Provide a brief description of the report..." 
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  ></textarea>
                </div>
                <button className="flex w-full min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-primary text-white text-sm font-bold gap-2" type="submit">
                  <span className="material-symbols-outlined text-base">send</span>
                  <span className="truncate">Submit Report</span>
                </button>
              </form>
            </div>

            {/* Report History Table */}
            <div className="lg:col-span-2 flex flex-col rounded-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark">
              <div className="p-6 border-b border-border-light dark:border-border-dark">
                <h3 className="text-text-primary-light dark:text-text-primary-dark text-lg font-bold">Report History</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-text-secondary-light dark:text-text-secondary-dark uppercase">
                    <tr>
                      <th scope="col" className="px-6 py-3">Report Title</th>
                      <th scope="col" className="px-6 py-3">Submission Date</th>
                      <th scope="col" className="px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-border-light dark:border-border-dark">
                      <td className="px-6 py-4 font-medium text-text-primary-light dark:text-text-primary-dark whitespace-nowrap">Q2 Financial Summary</td>
                      <td className="px-6 py-4 text-text-secondary-light dark:text-text-secondary-dark">2023-08-15</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-green-500/20 text-green-400">Approved</span>
                      </td>
                    </tr>
                    <tr className="border-b border-border-light dark:border-border-dark">
                      <td className="px-6 py-4 font-medium text-text-primary-light dark:text-text-primary-dark whitespace-nowrap">Marketing Campaign Analysis</td>
                      <td className="px-6 py-4 text-text-secondary-light dark:text-text-secondary-dark">2023-08-14</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-yellow-500/20 text-yellow-400">Pending</span>
                      </td>
                    </tr>
                    <tr className="border-b border-border-light dark:border-border-dark">
                      <td className="px-6 py-4 font-medium text-text-primary-light dark:text-text-primary-dark whitespace-nowrap">IT Infrastructure Audit</td>
                      <td className="px-6 py-4 text-text-secondary-light dark:text-text-secondary-dark">2023-08-12</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-red-500/20 text-red-400">Rejected</span>
                      </td>
                    </tr>
                    <tr className="border-b border-border-light dark:border-border-dark">
                      <td className="px-6 py-4 font-medium text-text-primary-light dark:text-text-primary-dark whitespace-nowrap">Monthly Sales Performance</td>
                      <td className="px-6 py-4 text-text-secondary-light dark:text-text-secondary-dark">2023-07-30</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-green-500/20 text-green-400">Approved</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="px-6 py-4 font-medium text-text-primary-light dark:text-text-primary-dark whitespace-nowrap">Project Alpha Completion Report</td>
                      <td className="px-6 py-4 text-text-secondary-light dark:text-text-secondary-dark">2023-07-25</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-green-500/20 text-green-400">Approved</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
