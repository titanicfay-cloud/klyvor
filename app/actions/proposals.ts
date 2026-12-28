
"use server";

import { createClient } from "@/lib/supabase/server";
import {
  canCreateResource,
  checkToolAccess,
} from "@/lib/entitlements";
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

export async function convertAcceptedProposalToProjectAction(
  proposalId: string
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Please sign in again." };

  const { data: proposal, error: proposalError } = await supabase
    .from("proposals")
    .select("id, title, status, client_id, project_id")
    .eq("id", proposalId)
    .eq("user_id", user.id)
    .single();

  if (proposalError || !proposal) {
    return { error: "Proposal not found or access denied." };
  }

  // Reuse an existing linked project instead of creating another.
  if (proposal.project_id) {
    const { data: existingProject } = await supabase
      .from("projects")
      .select("id")
      .eq("id", proposal.project_id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (existingProject) {
      return { success: true, projectId: existingProject.id, alreadyLinked: true };
    }

    return { error: "The linked project could not be found." };
  }

  if (!["accepted", "approved"].includes(
    String(proposal.status || "").toLowerCase()
  )) {
    return { error: "Only accepted proposals can be converted." };
  }

  const access = await checkToolAccess(user.id, "projects");
  if (!access.allowed) return { error: access.message };

  const limit = await canCreateResource(user.id, "projects");
  if (!limit.allowed) return { error: limit.message };

  if (proposal.client_id) {
    const { data: client } = await supabase
      .from("clients")
      .select("id")
      .eq("id", proposal.client_id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!client) {
      return { error: "The proposal's client could not be verified." };
    }
  }

  const projectName = proposal.title?.trim() || "New Project";

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .insert({
      user_id: user.id,
      name: projectName,
      description: `Created from accepted proposal: ${projectName}`,
      status: "planning",
      priority: "medium",
      client_id: proposal.client_id || null,
    })
    .select("id")
    .single();

  if (projectError || !project) {
    return { error: "The project could not be created. Please try again." };
  }

  // Only one concurrent conversion can claim the unlinked proposal.
  const { data: linkedProposal, error: linkError } = await supabase
    .from("proposals")
    .update({ project_id: project.id })
    .eq("id", proposal.id)
    .eq("user_id", user.id)
    .is("project_id", null)
    .select("id")
    .maybeSingle();

  if (linkError || !linkedProposal) {
    // Roll back the newly created project if another attempt won.
    await supabase
      .from("projects")
      .delete()
      .eq("id", project.id)
      .eq("user_id", user.id);

    const { data: latestProposal } = await supabase
      .from("proposals")
      .select("project_id")
      .eq("id", proposal.id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (latestProposal?.project_id) {
      return {
        success: true,
        projectId: latestProposal.project_id,
        alreadyLinked: true,
      };
    }

    return { error: "The proposal could not be linked. Please try again." };
  }

  await notifyUser(user.id, {
    title: "Project created from proposal",
    body: `${projectName} is now available in your project workspace.`,
    link: `/dashboard/projects/${project.id}`,
  });

  return { success: true, projectId: project.id };
}
