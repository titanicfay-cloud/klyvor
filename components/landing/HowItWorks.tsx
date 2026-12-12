
import Link from "next/link";

const steps = [
  {
    number: "01",
    title: "Create your workspace",
    description: "Sign up and set up your personal work environment.",
  },
  {
    number: "02",
    title: "Choose your tools",
    description: "Open the tools that match the work you need to do.",
  },
  {
    number: "03",
    title: "Keep moving",
    description: "Manage your activities and important information in one place.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-t border-white/10 bg-[#0B1020] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-9 max-w-xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#42CDE0]">
            Getting started
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Simple to get started.
          </h2>
        </div>

        <div className="grid gap-7 sm:grid-cols-3">
          {steps.map((step) => (
            <div key={step.number} className="border-t border-white/15 pt-5">
              <p className="text-xs font-semibold tabular-nums text-[#42CDE0]">
                {step.number}
              </p>
              <h3 className="mt-3 text-base font-semibold text-white">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <Link
            href="/signup"
            className="inline-flex items-center justify-center rounded-lg bg-[#00BBD8] px-6 py-3 text-sm font-semibold text-[#07131D] transition-colors hover:bg-[#35D3E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00BBD8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1020]"
          >
            Create your free workspace
          </Link>
        </div>
      </div>
    </section>
  );
}
