
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Pin,
  Settings2,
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
  X,
} from "lucide-react";
import { canAccessTool, PlanId, ToolId } from "@/lib/plans";

const tools: {
  id: ToolId;
  name: string;
  href: string;
  icon: typeof Pin;
}[] = [
  { id: "tasks", name: "Tasks", href: "/dashboard/tasks", icon: CheckSquare },
  { id: "documents", name: "Documents", href: "/dashboard/documents", icon: FileText },
  { id: "calculator", name: "Pricing Calculator", href: "/dashboard/calculator", icon: Calculator },
  { id: "projects", name: "Projects", href: "/dashboard/projects", icon: BriefcaseBusiness },
  { id: "time-tracker", name: "Time Tracker", href: "/dashboard/time-tracker", icon: Clock3 },
  { id: "clients", name: "Clients", href: "/dashboard/clients", icon: Users },
  { id: "proposals", name: "Proposals", href: "/dashboard/proposals", icon: FileText },
  { id: "resumes", name: "CV Builder", href: "/dashboard/resumes", icon: FileUser },
  { id: "invoices", name: "Invoices", href: "/dashboard/invoices", icon: Receipt },
  { id: "expenses", name: "Expenses", href: "/dashboard/expenses", icon: Wallet },
];

const DEFAULT_PINS: ToolId[] = [
  "tasks",
  "documents",
  "calculator",
  "projects",
];

export default function QuickDock({
  userId,
  planId,
}: {
  userId: string;
  planId: string;
}) {
  const storageKey = `klyvor-quickdock-${userId}`;
  const currentPlan = (planId || "free") as PlanId;

  const [pinned, setPinned] = useState<ToolId[]>(DEFAULT_PINS);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);

      if (saved) {
        const parsed: unknown = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (id): id is ToolId =>
              typeof id === "string" &&
              tools.some((tool) => tool.id === id)
          );

          setPinned(valid.slice(0, 6));
        }
      }
    } catch {
      setPinned(DEFAULT_PINS);
    }

    setReady(true);
  }, [storageKey]);

  useEffect(() => {
    if (!ready) return;

    try {
      localStorage.setItem(storageKey, JSON.stringify(pinned));
    } catch {
      // The dock remains usable for this session if storage is unavailable.
    }
  }, [pinned, ready, storageKey]);

  function togglePin(id: ToolId) {
    setPinned((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : current.length < 6
          ? [...current, id]
          : current
    );
  }

  const pinnedTools = tools.filter((tool) => pinned.includes(tool.id));

  return (
    <section className="relative z-20 border-b border-white/5 bg-[#0B1020] px-4 py-3 sm:px-6">
      <div className="mx-auto flex max-w-[1800px] items-center gap-3">
        <div className="hidden shrink-0 items-center gap-2 sm:flex">
          <Pin size={14} className="text-[#00D4FF]" />
          <span className="text-xs font-semibold text-white">
            Quick Access
          </span>
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {ready && pinnedTools.map((tool) => {
            const Icon = tool.icon;
            const locked = !canAccessTool(currentPlan, tool.id);

            return (
              <Link
                key={tool.id}
                href={
                  locked
                    ? "/dashboard/settings/billing"
                    : tool.href
                }
                title={locked ? `${tool.name} — Upgrade required` : tool.name}
                className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 text-xs font-medium text-[#CBD5E1] transition hover:border-[#00D4FF]/40 hover:bg-[#00D4FF]/5 hover:text-white"
              >
                <Icon size={14} className="text-[#00D4FF]" />
                {tool.name}
                {locked && <Lock size={11} className="text-amber-400" />}
              </Link>
            );
          })}

          {ready && pinnedTools.length === 0 && (
            <span className="text-xs text-[#64748B]">
              No pinned tools. Select Manage to add your favourites.
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setEditing((value) => !value)}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-[#94A3B8] transition hover:border-[#00D4FF]/40 hover:text-white"
        >
          {editing ? <X size={14} /> : <Settings2 size={14} />}
          <span className="hidden sm:inline">
            {editing ? "Close" : "Manage"}
          </span>
        </button>

        <Link
          href="/dashboard/directory"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#00D4FF]/10 px-3 py-2 text-xs font-semibold text-[#00D4FF] transition hover:bg-[#00D4FF]/15"
        >
          <LayoutGrid size={14} />
          <span className="hidden sm:inline">All Apps</span>
        </Link>
      </div>

      {editing && (
        <div className="mx-auto mt-3 max-w-[1800px] rounded-xl border border-white/10 bg-[#101827] p-3 sm:p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Personalise Quick Access
              </h3>
              <p className="mt-1 text-xs text-[#64748B]">
                Pin up to 6 tools. Your selection is saved on this device.
              </p>
            </div>
            <span className="shrink-0 text-xs text-[#94A3B8]">
              {pinned.length}/6 pinned
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {tools.map((tool) => {
              const Icon = tool.icon;
              const selected = pinned.includes(tool.id);
              const locked = !canAccessTool(currentPlan, tool.id);
              const atLimit = pinned.length >= 6 && !selected;

              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => togglePin(tool.id)}
                  disabled={atLimit}
                  aria-pressed={selected}
                  className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs transition ${
                    selected
                      ? "border-[#00D4FF]/40 bg-[#00D4FF]/10 text-white"
                      : "border-white/5 bg-white/[0.02] text-[#94A3B8] hover:border-white/20"
                  } disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  <Icon size={14} />
                  <span className="min-w-0 flex-1 truncate">
                    {tool.name}
                  </span>
                  {locked && <Lock size={11} className="text-amber-400" />}
                  {selected && <Pin size={11} className="text-[#00D4FF]" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
