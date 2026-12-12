
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import Link from "next/link";
import { ArrowRight, Layers3, Focus, Globe2 } from "lucide-react";

const principles = [
  {
    icon: Layers3,
    title: "Work, connected",
    description:
      "Bring projects, tasks, documents, clients and essential business tools into one workspace.",
  },
  {
    icon: Focus,
    title: "Clarity over complexity",
    description:
      "Spend less time switching between tools and more time moving important work forward.",
  },
  {
    icon: Globe2,
    title: "Made for modern work",
    description:
      "A flexible professional workspace for individuals building, creating and managing work across the world.",
  },
];

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#0B1020]">
      <Navbar />

      <main className="flex-1 px-5 pb-20 pt-36 sm:px-8 sm:pt-40">
        <div className="mx-auto max-w-5xl">
          <header className="max-w-3xl">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#42CDE0]">
              About KLYVOR
            </p>

            <h1 className="text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl md:text-6xl">
              Your work deserves a place that brings it all together.
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-slate-400 sm:text-lg">
              Modern work happens across too many disconnected tools.
              KLYVOR brings essential professional activities into one
              organised workspace, helping you manage what matters and
              move forward with greater clarity.
            </p>

            <Link
              href="/signup"
              className="mt-9 inline-flex items-center gap-2 rounded-lg bg-[#00BBD8] px-6 py-3.5 text-sm font-semibold text-[#07131D] transition-colors hover:bg-[#35D3E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00BBD8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1020]"
            >
              Explore KLYVOR
              <ArrowRight size={17} />
            </Link>
          </header>

          <section className="mt-20 border-t border-white/10 pt-10 sm:mt-24">
            <div className="mb-9 max-w-xl">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#42CDE0]">
                What guides us
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Built around the way work happens.
              </h2>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {principles.map(({ icon: Icon, title, description }) => (
                <article
                  key={title}
                  className="border-t border-white/15 pt-6"
                >
                  <Icon
                    size={22}
                    strokeWidth={1.7}
                    className="mb-5 text-[#42CDE0]"
                  />
                  <h3 className="text-base font-semibold text-white">
                    {title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-400">
                    {description}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
