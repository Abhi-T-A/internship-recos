"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { InlineAlert } from "@/components/ui/Feedback";
import { auth, AuthError } from "@/services";
import { forgotPasswordSchema } from "@/lib/validation";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    setError(undefined);
    setSubmitting(true);
    try {
      await auth.requestPasswordReset(parsed.data.email);
      setSent(true);
    } catch (err) {
      setFormError(err instanceof AuthError ? err.message : "Couldn't send the email. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <h1 className="text-center text-xl font-semibold text-ink">Reset your password</h1>
      <p className="mt-1.5 text-center text-sm text-ink-secondary">We&apos;ll email you a link to choose a new one.</p>
      {sent ? (
        <InlineAlert tone="success" className="mt-6">
          If an account exists for {email}, a reset link is on its way.
        </InlineAlert>
      ) : (
        <>
          {formError && (
            <InlineAlert tone="warning" className="mt-6">
              {formError}
            </InlineAlert>
          )}
          <form onSubmit={onSubmit} noValidate className="mt-6 flex flex-col gap-4">
            <Field label="Email" error={error}>
              {(a) => (
                <Input
                  {...a}
                  type="email"
                  autoComplete="email"
                  autoFocus
                  leadingIcon={<Mail size={17} />}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              )}
            </Field>
            <Button type="submit" loading={submitting} loadingLabel="Sending" className="w-full">
              Send reset link
            </Button>
          </form>
        </>
      )}
      <Link href="/login" className="mt-6 flex items-center justify-center gap-1.5 text-sm text-primary underline-offset-4 hover:underline">
        <ArrowLeft size={15} aria-hidden="true" /> Back to log in
      </Link>
    </>
  );
}
