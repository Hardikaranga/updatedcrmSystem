import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { Lock, CheckCircle2, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import AuthLayout from "./AuthLayout";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { resetPassword } from "./authSlice";

export default function ResetPasswordPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const { resetPasswordStatus, resetPasswordMessage } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ defaultValues: { password: "", confirmPassword: "" } });

  const password = watch("password");

  const onSubmit = async (values) => {
    const result = await dispatch(resetPassword({ token, newPassword: values.password }));
    if (resetPassword.fulfilled.match(result)) {
      toast.success("Password reset successfully");
    } else {
      toast.error(result.payload || "Could not reset password");
    }
  };

  if (!token) {
    return (
      <AuthLayout title="Invalid link" subtitle="This password reset link is missing or malformed.">
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-danger">
          Please request a new password reset link.
        </div>
        <Link
          to="/forgot-password"
          className="mt-6 inline-block text-sm font-medium text-primary hover:text-primary-800"
        >
          Request a new link →
        </Link>
      </AuthLayout>
    );
  }

  if (resetPasswordStatus === "succeeded") {
    return (
      <AuthLayout title="Password reset!" subtitle="Your password has been changed successfully.">
        <div className="rounded-xl border border-border bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-green-100 text-success">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm text-muted">You can now sign in using your new password.</p>
        </div>
        <Button className="mt-6 w-full" size="lg" onClick={() => navigate("/login")}>
          Continue to sign in
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Set a new password" subtitle="Choose a strong password you haven't used before">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="New password"
          type="password"
          icon={Lock}
          placeholder="••••••••"
          required
          error={errors.password?.message}
          {...register("password", {
            required: "Password is required",
            minLength: { value: 8, message: "Use at least 8 characters" },
            pattern: {
              value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
              message: "Include uppercase, lowercase, and a number",
            },
          })}
        />
        <Input
          label="Confirm new password"
          type="password"
          icon={Lock}
          placeholder="••••••••"
          required
          error={errors.confirmPassword?.message}
          {...register("confirmPassword", {
            required: "Please confirm your password",
            validate: (value) => value === password || "Passwords do not match",
          })}
        />

        {resetPasswordStatus === "failed" && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger">
            <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {resetPasswordMessage}
          </div>
        )}

        <Button type="submit" className="w-full" size="lg" loading={resetPasswordStatus === "loading"}>
          Reset password
        </Button>
      </form>
    </AuthLayout>
  );
}
