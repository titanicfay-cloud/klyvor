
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
    <div className="flex min-h-screen flex-col bg-[#FAF9F6]">
      <Navbar />

      <main className="flex-1 px-5 pb-24 pt-40 sm:px-8">
        <div className="mx-auto max-w-[1100px]">
          <header className="max-w-3xl">
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.16em] text-[#059669]">
              About KLYVOR
            </p>

            <h1 className="text-4xl font-semibold leading-[1.12] tracking-[-0.05em] text-[#1C1917] sm:text-6xl">
              Your work deserves a place that brings it all together.
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-[#57534E] sm:text-lg">
              Modern work happens across too many disconnected tools.
              KLYVOR brings essential professional activities into one
              organised workspace, helping you manage what matters and
              move forward with greater clarity.
            </p>

            <Link
              href="/signup"
              className="mt-9 inline-flex items-center gap-2 rounded-md bg-[#059669] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#047857]"
            >
              Explore KLYVOR
              <ArrowRight size={17} />
            </Link>
          </header>

          <section className="mt-24 border-t border-[#E7E5E4] pt-12">
            <div className="mb-10 max-w-xl">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#059669]">
                What guides us
              </p>
              <h2 className="text-3xl font-semibold tracking-[-0.04em] text-[#1C1917]">
                Built around the way work happens.
              </h2>
            </div>

            <div className="grid gap-10 md:grid-cols-3">
              {principles.map(({ icon: Icon, title, description }) => (
                <article key={title} className="border-t border-[#D6D3D1] pt-6">
                  <Icon size={23} className="mb-6 text-[#059669]" />
                  <h3 className="text-base font-semibold text-[#292524]">
                    {title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#78716C]">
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
