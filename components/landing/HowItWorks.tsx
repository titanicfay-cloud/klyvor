
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  FileText,
  FolderKanban,
  ReceiptText,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: BriefcaseBusiness,
    title: "Start with the client",
    description:
      "Keep client information and the work you discuss together.",
  },
  {
    number: "02",
    icon: FileText,
    title: "Prepare the proposal",
    description:
      "Define the work, deliverables and commercial details in a proposal.",
  },
  {
    number: "03",
    icon: FolderKanban,
    title: "Move into delivery",
    description:
      "Turn accepted proposals into projects and manage the related tasks and documents.",
  },
  {
    number: "04",
    icon: ReceiptText,
    title: "Handle the business side",
    description:
      "Connect project work to time records and prepare invoices for your clients.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-28 bg-[#FAF9F6] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="mb-12 max-w-2xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-[#059669]">
            A connected workflow
          </p>

          <h2 className="text-3xl font-semibold leading-tight tracking-[-0.04em] text-[#1C1917] sm:text-4xl">
            From client conversation to completed work.
          </h2>

          <p className="mt-5 text-base leading-7 text-[#57534E]">
            Your work does not happen in isolated steps. KLYVOR helps
            keep the records and activities around it connected.
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ number, icon: Icon, title, description }) => (
            <article
              key={number}
              className="relative border-t border-[#D6D3D1] pt-6"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tabular-nums text-[#059669]">
                  {number}
                </span>
                <Icon
                  size={21}
                  strokeWidth={1.7}
                  className="text-[#78716C]"
                />
              </div>

              <h3 className="mt-7 text-base font-semibold text-[#292524]">
                {title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#78716C]">
                {description}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-5 border-t border-[#E7E5E4] pt-8 sm:flex-row sm:items-center">
          <p className="max-w-lg text-sm leading-6 text-[#57534E]">
            Start with the tools you need. Build a more connected
            workspace as your work grows.
          </p>

          <Link
            href="/signup"
            className="inline-flex items-center gap-2 rounded-md bg-[#059669] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#047857]"
          >
            Create your workspace
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
