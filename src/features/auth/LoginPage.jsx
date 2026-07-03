import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Mail, Lock } from "lucide-react";
import toast from "react-hot-toast";
import { useEffect } from "react";
import AuthLayout from "./AuthLayout";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { login } from "./authSlice";

const DEMO_ACCOUNTS = [
  { role: "Admin", email: "admin@hirely.com", password: "Admin@123" },
  { role: "Recruiter", email: "recruiter@hirely.com", password: "Recruiter@123" },
  { role: "HR", email: "hr@hirely.com", password: "Hr@12345" },
];

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { status, error, user } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({ defaultValues: { email: "", password: "", remember: true } });

  useEffect(() => {
    if (user) {
      const redirectTo = location.state?.from?.pathname || "/dashboard";
      navigate(redirectTo, { replace: true });
    }
  }, [user, navigate, location.state]);

  const onSubmit = async (values) => {
    const result = await dispatch(login(values));
    if (login.fulfilled.match(result)) {
      toast.success(`Welcome back, ${result.payload.user.name.split(" ")[0]}!`);
    } else {
      toast.error(result.payload || "Login failed");
    }
  };

  const fillDemo = (account) => {
    setValue("email", account.email);
    setValue("password", account.password);
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your recruiting workspace">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Email address"
          type="email"
          icon={Mail}
          placeholder="you@company.com"
          required
          error={errors.email?.message}
          {...register("email", {
            required: "Email is required",
            pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email address" },
          })}
        />
        <Input
          label="Password"
          type="password"
          icon={Lock}
          placeholder="••••••••"
          required
          error={errors.password?.message}
          {...register("password", {
            required: "Password is required",
            minLength: { value: 6, message: "Password must be at least 6 characters" },
          })}
        />

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-border text-primary focus:ring-primary-200 dark:border-slate-600 dark:bg-slate-900"
              {...register("remember")}
            />
            Remember me
          </label>
          <Link to="/forgot-password" className="text-sm font-medium text-primary hover:text-primary-800">
            Forgot password?
          </Link>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger">
            {error}
          </div>
        )}

        <Button type="submit" className="w-full" size="lg" loading={status === "loading"}>
          Sign in
        </Button>
      </form>

      <div className="mt-8">
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border dark:border-slate-800" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-surface px-2 text-muted dark:bg-slate-950">Demo accounts</span>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.role}
              type="button"
              onClick={() => fillDemo(acc)}
              className="rounded-lg border border-border bg-white px-2 py-2 text-xs font-medium text-muted hover:border-primary-200 hover:bg-primary-50 hover:text-primary-800 dark:bg-slate-900 dark:border-slate-700 dark:hover:bg-primary-950/30"
            >
              {acc.role}
            </button>
          ))}
        </div>
      </div>
    </AuthLayout>
  );
}
