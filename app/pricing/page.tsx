
"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ShieldCheck, Zap } from "lucide-react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import {
  PLAN_NAMES,
  PLAN_PRICING,
  PlanId,
} from "@/lib/plans";

const LIVE_PLANS: PlanId[] = [
  "free",
  "productivity",
  "professional",
  "business",
];

const DETAILS: Record<
  PlanId,
  { description: string; features: string[]; limits: string[] }
> = {
  free: {
    description: "The essentials for getting organised.",
    features: ["Tasks", "Documents", "Pricing calculator"],
    limits: ["3 projects", "10 documents", "Plain notes", "No file uploads"],
  },
  productivity: {
    description: "More room for focused work and productivity.",
    features: [
      "Everything in Free",
      "Time tracker",
      "Rich-text documents",
      "File uploads",
    ],
    limits: ["Unlimited documents", "500 MB storage"],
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
    limits: ["Unlimited projects and documents", "20 clients", "2 GB storage"],
  },
  business: {
    description: "Bring your essential business tools together.",
    features: [
      "Everything in Professional",
      "Invoice builder",
      "Expense tracker",
    ],
    limits: ["Unlimited clients", "5 GB storage"],
  },
  all_access: {
    description: "",
    features: [],
    limits: [],
  },
  team: {
    description: "",
    features: [],
    limits: [],
  },
  business_plus: {
    description: "",
    features: [],
    limits: [],
  },
};

function FeatureList({
  title,
  items,
  muted = false,
}: {
  title: string;
  items: string[];
  muted?: boolean;
}) {
  return (
    <div>
      <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
        {title}
      </p>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-sm leading-5 text-slate-300">
            <Check
              size={15}
              className={`mt-0.5 shrink-0 ${
                muted ? "text-slate-500" : "text-[#35CFE3]"
              }`}
            />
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
    <div className="flex min-h-screen flex-col bg-[#0B1020] text-white">
      <Navbar />

      <main className="flex-1 px-5 pb-20 pt-36 sm:px-8 sm:pt-40">
        <div className="mx-auto max-w-6xl">
          <header className="mx-auto mb-12 max-w-2xl text-center">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#42CDE0]">
              KLYVOR pricing
            </p>

            <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              The right tools.
              <span className="block text-[#42CDE0]">
                The right level of access.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
              Start with the essentials. Upgrade when your work needs more.
              No unnecessary complexity.
            </p>

            <div className="mt-8 inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] p-1">
              <button
                type="button"
                onClick={() => setAnnual(false)}
                aria-pressed={!annual}
                className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${
                  !annual
                    ? "bg-[#35CFE3] text-[#07131D]"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Monthly
              </button>

              <button
                type="button"
                onClick={() => setAnnual(true)}
                aria-pressed={annual}
                className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${
                  annual
                    ? "bg-[#35CFE3] text-[#07131D]"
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
              Yearly plans are billed upfront at the equivalent of 10 monthly payments.
            </p>
          </header>

          <section
            aria-label="Available KLYVOR plans"
            className="grid gap-5 md:grid-cols-2 xl:grid-cols-4"
          >
            {LIVE_PLANS.map((id) => {
              const pricing = PLAN_PRICING[id];
              const details = DETAILS[id];
              const price = annual ? pricing.yearly : pricing.monthly;
              const featured = id === "professional";

              return (
                <article
                  key={id}
                  className={`flex flex-col rounded-2xl border p-6 ${
                    featured
                      ? "border-[#35CFE3]/50 bg-[#101D31]"
                      : "border-white/10 bg-white/[0.025]"
                  }`}
                >
                  {featured && (
                    <div className="mb-5 flex items-center gap-2 text-xs font-semibold text-[#42CDE0]">
                      <Zap size={14} />
                      Recommended
                    </div>
                  )}

                  <h2 className="text-xl font-semibold">
                    {PLAN_NAMES[id]}
                  </h2>

                  <p className="mt-2 min-h-12 text-sm leading-6 text-slate-400">
                    {details.description}
                  </p>

                  <div className="my-6 border-y border-white/10 py-5">
                    {price === null ? (
                      <p className="text-2xl font-semibold">Coming soon</p>
                    ) : (
                      <>
                        <div className="flex items-end gap-1.5">
                          <span className="text-4xl font-semibold tracking-tight">
                            ${price}
                          </span>
                          {price > 0 && (
                            <span className="pb-1 text-xs text-slate-500">
                              / {annual ? "year" : "month"}
                            </span>
                          )}
                        </div>

                        {annual && price > 0 && (
                          <p className="mt-2 text-xs text-[#42CDE0]">
                            ${(price / 10).toFixed(0)} per month, billed yearly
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

                  <div className="flex-1 space-y-7">
                    <FeatureList title="Included tools" items={details.features} />
                    <FeatureList
                      title="Plan limits"
                      items={details.limits}
                      muted
                    />
                  </div>

                  <div className="mt-8 border-t border-white/10 pt-5">
                    <Link
                      href="/signup"
                      className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35CFE3] ${
                        featured
                          ? "bg-[#35CFE3] text-[#07131D] hover:bg-[#65DDEC]"
                          : "border border-white/15 text-white hover:border-[#35CFE3]/50 hover:bg-white/[0.04]"
                      }`}
                    >
                      {id === "free" ? "Start free" : "Get started"}
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </section>

          <div className="mx-auto mt-12 max-w-2xl text-center">
            <div className="mb-3 flex justify-center">
              <ShieldCheck size={21} className="text-[#42CDE0]" />
            </div>
            <p className="text-sm font-medium text-slate-300">
              Clear plans. Straightforward access.
            </p>
            <p className="mt-2 text-xs leading-6 text-slate-500">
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
