import { Menu, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Topbar({ onOpenSidebar, title }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold text-slate-900 sm:text-xl">{title}</h1>
      </div>

      <div className="flex items-center gap-2.5">
        <Link to="/ai/breakdown" className="btn-secondary hidden sm:inline-flex">
          AI Breakdown
        </Link>
        <Link to="/tasks/new" className="btn-primary">
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">New Task</span>
        </Link>
      </div>
    </header>
  );
}
