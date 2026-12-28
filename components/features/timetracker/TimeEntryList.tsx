
"use client";

import { useState } from "react";
import { Clock, Trash2, Pencil, Plus, X, Save, Loader2 } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import {
  createManualTimeEntryAction,
  updateTimeEntryAction,
} from "@/app/actions/time-tracking";

function toLocalInput(value?: string) {
  if (!value) return "";

  const date = new Date(value);
  const pad = (number: number) => String(number).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatTime(totalSeconds: number) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;

  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function TimeEntryList({
  entries,
  projects,
  handleDelete,
  timezone,
  dateFormat,
  activeEntry,
  onRefresh,
}: any) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [projectId, setProjectId] = useState("none");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setDescription("");
    setProjectId("none");
    setStartTime("");
    setEndTime("");
  };

  const openCreate = () => {
    if (activeEntry) {
      toast.error("Stop your active timer before adding a manual entry.");
      return;
    }

    resetForm();
    setFormOpen(true);
  };

  const openEdit = (entry: any) => {
    setEditingId(entry.id);
    setDescription(entry.description || "");
    setProjectId(entry.project_id || "none");
    setStartTime(toLocalInput(entry.start_time));
    setEndTime(toLocalInput(entry.end_time));
    setFormOpen(true);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!description.trim() || !startTime || !endTime) {
      toast.error("Complete the description, start and end times.");
      return;
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (
      !Number.isFinite(start.getTime()) ||
      !Number.isFinite(end.getTime()) ||
      end <= start
    ) {
      toast.error("End time must be later than start time.");
      return;
    }

    if (end.getTime() > Date.now() + 60_000) {
      toast.error("Time entries cannot end in the future.");
      return;
    }

    setSaving(true);

    const payload = {
      description,
      projectId: projectId === "none" ? null : projectId,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
    };

    const result = editingId
      ? await updateTimeEntryAction({ ...payload, id: editingId })
      : await createManualTimeEntryAction(payload);

    setSaving(false);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success(editingId ? "Time entry updated." : "Manual time entry saved.");
    resetForm();
    await onRefresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#94A3B8]">
          Record time you forgot to track or correct an existing session.
        </p>

        <button
          type="button"
          onClick={openCreate}
          disabled={!!activeEntry}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus size={16} />
          Add Time Entry
        </button>
      </div>

      {activeEntry && (
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          Stop your running timer before adding or editing manual sessions.
        </p>
      )}

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-primary/30 bg-[#111A2E] p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold text-white">
              {editingId ? "Edit Time Entry" : "Add Manual Time Entry"}
            </h3>

            <button
              type="button"
              onClick={resetForm}
              disabled={saving}
              aria-label="Close form"
              className="rounded-lg p-2 text-[#94A3B8] hover:bg-[#27344B] hover:text-white"
            >
              <X size={18} />
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm text-[#C7D0E0]">Description</label>
            <input
              required
              maxLength={200}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What work did you complete?"
              className="h-11 w-full rounded-lg border border-[#27344B] bg-[#0B1020] px-3 text-sm text-white outline-none focus:border-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm text-[#C7D0E0]">Project</label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="h-11 w-full rounded-lg border border-[#27344B] bg-[#0B1020] px-3 text-sm text-white outline-none focus:border-primary"
            >
              <option value="none">No Project</option>
              {projects.map((project: any) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm text-[#C7D0E0]">Start</label>
              <input
                required
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="h-11 w-full min-w-0 rounded-lg border border-[#27344B] bg-[#0B1020] px-3 text-sm text-white outline-none focus:border-primary"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm text-[#C7D0E0]">End</label>
              <input
                required
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="h-11 w-full min-w-0 rounded-lg border border-[#27344B] bg-[#0B1020] px-3 text-sm text-white outline-none focus:border-primary"
              />
            </div>
          </div>

          <p className="text-xs text-[#64748B]">
            Times are entered using your device's local timezone. Duration is calculated automatically.
          </p>

          {startTime && endTime && new Date(endTime) > new Date(startTime) && (
            <p className="text-sm text-primary">
              Calculated duration:{" "}
              {formatTime(
                Math.floor(
                  (new Date(endTime).getTime() - new Date(startTime).getTime()) / 1000
                )
              )}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={resetForm}
              disabled={saving}
              className="rounded-lg border border-[#27344B] px-4 py-2.5 text-sm text-[#C7D0E0] hover:bg-[#27344B]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {editingId ? "Save Changes" : "Save Entry"}
            </button>
          </div>
        </form>
      )}

      {entries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#27344B] bg-[#111A2E]/50 p-10 text-center text-[#64748B]">
          No time entries yet. Start the timer above or add a manual entry.
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry: any) => (
            <div
              key={entry.id}
              className="flex flex-col gap-3 rounded-xl border border-[#27344B] bg-[#0B1020] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#27344B] bg-[#111A2E] text-primary">
                  <Clock size={18} />
                </div>

                <div className="min-w-0">
                  <h3 className="break-words font-medium text-white">
                    {entry.description || "Untitled Session"}
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    {formatDate(entry.start_time, timezone, dateFormat)}
                    {" · "}
                    {projects.find((p: any) => p.id === entry.project_id)?.name || "No Project"}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <span className="font-mono text-lg font-bold text-primary">
                  {formatTime(Number(entry.duration_seconds || 0))}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(entry)}
                    disabled={!!activeEntry || saving}
                    aria-label="Edit time entry"
                    className="rounded-lg p-2 text-[#94A3B8] transition hover:bg-[#27344B] hover:text-white disabled:opacity-40"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(entry.id)}
                    disabled={saving}
                    aria-label="Delete time entry"
                    className="rounded-lg p-2 text-[#64748B] transition hover:bg-red-500/10 hover:text-[#EF4444] disabled:opacity-40"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
