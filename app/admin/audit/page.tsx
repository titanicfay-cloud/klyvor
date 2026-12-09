"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  ClipboardList,
  Search,
  RefreshCw,
  ShieldCheck,
  LockKeyhole,
  AlertCircle,
} from "lucide-react";

type AuditRecord = {
  audit_id: number;
  actor_user_id: string;
  actor_email: string | null;
  target_user_id: string;
  target_email: string | null;
  action: string;
  previous_role: string | null;
  new_role: string | null;
  permission_key: string | null;
  created_at: string;
};

export default function StaffAuditPage() {
  const [supabase] = useState(() => createClient());
  const [records, setRecords] = useState<AuditRecord[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);
  const [message, setMessage] = useState("");

  const loadRecords = useCallback(async (term = "") => {
    setLoading(true);
    setMessage("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setIsOwner(false);
      setLoading(false);
      return;
    }

    const { data: roleRow, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle();

    if (roleError || roleRow?.role !== "owner") {
      setIsOwner(false);
      setLoading(false);
      return;
    }

    setIsOwner(true);

    const { data, error } = await supabase.rpc(
      "get_staff_admin_audit",
      {
        p_search: term.trim() || null,
        p_limit: 100,
      }
    );

    if (error) {
      setRecords([]);
      setMessage("Unable to load audit records: " + error.message);
    } else {
      setRecords((data || []) as AuditRecord[]);
    }

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    loadRecords(search);
  }

  function formatAction(action: string) {
    return action
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  function formatDate(value: string) {
    return new Intl.DateTimeFormat("en", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));
  }

  if (loading && !isOwner) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <RefreshCw className="h-6 w-6 animate-spin text-[#00D4FF]" />
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-red-500/30 bg-red-500/5 p-7">
        <LockKeyhole className="mb-4 h-8 w-8 text-red-400" />
        <h1 className="text-xl font-bold text-white">
          Owner Access Required
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#94A3B8]">
          Staff administration history is reserved exclusively for the
          platform Owner.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#00D4FF]">
          PLATFORM AUTHORITY
        </p>
        <div className="mt-3 flex items-center gap-3">
          <div className="rounded-xl border border-[#27344B] bg-[#111A2E] p-3">
            <ClipboardList className="h-6 w-6 text-[#00D4FF]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              Staff Audit Log
            </h1>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Review administrative actions and permission changes.
            </p>
          </div>
        </div>
      </header>

      <section className="rounded-2xl border border-[#27344B] bg-[#111A2E] p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm text-[#94A3B8]">Recorded actions</p>
            <p className="mt-1 text-3xl font-bold text-white">
              {records.length}
            </p>
          </div>
          <ShieldCheck className="h-8 w-8 text-violet-400" />
        </div>
      </section>

      <form
        onSubmit={handleSearch}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#64748B]" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search email, action, role or permission"
            className="w-full rounded-xl border border-[#27344B] bg-[#111A2E] py-4 pl-12 pr-4 text-sm text-white outline-none focus:border-[#00D4FF]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#00D4FF]/30 bg-[#00D4FF]/10 px-6 py-4 text-sm font-semibold text-[#00D4FF] disabled:opacity-50"
        >
          <Search size={17} />
          Search
        </button>

        <button
          type="button"
          onClick={() => {
            setSearch("");
            loadRecords();
          }}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#27344B] bg-[#111A2E] px-5 py-4 text-sm font-medium text-white disabled:opacity-50"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </form>

      {message && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/5 p-4 text-sm text-red-300">
          <AlertCircle size={18} className="shrink-0" />
          {message}
        </div>
      )}

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Administrative History
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Showing the latest 100 matching records.
          </p>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[#27344B] bg-[#111A2E] p-8 text-center">
            <RefreshCw className="mx-auto h-6 w-6 animate-spin text-[#00D4FF]" />
            <p className="mt-3 text-sm text-[#94A3B8]">
              Loading audit history...
            </p>
          </div>
        ) : records.length === 0 ? (
          <div className="rounded-2xl border border-[#27344B] bg-[#111A2E] p-8 text-center">
            <ClipboardList className="mx-auto h-8 w-8 text-[#64748B]" />
            <p className="mt-3 font-medium text-white">
              No matching audit records
            </p>
            <p className="mt-1 text-sm text-[#64748B]">
              Administrative actions will appear here when recorded.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {records.map((record) => (
              <article
                key={record.audit_id}
                className="space-y-3 rounded-2xl border border-[#27344B] bg-[#111A2E] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-lg border border-[#00D4FF]/20 bg-[#00D4FF]/10 px-3 py-1.5 text-xs font-semibold text-[#00D4FF]">
                    {formatAction(record.action)}
                  </span>
                  <span className="text-xs text-[#64748B]">
                    {formatDate(record.created_at)}
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-[#64748B]">Performed by</p>
                    <p className="mt-1 break-all text-sm text-white">
                      {record.actor_email || record.actor_user_id}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#64748B]">Affected account</p>
                    <p className="mt-1 break-all text-sm text-white">
                      {record.target_email || record.target_user_id}
                    </p>
                  </div>
                </div>

                {(record.previous_role || record.new_role) && (
                  <div className="rounded-xl border border-[#27344B] bg-[#0B1020] p-3">
                    <p className="text-xs text-[#64748B]">Role change</p>
                    <p className="mt-1 text-sm text-white">
                      {record.previous_role || "None"} →{" "}
                      {record.new_role || "None"}
                    </p>
                  </div>
                )}

                {record.permission_key && (
                  <div className="rounded-xl border border-[#27344B] bg-[#0B1020] p-3">
                    <p className="text-xs text-[#64748B]">Permission</p>
                    <p className="mt-1 break-all text-sm text-white">
                      {record.permission_key}
                    </p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
    }
