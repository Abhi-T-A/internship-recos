"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Checkbox } from "@/components/ui/Checkbox";
import { InlineAlert } from "@/components/ui/Feedback";
import { AuthError, isDemoMode } from "@/services";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/services/mock/auth";
import { fieldErrors, loginSchema, type FieldErrors } from "@/lib/validation";
import { useAuth } from "./AuthProvider";
import { GoogleButton } from "./GoogleButton";

type Fields = "email" | "password";

function safeNext(next: string | null): string {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}

export function LoginForm() {
  const { signIn, status } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const justRegistered = params.get("registered") === "1";

  const [email, setEmail] = useState(params.get("email") ?? "");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors<Fields>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (status === "signed-in") router.replace(next);
  }, [status, router, next]);

  useEffect(() => {
    (justRegistered ? passwordRef : emailRef).current?.focus();
  }, [justRegistered]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsed = loginSchema.safeParse({ email, password, remember });
    if (!parsed.success) {
      const errs = fieldErrors<Fields>(parsed.error);
      setErrors(errs);
      (errs.email ? emailRef : passwordRef).current?.focus();
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      await signIn(parsed.data.email, parsed.data.password, parsed.data.remember);
      router.replace(next);
    } catch (err) {
      setPassword("");
      setFormError(err instanceof AuthError ? err.message : "Something went wrong. Try again.");
      passwordRef.current?.focus();
      setSubmitting(false);
    }
  };

  return (
    <>
      <h1 className="text-center text-xl font-semibold text-ink">Log in to your account</h1>
      <p className="mt-1.5 text-center text-sm text-ink-secondary">Pick up where you left off.</p>

      {justRegistered && !formError && (
        <InlineAlert tone="success" className="mt-6">
          {isDemoMode
            ? "Account created. Log in to continue."
            : "Account created. Check your inbox to confirm your email, then log in."}
        </InlineAlert>
      )}
      {formError && (
        <InlineAlert tone="error" className="mt-6">
          {formError}
        </InlineAlert>
      )}

      <form onSubmit={onSubmit} noValidate className="mt-6 flex flex-col gap-4">
        <Field label="Email" error={errors.email}>
          {(a) => (
            <Input
              {...a}
              ref={emailRef}
              type="email"
              autoComplete="email"
              placeholder="you@college.edu"
              leadingIcon={<Mail size={17} />}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          )}
        </Field>
        <Field label="Password" error={errors.password}>
          {(a) => (
            <Input
              {...a}
              ref={passwordRef}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              leadingIcon={<Lock size={17} />}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="inline-flex size-9 items-center justify-center rounded-md text-ink-secondary hover:text-ink"
                >
                  {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                </button>
              }
            />
          )}
        </Field>
        <div className="-mt-1 flex items-center justify-between gap-3">
          <Checkbox label="Remember me" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          <Link href="/forgot-password" className="text-sm text-primary underline-offset-4 hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" loading={submitting} loadingLabel="Signing in" className="mt-1 w-full">
          Log in
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wide text-ink-secondary" aria-hidden="true">
        <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
      </div>
      <GoogleButton onError={setFormError} />

      <p className="mt-6 text-center text-sm text-ink-secondary">
        New here?{" "}
        <Link href="/register" className="font-semibold text-primary underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>

      {isDemoMode && (
        <div className="mt-6 rounded-md bg-background px-4 py-3 text-sm text-ink-secondary">
          Demo account: <span className="font-medium text-ink">{DEMO_EMAIL}</span> /{" "}
          <span className="font-medium text-ink">{DEMO_PASSWORD}</span>.{" "}
          <button
            type="button"
            className="font-semibold text-primary underline underline-offset-4"
            onClick={() => {
              setEmail(DEMO_EMAIL);
              setPassword(DEMO_PASSWORD);
              setErrors({});
            }}
          >
            Fill in
          </button>
        </div>
      )}
    </>
  );
}

