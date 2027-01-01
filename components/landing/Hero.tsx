
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Check,
  FileText,
  FolderKanban,
  ReceiptText,
} from "lucide-react";

const workflow = [
  {
    icon: BriefcaseBusiness,
    label: "Client",
    detail: "Keep client work organised",
  },
  {
    icon: FileText,
    label: "Proposal",
    detail: "Prepare and manage offers",
  },
  {
    icon: FolderKanban,
    label: "Project",
    detail: "Turn accepted work into projects",
  },
  {
    icon: ReceiptText,
    label: "Invoice",
    detail: "Prepare invoices for completed work",
  },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#FAF9F6] pb-20 pt-40 sm:pb-28 sm:pt-44">
      <div className="mx-auto grid max-w-[1240px] items-center gap-16 px-5 sm:px-8 lg:grid-cols-[1fr_0.9fr] lg:gap-20">
        <div className="max-w-[640px]">
          <div className="mb-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#267653]">
            <span className="h-2 w-2 rounded-full bg-[#267653]" />
            A connected professional workspace
          </div>

          <h1 className="text-[3.25rem] font-semibold leading-[1.02] tracking-[-0.065em] text-[#1C1917] sm:text-6xl lg:text-[5rem]">
            Your work,
            <br />
            <span className="font-editorial text-[#267653]">
              connected.
            </span>
          </h1>

          <p className="mt-8 max-w-[520px] text-base leading-8 text-[#57534E] sm:text-lg">
            Manage projects, clients and the business behind your work
            in one organised workspace. Spend less time moving between
            tools and more time getting things done.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="inline-flex min-h-13 items-center justify-center gap-3 rounded-lg bg-[#1C1917] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#292524] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#267653] focus-visible:ring-offset-2"
            >
              Create your free workspace
              <ArrowRight size={17} />
            </Link>

            <Link
              href="#platform"
              className="inline-flex min-h-13 items-center justify-center rounded-lg px-6 py-4 text-sm font-semibold text-[#1C1917] transition hover:bg-[#F1EFEB]"
            >
              Explore the workspace
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-[#57534E]">
            <span className="inline-flex items-center gap-2">
              <Check size={15} className="text-[#267653]" />
              Start with the free plan
            </span>
            <span className="inline-flex items-center gap-2">
              <Check size={15} className="text-[#267653]" />
              Upgrade when you need more
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[500px]">
          <div className="absolute -inset-8 rounded-full bg-[#DCEFE5]/70 blur-3xl" />

          <div className="relative border-y border-[#E7E5E4] py-7 sm:py-9">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#267653]">
                  The KLYVOR workflow
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#1C1917]">
                  One connected process.
                </h2>
                <p className="mt-2 text-sm text-[#57534E]">
                  From opportunity to completed work.
                </p>
              </div>
              <span className="hidden text-xs font-semibold tracking-wide text-[#78716C] sm:block">
                KLYVOR
              </span>
            </div>

            <div className="relative">
              <div className="absolute bottom-8 left-[21px] top-8 w-px bg-[#B9D8C6]" />

              {workflow.map(({ icon: Icon, label, detail }, index) => (
                <div
                  key={label}
                  className="relative flex items-center gap-5 py-5"
                >
                  <div className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DCEFE5] text-[#267653]">
                    <Icon size={19} strokeWidth={1.8} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#1C1917]">
                      {label}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#78716C]">
                      {detail}
                    </p>
                  </div>

                  {index === workflow.length - 1 && (
                    <span className="text-xs font-medium text-[#267653]">
                      Ready
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-5 border-t border-[#E7E5E4] pt-5">
              <p className="text-sm font-semibold text-[#1C1917]">
                Work stays connected.
              </p>
              <p className="mt-1 max-w-sm text-xs leading-6 text-[#78716C]">
                Keep related projects, tasks, documents, time and
                business records together as work moves forward.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
