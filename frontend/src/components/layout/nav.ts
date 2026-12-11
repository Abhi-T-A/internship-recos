import { Bell, Bookmark, CalendarClock, LayoutDashboard, Search, Sparkles, UserRound, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

/** Order follows the wireframe's navigation hierarchy (00_application_structure). */
export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/search", label: "Search", icon: Search },
  { href: "/recommendations", label: "Recommendations", icon: Sparkles },
  { href: "/saved", label: "Saved", icon: Bookmark },
  { href: "/schedules", label: "Scheduled searches", icon: CalendarClock },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/profile", label: "Profile", icon: UserRound },
];

export function isActive(pathname: string, href: string): boolean {
  if (href === "/recommendations") return pathname === href || pathname.startsWith("/internships/");
  return pathname === href || pathname.startsWith(`${href}/`);
}
