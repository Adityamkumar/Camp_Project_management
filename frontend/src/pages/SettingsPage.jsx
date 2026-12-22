import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { BadgeCheck, KeyRound, MailWarning, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import api, { getErrorMessage } from "../lib/api";
import { getUserName } from "../lib/utils";
import { useAuthStore } from "../store/auth.store";
import Avatar from "../components/ui/Avatar";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";

const passwordSchema = z
  .object({
    oldPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(6, "New password must be at least 6 characters"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export default function SettingsPage() {
  const user = useAuthStore((state) => state.user);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const resendMutation = useMutation({
    mutationFn: () => api.post("/auth/resend-email-verification"),
    onSuccess: () => toast.success("Verification email sent"),
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const changePassword = useMutation({
    mutationFn: ({ oldPassword, newPassword }) =>
      api.post("/auth/change-password", { oldPassword, newPassword }),
    onSuccess: () => {
      toast.success("Password updated");
      reset();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your profile and account security.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">Profile</h2>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <Avatar name={getUserName(user)} size="lg" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900">
              {getUserName(user)}
            </p>
            <p className="text-sm text-slate-500">@{user?.username}</p>
            <p className="text-sm text-slate-500">{user?.email}</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
          {user?.isEmailVerified ? (
            <Badge className="bg-emerald-50 text-emerald-700 ring-emerald-600/20">
              <BadgeCheck className="size-3.5" /> Email verified
            </Badge>
          ) : (
            <>
              <Badge className="bg-amber-50 text-amber-700 ring-amber-600/20">
                <MailWarning className="size-3.5" /> Email not verified
              </Badge>
              <Button
                variant="secondary"
                size="sm"
                loading={resendMutation.isPending}
                onClick={() => resendMutation.mutate()}
              >
                Resend verification email
              </Button>
            </>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <KeyRound className="size-4" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Change password
            </h2>
            <p className="text-sm text-slate-500">
              Use at least 6 characters for your new password.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit((values) => changePassword.mutate(values))}
          className="mt-5 max-w-md space-y-4"
          noValidate
        >
          <Input
            label="Current password"
            type="password"
            autoComplete="current-password"
            error={errors.oldPassword?.message}
            {...register("oldPassword")}
          />
          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            error={errors.newPassword?.message}
            {...register("newPassword")}
          />
          <Input
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />

          <Button
            type="submit"
            loading={isSubmitting || changePassword.isPending}
          >
            <ShieldCheck className="size-4" /> Update password
          </Button>
        </form>
      </section>
    </div>
  );
}
