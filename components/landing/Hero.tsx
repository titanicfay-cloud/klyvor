
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#0B1020] pt-32 pb-16 md:pt-40 md:pb-24">
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
        <div className="max-w-2xl">
          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.24em] text-[#42CDE0]">
            KLYVOR · Beyond What's Possible
          </p>

          <h1 className="mb-6 text-4xl font-semibold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[3.8rem]">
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

        <div className="relative mx-auto w-full max-w-[760px] lg:-mr-8">
          <Image
            src="/klyvor-hero-product-preview.png"
            alt="Real KLYVOR workspace, tool directory and navigation interface"
            width={1600}
            height={1320}
            priority
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="h-auto w-full"
          />
        </div>
      </div>
    </section>
  );
}
