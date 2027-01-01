
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import Link from "next/link";
import {
  UserPlus,
  FileText,
  FolderKanban,
  ReceiptText,
  ArrowRight,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: UserPlus,
    title: "Create your workspace",
    description:
      "Start with your own professional workspace and access the tools available in your plan.",
  },
  {
    number: "02",
    icon: FileText,
    title: "Organise your work",
    description:
      "Create projects, manage clients, prepare proposals and keep your important documents organised.",
  },
  {
    number: "03",
    icon: FolderKanban,
    title: "Connect your activities",
    description:
      "Link tasks, time records and documents to the projects and clients they belong to.",
  },
  {
    number: "04",
    icon: ReceiptText,
    title: "Manage business operations",
    description:
      "Use your project and client information alongside your pricing, invoices and expense records.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6]">
      <Navbar />

      <main className="flex-1 px-5 pb-24 pt-40 sm:px-8">
        <div className="mx-auto max-w-[1100px]">
          <header className="max-w-3xl">
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.16em] text-[#059669]">
              How KLYVOR works
            </p>

            <h1 className="text-4xl font-semibold leading-[1.12] tracking-[-0.05em] text-[#1C1917] sm:text-6xl">
              A clearer way to manage your professional work.
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-[#57534E] sm:text-lg">
              Start with the work in front of you. As your projects and
              client relationships grow, keep the important activities
              connected in one workspace.
            </p>
          </header>

          <section className="mt-16 grid gap-x-10 gap-y-12 sm:grid-cols-2">
            {steps.map(({ number, icon: Icon, title, description }) => (
              <article key={number} className="border-t border-[#D6D3D1] pt-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#059669]">
                    STEP {number}
                  </span>
                  <Icon size={22} className="text-[#78716C]" />
                </div>

                <h2 className="mt-7 text-xl font-semibold tracking-tight text-[#292524]">
                  {title}
                </h2>

                <p className="mt-3 max-w-md text-sm leading-7 text-[#78716C]">
                  {description}
                </p>
              </article>
            ))}
          </section>

          <section className="mt-20 flex flex-col items-start justify-between gap-6 border-t border-[#E7E5E4] pt-9 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-semibold text-[#1C1917]">
                Put your work in one place.
              </h2>
              <p className="mt-2 text-sm text-[#78716C]">
                Start with the free KLYVOR workspace.
              </p>
            </div>

            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-md bg-[#059669] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#047857]"
            >
              Create your workspace
              <ArrowRight size={16} />
            </Link>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
