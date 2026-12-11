"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { useNotifications } from "@/features/notifications/NotificationsProvider";
import { GuardedLink } from "./GuardedLink";
import { NAV_ITEMS, isActive } from "./nav";

/** Spec 3.8 .sidebar: --primary-dark background; active item --primary-light with a 3 px accent border. */
export function SideNavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { unreadCount } = useNotifications();
  return (
    <ul className="flex flex-col gap-0.5">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <li key={href}>
            <GuardedLink
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex h-11 items-center gap-3 border-l-[3px] pl-[13px] pr-3 text-[15px] transition-colors duration-150",
                active
                  ? "border-accent bg-chrome-active font-semibold text-accent"
                  : "border-transparent text-ink-inverse/75 hover:bg-chrome-active/70 hover:text-ink-inverse",
              )}
            >
              <Icon size={19} strokeWidth={1.75} aria-hidden="true" className={active ? "text-accent" : undefined} />
              <span className="flex-1">{label}</span>
              {href === "/notifications" && unreadCount > 0 && (
                <span className="rounded-full bg-accent px-1.5 text-xs font-semibold leading-5 text-primary-dark tabular-nums">
                  {unreadCount > 9 ? "9+" : unreadCount}
                  <span className="sr-only"> unread</span>
                </span>
              )}
            </GuardedLink>
          </li>
        );
      })}
    </ul>
  );
}
