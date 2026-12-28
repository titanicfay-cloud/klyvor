
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CreditCard,
  Gauge,
  HardDrive,
  Layers3,
  LockKeyhole,
  Sparkles,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  PLAN_CONFIG,
  PLAN_NAMES,
  PLAN_ORDER,
  PLAN_PRICING,
  PlanId,
  TOOL_REQUIRED_PLAN,
  ToolId,
  canAccessTool,
} from "@/lib/plans";
import {
  initializePaystackCheckout,
  verifyPaystackCheckout,
} from "@/app/actions/paystack";
import { cancelSubscriptionAction } from "@/app/actions/billing";
import { Button } from "@/components/ui/button";
import { PageLoading } from "@/components/ui/states";
import { toast } from "sonner";

const TOOLS: { id: ToolId; label: string }[] = [
  { id: "tasks", label: "Tasks" },
  { id: "documents", label: "Documents" },
  { id: "calculator", label: "Pricing calculator" },
  { id: "time-tracker", label: "Time tracker" },
  { id: "projects", label: "Projects" },
  { id: "clients", label: "Clients" },
  { id: "proposals", label: "Proposals" },
  { id: "resumes", label: "CV builder" },
  { id: "invoices", label: "Invoices" },
  { id: "expenses", label: "Expenses" },
];

const DETAILS: Record<
  PlanId,
  {
    description: string;
    features: string[];
    limits: string[];
    unavailable: string[];
  }
> = {
  free: {
    description:
      "A practical starting point for organising everyday work.",
    features: ["Tasks", "Documents", "Pricing calculator"],
    limits: ["10 documents", "Plain notes", "No file uploads"],
    unavailable: [
      "Time tracker",
      "Projects",
      "Clients",
      "Proposals",
      "CV builder",
      "Invoices",
      "Expenses",
    ],
  },
  productivity: {
    description:
      "More room for focused work, writing and time tracking.",
    features: [
      "Everything in Free",
      "Time tracker",
      "Rich-text documents",
      "File uploads",
    ],
    limits: ["Unlimited documents", "500 MB storage"],
    unavailable: [
      "Projects",
      "Clients",
      "Proposals",
      "CV builder",
      "Invoices",
      "Expenses",
    ],
  },
  professional: {
    description:
      "Manage projects, clients and professional opportunities.",
    features: [
      "Everything in Productivity",
      "Projects",
      "Client management",
      "Proposals",
      "CV builder",
    ],
    limits: [
      "Unlimited projects and documents",
      "20 clients",
      "2 GB storage",
    ],
    unavailable: ["Invoices", "Expenses"],
  },
  business: {
    description:
      "A complete collection of currently available solo-work tools.",
    features: [
      "Everything in Professional",
      "Invoice builder",
      "Expense tracker",
    ],
    limits: [
      "Unlimited clients",
      "5 GB storage",
      "All currently available solo tools",
    ],
    unavailable: [
      "Shared workspaces",
      "Organisation permissions",
      "SSO",
    ],
  },
  all_access: {
    description:
      "A planned KLYVOR tier. Details will be announced when its capabilities are ready.",
    features: [],
    limits: [],
    unavailable: [],
  },
  team: {
    description:
      "A planned KLYVOR tier. Details will be announced when its capabilities are ready.",
    features: [],
    limits: [],
    unavailable: [],
  },
  business_plus: {
    description:
      "A planned KLYVOR tier. Details will be announced when its capabilities are ready.",
    features: [],
    limits: [],
    unavailable: [],
  },
};

function formatLimit(value: number) {
  return value >= 999999 ? "Unlimited" : String(value);
}

function formatStorage(bytes: number) {
  if (bytes <= 0) return "Not included";

  const gb = bytes / (1024 * 1024 * 1024);

  if (gb >= 1) {
    return `${gb} GB`;
  }

  return `${Math.round(bytes / (1024 * 1024))} MB`;
}

function FeatureGroup({
  title,
  items,
  type,
}: {
  title: string;
  items: string[];
  type: "included" | "limit" | "unavailable";
}) {
  if (!items.length) return null;

  return (
    <div>
      <p
        className={`mb-3 text-[9px] font-bold uppercase tracking-[0.17em] ${
          type === "included"
            ? "text-[#00D4FF]"
            : type === "limit"
              ? "text-[#A78BFA]"
              : "text-slate-500"
        }`}
      >
        {title}
      </p>

      <ul className="space-y-2">
        {items.map((item) => (
          <li
            key={item}
            className={`flex items-start gap-2.5 text-xs leading-5 ${
              type === "unavailable"
                ? "text-slate-500"
                : "text-slate-300"
            }`}
          >
            {type === "unavailable" ? (
              <X
                size={14}
                className="mt-0.5 shrink-0 text-slate-600"
              />
            ) : (
              <Check
                size={14}
                className={`mt-0.5 shrink-0 ${
                  type === "included"
                    ? "text-[#00D4FF]"
                    : "text-[#A78BFA]"
                }`}
              />
            )}

            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function UsageCard({
  name,
  used,
  max,
  note,
}: {
  name: string;
  used: number;
  max: number;
  note: string;
}) {
  const unlimited = max >= 999999;
  const full = !unlimited && used >= max;
  const percentage = unlimited
    ? 8
    : Math.min(100, (used / Math.max(max, 1)) * 100);

  return (
    <div className="rounded-xl border border-white/[0.07] bg-[#0B1222]/75 p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-white">
          {name}
        </span>

        <span
          className={`text-xs font-semibold tabular-nums ${
            full ? "text-red-400" : "text-slate-300"
          }`}
        >
          {used} / {formatLimit(max)}
        </span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
        <div
          className={`h-full rounded-full transition-all ${
            full
              ? "bg-red-400"
              : "bg-gradient-to-r from-[#00BBD8] to-[#7256E8]"
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      <p className="mt-2 text-[10px] leading-5 text-slate-500">
        {note}
      </p>
    </div>
  );
}

export default function BillingPage() {
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [annual, setAnnual] = useState(false);
  const [plan, setPlan] = useState<PlanId>("free");
  const [busy, setBusy] = useState<string | null>(null);
  const paymentCheckStarted = useRef(false);

  const [usage, setUsage] = useState({
    projects: 0,
    clients: 0,
    documents: 0,
  });

  const load = async () => {
    setLoading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data: subscription } = await supabase
        .from("user_subscriptions")
        .select("plan_id, status, current_period_end")
        .eq("user_id", user.id)
        .maybeSingle();

      const subscriptionExpired =
  subscription?.current_period_end &&
  new Date(subscription.current_period_end).getTime() <= Date.now();

const currentPlan =
  subscription?.status === "active" && !subscriptionExpired
    ? subscription.plan_id
    : "free";
      
      const safePlan = PLAN_CONFIG[currentPlan as PlanId]
        ? (currentPlan as PlanId)
        : "free";

      setPlan(safePlan);

      const [projects, clients, documents] = await Promise.all([
        supabase
          .from("projects")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id),

        supabase
          .from("clients")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id),

        supabase
          .from("documents")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id),
      ]);

      setUsage({
        projects: projects.count || 0,
        clients: clients.count || 0,
        documents: documents.count || 0,
      });
    } catch (error) {
      console.error("Billing information could not be loaded:", error);
      toast.error("Unable to load billing information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  void load();

  const params = new URLSearchParams(window.location.search);
  const reference =
    params.get("reference") || params.get("trxref");

  if (!reference || paymentCheckStarted.current) return;

  paymentCheckStarted.current = true;

  void (async () => {
    try {
      const result = await verifyPaystackCheckout(reference);

      if (result.success) {
        toast.success(
          result.alreadyProcessed
            ? "Your payment has already been confirmed."
            : "Payment confirmed. Your KLYVOR plan is now active."
        );

        await load();
      } else if (
        ["pending", "ongoing", "processing", "queued"].includes(
          result.status || ""
        )
      ) {
        toast.info(
          "Your payment is still processing. Please check again shortly."
        );
      } else {
        toast.error(
          result.error || "We could not confirm your payment."
        );
      }
    } catch (error) {
      console.error("Billing callback failed:", error);
      toast.error("Unable to confirm your payment right now.");
    } finally {
      window.history.replaceState(
        {},
        "",
        window.location.pathname
      );
    }
  })();
}, []);

  const checkout = async (id: PlanId) => {
    if (id === "free" || id === plan) return;

    if (!PLAN_PRICING[id].availableForPurchase) {
      toast.error("This plan is not available for purchase yet.");
      return;
    }

    const interval = annual ? "yearly" : "monthly";

    setBusy(id);

    try {
      const result = await initializePaystackCheckout(id, interval);

      if (result.error) {
        toast.error(result.error);
        setBusy(null);
        return;
      }

      if (result.url) {
        window.location.href = result.url;
        return;
      }

      toast.error("Checkout could not be opened. Please try again.");
      setBusy(null);
    } catch (error) {
      console.error("Checkout error:", error);
      toast.error("Unable to open payment checkout.");
      setBusy(null);
    }
  };

  const cancel = async () => {
    const confirmed = window.confirm(
      "Return to the Free plan? Paid tools will close and Free plan limits will apply."
    );

    if (!confirmed) return;

    setBusy("cancel");

    try {
      const result = await cancelSubscriptionAction();

      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Your account has returned to the Free plan.");
        await load();
      }
    } catch (error) {
      console.error("Subscription cancellation failed:", error);
      toast.error("Unable to update your subscription.");
    } finally {
      setBusy(null);
    }
  };

  if (loading) {
    return <PageLoading label="Loading billing..." />;
  }

  const limits = PLAN_CONFIG[plan];
  const details = DETAILS[plan];

  const usageRows = [
    {
      name: "Projects",
      used: usage.projects,
      max: limits.max_projects,
      note: canAccessTool(plan, "projects")
        ? "Available on your current plan"
        : "Requires Professional or above",
    },
    {
      name: "Clients",
      used: usage.clients,
      max: limits.max_clients,
      note: canAccessTool(plan, "clients")
        ? "Available on your current plan"
        : "Requires Professional or above",
    },
    {
      name: "Documents",
      used: usage.documents,
      max: limits.max_documents,
      note: limits.can_use_rich_text
        ? "Rich-text editing is available"
        : "Plain notes on your current plan",
    },
  ];

  return (
    <div className="relative mx-auto max-w-6xl space-y-10 pb-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-0 h-96 w-96 rounded-full bg-[#7C5CFC]/[0.07] blur-[130px]"
      />

      <div className="relative">
        <Link
          href="/dashboard/settings"
          className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-slate-500 transition hover:text-[#00D4FF]"
        >
          <ArrowLeft size={14} />
          Account settings
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#00D4FF]">
              Account management
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Billing & access
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
              Understand your current access, monitor workspace usage
              and choose the right KLYVOR plan.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-full border border-white/[0.08] bg-white/[0.035] px-3 py-2">
            <LockKeyhole size={13} className="text-[#00D4FF]" />
            <span className="text-[10px] font-medium text-slate-400">
              Secure account billing
            </span>
          </div>
        </div>
      </div>

      <section className="relative overflow-hidden rounded-[24px] border border-[#00D4FF]/20 bg-gradient-to-br from-[#142B42] via-[#111D33] to-[#17152F] p-6 sm:p-8">
        <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#00D4FF]/25 bg-[#00D4FF]/[0.08] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-[#00D4FF]">
              <Sparkles size={12} />
              Your current plan
            </div>

            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {PLAN_NAMES[plan]}
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300">
              {details.description}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <div className="rounded-xl border border-white/10 bg-[#080E1C]/40 px-4 py-3">
                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  File storage
                </p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {formatStorage(limits.max_storage_bytes)}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#080E1C]/40 px-4 py-3">
                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  Document editing
                </p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {limits.can_use_rich_text
                    ? "Rich text enabled"
                    : "Plain notes"}
                </p>
              </div>
            </div>

            {plan !== "free" && (
              <Button
                onClick={cancel}
                disabled={busy === "cancel"}
                variant="outline"
                className="mt-6 border-red-400/30 bg-red-500/[0.04] text-red-300 hover:bg-red-500/10 hover:text-red-200"
              >
                {busy === "cancel"
                  ? "Updating plan..."
                  : "Return to Free plan"}
              </Button>
            )}
          </div>

          <div className="rounded-2xl border border-white/[0.09] bg-[#080E1C]/45 p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#00D4FF]/15 bg-[#00D4FF]/[0.07]">
                <Layers3 size={18} className="text-[#00D4FF]" />
              </div>

              <div>
                <p className="text-sm font-bold text-white">
                  Plan capabilities
                </p>
                <p className="text-[10px] text-slate-500">
                  Your current included tools and limits
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <FeatureGroup
                title="Included tools"
                items={details.features}
                type="included"
              />

              <FeatureGroup
                title="Plan limits"
                items={details.limits}
                type="limit"
              />

              <FeatureGroup
                title="Not included"
                items={details.unavailable}
                type="unavailable"
              />
            </div>
          </div>
        </div>
      </section>
             
      <section className="rounded-[24px] border border-white/[0.08] bg-gradient-to-br from-[#111B30] to-[#0D1527] p-5 sm:p-7">
        <div className="mb-6 flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#00D4FF]/15 bg-[#00D4FF]/[0.07]">
            <Gauge size={19} className="text-[#00D4FF]" />
          </div>

          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#00D4FF]">
              Workspace activity
            </p>
            <h2 className="mt-1 text-lg font-bold text-white">
              Recorded usage
            </h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Monitor your workspace usage against your current plan.
            </p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {usageRows.map((row) => (
            <UsageCard
              key={row.name}
              name={row.name}
              used={row.used}
              max={row.max}
              note={row.note}
            />
          ))}
        </div>

        <div className="mt-8 border-t border-white/[0.07] pt-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white">
                Tool access
              </h3>
              <p className="mt-1 text-[10px] text-slate-500">
                Availability based on your active plan
              </p>
            </div>

            <span className="rounded-full border border-white/[0.08] bg-white/[0.035] px-3 py-1.5 text-[9px] font-semibold text-slate-400">
              {
                TOOLS.filter((tool) =>
                  canAccessTool(plan, tool.id)
                ).length
              }{" "}
              of {TOOLS.length} available
            </span>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {TOOLS.map((tool) => {
              const available = canAccessTool(plan, tool.id);

              return (
                <div
                  key={tool.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 ${
                    available
                      ? "border-[#00D4FF]/15 bg-[#00D4FF]/[0.035]"
                      : "border-white/[0.06] bg-[#080E1C]/35"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {available ? (
                      <Check
                        size={14}
                        className="shrink-0 text-[#00D4FF]"
                      />
                    ) : (
                      <LockKeyhole
                        size={13}
                        className="shrink-0 text-slate-600"
                      />
                    )}

                    <span
                      className={`truncate text-xs font-medium ${
                        available
                          ? "text-slate-200"
                          : "text-slate-500"
                      }`}
                    >
                      {tool.label}
                    </span>
                  </div>

                  <span
                    className={`shrink-0 text-[9px] font-bold uppercase tracking-wider ${
                      available
                        ? "text-[#00D4FF]"
                        : "text-slate-600"
                    }`}
                  >
                    {available
                      ? "Available"
                      : `${PLAN_NAMES[TOOL_REQUIRED_PLAN[tool.id]]}+`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="relative space-y-6">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#00D4FF]">
              Choose your access
            </p>

            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Explore plans
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
              Choose the tools and capacity that match the way you work.
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-1 rounded-full border border-white/10 bg-[#111B30] p-1.5">
            <button
              type="button"
              onClick={() => setAnnual(false)}
              aria-pressed={!annual}
              className={`rounded-full px-4 py-2.5 text-xs font-semibold transition ${
                !annual
                  ? "bg-[#00BBD8] text-[#07121F]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Monthly
            </button>

            <button
              type="button"
              onClick={() => setAnnual(true)}
              aria-pressed={annual}
              className={`rounded-full px-4 py-2.5 text-xs font-semibold transition ${
                annual
                  ? "bg-[#00BBD8] text-[#07121F]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Yearly
              <span className="ml-2 text-[8px] font-bold">
                SAVE 2 MONTHS
              </span>
            </button>
          </div>
        </div>

        <p className="text-[10px] text-slate-500">
          Annual billing costs ten monthly payments, paid upfront.
        </p>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {PLAN_ORDER.map((id) => {
            const config = PLAN_CONFIG[id];
            const pricing = PLAN_PRICING[id];
            const price = annual
              ? pricing.yearly
              : pricing.monthly;

            const current = id === plan;
            const available = pricing.availableForPurchase;
            const featured = id === "professional";
            const details = DETAILS[id];

            return (
              <article
                key={id}
                className={`relative flex flex-col overflow-hidden rounded-[22px] border p-5 transition-colors ${
                  current
                    ? "border-[#00D4FF]/40 bg-[#142439]"
                    : featured
                      ? "border-[#7C5CFC]/35 bg-[#171831]"
                      : "border-white/[0.08] bg-gradient-to-br from-[#111B30] to-[#0D1527] hover:border-white/20"
                }`}
              >
                <div className="mb-5 flex min-h-7 flex-wrap items-center justify-between gap-2">
                  {current ? (
                    <span className="rounded-full border border-[#00D4FF]/25 bg-[#00D4FF]/[0.08] px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-[#00D4FF]">
                      Your current plan
                    </span>
                  ) : featured ? (
                    <span className="rounded-full border border-[#A78BFA]/25 bg-[#7C5CFC]/[0.09] px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-[#B9ABFF]">
                      Recommended
                    </span>
                  ) : (
                    <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                      KLYVOR plan
                    </span>
                  )}

                  {!available && (
                    <span className="rounded-full border border-white/10 px-2 py-1 text-[8px] font-bold uppercase tracking-wider text-slate-500">
                      Planned
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-bold tracking-tight text-white">
                  {PLAN_NAMES[id]}
                </h3>

                <p className="mt-2 min-h-[48px] text-xs leading-6 text-slate-400">
                  {details.description}
                </p>

                <div className="my-5 border-y border-white/[0.07] py-5">
                  {price === null ? (
                    <>
                      <p className="text-2xl font-bold text-slate-300">
                        Coming soon
                      </p>
                      <p className="mt-2 text-[10px] leading-5 text-slate-500">
                        Features and pricing will be announced when ready.
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="flex items-end gap-1.5">
                        <span className="text-3xl font-bold tracking-tight text-white">
                          ${price}
                        </span>

                        {price > 0 && (
                          <span className="pb-1 text-[10px] text-slate-500">
                            / {annual ? "year" : "month"}
                          </span>
                        )}
                      </div>

                      {annual && price > 0 && (
                        <p className="mt-2 text-[10px] text-[#00D4FF]">
                          Equivalent to ${(price / 10).toFixed(0)} per month
                        </p>
                      )}
                    </>
                  )}
                </div>

                {available ? (
                  <div className="flex flex-1 flex-col gap-5">
                    <FeatureGroup
                      title="Included tools"
                      items={details.features}
                      type="included"
                    />

                    <FeatureGroup
                      title="Plan limits"
                      items={details.limits}
                      type="limit"
                    />

                    <FeatureGroup
                      title="Not included"
                      items={details.unavailable}
                      type="unavailable"
                    />
                  </div>
                ) : (
                  <div className="flex-1 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-400">
                      <LockKeyhole size={14} />
                      Not available yet
                    </div>

                    <p className="mt-2 text-xs leading-6 text-slate-500">
                      This tier is being reserved for future
                      capabilities. Its features and price will be
                      published when they are ready.
                    </p>
                  </div>
                )}

                {available && (
                  <div className="mt-6 border-t border-white/[0.07] pt-4">
                    <div className="mb-4 flex flex-wrap gap-x-3 gap-y-1 text-[9px] text-slate-500">
                      <span>
                        Projects: {formatLimit(config.max_projects)}
                      </span>
                      <span>
                        Clients: {formatLimit(config.max_clients)}
                      </span>
                      <span>
                        Documents: {formatLimit(config.max_documents)}
                      </span>
                      <span>
                        Storage: {formatStorage(config.max_storage_bytes)}
                      </span>
                    </div>

                    <Button
                      onClick={() => checkout(id)}
                      disabled={
                        current ||
                        id === "free" ||
                        !available ||
                        busy === id
                      }
                      className={`h-11 w-full rounded-xl text-xs font-bold transition ${
                        current
                          ? "border border-[#00D4FF]/20 bg-[#00D4FF]/[0.07] text-[#00D4FF]"
                          : featured
                            ? "bg-[#00BBD8] text-[#07121F] hover:bg-[#42DDF0]"
                            : "border border-white/10 bg-white/[0.05] text-slate-200 hover:border-[#00D4FF]/35 hover:bg-[#00D4FF]/[0.07]"
                      }`}
                    >
                      {current
                        ? "Current plan"
                        : id === "free"
                          ? "Included with account"
                          : busy === id
                            ? "Opening checkout..."
                            : `Choose ${PLAN_NAMES[id]}`}

                      {!current && id !== "free" && (
                        <ArrowUpRight size={15} className="ml-2" />
                      )}
                    </Button>
                  </div>
                )}

                {!available && (
                  <div className="mt-6 rounded-xl border border-white/10 px-4 py-3 text-center text-xs font-semibold text-slate-500">
                    Not available for checkout
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-white/[0.07] bg-[#111B30]/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#00D4FF]/15 bg-[#00D4FF]/[0.06]">
            <CreditCard size={18} className="text-[#00D4FF]" />
          </div>

          <div>
            <h3 className="text-sm font-bold text-white">
              Your workspace, your choice
            </h3>

            <p className="mt-1 max-w-xl text-xs leading-5 text-slate-500">
              Your plan determines the tools and limits available
              to your account. Annual plans are paid upfront.
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 text-[10px] font-semibold text-slate-500">
          <HardDrive size={14} />
          Plan-based storage and access
        </div>
      </section>
    </div>
  );
                          }
