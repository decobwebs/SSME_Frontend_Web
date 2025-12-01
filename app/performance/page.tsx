"use client";

export default function PerformancePage() {
  return (
    <div className="flex min-h-screen w-full">
      {/* SideNavBar */}
      <aside className="flex w-64 flex-col bg-white/[.02] p-4 border-r border-white/10">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3 py-2">
            <div
              className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10"
              data-alt="User profile picture"
              style={{
                backgroundImage:
                  'url("https://lh3.googleusercontent.com/aida-public/AB6AXuC3xCwPboJJTSnsRkWzpVgYb6XIdSNzkjtAP8KE0DV3qofvEDMt0OpBoHLpZYlIX3nrfdBQH1GWVEees6tn-1d1nY-pA1BIJwcZsO177LeKzPPzBXJJCIUuO-J0Ch5uYLBR-L1MhY7cd83ASaJGxHH3DN8utDoKdjuy6G42tMLOZizar_Xu08SzkCSg3PU1w4cWmLdsV5j2nKwrUxCzE9N8bJlppesDiL2udiQD4tto_T3lOSdb8zyP-5au90k-1xssr5E1IYaMDRdd");',
              }}
            ></div>
            <div className="flex flex-col">
              <h1 className="text-white text-base font-medium leading-normal">
                Alex Chen
              </h1>
              <p className="text-gray-400 text-sm font-normal leading-normal">
                Product Designer
              </p>
            </div>
          </div>
          <nav className="flex flex-col gap-2 mt-4">
            <a
              className="flex items-center gap-3 px-3 py-2 text-gray-300 hover:bg-primary/20 hover:text-white rounded-lg"
              href="/dashboard"
            >
              <span className="material-symbols-outlined">dashboard</span>
              <p className="text-sm font-medium leading-normal">Dashboard</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 text-gray-300 hover:bg-primary/20 hover:text-white rounded-lg"
              href="#"
            >
              <span className="material-symbols-outlined">group</span>
              <p className="text-sm font-medium leading-normal">My Team</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/20 text-primary"
              href="/performance"
            >
              <span className="material-symbols-outlined">trending_up</span>
              <p className="text-sm font-medium leading-normal">Performance</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 text-gray-300 hover:bg-primary/20 hover:text-white rounded-lg"
              href="#"
            >
              <span className="material-symbols-outlined">flag</span>
              <p className="text-sm font-medium leading-normal">Goals</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 text-gray-300 hover:bg-primary/20 hover:text-white rounded-lg"
              href="#"
            >
              <span className="material-symbols-outlined">settings</span>
              <p className="text-sm font-medium leading-normal">Settings</p>
            </a>
          </nav>
        </div>
        <div className="mt-auto flex flex-col gap-1">
          <a
            className="flex items-center gap-3 px-3 py-2 text-gray-300 hover:bg-primary/20 hover:text-white rounded-lg"
            href="#"
          >
            <span className="material-symbols-outlined">help</span>
            <p className="text-sm font-medium leading-normal">Help Center</p>
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-8">
          {/* Page Header */}
          <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-white text-4xl font-black leading-tight tracking-[-0.033em]">
                My Performance Review
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button className="flex h-10 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-white/5 pl-4 pr-3 text-gray-300 hover:bg-white/10">
                <p className="text-sm font-medium leading-normal">
                  This Quarter
                </p>
                <span className="material-symbols-outlined text-base">
                  expand_more
                </span>
              </button>
              <button className="flex h-10 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-white/5 pl-4 pr-3 text-gray-300 hover:bg-white/10">
                <p className="text-sm font-medium leading-normal">
                  Last 6 Months
                </p>
                <span className="material-symbols-outlined text-base">
                  expand_more
                </span>
              </button>
              <button className="flex h-10 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-white/5 pl-4 pr-3 text-gray-300 hover:bg-white/10">
                <p className="text-sm font-medium leading-normal">
                  Year-to-Date
                </p>
                <span className="material-symbols-outlined text-base">
                  expand_more
                </span>
              </button>
              <button className="flex min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-primary text-white gap-2 text-sm font-bold leading-normal tracking-[0.015em] hover:bg-primary/90">
                <span className="material-symbols-outlined text-xl">
                  download
                </span>
                <span className="truncate">Export</span>
              </button>
            </div>
          </header>

          {/* Stats Cards */}
          <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-8">
            <div className="flex flex-col gap-2 rounded-xl p-6 bg-white/5 border border-white/10">
              <p className="text-gray-300 text-base font-medium leading-normal">
                Overall Score
              </p>
              <p className="text-white tracking-tight text-3xl font-bold leading-tight">
                8.5/10
              </p>
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-green-400 text-lg">
                  arrow_upward
                </span>
                <p className="text-green-400 text-sm font-medium leading-normal">
                  +5.2%
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2 rounded-xl p-6 bg-white/5 border border-white/10">
              <p className="text-gray-300 text-base font-medium leading-normal">
                Tasks Completed
              </p>
              <p className="text-white tracking-tight text-3xl font-bold leading-tight">
                102
              </p>
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-green-400 text-lg">
                  arrow_upward
                </span>
                <p className="text-green-400 text-sm font-medium leading-normal">
                  +12%
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2 rounded-xl p-6 bg-white/5 border border-white/10">
              <p className="text-gray-300 text-base font-medium leading-normal">
                Goal Achievement
              </p>
              <p className="text-white tracking-tight text-3xl font-bold leading-tight">
                88%
              </p>
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-red-400 text-lg">
                  arrow_downward
                </span>
                <p className="text-red-400 text-sm font-medium leading-normal">
                  -1.5%
                </p>
              </div>
            </div>
          </section>

          {/* Goals Progress and Chart */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* Goals Progress */}
            <div className="lg:col-span-1 flex flex-col gap-4 rounded-xl p-6 bg-white/5 border border-white/10">
              <h2 className="text-white text-lg font-bold">Goal Progress</h2>
              <div className="space-y-5">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <p className="text-gray-200 text-sm font-medium">
                      Redesign Checkout Flow
                    </p>
                    <span className="text-xs font-semibold text-green-400 bg-green-400/20 px-2 py-0.5 rounded-full">
                      Completed
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{ width: "100%" }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <p className="text-gray-200 text-sm font-medium">
                      Launch User Dashboard V2
                    </p>
                    <span className="text-xs font-semibold text-blue-400 bg-blue-400/20 px-2 py-0.5 rounded-full">
                      On Track
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: "75%" }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <p className="text-gray-200 text-sm font-medium">
                      Conduct Usability Study
                    </p>
                    <span className="text-xs font-semibold text-yellow-400 bg-yellow-400/20 px-2 py-0.5 rounded-full">
                      At Risk
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-yellow-500 h-2 rounded-full"
                      style={{ width: "40%" }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Performance Chart */}
            <div className="lg:col-span-2 flex flex-col gap-4 rounded-xl p-6 bg-white/5 border border-white/10">
              <h2 className="text-white text-lg font-bold">
                Quarterly Task Throughput
              </h2>
              <div className="h-64 flex items-end justify-between px-4 pt-4">
                <div className="relative flex flex-col items-center justify-end h-full w-1/4">
                  <div
                    className="relative w-1/2 bg-primary rounded-t-lg"
                    style={{ height: "65%" }}
                  ></div>
                  <p className="text-gray-400 text-xs mt-2">Jan</p>
                </div>
                <div className="relative flex flex-col items-center justify-end h-full w-1/4">
                  <div
                    className="relative w-1/2 bg-primary rounded-t-lg"
                    style={{ height: "80%" }}
                  ></div>
                  <p className="text-gray-400 text-xs mt-2">Feb</p>
                </div>
                <div className="relative flex flex-col items-center justify-end h-full w-1/4">
                  <div
                    className="relative w-1/2 bg-primary/70 rounded-t-lg"
                    style={{ height: "75%" }}
                  ></div>
                  <p className="text-gray-400 text-xs mt-2">Mar</p>
                </div>
                <div className="relative flex flex-col items-center justify-end h-full w-1/4">
                  <div
                    className="relative w-1/2 bg-primary/70 rounded-t-lg"
                    style={{ height: "90%" }}
                  ></div>
                  <p className="text-gray-400 text-xs mt-2">Apr</p>
                </div>
              </div>
            </div>
          </section>

          {/* Feedback and Competencies */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Feedback */}
            <div className="flex flex-col gap-4 rounded-xl p-6 bg-white/5 border border-white/10">
              <h2 className="text-white text-lg font-bold">Feedback</h2>
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-white/5">
                  <p className="text-gray-400 text-sm mb-2">Manager Feedback</p>
                  <p className="text-gray-200 text-sm">
                    "Alex has shown excellent initiative on the dashboard
                    redesign project. His attention to detail and proactive
                    communication have been invaluable."
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-white/5">
                  <p className="text-gray-400 text-sm mb-2">360° Feedback</p>
                  <p className="text-gray-200 text-sm">
                    "Always willing to help out and provides very constructive
                    feedback during design critiques. A great team player."
                  </p>
                </div>
              </div>
            </div>

            {/* Competency Ratings */}
            <div className="flex flex-col gap-4 rounded-xl p-6 bg-white/5 border border-white/10">
              <h2 className="text-white text-lg font-bold">
                Competency Ratings
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-gray-200 text-sm">Communication</p>
                  <div className="flex items-center gap-1">
                    <span
                      className="material-symbols-outlined text-yellow-400 text-xl"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                    <span
                      className="material-symbols-outlined text-yellow-400 text-xl"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                    <span
                      className="material-symbols-outlined text-yellow-400 text-xl"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                    <span
                      className="material-symbols-outlined text-yellow-400 text-xl"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                    <span className="material-symbols-outlined text-gray-600 text-xl">
                      star
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-gray-200 text-sm">Leadership</p>
                  <div className="flex items-center gap-1">
                    <span
                      className="material-symbols-outlined text-yellow-400 text-xl"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                    <span
                      className="material-symbols-outlined text-yellow-400 text-xl"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                    <span
                      className="material-symbols-outlined text-yellow-400 text-xl"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                    <span className="material-symbols-outlined text-gray-600 text-xl">
                      star
                    </span>
                    <span className="material-symbols-outlined text-gray-600 text-xl">
                      star
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-gray-200 text-sm">Technical Skill</p>
                  <div className="flex items-center gap-1">
                    <span
                      className="material-symbols-outlined text-yellow-400 text-xl"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                    <span
                      className="material-symbols-outlined text-yellow-400 text-xl"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                    <span
                      className="material-symbols-outlined text-yellow-400 text-xl"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                    <span
                      className="material-symbols-outlined text-yellow-400 text-xl"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                    <span
                      className="material-symbols-outlined text-yellow-400 text-xl"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
