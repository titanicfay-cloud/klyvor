
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import {
  PLAN_NAMES,
  PLAN_ORDER,
  PLAN_PRICING,
  PlanId,
} from "@/lib/plans";

type PlanDetails = {
  description: string;
  features: string[];
  limits: string[];
  unavailable: string[];
};

const DETAILS: Record<PlanId, PlanDetails> = {
  free: {
    description: "A practical starting point for organising everyday work.",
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
    description: "More room for focused work, writing and time tracking.",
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
    description: "Manage projects, clients and professional opportunities.",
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
    description: "A complete collection of currently available solo-work tools.",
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

function FeatureGroup({
  title,
  items,
  type,
}: {
  title: string;
  items: string[];
  type: "included" | "limit" | "unavailable";
}) {
  if (items.length === 0) return null;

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

      <ul className="space-y-2.5">
        {items.map((item) => (
          <li
            key={item}
            className={`flex items-start gap-2.5 text-xs leading-5 ${
              type === "unavailable" ? "text-slate-500" : "text-slate-300"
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

export default function PricingPage() {
  const [annual, setAnnual] = useState(false);

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#080E1C] text-white">
      <Navbar />

      <main className="relative flex-grow px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-[#00D4FF]/[0.045] blur-[150px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[-180px] top-[500px] h-[500px] w-[500px] rounded-full bg-[#7C5CFC]/[0.06] blur-[140px]"
        />

        <div className="relative mx-auto max-w-7xl">
          <header className="mx-auto mb-14 max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#00D4FF]/20 bg-[#00D4FF]/[0.06] px-4 py-2">
              <Sparkles size={14} className="text-[#00D4FF]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#00D4FF]">
                KLYVOR plans and access
              </span>
            </div>

            <h1 className="text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl md:text-6xl">
              One workspace.
              <span className="mt-2 block bg-gradient-to-r from-[#00D4FF] via-[#9BA8FF] to-[#B18AFF] bg-clip-text text-transparent">
                Your level of possibility.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-sm leading-8 text-slate-400 md:text-base">
              Start with the essentials. Unlock more capabilities as your
              work grows. Choose the access that makes sense for you.
            </p>

            <div className="mt-9 inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#111B30] p-1.5">
              <button
                type="button"
                onClick={() => setAnnual(false)}
                aria-pressed={!annual}
                className={`rounded-full px-6 py-3 text-sm font-semibold transition ${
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
                className={`rounded-full px-6 py-3 text-sm font-semibold transition ${
                  annual
                    ? "bg-[#00BBD8] text-[#07121F]"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Yearly
                <span className="ml-2 text-[9px] font-bold">
                  SAVE 2 MONTHS
                </span>
              </button>
            </div>

            <p className="mt-3 text-xs text-slate-500">
              Annual billing costs ten monthly payments, paid upfront.
            </p>
          </header>

          <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
            {PLAN_ORDER.map((id) => {
              const pricing = PLAN_PRICING[id];
              const details = DETAILS[id];
              const price = annual ? pricing.yearly : pricing.monthly;
              const available = pricing.availableForPurchase;
              const featured = id === "professional";

              return (
                <article
                  key={id}
                  className={`relative flex flex-col overflow-hidden rounded-[24px] border p-6 transition-colors ${
                    featured
                      ? "border-[#7C5CFC]/35 bg-gradient-to-br from-[#171831] to-[#111B30]"
                      : "border-white/[0.09] bg-gradient-to-br from-[#111B30] to-[#0D1527] hover:border-white/20"
                  }`}
                >
                  {featured && (
                    <div className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-[#A78BFA]/25 bg-[#7C5CFC]/[0.09] px-3 py-1.5">
                      <Zap size={12} className="text-[#B9ABFF]" />
                      <span className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#B9ABFF]">
                        Recommended
                      </span>
                    </div>
                  )}

                  {!featured && (
                    <div className="mb-5 flex min-h-[30px] items-center">
                      {available ? (
                        <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                          KLYVOR plan
                        </span>
                      ) : (
                        <span className="rounded-full border border-white/10 px-2.5 py-1 text-[8px] font-bold uppercase tracking-wider text-slate-500">
                          Planned
                        </span>
                      )}
                    </div>
                  )}

                  <h2 className="text-2xl font-bold tracking-tight text-white">
                    {PLAN_NAMES[id]}
                  </h2>

                  <p className="mt-2 min-h-[48px] text-sm leading-6 text-slate-400">
                    {details.description}
                  </p>

                  <div className="my-6 border-y border-white/[0.08] py-6">
                    {price === null ? (
                      <>
                        <p className="text-2xl font-bold text-slate-300">
                          Coming soon
                        </p>
                        <p className="mt-2 text-xs leading-5 text-slate-500">
                          Features and pricing will be announced when ready.
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="flex items-end gap-1.5">
                          <span className="text-4xl font-bold tracking-tight text-white">
                            ${price}
                          </span>
                          {price > 0 && (
                            <span className="pb-1 text-xs text-slate-500">
                              / {annual ? "year" : "month"}
                            </span>
                          )}
                        </div>

                        {annual && price > 0 && (
                          <p className="mt-2 text-xs text-[#00D4FF]">
                            Equivalent to ${(price / 10).toFixed(0)} per month
                          </p>
                        )}

                        {!annual && price > 0 && (
                          <p className="mt-2 text-xs text-slate-500">
                            Billed monthly
                          </p>
                        )}
                      </>
                    )}
                  </div>

                  {available ? (
                    <div className="flex flex-1 flex-col gap-6">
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
                        This tier is reserved for future capabilities. Its
                        features and price will be published when they are ready.
                      </p>
                    </div>
                  )}

                  <div className="mt-8 border-t border-white/[0.07] pt-5">
                    {available ? (
                      <Link
                        href="/signup"
                        className={`flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4FF] ${
                          featured
                            ? "bg-[#00BBD8] text-[#07121F] hover:bg-[#42DDF0]"
                            : "border border-white/10 bg-white/[0.05] text-slate-200 hover:border-[#00D4FF]/35 hover:bg-[#00D4FF]/[0.07] hover:text-white"
                        }`}
                      >
                        {id === "free" ? "Start free" : "Get started"}
                        <ArrowRight size={16} />
                      </Link>
                    ) : (
                      <div className="rounded-xl border border-white/10 px-4 py-3.5 text-center text-xs font-semibold text-slate-500">
                        Not available for checkout
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mx-auto mt-14 flex max-w-3xl flex-col items-center gap-3 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#00D4FF]/20 bg-[#00D4FF]/[0.07]">
              <ShieldCheck size={20} className="text-[#00D4FF]" />
            </div>
            <p className="text-sm font-semibold text-slate-200">
              Your workspace. Your pace. Your next possibility.
            </p>
            <p className="text-xs leading-6 text-slate-500">
              Prices are displayed in USD. Payments are processed in NGN using
              the exchange rate confirmed at checkout.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
        }
                        
