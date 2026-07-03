import { useMemo } from "react";
import { useSelector } from "react-redux";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Briefcase, Users, ClipboardList, CalendarClock, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card, CardHeader, CardBody } from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Avatar from "../../components/ui/Avatar";
import PageHeader from "../../components/common/PageHeader";
import { useAuth } from "../../hooks/useAuth";

import jobs from "../../data/jobs.json";
import candidates from "../../data/candidates.json";
import applications from "../../data/applications.json";
import interviews from "../../data/interviews.json";

const HIRES_TREND = [
  { month: "Jan", hires: 4, applications: 38 },
  { month: "Feb", hires: 6, applications: 44 },
  { month: "Mar", hires: 5, applications: 51 },
  { month: "Apr", hires: 8, applications: 60 },
  { month: "May", hires: 7, applications: 55 },
  { month: "Jun", hires: 9, applications: 68 },
];

const PIPELINE_COLORS = ["#A78BFA", "#7C3AED", "#F59E0B", "#22C55E", "#EF4444"];

const stageOrder = ["Applied", "Screening", "Interview", "Offer", "Hired"];

function StatCard({ icon: Icon, label, value, delta, positive = true }) {
  return (
    <Card>
      <CardBody className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-muted">{label}</p>
          <p className="mt-2 text-2xl font-bold text-ink dark:text-slate-100">{value}</p>
          {delta && (
            <p className={`mt-1.5 inline-flex items-center gap-1 text-xs font-medium ${positive ? "text-success" : "text-danger"}`}>
              {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
              {delta}
            </p>
          )}
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-700 dark:bg-primary-950/40 dark:text-primary-300">
          <Icon className="h-5 w-5" />
        </div>
      </CardBody>
    </Card>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const isDark = useSelector((state) => state.ui.resolvedTheme === "dark");
  const gridColor = isDark ? "#27272a" : "#E5E7EB";
  const axisTextColor = isDark ? "#94a3b8" : "#6B7280";
  const tooltipStyle = {
    borderRadius: 10,
    border: `1px solid ${isDark ? "#3f3f46" : "#E5E7EB"}`,
    fontSize: 12,
    backgroundColor: isDark ? "#18181b" : "#ffffff",
    color: isDark ? "#f4f4f5" : "#111827",
  };

  const pipelineData = useMemo(() => {
    const counts = stageOrder.reduce((acc, stage) => ({ ...acc, [stage]: 0 }), {});
    applications.forEach((a) => {
      if (counts[a.stage] !== undefined) counts[a.stage] += 1;
    });
    return stageOrder.map((stage) => ({ name: stage, value: counts[stage] }));
  }, []);

  const upcomingInterviews = interviews
    .filter((i) => i.status === "Scheduled")
    .slice(0, 3);

  const recentCandidates = [...candidates]
    .sort((a, b) => new Date(b.addedOn) - new Date(a.addedOn))
    .slice(0, 5);

  const candidateName = (id) => candidates.find((c) => c.id === id)?.name || "Unknown";
  const jobTitle = (id) => jobs.find((j) => j.id === id)?.title || "Unknown role";
  const candidateAvatar = (id) => candidates.find((c) => c.id === id)?.avatar;

  return (
    <div>
      <PageHeader
        title={`Good to see you, ${user?.name?.split(" ")[0]}`}
        subtitle="Here's what's happening across your hiring pipeline today."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Briefcase} label="Open Positions" value={jobs.filter((j) => j.status === "Open").length} delta="2 new this week" />
        <StatCard icon={Users} label="Active Candidates" value={candidates.length} delta="12% vs last month" />
        <StatCard icon={ClipboardList} label="Applications" value={applications.length} delta="8% vs last month" />
        <StatCard icon={CalendarClock} label="Interviews Scheduled" value={interviews.filter((i) => i.status === "Scheduled").length} delta="On track" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Hiring trend" subtitle="Applications received vs. candidates hired" />
          <CardBody>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={HIRES_TREND} margin={{ left: -20 }}>
                <defs>
                  <linearGradient id="colorApplications" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A78BFA" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#A78BFA" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorHires" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: axisTextColor }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: axisTextColor }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={tooltipStyle}
                />
                <Area type="monotone" dataKey="applications" stroke="#A78BFA" fill="url(#colorApplications)" strokeWidth={2} name="Applications" />
                <Area type="monotone" dataKey="hires" stroke="#22C55E" fill="url(#colorHires)" strokeWidth={2} name="Hires" />
              </AreaChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Pipeline distribution" subtitle="Applications by stage" />
          <CardBody>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={pipelineData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                >
                  {pipelineData.map((_, index) => (
                    <Cell key={index} fill={PIPELINE_COLORS[index % PIPELINE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: 12, color: axisTextColor }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Recently added candidates" />
          <div className="divide-y divide-border dark:divide-slate-800">
            {recentCandidates.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar src={c.avatar} name={c.name} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink dark:text-slate-100">{c.name}</p>
                    <p className="truncate text-xs text-muted">{c.currentTitle} · {c.currentCompany}</p>
                  </div>
                </div>
                <Badge
                  tone={
                    c.status === "Hired" ? "success" : c.status === "Offer Extended" ? "primary" : c.status === "New" ? "info" : "default"
                  }
                >
                  {c.status}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Upcoming interviews" />
          <div className="divide-y divide-border dark:divide-slate-800">
            {upcomingInterviews.length === 0 && (
              <p className="px-5 py-6 text-center text-sm text-muted">No interviews scheduled.</p>
            )}
            {upcomingInterviews.map((i) => (
              <div key={i.id} className="flex items-center gap-3 px-5 py-3.5">
                <Avatar src={candidateAvatar(i.candidateId)} name={candidateName(i.candidateId)} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink dark:text-slate-100">{candidateName(i.candidateId)}</p>
                  <p className="truncate text-xs text-muted">{i.round} · {jobTitle(i.jobId)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium text-ink dark:text-slate-100">{i.date}</p>
                  <p className="text-xs text-muted">{i.time}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
