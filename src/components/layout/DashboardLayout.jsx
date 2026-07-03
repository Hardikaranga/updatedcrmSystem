import { Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function DashboardLayout() {
  const { sidebarCollapsed } = useSelector((state) => state.ui);

  return (
    <div className="flex min-h-screen bg-surface dark:bg-slate-950">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1400px] animate-fadeIn">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
