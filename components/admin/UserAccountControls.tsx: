
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, ShieldCheck, Loader2 } from "lucide-react";
import { setUserSuspensionAction } from "@/app/actions/user-management";

export default function UserAccountControls({
  userId,
  suspended,
  canManage,
}: {
  userId: string;
  suspended: boolean;
  canManage: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  if (!canManage) return null;

  async function handleChange() {
    const nextStatus = !suspended;

    const confirmed = window.confirm(
      nextStatus
        ? "Suspend this account? The user will lose access to KLYVOR."
        : "Reactivate this account and restore access to KLYVOR?"
    );

    if (!confirmed) return;

    setLoading(true);
    setMessage("");

    const result = await setUserSuspensionAction(userId, nextStatus);

    setLoading(false);

    if (result.error) {
      setMessage(result.error);
      return;
    }

    setMessage(result.message || "Account updated.");
    router.refresh();
  }

  return (
    <section className="rounded-2xl border border-[#27344B] bg-[#111A2E] p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-white">Account access control</h2>
          <p className="mt-1 text-sm leading-6 text-[#94A3B8]">
            {suspended
              ? "This account is currently suspended and cannot access KLYVOR."
              : "Manage this user's access to the KLYVOR platform."}
          </p>
        </div>

        <button
          type="button"
          onClick={handleChange}
          disabled={loading}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition disabled:opacity-50 ${
            suspended
              ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/15"
              : "border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/15"
          }`}
        >
          {loading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : suspended ? (
            <ShieldCheck size={16} />
          ) : (
            <LockKeyhole size={16} />
          )}

          {loading
            ? "Updating..."
            : suspended
              ? "Reactivate Account"
              : "Suspend Account"}
        </button>
      </div>

      {message && (
        <p className="mt-4 text-sm text-[#00D4FF]" role="status">
          {message}
        </p>
      )}
    </section>
  );
}
