
"use server";

import { createClient } from "@/lib/supabase/server";
import { canCreateResource, getUserEntitlements } from "@/lib/entitlements";

export async function createDocumentAction(
  type: "quick_note" | "rich_document",
  projectId?: string | null
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const entitlements = await getUserEntitlements(user.id);

  if (type === "rich_document" && !entitlements.can_use_rich_text) {
    return {
      error: "Rich documents require the Productivity plan or higher. Please upgrade.",
    };
  }

  const check = await canCreateResource(user.id, "documents");
  if (!check.allowed) return { error: check.message };

  let validatedProjectId: string | null = null;

  if (projectId) {
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (projectError || !project) {
      return { error: "The selected project could not be verified." };
    }

    validatedProjectId = project.id;
  }

  const { data, error } = await supabase
    .from("documents")
    .insert([
      {
        user_id: user.id,
        title: type === "quick_note" ? "New Note" : "New Document",
        document_type: type,
        project_id: validatedProjectId,
      },
    ])
    .select()
    .single();

  if (error) return { error: error.message };

  return { success: true, data };
}
