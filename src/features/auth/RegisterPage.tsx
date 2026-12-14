import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Mail, User } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { navigate } from "@/lib/router";
import { registerSchema, type RegisterValues } from "@/lib/validation";
import { authService } from "@/services/authService";
import { useAuthStore } from "@/stores/authStore";
import { AuthLayout } from "./AuthLayout";
import { PasswordField } from "./PasswordField";

export function RegisterPage() {
  const signIn = useAuthStore((s) => s.signIn);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirm: "", terms: false },
  });

  const signUp = useMutation({
    mutationFn: (v: RegisterValues) => authService.register({ name: v.name, email: v.email, password: v.password }),
    onSuccess: (user) => {
      signIn(user.id, true);
      toast.success("Account created — welcome to Lumora!");
      navigate("/chat", "replace");
    },
  });

  return (
    <AuthLayout title="Create your account" subtitle="Join Lumora in seconds. Your data stays in this browser.">
      <form onSubmit={handleSubmit((v) => signUp.mutate(v))} className="space-y-4" noValidate>
        <Field
          label="Full name"
          autoComplete="name"
          placeholder="Jane Cooper"
          icon={<User size={16} />}
          error={errors.name?.message}
          {...register("name")}
        />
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
          autoComplete="new-password"
          placeholder="At least 8 characters"
          error={errors.password?.message}
          {...register("password")}
        />
        <PasswordField
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Repeat your password"
          error={errors.confirm?.message}
          {...register("confirm")}
        />

        <div>
          <label className="flex cursor-pointer items-start gap-2 text-sm text-muted select-none">
            <input
              type="checkbox"
              aria-label="Accept the demo terms"
              className="mt-0.5 h-4 w-4 accent-primary"
              {...register("terms")}
            />
            <span>
              I understand this is a local-only demo, that no data leaves this browser, and I accept the{" "}
              <span className="font-medium text-accent">demo terms</span>.
            </span>
          </label>
          {errors.terms && (
            <p role="alert" className="mt-1.5 text-xs text-rose-400">
              {errors.terms.message}
            </p>
          )}
        </div>

        {signUp.error && (
          <p
            role="alert"
            className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-sm text-rose-300"
          >
            {signUp.error.message}
          </p>
        )}

        <Button type="submit" block loading={signUp.isPending}>
          Create account
        </Button>
      </form>
      <p className="mt-8 text-center text-sm text-muted">
        Already have an account?{" "}
        <a href="#/login" className="font-semibold text-accent hover:underline">
          Sign in
        </a>
      </p>
    </AuthLayout>
  );
}
