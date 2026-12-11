import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/features/auth/AuthProvider";
import { ToastProvider } from "@/components/ui/Toast";
import { NavigationGuardProvider } from "@/features/navigation/NavigationGuard";
import { ThemeProvider } from "@/features/theme/ThemeProvider";
import { themeInitScript } from "@/features/theme/theme";

export const metadata: Metadata = {
  title: { default: "Internship Recos", template: "%s · Internship Recos" },
  description: "Find, filter and save internships matched to your skills and interests.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8F6F1" },
    { media: "(prefers-color-scheme: dark)", color: "#0D1524" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        {/* Sets data-theme before first paint to avoid a flash of the wrong theme. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <NavigationGuardProvider>{children}</NavigationGuardProvider>
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
