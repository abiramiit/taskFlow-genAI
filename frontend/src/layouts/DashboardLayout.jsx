import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';

const ROUTE_TITLES = [
  { match: /^\/dashboard/, title: 'Dashboard' },
  { match: /^\/tasks\/new/, title: 'Create Task' },
  { match: /^\/tasks\/[^/]+\/edit/, title: 'Edit Task' },
  { match: /^\/tasks/, title: 'All Tasks' },
  { match: /^\/ai\/breakdown/, title: 'AI Task Breakdown' },
  { match: /^\/ai\/assistant/, title: 'AI Productivity Assistant' },
  { match: /^\/settings/, title: 'Profile & Settings' },
];

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  const currentRoute = ROUTE_TITLES.find((item) => item.match.test(pathname));
  const title = currentRoute?.title || 'TaskFlow AI';

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenSidebar={() => setSidebarOpen(true)} title={title} />
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
