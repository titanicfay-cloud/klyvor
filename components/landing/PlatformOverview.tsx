
import {
  BriefcaseBusiness,
  CalendarDays,
  FileText,
  FolderKanban,
  ReceiptText,
  Timer,
} from "lucide-react";

const groups = [
  {
    icon: FolderKanban,
    title: "Plan and deliver work",
    description:
      "Keep projects, tasks, deadlines and working documents organised as work moves forward.",
    items: ["Project Planner", "Tasks", "Calendar", "Documents"],
  },
  {
    icon: BriefcaseBusiness,
    title: "Manage clients and opportunities",
    description:
      "Keep client records, proposals and project relationships connected.",
    items: ["Client Manager", "Proposals", "Project workspaces"],
  },
  {
    icon: ReceiptText,
    title: "Run the business side",
    description:
      "Handle the practical work behind your services, from pricing to invoices and expenses.",
    items: ["Pricing Calculator", "Invoice Builder", "Expense Tracker"],
  },
  {
    icon: Timer,
    title: "Understand your time",
    description:
      "Track working sessions and see how your time is being spent across projects.",
    items: ["Time Tracker", "Project time records", "Work summaries"],
  },
  {
    icon: FileText,
    title: "Present your professional work",
    description:
      "Create and organise documents and build professional application materials.",
    items: ["Documents", "CV Builder", "Client records"],
  },
  {
    icon: CalendarDays,
    title: "Keep everything in view",
    description:
      "Bring deadlines and important work into a clearer day-to-day view.",
    items: ["Calendar", "Tasks", "Project timelines"],
  },
];

export default function PlatformOverview() {
  return (
    <section id="platform" className="scroll-mt-28 bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="mb-12 max-w-2xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-[#059669]">
            The workspace
          </p>

          <h2 className="text-3xl font-semibold leading-tight tracking-[-0.04em] text-[#1C1917] sm:text-4xl">
            Everything behind your work has a place.
          </h2>

          <p className="mt-5 text-base leading-7 text-[#57534E]">
            From the first client conversation to project delivery and
            invoicing, KLYVOR brings the essential parts of independent
            professional work into one environment.
          </p>
        </div>

        <div className="grid gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {groups.map(({ icon: Icon, title, description, items }) => (
            <article
              key={title}
              className="border-t border-[#E7E5E4] pt-6"
            >
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg bg-[#EFF8F2] text-[#047857]">
                <Icon size={21} strokeWidth={1.8} />
              </div>

              <h3 className="text-base font-semibold tracking-tight text-[#292524]">
                {title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#78716C]">
                {description}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {items.map((item) => (
                  <span
                    key={item}
                    className="rounded-md border border-[#E7E5E4] bg-[#FAF9F6] px-2.5 py-1.5 text-[11px] font-medium text-[#57534E]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
