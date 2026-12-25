
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  ArrowRight,
  Lock,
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
  Settings,
  CreditCard,
  ShieldAlert,
  X,
} from "lucide-react";
import { canAccessTool, PlanId, ToolId } from "@/lib/plans";

type SearchItem = {
  label: string;
  description: string;
  href: string;
  keywords: string;
  icon: typeof Search;
  toolId?: ToolId;
  staffOnly?: boolean;
};

const searchItems: SearchItem[] = [
  {
    label: "Overview",
    description: "Your workspace dashboard",
    href: "/dashboard",
    keywords: "home dashboard overview",
    icon: LayoutDashboard,
  },
  {
    label: "Projects",
    description: "Manage your projects",
    href: "/dashboard/projects",
    keywords: "work management planning",
    icon: BriefcaseBusiness,
    toolId: "projects",
  },
  {
    label: "Tasks",
    description: "Organize and track tasks",
    href: "/dashboard/tasks",
    keywords: "todo checklist work",
    icon: CheckSquare,
    toolId: "tasks",
  },
  {
    label: "Time Tracker",
    description: "Track working hours",
    href: "/dashboard/time-tracker",
    keywords: "timer timesheet hours",
    icon: Clock3,
    toolId: "time-tracker",
  },
  {
    label: "Calendar",
    description: "View your schedule",
    href: "/dashboard/calendar",
    keywords: "dates events schedule",
    icon: CalendarDays,
  },
  {
    label: "Tool Directory",
    description: "Browse workspace tools",
    href: "/dashboard/directory",
    keywords: "apps tools directory",
    icon: LayoutGrid,
  },
  {
    label: "Clients",
    description: "Manage client relationships",
    href: "/dashboard/clients",
    keywords: "customers contacts",
    icon: Users,
    toolId: "clients",
  },
  {
    label: "Pricing Calculator",
    description: "Calculate project pricing",
    href: "/dashboard/calculator",
    keywords: "rates quote estimate pricing",
    icon: Calculator,
    toolId: "calculator",
  },
  {
    label: "Proposals",
    description: "Create professional proposals",
    href: "/dashboard/proposals",
    keywords: "quotes offers documents",
    icon: FileText,
    toolId: "proposals",
  },
  {
    label: "Documents",
    description: "Create and manage documents",
    href: "/dashboard/documents",
    keywords: "files writing editor",
    icon: FileText,
    toolId: "documents",
  },
  {
    label: "Invoices",
    description: "Create and manage invoices",
    href: "/dashboard/invoices",
    keywords: "billing payments receipts",
    icon: Receipt,
    toolId: "invoices",
  },
  {
    label: "Expenses",
    description: "Track business expenses",
    href: "/dashboard/expenses",
    keywords: "spending costs finance",
    icon: Wallet,
    toolId: "expenses",
  },
  {
    label: "CV Builder",
    description: "Create a professional CV",
    href: "/dashboard/resumes",
    keywords: "resume curriculum vitae career",
    icon: FileUser,
    toolId: "resumes",
  },
  {
    label: "Settings",
    description: "Manage your account preferences",
    href: "/dashboard/settings",
    keywords: "profile preferences account",
    icon: Settings,
  },
  {
    label: "Billing",
    description: "Manage your subscription",
    href: "/dashboard/settings/billing",
    keywords: "plan subscription payment upgrade",
    icon: CreditCard,
  },
  {
    label: "Staff Portal",
    description: "Open staff administration",
    href: "/admin",
    keywords: "owner admin support staff",
    icon: ShieldAlert,
    staffOnly: true,
  },
];

export default function GlobalSearch({
  planId,
  role,
}: {
  planId: string;
  role: string;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const currentPlan = (planId || "free") as PlanId;
  const isStaff = ["owner", "admin", "support"].includes(role);

  const visibleItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return searchItems
      .filter((item) => !item.staffOnly || isStaff)
      .filter((item) => {
        if (!normalized) return true;

        const searchable =
          `${item.label} ${item.description} ${item.keywords}`.toLowerCase();

        return searchable.includes(normalized);
      })
      .slice(0, 8);
  }, [query, isStaff]);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }

      if (event.key === "Escape") {
        setOpen(false);
        inputRef.current?.blur();
      }
    }

    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", handleShortcut);
    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      window.removeEventListener("keydown", handleShortcut);
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  function navigateTo(item: SearchItem) {
    const locked =
      !!item.toolId && !canAccessTool(currentPlan, item.toolId);

    const destination = locked
      ? "/dashboard/settings/billing"
      : item.staffOnly
        ? role === "owner"
          ? "/admin"
          : role === "admin"
            ? "/admin/admin-workspace"
            : "/admin/support-workspace"
        : item.href;

    setQuery("");
    setOpen(false);
    inputRef.current?.blur();
    router.push(destination);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((current) =>
        Math.min(current + 1, visibleItems.length - 1)
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) => Math.max(current - 1, 0));
    }

    if (event.key === "Enter" && visibleItems[activeIndex]) {
      event.preventDefault();
      navigateTo(visibleItems[activeIndex]);
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative z-30 border-b border-white/5 bg-[#0B1020] px-4 py-3 sm:px-6"
    >
      <div className="mx-auto max-w-[1800px]">
        <div
          className={`flex h-11 items-center gap-3 rounded-xl border px-3 transition-colors ${
            open
              ? "border-[#00D4FF]/40 bg-[#101B30]"
              : "border-[#27344B] bg-[#101827] hover:border-[#40516B]"
          }`}
        >
          <Search size={17} className="shrink-0 text-[#00D4FF]" />

          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder="Search tools and workspace pages..."
            aria-label="Search KLYVOR workspace"
            aria-expanded={open}
            aria-controls="global-search-results"
            autoComplete="off"
            className="h-full min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-[#64748B]"
          />

          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="rounded-md p-1 text-[#94A3B8] hover:bg-white/5 hover:text-white"
            >
              <X size={15} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.focus()}
              className="hidden shrink-0 items-center gap-1 rounded-md border border-white/10 px-2 py-1 text-[10px] text-[#94A3B8] sm:flex"
              aria-label="Focus search"
            >
              <span>Ctrl</span>
              <span>+</span>
              <span>K</span>
            </button>
          )}
        </div>

        {open && (
          <div
            id="global-search-results"
            role="listbox"
            aria-label="Workspace search results"
            className="absolute left-4 right-4 top-[calc(100%-4px)] z-50 overflow-hidden rounded-xl border border-[#27344B] bg-[#0D1525] shadow-2xl shadow-black/40 sm:left-6 sm:right-6"
          >
            <div className="flex items-center justify-between border-b border-white/5 px-4 py-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                {query.trim() ? "Search results" : "Quick navigation"}
              </p>
              <span className="text-[10px] text-[#64748B]">
                {visibleItems.length} destinations
              </span>
            </div>

            {visibleItems.length > 0 ? (
              <div className="max-h-[min(420px,60vh)] overflow-y-auto p-1.5">
                {visibleItems.map((item, index) => {
                  const Icon = item.icon;
                  const locked =
                    !!item.toolId &&
                    !canAccessTool(currentPlan, item.toolId);

                  return (
                    <button
                      key={item.href}
                      type="button"
                      role="option"
                      aria-selected={activeIndex === index}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => navigateTo(item)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors ${
                        activeIndex === index
                          ? "bg-[#17243A]"
                          : "hover:bg-white/[0.04]"
                      }`}
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/5 bg-white/[0.04] text-[#94A3B8]">
                        <Icon size={17} />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-white">
                          {item.label}
                        </span>
                        <span className="block truncate text-xs text-[#64748B]">
                          {item.description}
                        </span>
                      </span>

                      {locked ? (
                        <span className="flex items-center gap-1 text-[10px] text-amber-400">
                          <Lock size={12} />
                          Upgrade
                        </span>
                      ) : (
                        <ArrowRight
                          size={15}
                          className={
                            activeIndex === index
                              ? "text-[#00D4FF]"
                              : "text-[#475569]"
                          }
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="px-4 py-9 text-center">
                <Search className="mx-auto mb-2 text-[#475569]" size={22} />
                <p className="text-sm font-medium text-white">
                  No matching destinations
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  Try another tool or page name.
                </p>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-white/5 px-4 py-2 text-[10px] text-[#64748B]">
              <span>Navigate with ↑ ↓ and Enter</span>
              <span>Esc to close</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
