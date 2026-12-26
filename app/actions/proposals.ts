"use server";

import { createClient } from "@/lib/supabase/server";
import { checkToolAccess } from "@/lib/entitlements";
import { notifyUser } from "@/lib/notify";

export async function saveProposalAction(data: any) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const access = await checkToolAccess(user.id, "proposals");
  if (!access.allowed) return { error: access.message };

  const payload = {
    user_id: user.id,
    title: data.title,
    client_id: data.client_id || null,
    project_id: data.project_id || null,
    total_amount: data.total_amount || 0,
    currency: data.currency || "USD",
    content_json: data.content_json || "",
    status: data.status || "draft",
  };

  if (data.id) {
    const { data: previous } = await supabase
      .from("proposals")
      .select("status, title")
      .eq("id", data.id)
      .eq("user_id", user.id)
      .maybeSingle();

    const { error } = await supabase
      .from("proposals")
      .update(payload)
      .eq("id", data.id)
      .eq("user_id", user.id);

    if (error) return { error: error.message };

    if (previous && previous.status !== payload.status) {
      await notifyUser(user.id, {
        title: "Proposal status updated",
        body: `${payload.title || previous.title || "Your proposal"} is now ${payload.status.replace(/_/g, " ")}.`,
        link: "/dashboard/proposals",
      });
    }

    return { success: true, id: data.id };
  }

  const { data: newProp, error } = await supabase
    .from("proposals")
    .insert([payload])
    .select()
    .single();

  if (error) return { error: error.message };

  await notifyUser(user.id, {
    title: "Proposal created",
    body: `${payload.title || "Your new proposal"} is ready.`,
    link: "/dashboard/proposals",
  });

  return { success: true, id: newProp.id };
}
