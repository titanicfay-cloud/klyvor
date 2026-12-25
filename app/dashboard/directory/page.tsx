"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  CheckSquare,
  FileText,
  Calculator,
  CalendarDays,
  Users,
  ArrowUpRight,
  Clock3,
  Receipt,
  Wallet,
  BriefcaseBusiness,
  FileUser,
  type LucideIcon,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import {
  canAccessTool,
  getPlanPrice,
  getRequiredPlanName,
  PLAN_ORDER,
  type PlanId,
  type ToolId,
} from "@/lib/plans";

type Category =
  | "Work Management"
  | "Client Relations"
  | "Documents & Finance";

type Tool = {
  name: string;
  description: string;
  href: string;
  category: Category;
  icon: LucideIcon;
  toolId?: ToolId;
  metricLabel: string;
  metricKey: string;
};

const allTools: Tool[] = [
  {
    name: "Project Planner",
    description: "Plan projects, organise milestones and track progress.",
    href: "/dashboard/projects",
    category: "Work Management",
    icon: BriefcaseBusiness,
    toolId: "projects",
    metricLabel: "Projects",
    metricKey: "projects",
  },
  {
    name: "Task Manager",
    description: "Organise priorities, manage tasks and track deadlines.",
    href: "/dashboard/tasks",
    category: "Work Management",
    icon: CheckSquare,
    toolId: "tasks",
    metricLabel: "Pending tasks",
    metricKey: "tasks",
  },
  {
    name: "Time Tracker",
    description: "Record work hours and monitor time spent on projects.",
    href: "/dashboard/time-tracker",
    category: "Work Management",
    icon: Clock3,
    toolId: "time-tracker",
    metricLabel: "Time entries",
    metricKey: "time",
  },
  {
    name: "Calendar",
    description: "Keep upcoming deadlines and important dates in view.",
    href: "/dashboard/calendar",
    category: "Work Management",
    icon: CalendarDays,
    metricLabel: "Upcoming dates",
    metricKey: "calendar",
  },
  {
    name: "Client Manager",
    description: "Manage client details and keep relationships organised.",
    href: "/dashboard/clients",
    category: "Client Relations",
    icon: Users,
    toolId: "clients",
    metricLabel: "Clients",
    metricKey: "clients",
  },
  {
    name: "Pricing Calculator",
    description: "Estimate professional rates using income targets and costs.",
    href: "/dashboard/calculator",
    category: "Client Relations",
    icon: Calculator,
    toolId: "calculator",
    metricLabel: "Workspace tool",
    metricKey: "calculator",
  },
  {
    name: "Proposal Studio",
    description: "Prepare professional proposals for prospective clients.",
    href: "/dashboard/proposals",
    category: "Client Relations",
    icon: FileText,
    toolId: "proposals",
    metricLabel: "Draft proposals",
    metricKey: "proposals",
  },
  {
    name: "Documents & Notes",
    description: "Create, organise and save your working documents.",
    href: "/dashboard/documents",
    category: "Documents & Finance",
    icon: FileText,
    toolId: "documents",
    metricLabel: "Documents",
    metricKey: "documents",
  },
  {
    name: "Invoice Builder",
    description: "Create invoices and keep track of outstanding payments.",
    href: "/dashboard/invoices",
    category: "Documents & Finance",
    icon: Receipt,
    toolId: "invoices",
    metricLabel: "Open invoices",
    metricKey: "invoices",
  },
  {
    name: "Expense Tracker",
    description: "Record business expenses and monitor payment status.",
    href: "/dashboard/expenses",
    category: "Documents & Finance",
    icon: Wallet,
    toolId: "expenses",
    metricLabel: "Recorded expenses",
    metricKey: "expenses",
  },
  {
    name: "CV Builder",
    description: "Create and manage professional, ATS-friendly CVs.",
    href: "/dashboard/resumes",
    category: "Documents & Finance",
    icon: FileUser,
    toolId: "resumes",
    metricLabel: "Saved CVs",
    metricKey: "resumes",
  },
];

const categories = [
  "All Tools",
  "Work Management",
  "Client Relations",
  "Documents & Finance",
] as const;

type MetricMap = Record<string, number | string>;

export default function DirectoryPage() {
  const supabase = createClient();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] =
    useState<(typeof categories)[number]>("All Tools");
  const [userPlan, setUserPlan] = useState<PlanId>("free");
  const [metrics, setMetrics] = useState<MetricMap>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadDirectoryData() {
      setLoading(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        if (active) setLoading(false);
        return;
      }

      const { data: subscription } = await supabase
        .from("user_subscriptions")
        .select("plan_id, status")
        .eq("user_id", user.id)
        .maybeSingle();

      const subscriptionPlan =
        subscription?.status === "active"
          ? (subscription.plan_id as PlanId)
          : "free";

      const validPlan = PLAN_ORDER.includes(subscriptionPlan)
        ? subscriptionPlan
        : "free";

      const today = new Date().toISOString().slice(0, 10);

      const [
        taskResult,
        projectResult,
        timeResult,
        clientResult,
        proposalResult,
        documentResult,
        invoiceResult,
        expenseResult,
        resumeResult,
        upcomingTaskResult,
        upcomingProjectResult,
      ] = await Promise.all([
        supabase
          .from("tasks")
          .select("id", { count: "exact", head: true })
          .neq("status", "completed"),

        supabase
          .from("projects")
          .select("id", { count: "exact", head: true }),

        supabase
          .from("time_entries")
          .select("id", { count: "exact", head: true }),

        supabase
          .from("clients")
          .select("id", { count: "exact", head: true }),

        supabase
          .from("proposals")
          .select("id", { count: "exact", head: true })
          .eq("status", "draft"),

        supabase
          .from("documents")
          .select("id", { count: "exact", head: true }),

        supabase
          .from("invoices")
          .select("id", { count: "exact", head: true })
          .in("status", ["sent", "overdue"]),

        supabase
          .from("expenses")
          .select("id", { count: "exact", head: true }),

        supabase
          .from("resumes")
          .select("id", { count: "exact", head: true }),

        supabase
          .from("tasks")
          .select("id", { count: "exact", head: true })
          .gte("due_date", today)
          .neq("status", "completed"),

        supabase
          .from("projects")
          .select("id", { count: "exact", head: true })
          .gte("target_date", today),
      ]);

      if (!active) return;

      setUserPlan(validPlan);

      setMetrics({
        tasks: taskResult.count ?? 0,
        projects: projectResult.count ?? 0,
        time: timeResult.count ?? 0,
        clients: clientResult.count ?? 0,
        proposals: proposalResult.count ?? 0,
        documents: documentResult.count ?? 0,
        invoices: invoiceResult.count ?? 0,
        expenses: expenseResult.count ?? 0,
        resumes: resumeResult.count ?? 0,
        calendar:
          (upcomingTaskResult.count ?? 0) +
          (upcomingProjectResult.count ?? 0),
        calculator: "Ready",
      });

      setLoading(false);
    }

    loadDirectoryData();

    return () => {
      active = false;
    };
  }, [supabase]);

  const filteredTools = allTools.filter((tool) => {
    const query = searchQuery.toLowerCase();

    const matchesSearch =
      tool.name.toLowerCase().includes(query) ||
      tool.description.toLowerCase().includes(query);

    const matchesCategory =
      activeCategory === "All Tools" ||
      tool.category === activeCategory;

    return matchesSearch && matchesCategory;
  });

  function getTierLabel(tool: Tool) {
    if (!tool.toolId) return "Included";

    const requiredPlan = getRequiredPlanName(tool.toolId);

    if (requiredPlan === "Free") return "Included";

    const planId = (
      ["Productivity", "Professional", "Business"].find(
        (name) => name === requiredPlan
      )?.toLowerCase() ?? "free"
    ) as PlanId;

    const price = getPlanPrice(planId, "monthly");

    return price === null
      ? requiredPlan
      : `${requiredPlan} · $${price}/mo`;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-7 pb-20 animate-in fade-in duration-500">
      <header>
        <span className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">
          Explore KLYVOR
        </span>

        <h1 className="mb-2 text-2xl font-bold text-white sm:text-3xl">
          Your professional workspace.
        </h1>

        <p className="text-sm text-[#A7B2C7]">
          Everything you need to organise and manage your work.
        </p>
      </header>

      <section className="space-y-4">
        <div className="relative max-w-xl">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]"
            size={17}
          />

          <Input
            type="text"
            placeholder="Search tools..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="h-11 border-[#27344B] bg-[#111A2E] pl-10 text-white"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm",
                activeCategory === category
                  ? "border-cyan-400 bg-cyan-400 text-[#07111F]"
                  : "border-[#27344B] bg-[#111A2E] text-[#A7B2C7] hover:border-cyan-400/50 hover:text-white"
              )}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8492AA]">
            {activeCategory}
          </p>

          <span className="text-xs text-[#64748B]">
            {filteredTools.length} tools
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {filteredTools.map((tool) => {
            const Icon = tool.icon;

            const hasAccess = tool.toolId
              ? canAccessTool(userPlan, tool.toolId)
              : true;

            const metric = metrics[tool.metricKey];

            const metricText = loading
              ? "..."
              : metric === undefined
                ? "No activity"
                : typeof metric === "number" && metric === 0
                  ? "No activity"
                  : String(metric);

            const targetHref = hasAccess
              ? tool.href
              : "/dashboard/settings/billing";

            return (
              <Link
                key={tool.name}
                href={targetHref}
                className={cn(
                  "group relative flex aspect-square min-w-0 flex-col overflow-hidden rounded-xl border bg-[#0B1020] p-3 transition-all sm:p-4",
                  "border-[#27344B] hover:border-cyan-400/60 hover:bg-[#101B30]"
                )}
              >
                <div className="mb-3 flex items-start justify-between gap-1">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#27344B] bg-[#111A2E] text-cyan-400 sm:h-10 sm:w-10">
                    <Icon size={18} />
                  </div>

                  <span
                    className={cn(
                      "max-w-[65%] truncate rounded-full border px-2 py-1 text-[9px] font-semibold leading-none sm:text-[10px]",
                      loading
                        ? "border-[#27344B] bg-[#111A2E] text-[#8492AA]"
                        : "border-cyan-400/20 bg-cyan-400/10 text-cyan-300"
                    )}
                    title={tool.metricLabel}
                  >
                    {metricText}
                  </span>
                </div>

                <div className="min-h-0 flex-1">
                  <h2 className="mb-1 line-clamp-2 text-sm font-bold leading-snug text-white sm:text-base">
                    {tool.name}
                  </h2>

                  <p className="line-clamp-3 text-[11px] leading-relaxed text-[#8492AA] sm:text-xs">
                    {tool.description}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between gap-1 border-t border-white/5 pt-2">
                  <span
                    className={cn(
                      "min-w-0 truncate rounded-full border px-2 py-1 text-[9px] font-semibold sm:text-[10px]",
                      hasAccess
                        ? "border-indigo-400/20 bg-indigo-400/10 text-indigo-300"
                        : "border-amber-400/25 bg-amber-400/10 text-amber-300"
                    )}
                    title={getTierLabel(tool)}
                  >
                    {getTierLabel(tool)}
                  </span>

                  <ArrowUpRight
                    size={15}
                    className="shrink-0 text-[#64748B] transition-colors group-hover:text-cyan-400"
                  />
                </div>
              </Link>
            );
          })}
        </div>

        {!loading && filteredTools.length === 0 && (
          <div className="rounded-xl border border-dashed border-[#27344B] py-12 text-center">
            <Search className="mx-auto mb-3 text-[#64748B]" size={22} />
            <p className="text-sm font-medium text-white">
              No matching tools found.
            </p>
            <p className="mt-1 text-xs text-[#8492AA]">
              Try another search or category.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
