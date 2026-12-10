import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** A bordered container for lists and tables. Children are separated by dividers. */
export function Panel({ children, className, as: Tag = "div" }: { children: ReactNode; className?: string; as?: "div" | "ul" | "ol" }) {
  return <Tag className={cn("overflow-hidden rounded-lg border border-line bg-surface", className)}>{children}</Tag>;
}
