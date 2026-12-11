"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, UserRound } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { InlineAlert } from "@/components/ui/Feedback";
import { auth, AuthError } from "@/services";
import { fieldErrors, registerSchema, type FieldErrors } from "@/lib/validation";

type Fields = "fullName" | "email" | "password" | "confirmPassword";
const ORDER: Fields[] = ["fullName", "email", "password", "confirmPassword"];

/** Wireframe 02: Full name, Email, Password, Confirm password; redirects to Login after success. */
export function RegisterForm() {
  const router = useRouter();
  const [values, setValues] = useState<Record<Fields, string>>({ fullName: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState<FieldErrors<Fields>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const refs = useRef<Partial<Record<Fields, HTMLInputElement | null>>>({});

  const set = (key: Fields) => (e: React.ChangeEvent<HTMLInputElement>) => setValues((v) => ({ ...v, [key]: e.target.value }));

  const validateField = (key: Fields) => {
    const parsed = registerSchema.safeParse(values);
    const errs = parsed.success ? {} : fieldErrors<Fields>(parsed.error);
    if (values[key] === "") return; // don't nag on untouched fields
    setErrors((prev) => ({ ...prev, [key]: errs[key] }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsed = registerSchema.safeParse(values);
    if (!parsed.success) {
      const errs = fieldErrors<Fields>(parsed.error);
      setErrors(errs);
      const first = ORDER.find((k) => errs[k]);
      if (first) refs.current[first]?.focus();
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      await auth.signUp(parsed.data);
      router.push(`/login?registered=1&email=${encodeURIComponent(parsed.data.email)}`);
    } catch (err) {
      if (err instanceof AuthError && err.code === "email_taken") {
        setErrors({ email: err.message });
        refs.current.email?.focus();
      } else {
        setFormError(err instanceof AuthError ? err.message : "Something went wrong. Try again.");
      }
      setSubmitting(false);
    }
  };

  const input = (key: Fields, label: string, type: string, autoComplete: string, icon: React.ReactNode, hint?: string) => (
    <Field label={label} error={errors[key]} hint={hint}>
      {(a) => (
        <Input
          {...a}
          ref={(el) => {
            refs.current[key] = el;
          }}
          type={type}
          autoComplete={autoComplete}
          leadingIcon={icon}
          value={values[key]}
          onChange={set(key)}
          onBlur={() => validateField(key)}
        />
      )}
    </Field>
  );

  return (
    <>
      <h1 className="text-center text-xl font-semibold text-ink">Create your account</h1>
      <p className="mt-1.5 text-center text-sm text-ink-secondary">It takes a minute. You&apos;ll add skills next.</p>
      {formError && (
        <InlineAlert tone="error" className="mt-6">
          {formError}
        </InlineAlert>
      )}
      <form onSubmit={onSubmit} noValidate className="mt-6 flex flex-col gap-4">
        {input("fullName", "Full name", "text", "name", <UserRound size={17} />)}
        {input("email", "Email", "email", "email", <Mail size={17} />)}
        {input("password", "Password", "password", "new-password", <Lock size={17} />, "At least 8 characters")}
        {input("confirmPassword", "Confirm password", "password", "new-password", <Lock size={17} />)}
        <Button type="submit" loading={submitting} loadingLabel="Creating account" className="mt-2 w-full">
          Create account
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-secondary">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
          Log in
        </Link>
      </p>
    </>
  );
}
