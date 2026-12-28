
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Settings, ShieldCheck, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function FloatingWorkspaceControls({
  role,
  supportWidgetVisible = false,
}: {
  role: string;
  supportWidgetVisible?: boolean;
}) {
  const router = useRouter();
  const isStaff = ["owner", "admin", "support"].includes(role);

  const staffHref =
    role === "owner"
      ? "/admin"
      : role === "admin"
        ? "/admin/admin-workspace"
        : "/admin/support-workspace";

  const dockPosition = supportWidgetVisible
    ? "bottom-20"
    : "bottom-5";

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <>
      <nav
        aria-label="Workspace shortcuts"
        className={`fixed ${dockPosition} right-5 z-40 flex flex-col items-center gap-2`}
      >
        <Link
          href="/dashboard/settings"
          title="Settings"
          aria-label="Settings"
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#27344B] bg-[#111A2E]/95 text-[#C7D0E0] shadow-xl backdrop-blur-md transition hover:border-cyan-400/40 hover:bg-[#17243B] hover:text-white"
        >
          <Settings size={19} />
        </Link>

        {isStaff && (
          <Link
            href={staffHref}
            title="Staff Workspace"
            aria-label="Staff Workspace"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/40 bg-violet-500/20 text-violet-300 shadow-xl backdrop-blur-md transition hover:bg-violet-500/30 hover:text-white"
          >
            <ShieldCheck size={19} />
          </Link>
        )}
      </nav>

      <button
        type="button"
        onClick={handleSignOut}
        className="fixed bottom-4 left-1/2 z-40 inline-flex -translate-x-1/2 items-center justify-center gap-2 rounded-full border border-red-500/30 bg-[#111A2E]/95 px-5 py-2.5 text-sm font-semibold text-red-300 shadow-xl backdrop-blur-md transition hover:border-red-400/50 hover:bg-red-500/10 hover:text-red-200"
      >
        <LogOut size={16} />
        Sign Out
      </button>
    </>
  );
}
