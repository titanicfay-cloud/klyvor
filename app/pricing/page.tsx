
"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import { PLAN_NAMES, PLAN_PRICING, PlanId } from "@/lib/plans";

const PLANS: {
  id: PlanId;
  tools: string[];
}[] = [
  {
    id: "free",
    tools: ["Tasks", "Documents", "Pricing Calculator"],
  },
  {
    id: "productivity",
    tools: [
      "Tasks",
      "Documents",
      "Pricing Calculator",
      "Time Tracker",
      "Rich-text Documents",
      "File Uploads",
    ],
  },
  {
    id: "professional",
    tools: [
      "Tasks",
      "Documents",
      "Pricing Calculator",
      "Time Tracker",
      "Rich-text Documents",
      "File Uploads",
      "Projects",
      "Client Management",
      "Proposals",
      "CV Builder",
    ],
  },
  {
    id: "business",
    tools: [
      "Tasks",
      "Documents",
      "Pricing Calculator",
      "Time Tracker",
      "Rich-text Documents",
      "File Uploads",
      "Projects",
      "Client Management",
      "Proposals",
      "CV Builder",
      "Invoice Builder",
      "Expense Tracker",
    ],
  },
];

export default function PricingPage() {
  const [annual, setAnnual] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#0B1020] text-white">
      <Navbar />

      <main className="flex-1 px-4 pb-20 pt-36 sm:px-6 sm:pt-40">
        <div className="mx-auto max-w-7xl">
          <header className="mx-auto mb-10 max-w-2xl text-center">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#42CDE0]">
              KLYVOR pricing
            </p>

            <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
              Choose your workspace.
            </h1>

            <p className="mt-4 text-sm text-slate-400">
              Essential tools, together in one place.
            </p>

            <div className="mt-7 inline-flex rounded-full border border-white/10 bg-white/[0.04] p-1">
              <button
                type="button"
                onClick={() => setAnnual(false)}
                aria-pressed={!annual}
                className={`rounded-full px-5 py-2.5 text-sm font-medium ${
                  !annual
                    ? "bg-[#35CFE3] text-[#07131D]"
                    : "text-slate-400"
                }`}
              >
                Monthly
              </button>

              <button
                type="button"
                onClick={() => setAnnual(true)}
                aria-pressed={annual}
                className={`rounded-full px-5 py-2.5 text-sm font-medium ${
                  annual
                    ? "bg-[#35CFE3] text-[#07131D]"
                    : "text-slate-400"
                }`}
              >
                Yearly
                <span className="ml-2 text-[9px] font-bold">
                  SAVE 2 MONTHS
                </span>
              </button>
            </div>
          </header>

          <section
            aria-label="KLYVOR plans and included tools"
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
          >
            {PLANS.map(({ id, tools }) => {
              const price = annual
                ? PLAN_PRICING[id].yearly
                : PLAN_PRICING[id].monthly;

              const featured = id === "professional";

              return (
                <article
                  key={id}
                  className={`flex flex-col border p-5 ${
                    featured
                      ? "border-[#35CFE3] bg-[#101D31]"
                      : "border-white/10 bg-[#0E1729]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-semibold">
                      {PLAN_NAMES[id]}
                    </h2>

                    {featured && (
                      <span className="text-[9px] font-semibold uppercase tracking-wider text-[#42CDE0]">
                        Popular
                      </span>
                    )}
                  </div>

                  <div className="mt-5 border-b border-white/10 pb-5">
                    <div className="flex items-end gap-1">
                      <span className="text-3xl font-semibold tracking-tight">
                        ${price}
                      </span>
                      {price !== null && price > 0 && (
                        <span className="pb-1 text-xs text-slate-500">
                          /{annual ? "year" : "month"}
                        </span>
                      )}
                    </div>
                  </div>

                  <ul className="flex-1 space-y-3 py-5">
                    {tools.map((tool) => (
                      <li
                        key={tool}
                        className="flex items-start gap-2 text-sm text-slate-300"
                      >
                        <Check
                          size={15}
                          className="mt-0.5 shrink-0 text-[#42CDE0]"
                        />
                        <span>{tool}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="border-t border-white/10 py-4">
                    <p className="text-xs font-semibold text-[#42CDE0]">
                      + More Tools Coming Soon
                    </p>
                  </div>

                  <Link
                    href="/signup"
                    className={`flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold transition ${
                      featured
                        ? "bg-[#35CFE3] text-[#07131D] hover:bg-[#65DDEC]"
                        : "border border-white/15 text-white hover:border-[#35CFE3]/50"
                    }`}
                  >
                    {id === "free" ? "Start free" : "Get started"}
                    <ArrowRight size={15} />
                  </Link>
                </article>
              );
            })}
          </section>

          <p className="mt-8 text-center text-xs text-slate-500">
            Yearly plans are billed upfront. Prices are displayed in USD;
            payments are processed in NGN at the checkout exchange rate.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
