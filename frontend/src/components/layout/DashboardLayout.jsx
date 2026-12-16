import { useState } from 'react';
import { Footer } from './Footer';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

export function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full overflow-x-clip bg-canvas text-slate-900">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="relative flex min-w-0 flex-1 flex-col lg:pl-60">
        <Header onOpenSidebar={() => setSidebarOpen(true)} />

        <div
          className="pointer-events-none fixed right-8 top-14 z-0 hidden lg:block"
          aria-hidden="true"
        >
          <div className="absolute -right-6 -top-6 h-52 w-52 rounded-full bg-blue-200/45 blur-3xl" />
          <svg
            width="210"
            height="170"
            viewBox="0 0 210 170"
            fill="none"
            className="relative text-blue-500/18"
          >
            <rect
              x="92"
              y="14"
              width="34"
              height="104"
              rx="8"
              fill="currentColor"
            />
            <rect
              x="57"
              y="49"
              width="104"
              height="34"
              rx="8"
              fill="currentColor"
            />
            <circle cx="176" cy="42" r="14" fill="currentColor" />
            <path
              d="M156 96c0-11 9-20 20-20s20 9 20 20v36h-40V96z"
              fill="currentColor"
            />
            <path
              d="M12 132h46l12-26 16 44 14-28h38"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>

        <Footer />
      </div>
    </div>
  );
}
