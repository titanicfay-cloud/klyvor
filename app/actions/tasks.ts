"use server";

import { createClient } from "@/lib/supabase/server";
import { notifyUser } from "@/lib/notify";

type TaskNotificationInput = {
  event: "created" | "status_changed" | "completed";
  title?: string;
  status?: string;
  count?: number;
};

export async function notifyTaskEventAction(
  input: TaskNotificationInput
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const title = (input.title || "Task").trim().slice(0, 150);
  const count = Math.max(1, Math.min(Number(input.count) || 1, 500));

  const statusLabels: Record<string, string> = {
    todo: "To Do",
    in_progress: "In Progress",
    completed: "Completed",
  };

  let notificationTitle = "Task updated";
  let body = `${title} was updated.`;

  if (input.event === "created") {
    notificationTitle = "Task created";
    body = count > 1
      ? `${count} new tasks have been added to your workspace.`
      : `${title} has been added to your workspace.`;
  }

  if (input.event === "completed") {
    notificationTitle = "Task completed";
    body = count > 1
      ? `${count} tasks have been completed.`
      : `${title} has been marked as completed.`;
  }

  if (input.event === "status_changed") {
    const status = statusLabels[input.status || ""] || "Updated";
    notificationTitle = "Task status updated";
    body = count > 1
      ? `${count} tasks have been moved to ${status}.`
      : `${title} is now ${status}.`;
  }

  await notifyUser(user.id, {
    title: notificationTitle,
    body,
    link: "/dashboard/tasks",
  });

  return { success: true };
}
