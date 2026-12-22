import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { z } from "zod";
import api, { getErrorMessage } from "../../lib/api";
import { useAuthStore } from "../../store/auth.store";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";

const schema = z.object({
  fullName: z.string().trim().optional(),
  username: z
    .string()
    .trim()
    .min(1, "Username is required")
    .min(3, "Username must be at least 3 characters")
    .regex(
      /^[a-z0-9_]+$/,
      "Use only lowercase letters, numbers and underscores",
    ),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .pipe(z.email("Email is invalid")),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export default function RegisterPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [serverError, setServerError] = useState("");
  const [registeredEmail, setRegisteredEmail] = useState("");

  if (user) {
    return <Navigate to="/projects" replace />;
  }

  const onSubmit = async (values) => {
    setServerError("");

    try {
      await api.post("/auth/register", values);
      setRegisteredEmail(values.email);
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  };

  if (registeredEmail) {
    return (
      <div className="text-center">
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <MailCheck className="size-6" />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900">
          Check your inbox
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          We sent a verification link to{" "}
          <span className="font-medium text-slate-700">{registeredEmail}</span>.
          Verify your email to secure your account.
        </p>
        <Button className="mt-6 w-full" onClick={() => navigate("/login")}>
          Go to sign in
        </Button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">
        Create your account
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Start managing projects with your team.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
        {serverError && (
          <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
            {serverError}
          </div>
        )}

        <Input
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="Jane Doe"
          error={errors.fullName?.message}
          {...register("fullName")}
        />

        <Input
          label="Username"
          type="text"
          autoComplete="username"
          placeholder="janedoe"
          error={errors.username?.message}
          {...register("username")}
        />

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />

        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 6 characters"
          error={errors.password?.message}
          {...register("password")}
        />

        <Button type="submit" loading={isSubmitting} className="w-full">
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-medium text-indigo-600 hover:text-indigo-500"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
