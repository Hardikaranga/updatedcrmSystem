import { NavLink } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { Briefcase, ChevronsLeft, X } from "lucide-react";
import clsx from "clsx";
import { NAV_SECTIONS } from "../../routes/navConfig";
import {
  toggleSidebar,
  setMobileSidebarOpen,
} from "../../features/ui/uiSlice";
import { useAuth } from "../../hooks/useAuth";

export default function Sidebar() {
  const dispatch = useDispatch();

  const { sidebarCollapsed, mobileSidebarOpen } = useSelector(
    (state) => state.ui
  );

  const { role } = useAuth();

  const visibleSections = NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter(
      (item) => !item.roles || item.roles.includes(role)
    ),
  })).filter((section) => section.items.length > 0);

  return (
    <>
      {/* Mobile Overlay */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/40 lg:hidden"
          onClick={() => dispatch(setMobileSidebarOpen(false))}
        />
      )}

      {/* Sidebar */}
      <aside
        className={clsx(
          "fixed inset-y-0 left-0 z-50 flex flex-col bg-sidebar text-white transition-all duration-200 lg:sticky lg:top-0 lg:h-screen dark:bg-slate-950 dark:border-r dark:border-slate-800",
          sidebarCollapsed ? "lg:w-[76px]" : "lg:w-64",
          mobileSidebarOpen
            ? "w-64 translate-x-0"
            : "w-64 -translate-x-full lg:translate-x-0"
        )}
      >
        {/* Logo */}
        <div className="flex h-16 shrink-0 items-center justify-between px-4">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
              <Briefcase className="h-[18px] w-[18px]" />
            </div>

            {!sidebarCollapsed && (
              <span className="whitespace-nowrap text-base font-bold">
                Hirely
              </span>
            )}
          </div>

          <button
            className="rounded-lg p-1.5 hover:bg-white/10 lg:hidden"
            onClick={() => dispatch(setMobileSidebarOpen(false))}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
          {visibleSections.map((section) => (
            <div key={section.label}>
              {!sidebarCollapsed && (
                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-primary-200/60">
                  {section.label}
                </p>
              )}

              <div className="space-y-1">
                {section.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => dispatch(setMobileSidebarOpen(false))}
                    className={({ isActive }) =>
                      clsx(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-white/15 text-white"
                          : "text-primary-100/80 hover:bg-white/10 hover:text-white"
                      )
                    }
                    title={sidebarCollapsed ? item.label : undefined}
                  >
                    <item.icon className="h-[18px] w-[18px] shrink-0" />

                    {!sidebarCollapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Section */}
        <div className="shrink-0 border-t border-white/10 p-3">
          {/* Collapse Button */}
          <button
            onClick={() => dispatch(toggleSidebar())}
            className="hidden lg:flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-primary-100/80 hover:bg-white/10 hover:text-white"
          >
            <ChevronsLeft
              className={clsx(
                "h-[18px] w-[18px] transition-transform",
                sidebarCollapsed && "rotate-180"
              )}
            />

            {!sidebarCollapsed && "Collapse"}
          </button>

          {/* Copyright */}
          {!sidebarCollapsed && (
            <div className="mt-5 border-t border-white/10 pt-4 text-center text-[11px] leading-5 text-primary-100/60">
              <p>Copyright © 2026</p>
              <p className="font-medium">
                Tech Cryptors Private Limited (TCIS)
              </p>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}