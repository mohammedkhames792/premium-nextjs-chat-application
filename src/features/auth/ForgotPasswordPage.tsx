import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, MailCheck, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { forgotSchema, type ForgotValues } from "@/lib/validation";
import { authService } from "@/services/authService";
import { AuthLayout } from "./AuthLayout";

export function ForgotPasswordPage() {
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<ForgotValues>({ resolver: zodResolver(forgotSchema), defaultValues: { email: "" } });

  const reset = useMutation({ mutationFn: (v: ForgotValues) => authService.requestPasswordReset(v.email) });

  return (
    <AuthLayout title="Reset your password" subtitle="Enter your email and we'll send you a (simulated) reset link.">
      {reset.isSuccess ? (
        <div className="rounded-2xl border border-success/30 bg-success/10 p-6 text-center">
          <MailCheck className="mx-auto text-success" size={36} />
          <h2 className="mt-3 text-lg font-semibold text-ink">Check your inbox</h2>
          <p className="mt-1 text-sm text-muted">
            If an account exists for <span className="text-ink">{getValues("email")}</span>, a reset link is on its way.
            (Demo only — no email is sent.)
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit((v) => reset.mutate(v))} className="space-y-4" noValidate>
          <Field
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            icon={<Mail size={16} />}
            error={errors.email?.message}
            {...register("email")}
          />
          <Button type="submit" block loading={reset.isPending}>
            Send reset link
          </Button>
        </form>
      )}
      <a
        href="#/login"
        className="mt-8 flex items-center justify-center gap-2 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft size={16} /> Back to sign in
      </a>
    </AuthLayout>
  );
}
