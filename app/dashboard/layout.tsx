
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Header from "@/components/dashboard/Header";
import GlobalSearch from "@/components/dashboard/GlobalSearch";
import QuickDock from "@/components/dashboard/QuickDock";
import HubNavigation from "@/components/dashboard/HubNavigation";
import SupportWidget from "@/components/support/SupportWidget";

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
      .select("plan_id, status")
      .eq("user_id", user.id)
      .single(),
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .single(),
  ]);

  const planId =
    (subRes.data?.status === "active" ? subRes.data?.plan_id : "free") ||
    "free";

  const role = roleRes.data?.role || "user";

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#0B1020]">
      <Header
        userEmail={user.email || ""}
        userName={fullName}
        planId={planId}
        role={role}
      />

      <GlobalSearch role={role} planId={planId} />
      
      <QuickDock userId={user.id} planId={planId} />
      
      <HubNavigation role={role} planId={planId} />

      <main className="w-full flex-1 overflow-x-hidden px-4 pb-24 pt-4 sm:px-8 sm:pb-8">
        {children}
      </main>

      <SupportWidget />
    </div>
  );
}
