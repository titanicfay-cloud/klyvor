
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  CheckSquare,
  Clock3,
  CalendarDays,
  LayoutGrid,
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

type CategoryName =
  | "Work Management"
  | "Client Relations"
  | "Documents & Finance";

type NavigationCategory = {
  name: CategoryName;
  icon: typeof BriefcaseBusiness;
  items: {
    label: string;
    href: string;
    icon: typeof BriefcaseBusiness;
    toolId?: ToolId;
  }[];
};

const categories: NavigationCategory[] = [
  {
    name: "Work Management",
    icon: BriefcaseBusiness,
    items: [
      {
        label: "Projects",
        href: "/dashboard/projects",
        icon: BriefcaseBusiness,
        toolId: "projects",
      },
      {
        label: "Tasks",
        href: "/dashboard/tasks",
        icon: CheckSquare,
        toolId: "tasks",
      },
      {
        label: "Time Tracker",
        href: "/dashboard/time-tracker",
        icon: Clock3,
        toolId: "time-tracker",
      },
      {
        label: "Calendar",
        href: "/dashboard/calendar",
        icon: CalendarDays,
      },
    ],
  },
  {
    name: "Client Relations",
    icon: Users,
    items: [
      {
        label: "Clients",
        href: "/dashboard/clients",
        icon: Users,
        toolId: "clients",
      },
      {
        label: "Pricing Calculator",
        href: "/dashboard/calculator",
        icon: Calculator,
        toolId: "calculator",
      },
      {
        label: "Proposals",
        href: "/dashboard/proposals",
        icon: FileText,
        toolId: "proposals",
      },
    ],
  },
  {
    name: "Documents & Finance",
    icon: FileText,
    items: [
      {
        label: "Documents",
        href: "/dashboard/documents",
        icon: FileText,
        toolId: "documents",
      },
      {
        label: "Invoices",
        href: "/dashboard/invoices",
        icon: Receipt,
        toolId: "invoices",
      },
      {
        label: "Expenses",
        href: "/dashboard/expenses",
        icon: Wallet,
        toolId: "expenses",
      },
      {
        label: "CV Builder",
        href: "/dashboard/resumes",
        icon: FileUser,
        toolId: "resumes",
      },
    ],
  },
];

function getCategory(pathname: string): CategoryName {
  if (
    pathname.includes("/projects") ||
    pathname.includes("/tasks") ||
    pathname.includes("/time-tracker") ||
    pathname.includes("/calendar") ||
    pathname.includes("/directory")
  ) {
    return "Work Management";
  }

  if (
    pathname.includes("/clients") ||
    pathname.includes("/calculator") ||
    pathname.includes("/proposals")
  ) {
    return "Client Relations";
  }

  if (
    pathname.includes("/documents") ||
    pathname.includes("/invoices") ||
    pathname.includes("/expenses") ||
    pathname.includes("/resumes")
  ) {
    return "Documents & Finance";
  }

  return "Work Management";
}

export default function HubNavigation({
  role,
  planId,
  userId,
}: {
  role: string;
  planId: string;
  userId: string;
}) {
  const pathname = usePathname();
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryName>(() => getCategory(pathname));

  useEffect(() => {
  setSelectedCategory(getCategory(pathname));

  const matchedTool = categories
    .flatMap((category) => category.items)
    .find(
      (item) =>
        pathname === item.href ||
        pathname.startsWith(item.href + "/")
    );

  if (!matchedTool) return;

  const toolId =
    matchedTool.toolId || matchedTool.href.split("/").pop();

  if (!toolId) return;

  const storageKey = `klyvor:tool-usage:v1:${userId}`;

  try {
    const stored = localStorage.getItem(storageKey);
    const parsed = stored ? JSON.parse(stored) : {};
    const usage =
      parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? parsed
        : {};

    const previous = usage[toolId];
    const count =
      previous && typeof previous.count === "number"
        ? previous.count
        : 0;

    usage[toolId] = {
      count: count + 1,
      lastUsed: Date.now(),
    };

    localStorage.setItem(storageKey, JSON.stringify(usage));
    window.dispatchEvent(new Event("klyvor-tool-usage-updated"));
  } catch {
    // Navigation must continue normally if browser storage is unavailable.
  }
}, [pathname, userId]);
  
  const currentCategory =
    categories.find((category) => category.name === selectedCategory) ??
    categories[0];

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
      {/* Category navigation */}
      <div className="border-b border-white/5">
        <div className="mx-auto flex h-[62px] max-w-[1800px] items-center gap-3 px-4 sm:px-6">
          <Link
            href="/dashboard"
            aria-label="KLYVOR Home"
            title="Home"
            className="flex h-10 w-10 shrink-0 items-center justify-center"
          >
            <Image
              src="/klyvor-symbol.png"
              alt="KLYVOR"
              width={40}
              height={40}
              className="h-10 w-10 object-contain"
              priority
            />
          </Link>

          <Link
  href="/dashboard/directory"
  aria-label="Tool Directory"
  title="Tool Directory"
  aria-current={
    pathname.startsWith("/dashboard/directory") ? "page" : undefined
  }
  className={cn(
    "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors",
    pathname.startsWith("/dashboard/directory")
      ? "bg-cyan-500/15 text-cyan-300 ring-1 ring-inset ring-cyan-400/25"
      : "text-zinc-400 hover:bg-white/5 hover:text-white"
  )}
>
  <LayoutGrid size={18} />
</Link>

          <nav
            aria-label="Workspace categories"
            className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto touch-pan-x py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {categories.map((category) => {
              const Icon = category.icon;
              const active = selectedCategory === category.name;

              return (
                <button
                  key={category.name}
                  type="button"
                  onClick={() => setSelectedCategory(category.name)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-3.5 text-xs font-semibold transition-colors sm:px-4 sm:text-sm",
                    active
                      ? "bg-indigo-500/15 text-white ring-1 ring-inset ring-indigo-400/25"
                      : "text-zinc-400 hover:bg-white/5 hover:text-white"
                  )}
                >
                  <Icon
                    size={16}
                    className={active ? "text-indigo-400" : ""}
                  />
                  {category.name}
                </button>
              );
            })}
          </nav>

          {isStaff && (
            <Link
              href={staffHref}
              title="Staff Portal"
              className="hidden shrink-0 items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/15 sm:inline-flex"
            >
              <ShieldAlert size={14} />
              Staff Portal
            </Link>
          )}
        </div>
      </div>

      {/* Active category tools */}
      <div className="mx-auto max-w-[1800px] px-4 sm:px-6">
        <nav
          aria-label={`${currentCategory.name} tools`}
          className="flex min-h-[56px] items-center gap-2 overflow-x-auto touch-pan-x py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {currentCategory.items.map((item) => {
            const Icon = item.icon;

            const locked =
              !!item.toolId &&
              !canAccessTool(currentPlan, item.toolId);

            const active =
              pathname === item.href ||
              pathname.startsWith(item.href + "/");

            return (
              <Link
                key={item.href}
                href={
                  locked
                    ? "/dashboard/settings/billing"
                    : item.href
                }
                aria-current={active && !locked ? "page" : undefined}
                title={locked ? `${item.label} — Upgrade required` : item.label}
                className={cn(
                  "inline-flex min-h-9 shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
                  active && !locked
                    ? "border-indigo-400/30 bg-indigo-500/15 text-white"
                    : "border-white/5 bg-white/[0.02] text-zinc-400 hover:border-white/10 hover:bg-white/5 hover:text-white",
                  locked && "text-zinc-500"
                )}
              >
                <Icon size={14} />
                {item.label}
                {locked && (
                  <Lock size={11} className="text-amber-400" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
