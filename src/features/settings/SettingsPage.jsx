import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { Bell, Lock, Palette, Sun, Moon, Monitor } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import { Card, CardHeader, CardBody } from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { setTheme } from "../ui/uiSlice";

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
        checked ? "bg-primary" : "bg-gray-200 dark:bg-slate-700"
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export default function SettingsPage() {
  const dispatch = useDispatch();
  const currentTheme = useSelector((state) => state.ui.theme);

  const [prefs, setPrefs] = useState({
    emailNotifications: true,
    interviewReminders: true,
    weeklyDigest: false,
    productUpdates: false,
  });

  const updatePref = (key) => setPrefs((p) => ({ ...p, [key]: !p[key] }));

  const handleThemeChange = (value) => {
    dispatch(setTheme(value));
    toast.success(`Theme set to ${value === "system" ? "system default" : value}`);
  };

  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage your account and workspace preferences" />

      <div className="space-y-6">
        <Card>
          <CardHeader
            title="Notification preferences"
            subtitle="Choose what you want to be notified about"
            action={<Bell className="h-4 w-4 text-muted" />}
          />
          <CardBody className="space-y-4">
            {[
              { key: "emailNotifications", label: "Email notifications", desc: "Receive updates via email" },
              { key: "interviewReminders", label: "Interview reminders", desc: "Get reminded before scheduled interviews" },
              { key: "weeklyDigest", label: "Weekly digest", desc: "A summary of hiring activity every Monday" },
              { key: "productUpdates", label: "Product updates", desc: "News about new features and improvements" },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-ink dark:text-slate-100">{item.label}</p>
                  <p className="text-xs text-muted">{item.desc}</p>
                </div>
                <Toggle checked={prefs[item.key]} onChange={() => updatePref(item.key)} />
              </div>
            ))}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Security" subtitle="Manage your password and sessions" action={<Lock className="h-4 w-4 text-muted" />} />
          <CardBody className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-ink dark:text-slate-100">Password</p>
              <p className="text-xs text-muted">Last changed 3 months ago</p>
            </div>
            <Button variant="secondary" size="sm">Change password</Button>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Appearance" subtitle="Personalize how Hirely looks for you" action={<Palette className="h-4 w-4 text-muted" />} />
          <CardBody>
            <div className="flex gap-3">
              {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => handleThemeChange(value)}
                  className={`flex flex-1 flex-col items-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-colors ${
                    currentTheme === value
                      ? "border-primary-300 bg-primary-50 text-primary-800 dark:border-primary-700 dark:bg-primary-950/40 dark:text-primary-300"
                      : "border-border text-muted hover:bg-gray-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted">
              "System" follows your device's light/dark setting automatically.
            </p>
          </CardBody>
        </Card>

        <div className="flex justify-end">
          <Button onClick={() => toast.success("Preferences saved")}>Save preferences</Button>
        </div>
      </div>
    </div>
  );
}
