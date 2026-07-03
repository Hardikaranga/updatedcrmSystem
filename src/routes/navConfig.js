import {
  LayoutDashboard,
  Briefcase,
  Users,
  FileText,
  ClipboardList,
  CalendarClock,
  Kanban,
  UserCog,
  FileSignature,
  UserPlus,
  Calendar,
  BarChart3,
  Bell,
  Settings,
} from "lucide-react";

// roles: which roles can view this nav item. Omit for "everyone".
export const NAV_SECTIONS = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", to: "/dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Recruitment",
    items: [
      { label: "Job Openings", to: "/jobs", icon: Briefcase },
      { label: "Candidates", to: "/candidates", icon: Users },
      { label: "Resumes", to: "/resumes", icon: FileText },
      { label: "Applications", to: "/applications", icon: ClipboardList },
      { label: "Interviews", to: "/interviews", icon: CalendarClock },
      { label: "Pipeline", to: "/pipeline", icon: Kanban },
    ],
  },
  {
    label: "People",
    items: [
      { label: "Recruiters", to: "/recruiters", icon: UserCog, roles: ["Admin", "HR"] },
      { label: "Offers", to: "/offers", icon: FileSignature },
      { label: "Onboarding", to: "/onboarding", icon: UserPlus, roles: ["Admin", "HR"] },
    ],
  },
  {
    label: "Insights",
    items: [
      { label: "Calendar", to: "/calendar", icon: Calendar },
      { label: "Reports & Analytics", to: "/reports", icon: BarChart3, roles: ["Admin", "HR"] },
    ],
  },
  {
    label: "General",
    items: [
      { label: "Notifications", to: "/notifications", icon: Bell },
      { label: "Settings", to: "/settings", icon: Settings },
    ],
  },
];
