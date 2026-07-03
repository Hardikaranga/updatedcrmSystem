import { Users, Briefcase, CalendarCheck } from "lucide-react";

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="flex min-h-screen bg-surface dark:bg-slate-950">
      {/* Left brand panel */}
      <div className="relative hidden w-[44%] flex-col justify-between overflow-hidden bg-sidebar px-10 py-10 text-white lg:flex">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary-500/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-primary-400/10 blur-3xl" />

        <div className="relative flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
            <Briefcase className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold tracking-tight">Hirely</span>
        </div>

        <div className="relative">
          <h2 className="text-3xl font-bold leading-tight">
            Hiring, organized.
            <br />
            From first application to signed offer.
          </h2>
          <p className="mt-4 max-w-sm text-sm text-primary-100">
            Track every candidate, interview, and offer in one place — built for recruiting teams
            who move fast.
          </p>

          <div className="mt-10 space-y-4">
            <div className="flex items-center gap-3 text-sm text-primary-100">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                <Users className="h-4 w-4" />
              </div>
              Centralized candidate & pipeline management
            </div>
            <div className="flex items-center gap-3 text-sm text-primary-100">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                <CalendarCheck className="h-4 w-4" />
              </div>
              Interview scheduling that stays in sync
            </div>
          </div>
        </div>

        <p className="relative text-xs text-primary-200/70">© 2026 Hirely. All rights reserved.</p>
      </div>

      {/* Right form panel */}
      <div className="flex w-full flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm animate-fadeIn">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
              <Briefcase className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-ink dark:text-slate-100">Hirely</span>
          </div>
          <h1 className="text-2xl font-bold text-ink dark:text-slate-100">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-muted">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
