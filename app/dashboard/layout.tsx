
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Header from "@/components/dashboard/Header";
import GlobalSearch from "@/components/dashboard/GlobalSearch";
import HubNavigation from "@/components/dashboard/HubNavigation";
import SupportWidget from "@/components/support/SupportWidget";
import FloatingWorkspaceControls from "@/components/dashboard/FloatingWorkspaceControls";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const fullName = user.user_metadata?.full_name || "User";

  const [subRes, roleRes] = await Promise.all([
    supabase
      .from("user_subscriptions")
      .select("plan_id, status, current_period_end")
      .eq("user_id", user.id)
      .single(),
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .single(),
  ]);

  const subscription = subRes.data;
  const periodValid =
    !subscription?.current_period_end ||
    new Date(subscription.current_period_end).getTime() > Date.now();

  const planId =
    subscription?.status === "active" && periodValid
      ? subscription.plan_id || "free"
      : "free";

  const role = roleRes.data?.role || "user";

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#FAF9F6] text-[#1C1917]">
      <Header
        userEmail={user.email || ""}
        userName={fullName}
        planId={planId}
        role={role}
      />

      <GlobalSearch role={role} planId={planId} />

      <HubNavigation role={role} planId={planId} userId={user.id} />

      <main className="w-full flex-1 overflow-x-hidden px-4 pb-28 pt-6 sm:px-8 sm:pb-28">
        {children}
      </main>

      <SupportWidget />

      <FloatingWorkspaceControls
        role={role}
        supportWidgetVisible={true}
      />
    </div>
  );
}
