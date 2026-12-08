
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  Users,
  Settings2,
  ArrowRight,
  LockKeyhole,
} from "lucide-react";

export default async function AdminWorkspacePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: roleRow } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .single();

  if (!roleRow || !["owner", "admin"].includes(roleRow.role)) {
    redirect("/dashboard");
  }

  const isOwner = roleRow.role === "owner";

  let canViewUsers = isOwner;

  if (!isOwner) {
    const { data } = await supabase.rpc("has_staff_permission", {
      p_permission_key: "users.view",
    });

    canViewUsers = data === true;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#27344B] bg-[#111A2E]">
            <ShieldCheck className="h-5 w-5 text-[#00D4FF]" />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#00D4FF]">
              KLYVOR OPERATIONS
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Admin Workspace
            </h1>
          </div>
        </div>

        <p className="max-w-2xl text-sm leading-6 text-[#94A3B8]">
          Your operational workspace. Available tools depend on permissions
          granted by the platform Owner.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        {canViewUsers ? (
          <Link
            href="/admin/users"
            className="group rounded-2xl border border-[#27344B] bg-[#111A2E] p-6 transition hover:border-[#00D4FF]/50"
          >
            <Users className="mb-4 h-6 w-6 text-[#00D4FF]" />

            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-white">
                User Management
              </h2>
              <ArrowRight className="h-5 w-5 text-[#64748B] transition group-hover:translate-x-1 group-hover:text-[#00D4FF]" />
            </div>

            <p className="mt-2 text-sm leading-6 text-[#94A3B8]">
              Access the user directory and review accounts within your
              assigned permission level.
            </p>

            <p className="mt-4 text-xs font-medium text-[#00D4FF]">
              Permission granted · Open directory
            </p>
          </Link>
        ) : (
          <div className="rounded-2xl border border-[#27344B] bg-[#111A2E] p-6">
            <LockKeyhole className="mb-4 h-6 w-6 text-[#64748B]" />

            <h2 className="text-lg font-semibold text-white">
              User Management
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#94A3B8]">
              Access has not been granted. Contact the platform Owner
              if this responsibility is required.
            </p>

            <p className="mt-4 text-xs font-medium text-[#64748B]">
              Permission required
            </p>
          </div>
        )}

        <div className="rounded-2xl border border-[#27344B] bg-[#111A2E] p-6">
          <Settings2 className="mb-4 h-6 w-6 text-[#A78BFA]" />

          <h2 className="text-lg font-semibold text-white">
            Operational Controls
          </h2>

          <p className="mt-2 text-sm leading-6 text-[#94A3B8]">
            Additional administrative tools will become available
            as their individual permissions and workflows are implemented.
          </p>

          <p className="mt-4 text-xs font-medium text-[#64748B]">
            Owner-governed access
          </p>
        </div>
      </section>

      <div className="rounded-2xl border border-[#27344B] bg-[#0F172A] p-5">
        <h2 className="font-semibold text-white">
          Your administrative workspace
        </h2>

        <p className="mt-1 text-sm text-[#94A3B8]">
          Your access is separate from the Owner Command Centre and
          Support Workspace. Restricted operations remain protected
          by server-side permission checks.
        </p>
      </div>
    </div>
  );
}
