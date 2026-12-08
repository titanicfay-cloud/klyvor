
"use server";

import { createClient } from "@/lib/supabase/server";

export async function cancelSubscriptionAction() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { error } = await supabase.rpc("cancel_my_subscription");

  if (error) {
    console.error("Subscription cancellation failed:", error);
    return {
      error: "Unable to cancel your subscription. Please try again.",
    };
  }

  return { success: true };
}
