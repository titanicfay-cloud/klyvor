
import Link from "next/link";
import {
  BriefcaseBusiness,
  FileText,
  FolderKanban,
  ReceiptText,
  ArrowRight,
} from "lucide-react";

const capabilities = [
  {
    icon: FolderKanban,
    title: "Projects and tasks",
    description: "Plan work, organise priorities and track progress.",
  },
  {
    icon: BriefcaseBusiness,
    title: "Clients and proposals",
    description: "Manage professional relationships and opportunities.",
  },
  {
    icon: FileText,
    title: "Documents and resumes",
    description: "Create and keep important work in one place.",
  },
  {
    icon: ReceiptText,
    title: "Invoices, expenses and time",
    description: "Keep the business side of your work organised.",
  },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#0B1020] pt-36 pb-20 md:pt-44 md:pb-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-20 h-80 w-80 rounded-full bg-[#00BBD8]/[0.06] blur-[110px]"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
        <div className="max-w-2xl">
          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.24em] text-[#42CDE0]">
            KLYVOR · Beyond What's Possible
          </p>

          <h1 className="mb-7 text-4xl font-semibold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[3.8rem]">
            One workspace for the work that moves you forward.
          </h1>

          <p className="mb-9 max-w-xl text-base leading-8 text-slate-400 sm:text-lg">
            Manage projects, clients, documents, invoices, expenses and more
            without constantly switching between separate tools.
            Bring your professional work together in one connected place.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#00BBD8] px-7 py-4 text-sm font-semibold text-[#07131D] transition-colors hover:bg-[#35D3E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00BBD8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1020]"
            >
              Create your free workspace
              <ArrowRight size={17} />
            </Link>

            <Link
              href="#platform"
              className="inline-flex items-center justify-center rounded-lg border border-white/15 px-7 py-4 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00BBD8]"
            >
              Explore the tools
            </Link>
          </div>

          <p className="mt-6 text-xs text-slate-500">
            Start free. Choose more capabilities as your work grows.
          </p>
        </div>

        <div className="relative">
          <div className="mb-5 border-b border-white/10 pb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#42CDE0]">
              Inside KLYVOR
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white">
              Your work, connected.
            </h2>
            <p className="mt-2 text-sm leading-7 text-slate-400">
              The essential tools for managing and moving your professional
              work forward.
            </p>
          </div>

          <div className="divide-y divide-white/10">
            {capabilities.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="flex items-start gap-4 py-5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.035] text-[#42CDE0]">
                    <Icon size={19} strokeWidth={1.7} />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
