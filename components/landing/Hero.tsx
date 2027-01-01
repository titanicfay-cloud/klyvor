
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
    <section className="overflow-hidden bg-[#FAF9F6] pb-20 pt-40 sm:pb-24 sm:pt-44">
      <div className="mx-auto grid max-w-[1200px] items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
        <div className="max-w-[620px]">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#D6E8DE] bg-[#EFF8F2] px-3.5 py-2 text-xs font-semibold text-[#047857]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
            A connected professional workspace
          </div>

          <h1 className="text-[2.75rem] font-semibold leading-[1.08] tracking-[-0.055em] text-[#1C1917] sm:text-6xl lg:text-[4.2rem]">
            Your work,
            <br />
            <span className="text-[#059669]">connected.</span>
          </h1>

          <p className="mt-7 max-w-[530px] text-base leading-8 text-[#57534E] sm:text-lg">
            Manage projects, clients and the business behind your work
            in one organised workspace. Spend less time moving between
            tools and more time getting things done.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-[#059669] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] focus-visible:ring-offset-2"
            >
              Create your free workspace
              <ArrowRight size={17} />
            </Link>

            <Link
              href="#platform"
              className="inline-flex min-h-12 items-center justify-center rounded-md border border-[#D6D3D1] bg-white px-6 py-3.5 text-sm font-semibold text-[#292524] transition hover:border-[#A8A29E] hover:bg-[#F5F5F4]"
            >
              Explore the workspace
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#78716C]">
            <span className="inline-flex items-center gap-1.5">
              <Check size={14} className="text-[#059669]" />
              Start with the free plan
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check size={14} className="text-[#059669]" />
              Upgrade when you need more
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[510px]">
          <div className="absolute -inset-5 rounded-[2rem] bg-[#E8F2EB] blur-2xl" />

          <div className="relative rounded-2xl border border-[#E7E5E4] bg-white p-5 shadow-[0_24px_70px_rgba(41,37,36,0.09)] sm:p-7">
            <div className="flex items-center justify-between border-b border-[#F0EEEB] pb-5">
              <div>
                <p className="text-sm font-semibold text-[#1C1917]">
                  How your work connects
                </p>
                <p className="mt-1 text-xs text-[#78716C]">
                  One workflow. Connected records.
                </p>
              </div>
              <span className="rounded-md bg-[#EFF8F2] px-2.5 py-1.5 text-[10px] font-semibold text-[#047857]">
                KLYVOR
              </span>
            </div>

            <div className="relative mt-6 space-y-3">
              {workflow.map(({ icon: Icon, label, detail }, index) => (
                <div key={label} className="relative">
                  <div className="flex items-center gap-4 rounded-xl border border-[#E7E5E4] bg-[#FFFEFC] p-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#EFF8F2] text-[#047857]">
                      <Icon size={20} strokeWidth={1.8} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#292524]">
                        {label}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-[#78716C]">
                        {detail}
                      </p>
                    </div>

                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EFF8F2] text-[#059669]">
                      <Check size={13} strokeWidth={2.5} />
                    </span>
                  </div>

                  {index !== workflow.length - 1 && (
                    <div className="ml-[35px] h-3 border-l border-dashed border-[#A7CDB7]" />
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-xl bg-[#F7F6F2] p-4">
              <p className="text-xs font-semibold text-[#44403C]">
                Work stays connected
              </p>
              <p className="mt-1 text-xs leading-5 text-[#78716C]">
                Keep related projects, tasks, documents, time and
                business records together.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
