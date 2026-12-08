
"use server";

import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function setUserSuspensionAction(
  targetUserId: string,
  suspend: boolean
) {
  if (!/^[0-9a-f-]{36}$/i.test(targetUserId)) {
    return { error: "Invalid user account." };
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "You must sign in again." };

  if (user.id === targetUserId) {
    return { error: "You cannot suspend your own account." };
  }

  const { data: allowed, error: permissionError } =
    await supabase.rpc("has_staff_permission", {
      p_permission_key: "users.suspend",
    });

  if (permissionError || allowed !== true) {
    return { error: "You do not have permission to suspend users." };
  }

  const { data: targetRole, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", targetUserId)
    .maybeSingle();

  if (roleError) {
    return { error: "Unable to verify the target account role." };
  }

  if (targetRole?.role === "owner") {
    return { error: "The protected Owner account cannot be suspended." };
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    console.error("Account management server configuration is missing.");
    return { error: "Account management is temporarily unavailable." };
  }

  const adminClient = createSupabaseClient(
    supabaseUrl,
    serviceRoleKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );

  const { error: updateError } =
    await adminClient.auth.admin.updateUserById(targetUserId, {
      ban_duration: suspend ? "876000h" : "none",
    });

  if (updateError) {
    console.error("Account status update failed:", updateError);
    return { error: "Unable to update this account. Please try again." };
  }

  const { error: auditError } = await adminClient
    .from("staff_admin_audit")
    .insert({
      actor_user_id: user.id,
      target_user_id: targetUserId,
      action: suspend ? "user_suspended" : "user_reactivated",
    });

  if (auditError) {
    console.error("Account action audit logging failed:", auditError);
  }

  revalidatePath("/admin/users");
  revalidatePath(`/admin/users/${targetUserId}`);

  return {
    success: true,
    message: suspend
      ? "Account suspended successfully."
      : "Account reactivated successfully.",
  };
}
