import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { Mail, ArrowLeft, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import AuthLayout from "./AuthLayout";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { forgotPassword } from "./authSlice";

export default function ForgotPasswordPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { forgotPasswordStatus, forgotPasswordDemoToken } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm({ defaultValues: { email: "" } });

  const submitted = forgotPasswordStatus === "succeeded";

  const onSubmit = async (values) => {
    const result = await dispatch(forgotPassword(values.email));
    if (forgotPassword.fulfilled.match(result)) {
      toast.success("Reset instructions sent");
    } else {
      toast.error(result.payload || "Something went wrong");
    }
  };

  if (submitted) {
    return (
      <AuthLayout title="Check your email" subtitle={`We've sent reset instructions to ${getValues("email")}`}>
        <div className="rounded-xl border border-border bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-green-100 text-success">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm text-muted">
            Didn't get the email? Check your spam folder, or try again in a few minutes.
          </p>

          {forgotPasswordDemoToken && (
            <div className="mt-4 rounded-lg bg-primary-50 p-3 text-xs text-primary-800 dark:bg-primary-950/30 dark:text-primary-300">
              <p className="font-medium">Demo mode — no real email is sent.</p>
              <button
                className="mt-2 font-semibold underline underline-offset-2"
                onClick={() => navigate(`/reset-password?token=${forgotPasswordDemoToken}`)}
              >
                Click here to continue to Reset Password →
              </button>
            </div>
          )}
        </div>
        <Link
          to="/login"
          className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-800"
        >
          <ArrowLeft className="h-4 w-4" /> Back to sign in
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you instructions to reset it"
    >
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
        <Button type="submit" className="w-full" size="lg" loading={forgotPasswordStatus === "loading"}>
          Send reset instructions
        </Button>
      </form>
      <Link
        to="/login"
        className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-800"
      >
        <ArrowLeft className="h-4 w-4" /> Back to sign in
      </Link>
    </AuthLayout>
  );
}
