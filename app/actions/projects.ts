"use server";

import { createClient } from "@/lib/supabase/server";
import { canCreateResource, checkToolAccess } from "@/lib/entitlements";
import { notifyUser } from "@/lib/notify";

export async function createProjectAction(data: any) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const access = await checkToolAccess(user.id, "projects");
  if (!access.allowed) return { error: access.message };

  const check = await canCreateResource(user.id, "projects");
  if (!check.allowed) return { error: check.message };

  const { error } = await supabase.from("projects").insert([
    {
      ...data,
      user_id: user.id,
    },
  ]);

    if (error) return { error: error.message };

  await notifyUser(user.id, {
    title: "Project created",
    body: `${data.name || "Your new project"} is ready in your workspace.`,
    link: "/dashboard/projects",
  });

  return { success: true };
}
