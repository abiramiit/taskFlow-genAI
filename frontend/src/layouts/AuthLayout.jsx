import { Layers, Sparkles, CheckCircle2, BarChart3 } from 'lucide-react';

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <div className="hidden w-1/2 flex-col justify-between bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
            <Layers className="h-6 w-6" />
          </div>
          <span className="text-xl font-bold tracking-tight">TaskFlow AI</span>
        </div>

        <div className="max-w-md space-y-6">
          <h2 className="text-3xl font-bold leading-tight">
            Plan smarter, break down big goals, and ship consistently.
          </h2>
          <p className="text-sm leading-relaxed text-indigo-100">
            Organize your daily workload with live productivity metrics and Google Gemini AI
            assistance built directly into your workflow.
          </p>
          <div className="space-y-3 pt-2 text-sm text-indigo-50">
            <div className="flex items-center gap-3">
              <Sparkles className="h-4 w-4 text-violet-200" />
              <span>Break big goals into prioritized subtasks with review control</span>
            </div>
            <div className="flex items-center gap-3">
              <BarChart3 className="h-4 w-4 text-violet-200" />
              <span>Real-time completion analytics and deadline tracking</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-4 w-4 text-violet-200" />
              <span>Personalized AI assistant grounded in your actual tasks</span>
            </div>
          </div>
        </div>

        <p className="text-xs text-indigo-200">
          TaskFlow AI &bull; Smart MERN Task Management
        </p>
      </div>

      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Layers className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold text-slate-900">TaskFlow AI</span>
          </div>

          <div className="card p-6 sm:p-8">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
            {subtitle && <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>}
            <div className="mt-6">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
