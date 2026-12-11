"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useNavigationGuard } from "@/features/navigation/NavigationGuard";

/** next/link that asks before leaving a page with unsaved changes. */
export function GuardedLink({ onClick, ...props }: ComponentProps<typeof Link>) {
  const { confirmLeave } = useNavigationGuard();
  return (
    <Link
      {...props}
      onClick={(e) => {
        if (!confirmLeave()) {
          e.preventDefault();
          return;
        }
        onClick?.(e);
      }}
    />
  );
}
