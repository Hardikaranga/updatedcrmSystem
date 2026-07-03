import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Toaster } from "react-hot-toast";

import { bootstrapSession, forceLogout } from "./features/auth/authSlice";
import { syncResolvedTheme } from "./features/ui/uiSlice";
import LoginPage from "./features/auth/LoginPage";
import ForgotPasswordPage from "./features/auth/ForgotPasswordPage";
import ResetPasswordPage from "./features/auth/ResetPasswordPage";

import ProtectedRoute from "./routes/ProtectedRoute";
import DashboardLayout from "./components/layout/DashboardLayout";
import NotFoundPage from "./routes/NotFoundPage";

import DashboardPage from "./features/dashboard/DashboardPage";
import NotificationsPage from "./features/notifications/NotificationsPage";
import ProfilePage from "./features/profile/ProfilePage";
import SettingsPage from "./features/settings/SettingsPage";
import ComingSoonPage from "./components/common/ComingSoonPage";
import CandidatePage from "./features/candidates/CandidatePage";
import JobOpeningPage from "./features/jobs/JobOpeningPage";
import InterviewPage from "./features/interviews/InterviewPage";
import ApplicationPage from "./features/applications/Application";
import OfferPage from "./features/offers/OfferPage";
import RecruitorPage from "./features/recruiters/RecruitorPage";
import Onboarding from "./features/onboarding/Onboarding";
import ResumesPage from "./features/resumes/ResumesPage";
import Pipeline from "./features/pipeline/Pipeline";
import Calendar from "./features/calendar/Calendar";
import Report from "./features/reports/Report";

export default function App() {
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.ui.theme);
  const resolvedTheme = useSelector((state) => state.ui.resolvedTheme);
  const isDark = resolvedTheme === "dark";

  useEffect(() => {
    dispatch(bootstrapSession());

    // Auto-logout: if a refresh attempt fails anywhere (axios interceptor), sync Redux state
    const onAuthLogout = () => dispatch(forceLogout());
    window.addEventListener("auth:logout", onAuthLogout);
    return () => window.removeEventListener("auth:logout", onAuthLogout);
  }, [dispatch]);

  useEffect(() => {
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e) => {
      document.documentElement.classList.toggle("dark", e.matches);
      dispatch(syncResolvedTheme(e.matches ? "dark" : "light"));
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [theme, dispatch]);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            fontSize: "14px",
            borderRadius: "10px",
            border: `1px solid ${isDark ? "#27272a" : "#E5E7EB"}`,
            boxShadow: "0 10px 30px -5px rgba(17,24,39,0.35)",
            background: isDark ? "#18181b" : "#ffffff",
            color: isDark ? "#f4f4f5" : "#111827",
          },
          success: { iconTheme: { primary: "#22C55E", secondary: "#fff" } },
          error: { iconTheme: { primary: "#EF4444", secondary: "#fff" } },
        }}
      />
      <Routes>
        {/* Public auth routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Protected app routes - any authenticated role */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/jobs" element={<JobOpeningPage />} />
            <Route path="/candidates" element={<CandidatePage />} />
            <Route path="/resumes" element={<ResumesPage />} />
            <Route path="/applications" element={<ApplicationPage />} />
            <Route path="/interviews" element={<InterviewPage />} />
            <Route path="/pipeline" element={<Pipeline />} />
            <Route path="/offers" element={<OfferPage />} />
            <Route path="/calendar" element={<Calendar/>} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        {/* Protected + role-restricted routes (Admin, HR only) */}
        <Route element={<ProtectedRoute allowedRoles={["Admin", "HR"]} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/recruiters" element={<RecruitorPage />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/reports" element={<Report />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
