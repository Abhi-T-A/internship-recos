import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import { Logo } from "@/components/layout/Logo";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <Logo />
      <h1 className="mt-10 text-2xl font-bold text-primary">Page not found</h1>
      <p className="mt-2 text-ink-secondary">The page you were looking for doesn&apos;t exist or has moved.</p>
      <Link href="/dashboard" className={buttonClasses("primary", "md", "mt-6")}>
        Go to dashboard
      </Link>
    </main>
  );
}
