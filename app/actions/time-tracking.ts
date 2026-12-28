
"use server";

import { createClient } from "@/lib/supabase/server";
import { checkToolAccess } from "@/lib/entitlements";

async function getAuthorizedUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { supabase, user: null, error: "Please sign in again." };

  const access = await checkToolAccess(user.id, "time-tracker");

  if (!access.allowed) {
    return { supabase, user: null, error: access.message };
  }

  return { supabase, user, error: null };
}

function validateTimes(startTime: string, endTime: string) {
  const start = new Date(startTime).getTime();
  const end = new Date(endTime).getTime();
  const now = Date.now();

  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return { error: "Enter valid start and end times." };
  }

  if (end <= start) {
    return { error: "End time must be later than start time." };
  }

  if (end > now + 60_000) {
    return { error: "Time entries cannot end in the future." };
  }

  return {
    start,
    end,
    duration: Math.floor((end - start) / 1000),
  };
}

async function validateProject(
  supabase: any,
  userId: string,
  projectId: string | null
) {
  if (!projectId) return null;

  const { data, error } = await supabase
    .from("projects")
    .select("id")
    .eq("id", projectId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !data) return "The selected project is unavailable.";

  return null;
}

async function checkOverlap(
  supabase: any,
  userId: string,
  start: number,
  end: number,
  excludedId?: string
) {
  const { data, error } = await supabase
    .from("time_entries")
    .select("id, start_time, end_time")
    .eq("user_id", userId)
    .not("end_time", "is", null);

  if (error) return "Could not validate existing time entries.";

  const overlaps = (data || []).some((entry: any) => {
    if (entry.id === excludedId) return false;

    const existingStart = new Date(entry.start_time).getTime();
    const existingEnd = new Date(entry.end_time).getTime();

    return start < existingEnd && end > existingStart;
  });

  return overlaps
    ? "This time overlaps with another saved session. Adjust the time range."
    : null;
}

export async function startTimerAction(
  description: string,
  projectId: string | null
) {
  const { supabase, user, error: authError } =
    await getAuthorizedUser();

  if (!user) return { error: authError };

  const projectError = await validateProject(
    supabase,
    user.id,
    projectId
  );

  if (projectError) return { error: projectError };

  const { error } = await supabase.from("time_entries").insert({
    user_id: user.id,
    description: description.trim() || "Untitled Session",
    project_id: projectId,
    start_time: new Date().toISOString(),
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "You already have an active timer running." };
    }

    return { error: "Failed to start timer." };
  }

  return { success: true };
}

export async function stopTimerAction() {
  const { supabase, user, error: authError } =
    await getAuthorizedUser();

  if (!user) return { error: authError };

  const { data: active } = await supabase
    .from("time_entries")
    .select("id, start_time")
    .eq("user_id", user.id)
    .is("end_time", null)
    .maybeSingle();

  if (!active) return { error: "No active timer found." };

  const endTime = new Date().toISOString();
  const durationSeconds = Math.floor(
    (Date.now() - new Date(active.start_time).getTime()) / 1000
  );

  if (durationSeconds < 1) {
    await supabase
      .from("time_entries")
      .delete()
      .eq("id", active.id)
      .eq("user_id", user.id);

    return { success: true, discarded: true };
  }

  const { error } = await supabase
    .from("time_entries")
    .update({
      end_time: endTime,
      duration_seconds: durationSeconds,
    })
    .eq("id", active.id)
    .eq("user_id", user.id);

  if (error) return { error: "Failed to save time entry." };

  return { success: true };
}

export async function createManualTimeEntryAction(input: {
  description: string;
  projectId: string | null;
  startTime: string;
  endTime: string;
}) {
  const { supabase, user, error: authError } =
    await getAuthorizedUser();

  if (!user) return { error: authError };

  const description = input.description.trim();

  if (!description) {
    return { error: "Enter a description for this session." };
  }

  const times = validateTimes(input.startTime, input.endTime);

  if ("error" in times) return { error: times.error };

  const projectError = await validateProject(
    supabase,
    user.id,
    input.projectId
  );

  if (projectError) return { error: projectError };

  const { data: active } = await supabase
    .from("time_entries")
    .select("id")
    .eq("user_id", user.id)
    .is("end_time", null)
    .maybeSingle();

  if (active) {
    return {
      error: "Stop your active timer before adding a manual entry.",
    };
  }

  const overlapError = await checkOverlap(
    supabase,
    user.id,
    times.start,
    times.end
  );

  if (overlapError) return { error: overlapError };

  const { error } = await supabase.from("time_entries").insert({
    user_id: user.id,
    description,
    project_id: input.projectId,
    start_time: new Date(times.start).toISOString(),
    end_time: new Date(times.end).toISOString(),
    duration_seconds: times.duration,
  });

  if (error) return { error: "Could not save the manual time entry." };

  return { success: true };
}

export async function updateTimeEntryAction(input: {
  id: string;
  description: string;
  projectId: string | null;
  startTime: string;
  endTime: string;
}) {
  const { supabase, user, error: authError } =
    await getAuthorizedUser();

  if (!user) return { error: authError };

  if (!input.id) return { error: "Invalid time entry." };

  const description = input.description.trim();

  if (!description) {
    return { error: "Enter a description for this session." };
  }

  const times = validateTimes(input.startTime, input.endTime);

  if ("error" in times) return { error: times.error };

  const projectError = await validateProject(
    supabase,
    user.id,
    input.projectId
  );

  if (projectError) return { error: projectError };

  const { data: existing, error: fetchError } = await supabase
    .from("time_entries")
    .select("id, end_time")
    .eq("id", input.id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (fetchError || !existing) {
    return { error: "Time entry not found or access denied." };
  }

  if (!existing.end_time) {
    return { error: "Stop the active timer before editing its entry." };
  }

  const overlapError = await checkOverlap(
    supabase,
    user.id,
    times.start,
    times.end,
    input.id
  );

  if (overlapError) return { error: overlapError };

    const { data: updatedEntry, error } = await supabase
    .from("time_entries")
    .update({
      description,
      project_id: input.projectId,
      start_time: new Date(times.start).toISOString(),
      end_time: new Date(times.end).toISOString(),
      duration_seconds: times.duration,
    })
    .eq("id", input.id)
    .eq("user_id", user.id)
    .select("id, description, project_id, start_time, end_time, duration_seconds")
    .maybeSingle();

  if (error) {
    return { error: "Could not update this time entry." };
  }

  if (!updatedEntry) {
    return {
      error: "The time entry was not updated. Please refresh and try again.",
    };
  }

  if (updatedEntry.description !== description) {
    return {
      error: "The description could not be confirmed as saved. Please try again.",
    };
  }

  return { success: true, entry: updatedEntry };
}
