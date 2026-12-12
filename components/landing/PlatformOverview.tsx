
import {
  BriefcaseBusiness,
  FileText,
  FolderKanban,
  ReceiptText,
} from "lucide-react";

const tools = [
  {
    icon: FolderKanban,
    title: "Projects and productivity",
    description: "Organise tasks, plan projects and keep priorities moving.",
  },
  {
    icon: BriefcaseBusiness,
    title: "Clients and business",
    description: "Manage client relationships, proposals and professional work.",
  },
  {
    icon: FileText,
    title: "Documents and resumes",
    description: "Create, organise and keep important information accessible.",
  },
  {
    icon: ReceiptText,
    title: "Invoices, expenses and time",
    description: "Handle essential business records and track your work.",
  },
];

export default function PlatformOverview() {
  return (
    <section
      id="platform"
      className="border-t border-white/10 bg-[#0D1528] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#42CDE0]">
            What you can do
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            The tools your work needs. In one workspace.
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-400 sm:text-base">
            From planning and documentation to clients and business
            administration, KLYVOR brings your essential work together.
          </p>
        </div>

        <div className="grid gap-x-10 sm:grid-cols-2">
          {tools.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="flex gap-4 border-t border-white/10 py-6"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 text-[#42CDE0]">
                <Icon size={19} strokeWidth={1.7} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-400">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
