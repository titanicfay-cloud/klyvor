
"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import UserDropdown from "./UserDropdown";
import NotificationBell from "./NotificationBell";

const PLAN_LABEL: Record<string, string> = {
  free: "Free",
  productivity: "Productivity",
  professional: "Professional",
  business: "Business",
  all_access: "All-Access",
  team: "Team",
  business_plus: "Business Plus",
};

function pageInfo(path: string) {
  if (path === "/dashboard") return { section: "Workspace", title: "Overview" };
  if (path.includes("/directory")) return { section: "Workspace", title: "Tools" };
  if (path.includes("/notifications")) return { section: "Workspace", title: "Alerts" };
  if (path.includes("/tasks")) return { section: "Work", title: "Tasks" };
  if (path.includes("/time-tracker")) return { section: "Work", title: "Time Tracker" };
  if (path.includes("/documents")) return { section: "Workspace", title: "Documents" };
  if (path.includes("/calculator")) return { section: "Clients & Deals", title: "Pricing Calculator" };
  if (path.includes("/calendar")) return { section: "Workspace", title: "Calendar" };
  if (path.includes("/projects")) return { section: "Work", title: "Projects" };
  if (path.includes("/clients")) return { section: "Clients & Deals", title: "Clients" };
  if (path.includes("/invoices")) return { section: "Docs & Money", title: "Invoices" };
  if (path.includes("/expenses")) return { section: "Docs & Money", title: "Expenses" };
  if (path.includes("/proposals")) return { section: "Clients & Deals", title: "Proposals" };
  if (path.includes("/resumes")) return { section: "Docs & Money", title: "CV Builder" };
  if (path.includes("/settings/billing")) return { section: "Account", title: "Billing" };
  if (path.includes("/settings")) return { section: "Account", title: "Settings" };

  return { section: "Workspace", title: "KLYVOR" };
}

export default function Header({
  userEmail,
  userName,
  planId,
}: {
  userEmail: string;
  userName: string;
  planId: string;
  role: string;
}) {
  const pathname = usePathname();
  const page = pageInfo(pathname);
  const planName = PLAN_LABEL[planId] || "Free";
  const isPremium = planId && planId !== "free";

  return (
    <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-[#27344B] bg-[#0B1020]/95 px-4 py-2 backdrop-blur-md sm:px-6">
      <div className="min-w-0">
        <p className="truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">
          {page.section}
        </p>
        <h1 className="truncate text-base font-bold text-white sm:text-lg">
          {page.title}
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <Link
          href="/dashboard/settings/billing"
          title="Manage subscription"
          className={`hidden items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors sm:inline-flex ${
            isPremium
              ? "border-[#00D4FF]/40 bg-[#00D4FF]/10 text-[#00D4FF] hover:bg-[#00D4FF]/15"
              : "border-[#27344B] text-[#94A3B8] hover:bg-white/5"
          }`}
        >
          {isPremium && <BadgeCheck size={13} />}
          {planName}
        </Link>

        {isPremium && (
          <Link
            href="/dashboard/settings/billing"
            title={planName}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#00D4FF]/40 bg-[#00D4FF]/10 text-[#00D4FF] sm:hidden"
          >
            <BadgeCheck size={16} />
          </Link>
        )}

        <NotificationBell />
        <UserDropdown
          userEmail={userEmail}
          userName={userName}
          planId={planId}
        />
      </div>
    </header>
  );
}
