import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Mail, Phone, Building2, BadgeCheck } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import { Card, CardHeader, CardBody } from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Avatar from "../../components/ui/Avatar";
import Badge from "../../components/ui/Badge";
import { useAuth } from "../../hooks/useAuth";

export default function ProfilePage() {
  const { user } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm({
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      title: user?.title || "",
      department: user?.department || "",
    },
  });

  const onSubmit = () => {
    // In a real app this would PATCH /users/:id. Here we just simulate persistence.
    toast.success("Profile updated");
  };

  return (
    <div>
      <PageHeader title="My Profile" subtitle="Manage your personal information" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardBody className="flex flex-col items-center text-center">
            <Avatar src={user?.avatar} name={user?.name} size="lg" className="h-20 w-20 text-xl" />
            <h3 className="mt-4 text-base font-semibold text-ink dark:text-slate-100">{user?.name}</h3>
            <p className="text-sm text-muted">{user?.title}</p>
            <Badge tone="primary" className="mt-3">
              <BadgeCheck className="h-3 w-3" /> {user?.role}
            </Badge>

            <div className="mt-6 w-full space-y-3 border-t border-border pt-5 text-left dark:border-slate-800">
              <div className="flex items-center gap-2.5 text-sm text-muted">
                <Mail className="h-4 w-4" /> {user?.email}
              </div>
              <div className="flex items-center gap-2.5 text-sm text-muted">
                <Phone className="h-4 w-4" /> {user?.phone}
              </div>
              <div className="flex items-center gap-2.5 text-sm text-muted">
                <Building2 className="h-4 w-4" /> {user?.department}
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Personal information" subtitle="Update your profile details" />
          <CardBody>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Full name"
                  required
                  error={errors.name?.message}
                  {...register("name", { required: "Name is required" })}
                />
                <Input
                  label="Email address"
                  type="email"
                  required
                  error={errors.email?.message}
                  {...register("email", {
                    required: "Email is required",
                    pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email" },
                  })}
                />
                <Input label="Phone number" {...register("phone")} />
                <Input label="Job title" {...register("title")} />
                <Input label="Department" containerClassName="sm:col-span-2" {...register("department")} />
              </div>
              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={!isDirty}>
                  Save changes
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
