import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Mail, Sparkles } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { DEMO_CREDENTIALS } from "@/constants";
import { navigate } from "@/lib/router";
import { loginSchema, type LoginValues } from "@/lib/validation";
import { authService } from "@/services/authService";
import { useAuthStore } from "@/stores/authStore";
import { AuthLayout } from "./AuthLayout";
import { PasswordField } from "./PasswordField";

export function LoginPage() {
  const signIn = useAuthStore((s) => s.signIn);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    // Pre-filled with the demo account so the first-run experience is one click.
    defaultValues: { email: DEMO_CREDENTIALS.email, password: DEMO_CREDENTIALS.password, remember: true },
  });

  const login = useMutation({
    mutationFn: (v: LoginValues) => authService.login(v.email, v.password),
    onSuccess: (user, v) => {
      signIn(user.id, v.remember);
      toast.success(`Welcome back, ${user.name.split(" ")[0]}!`);
      navigate("/chat", "replace");
    },
  });

  const loginAsDemo = () => {
    if (login.isPending) return;
    setValue("email", DEMO_CREDENTIALS.email, { shouldValidate: true });
    setValue("password", DEMO_CREDENTIALS.password, { shouldValidate: true });
    login.mutate({ email: DEMO_CREDENTIALS.email, password: DEMO_CREDENTIALS.password, remember: true });
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to pick up your conversations right where you left off.">
      <form onSubmit={handleSubmit((v) => login.mutate(v))} className="space-y-4" noValidate>
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          icon={<Mail size={16} />}
          error={errors.email?.message}
          {...register("email")}
        />
        <PasswordField
          label="Password"
          autoComplete="current-password"
          placeholder="Your password"
          error={errors.password?.message}
          {...register("password")}
        />

        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-muted select-none">
            <input
              type="checkbox"
              aria-label="Remember me"
              className="h-4 w-4 accent-primary"
              {...register("remember")}
            />
            Remember me
          </label>
          <a href="#/forgot-password" className="text-sm font-medium text-accent hover:underline">
            Forgot password?
          </a>
        </div>

        {login.error && (
          <p
            role="alert"
            className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-sm text-rose-300"
          >
            {login.error.message}
          </p>
        )}

        <Button type="submit" block loading={login.isPending}>
          Sign in
        </Button>

        <div className="flex items-center gap-3 py-1 text-xs text-muted">
          <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
        </div>

        <Button
          variant="secondary"
          block
          icon={<Sparkles size={16} className="text-accent" />}
          onClick={loginAsDemo}
          disabled={login.isPending}
        >
          Continue with demo account
        </Button>
        <p className="text-center text-xs leading-relaxed text-muted">
          Demo account: <span className="font-mono text-ink/80">{DEMO_CREDENTIALS.email}</span>
          <br />
          Password: <span className="font-mono text-ink/80">{DEMO_CREDENTIALS.password}</span>
        </p>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        New to Lumora?{" "}
        <a href="#/register" className="font-semibold text-accent hover:underline">
          Create an account
        </a>
      </p>
    </AuthLayout>
  );
}
