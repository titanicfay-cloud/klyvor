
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
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#1C1917]">
      <Navbar />

      <main className="flex-1 px-5 pb-24 pt-40 sm:px-8">
        <div className="mx-auto max-w-[1200px]">
          <header className="mx-auto mb-12 max-w-2xl text-center">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-[#059669]">
              KLYVOR pricing
            </p>

            <h1 className="text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">
              Choose the workspace that fits your work.
            </h1>

            <p className="mt-5 text-base leading-7 text-[#57534E]">
              Start with the essentials. Move to more capabilities as
              your professional work grows.
            </p>

            <div className="mt-8 inline-flex rounded-lg border border-[#E7E5E4] bg-white p-1">
              <button
                type="button"
                onClick={() => setAnnual(false)}
                aria-pressed={!annual}
                className={`rounded-md px-5 py-2.5 text-sm font-semibold transition ${
                  !annual
                    ? "bg-[#059669] text-white"
                    : "text-[#57534E] hover:bg-[#F5F5F4]"
                }`}
              >
                Monthly
              </button>

              <button
                type="button"
                onClick={() => setAnnual(true)}
                aria-pressed={annual}
                className={`rounded-md px-5 py-2.5 text-sm font-semibold transition ${
                  annual
                    ? "bg-[#059669] text-white"
                    : "text-[#57534E] hover:bg-[#F5F5F4]"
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
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            {PLANS.map(({ id, tools }) => {
              const price = annual
                ? PLAN_PRICING[id].yearly
                : PLAN_PRICING[id].monthly;

              const featured = id === "professional";

              return (
                <article
                  key={id}
                  className={`flex flex-col rounded-xl border bg-white p-6 ${
                    featured
                      ? "border-[#059669] shadow-[0_12px_40px_rgba(5,150,105,0.10)]"
                      : "border-[#E7E5E4]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-semibold">
                      {PLAN_NAMES[id]}
                    </h2>

                    {featured && (
                      <span className="rounded-full bg-[#EFF8F2] px-2.5 py-1 text-[10px] font-bold text-[#047857]">
                        POPULAR
                      </span>
                    )}
                  </div>

                  <div className="mt-6 border-b border-[#E7E5E4] pb-6">
                    <div className="flex items-end gap-1">
                      <span className="text-3xl font-semibold tracking-tight">
                        ${price}
                      </span>

                      {price !== null && price > 0 && (
                        <span className="pb-1 text-xs text-[#78716C]">
                          /{annual ? "year" : "month"}
                        </span>
                      )}
                    </div>
                  </div>

                  <ul className="flex-1 space-y-3 py-6">
                    {tools.map((tool) => (
                      <li
                        key={tool}
                        className="flex items-start gap-2.5 text-sm text-[#57534E]"
                      >
                        <Check
                          size={15}
                          className="mt-0.5 shrink-0 text-[#059669]"
                        />
                        <span>{tool}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="border-t border-[#E7E5E4] py-4">
                    <p className="text-xs font-semibold text-[#047857]">
                      + More Tools Coming Soon
                    </p>
                  </div>

                  <Link
                    href="/signup"
                    className={`flex items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-semibold transition ${
                      featured
                        ? "bg-[#059669] text-white hover:bg-[#047857]"
                        : "border border-[#D6D3D1] text-[#292524] hover:border-[#059669] hover:text-[#047857]"
                    }`}
                  >
                    {id === "free" ? "Start free" : "Get started"}
                    <ArrowRight size={15} />
                  </Link>
                </article>
              );
            })}
          </section>

          <p className="mt-8 text-center text-xs leading-6 text-[#78716C]">
            Yearly plans are billed upfront. Prices are displayed in USD;
            payments are processed in NGN at the checkout exchange rate.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
