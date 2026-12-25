
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  LayoutGrid,
  BriefcaseBusiness,
  CheckSquare,
  Clock3,
  Users,
  Calculator,
  FileText,
  Receipt,
  Wallet,
  FileUser,
  Lock,
  ShieldAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { canAccessTool, PlanId, ToolId } from "@/lib/plans";

type Hub = "Home" | "Work" | "Clients & Deals" | "Docs & Money";

const hubs: {
  name: Hub;
  icon: typeof LayoutDashboard;
  items: {
    label: string;
    href: string;
    icon: typeof LayoutDashboard;
    toolId?: ToolId;
  }[];
}[] = [
  {
    name: "Home",
    icon: LayoutDashboard,
    items: [
      { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
      { label: "Calendar", href: "/dashboard/calendar", icon: CalendarDays },
      { label: "All Tools", href: "/dashboard/directory", icon: LayoutGrid },
    ],
  },
  {
    name: "Work",
    icon: BriefcaseBusiness,
    items: [
      { label: "Projects", href: "/dashboard/projects", icon: BriefcaseBusiness, toolId: "projects" },
      { label: "Tasks", href: "/dashboard/tasks", icon: CheckSquare, toolId: "tasks" },
      { label: "Time Tracker", href: "/dashboard/time-tracker", icon: Clock3, toolId: "time-tracker" },
    ],
  },
  {
    name: "Clients & Deals",
    icon: Users,
    items: [
      { label: "Clients", href: "/dashboard/clients", icon: Users, toolId: "clients" },
      { label: "Pricing Calculator", href: "/dashboard/calculator", icon: Calculator, toolId: "calculator" },
      { label: "Proposals", href: "/dashboard/proposals", icon: FileText, toolId: "proposals" },
    ],
  },
  {
    name: "Docs & Money",
    icon: FileText,
    items: [
      { label: "Documents", href: "/dashboard/documents", icon: FileText, toolId: "documents" },
      { label: "Invoices", href: "/dashboard/invoices", icon: Receipt, toolId: "invoices" },
      { label: "Expenses", href: "/dashboard/expenses", icon: Wallet, toolId: "expenses" },
      { label: "CV Builder", href: "/dashboard/resumes", icon: FileUser, toolId: "resumes" },
    ],
  },
];

function getHub(pathname: string): Hub {
  if (
    pathname.includes("/projects") ||
    pathname.includes("/tasks") ||
    pathname.includes("/time-tracker")
  ) return "Work";

  if (
    pathname.includes("/clients") ||
    pathname.includes("/calculator") ||
    pathname.includes("/proposals")
  ) return "Clients & Deals";

  if (
    pathname.includes("/documents") ||
    pathname.includes("/invoices") ||
    pathname.includes("/expenses") ||
    pathname.includes("/resumes")
  ) return "Docs & Money";

  return "Home";
}

export default function HubNavigation({
  role,
  planId,
}: {
  role: string;
  planId: string;
}) {
  const pathname = usePathname();
  const activeHub = getHub(pathname);
  const currentHub = hubs.find((hub) => hub.name === activeHub)!;
  const currentPlan = (planId || "free") as PlanId;

  const isStaff = ["owner", "admin", "support"].includes(role);
  const staffHref =
    role === "owner"
      ? "/admin"
      : role === "admin"
        ? "/admin/admin-workspace"
        : "/admin/support-workspace";

  return (
    <div className="sticky top-16 z-20 border-b border-white/10 bg-[#09090B]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-[1800px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/dashboard" className="flex shrink-0 items-center">
          <Image
            src="/klyvor-symbol.png"
            alt="KLYVOR"
            width={44}
            height={44}
            className="h-10 w-10 object-contain"
            priority
          />
        </Link>

        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-1 lg:flex">
          {hubs.map((hub) => {
            const Icon = hub.icon;
            const active = activeHub === hub.name;

            return (
              <Link
                key={hub.name}
                href={hub.items[0].href}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "border border-indigo-400/20 bg-indigo-500/15 text-white"
                    : "text-zinc-400 hover:bg-white/5 hover:text-white"
                )}
              >
                <Icon size={16} className={active ? "text-indigo-400" : ""} />
                {hub.name}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          {isStaff && (
            <Link
              href={staffHref}
              className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/15"
            >
              <ShieldAlert size={14} />
              Staff Portal
            </Link>
          )}
        </div>

        <nav className="flex min-w-0 flex-1 items-center justify-end gap-1 overflow-x-auto lg:hidden">
          {hubs.map((hub) => {
            const Icon = hub.icon;
            const active = activeHub === hub.name;

            return (
              <Link
                key={hub.name}
                href={hub.items[0].href}
                aria-label={hub.name}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold",
                  active
                    ? "bg-indigo-500/15 text-white"
                    : "text-zinc-400"
                )}
              >
                <Icon size={16} />
                <span className="hidden min-[390px]:inline">{hub.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/5">
        <nav className="mx-auto flex max-w-[1800px] items-center gap-2 overflow-x-auto px-4 py-2.5 sm:px-6">
          {currentHub.items.map((item) => {
            const Icon = item.icon;
            const locked =
              !!item.toolId && !canAccessTool(currentPlan, item.toolId);

            const active =
              pathname === item.href ||
              pathname.startsWith(item.href + "/");

            return (
              <Link
                key={item.href}
                href={locked ? "/dashboard/settings/billing" : item.href}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
                  active && !locked
                    ? "border-indigo-400/25 bg-indigo-500/15 text-white"
                    : "border-transparent text-zinc-400 hover:border-white/10 hover:bg-white/5 hover:text-white"
                )}
              >
                <Icon size={14} />
                {item.label}
                {locked && <Lock size={11} className="text-amber-400" />}
              </Link>
            );
          })}
        </nav>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 border-t border-white/10 bg-[#09090B]/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 backdrop-blur-xl lg:hidden">
        {hubs.map((hub) => {
          const Icon = hub.icon;
          const active = activeHub === hub.name;

          return (
            <Link
              key={hub.name}
              href={hub.items[0].href}
              className={cn(
                "flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg text-[10px] font-medium",
                active ? "text-indigo-300" : "text-zinc-500"
              )}
            >
              <Icon size={19} />
              <span>{hub.name === "Clients & Deals" ? "Clients" : hub.name === "Docs & Money" ? "Docs" : hub.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
