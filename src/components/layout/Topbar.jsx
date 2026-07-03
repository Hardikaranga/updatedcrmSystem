import { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { Menu, Bell, ChevronDown, LogOut, UserCircle, Settings } from "lucide-react";
import toast from "react-hot-toast";
import { setMobileSidebarOpen } from "../../features/ui/uiSlice";
import { useAuth } from "../../hooks/useAuth";
import Avatar from "../ui/Avatar";
import Badge from "../ui/Badge";

export default function Topbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { items: notifications } = useSelector((state) => state.notifications);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const handleLogout = async () => {
    await logout();
    toast.success("You've been logged out");
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-white/80 px-4 backdrop-blur sm:px-6 dark:border-slate-800 dark:bg-slate-900/80">
      <button
        className="rounded-lg p-2 text-muted hover:bg-gray-100 dark:hover:bg-slate-800 lg:hidden"
        onClick={() => dispatch(setMobileSidebarOpen(true))}
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="hidden text-sm text-muted lg:block">
        Welcome back, <span className="font-medium text-ink dark:text-slate-100">{user?.name?.split(" ")[0]}</span>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          to="/notifications"
          className="relative rounded-lg p-2 text-muted hover:bg-gray-100 hover:text-ink dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-danger text-[10px] font-bold text-white">
              {unreadCount}
            </span>
          )}
        </Link>

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-2 rounded-lg py-1.5 pl-1.5 pr-2.5 hover:bg-gray-100 dark:hover:bg-slate-800"
          >
            <Avatar src={user?.avatar} name={user?.name} size="sm" />
            <div className="hidden text-left sm:block">
              <p className="text-sm font-medium leading-tight text-ink dark:text-slate-100">{user?.name}</p>
              <p className="text-xs leading-tight text-muted">{user?.role}</p>
            </div>
            <ChevronDown className="hidden h-4 w-4 text-muted sm:block" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 animate-slideUp rounded-xl border border-border bg-white p-1.5 shadow-popover dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2.5 border-b border-border px-3 py-2.5 dark:border-slate-800">
                <Avatar src={user?.avatar} name={user?.name} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink dark:text-slate-100">{user?.name}</p>
                  <p className="truncate text-xs text-muted">{user?.email}</p>
                </div>
              </div>
              <div className="px-3 py-2">
                <Badge tone="primary">{user?.role}</Badge>
              </div>
              <Link
                to="/profile"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink hover:bg-gray-50 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <UserCircle className="h-4 w-4 text-muted" /> My Profile
              </Link>
              <Link
                to="/settings"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink hover:bg-gray-50 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <Settings className="h-4 w-4 text-muted" /> Settings
              </Link>
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-danger hover:bg-red-50 dark:hover:bg-red-950/40"
              >
                <LogOut className="h-4 w-4" /> Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
