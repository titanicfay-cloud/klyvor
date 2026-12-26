
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BriefcaseBusiness,
  CheckSquare,
  Clock3,
  CalendarDays,
  Users,
  Calculator,
  FileText,
  Receipt,
  Wallet,
  FileUser,
  type LucideIcon,
} from "lucide-react";
import { canAccessTool, type PlanId, type ToolId } from "@/lib/plans";

type Tool = {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  accessToolId?: ToolId;
};

type Usage = Record<string, { count: number; lastUsed: number }>;

const tools: Tool[] = [
  { id: "projects", label: "Projects", href: "/dashboard/projects", icon: BriefcaseBusiness, accessToolId: "projects" },
  { id: "tasks", label: "Tasks", href: "/dashboard/tasks", icon: CheckSquare, accessToolId: "tasks" },
  { id: "time-tracker", label: "Time Tracker", href: "/dashboard/time-tracker", icon: Clock3, accessToolId: "time-tracker" },
  { id: "calendar", label: "Calendar", href: "/dashboard/calendar", icon: CalendarDays },
  { id: "clients", label: "Clients", href: "/dashboard/clients", icon: Users, accessToolId: "clients" },
  { id: "calculator", label: "Pricing Calculator", href: "/dashboard/calculator", icon: Calculator, accessToolId: "calculator" },
  { id: "proposals", label: "Proposals", href: "/dashboard/proposals", icon: FileText, accessToolId: "proposals" },
  { id: "documents", label: "Documents", href: "/dashboard/documents", icon: FileText, accessToolId: "documents" },
  { id: "invoices", label: "Invoices", href: "/dashboard/invoices", icon: Receipt, accessToolId: "invoices" },
  { id: "expenses", label: "Expenses", href: "/dashboard/expenses", icon: Wallet, accessToolId: "expenses" },
  { id: "resumes", label: "CV Builder", href: "/dashboard/resumes", icon: FileUser, accessToolId: "resumes" },
];

const starterOrder = [
  "tasks",
  "documents",
  "calculator",
  "calendar",
  "projects",
  "time-tracker",
  "proposals",
  "invoices",
];

function readUsage(key: string): Usage {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};

    return Object.fromEntries(
      Object.entries(parsed).filter(([, value]) => {
        if (!value || typeof value !== "object") return false;
        const entry = value as { count?: unknown; lastUsed?: unknown };
        return (
          typeof entry.count === "number" &&
          Number.isFinite(entry.count) &&
          typeof entry.lastUsed === "number" &&
          Number.isFinite(entry.lastUsed)
        );
      })
    ) as Usage;
  } catch {
    return {};
  }
}

export default function FavoriteTools({
  userId,
  planId,
}: {
  userId: string;
  planId: string;
}) {
  const storageKey = `klyvor:tool-usage:v1:${userId}`;
  const [usage, setUsage] = useState<Usage>({});

  useEffect(() => {
    const refresh = () => setUsage(readUsage(storageKey));

    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("klyvor-tool-usage-updated", refresh);

    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("klyvor-tool-usage-updated", refresh);
    };
  }, [storageKey]);

  const visibleTools = useMemo(() => {
    const currentPlan = (planId || "free") as PlanId;

    const accessible = tools.filter(
      (tool) =>
        !tool.accessToolId ||
        canAccessTool(currentPlan, tool.accessToolId)
    );

    const ranked = [...accessible].sort((a, b) => {
      const aUsage = usage[a.id] || { count: 0, lastUsed: 0 };
      const bUsage = usage[b.id] || { count: 0, lastUsed: 0 };

      return (
        bUsage.count - aUsage.count ||
        bUsage.lastUsed - aUsage.lastUsed
      );
    });

    const hasHistory = accessible.some((tool) => (usage[tool.id]?.count || 0) > 0);

    if (!hasHistory) {
      return starterOrder
        .map((id) => accessible.find((tool) => tool.id === id))
        .filter((tool): tool is Tool => Boolean(tool))
        .slice(0, 4);
    }

    const selected = ranked
      .filter((tool) => (usage[tool.id]?.count || 0) > 0)
      .slice(0, 4);

    for (const id of starterOrder) {
      if (selected.length >= 4) break;
      const fallback = accessible.find((tool) => tool.id === id);
      if (fallback && !selected.some((tool) => tool.id === fallback.id)) {
        selected.push(fallback);
      }
    }

    return selected;
  }, [planId, usage]);

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-white">Your Go-To Tools</h2>
        <p className="text-sm text-[#64748B] mt-1">
          Your most-used workspace tools, ready when you need them.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {visibleTools.map((tool) => {
          const Icon = tool.icon;

          return (
            <Link
              key={tool.id}
              href={tool.href}
              className="group flex min-h-[112px] flex-col items-center justify-center gap-3 rounded-xl border border-[#27344B] bg-[#111A2E] p-4 text-center transition-colors hover:border-primary/50 hover:bg-[#15213A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#27344B] bg-[#0B1020] text-primary transition-colors group-hover:border-primary/40 group-hover:bg-primary/10">
                <Icon size={21} />
              </span>
              <span className="text-sm font-semibold text-white">
                {tool.label}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
