
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Calendar, Users, Lock } from "lucide-react";
import RecentActivity from "@/components/dashboard/RecentActivity";
import FavoriteTools from "@/components/dashboard/FavoriteTools";

export default async function DashboardOverview() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const fullName = user.user_metadata?.full_name || "";
  const firstName = fullName.split(" ")[0] || "there";

  const { data: sub } = await supabase
    .from("user_subscriptions")
    .select("plan_id, status")
    .eq("user_id", user.id)
    .single();

  const planId =
    (sub?.status === "active" ? sub?.plan_id : "free") || "free";

  const isFree = planId === "free";

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-20 animate-in fade-in duration-500">
      {/* Welcome */}
      <div>
        <span className="text-primary font-bold text-xs tracking-[0.2em] uppercase mb-2 block">
          Your Workspace
        </span>

        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
          Welcome back, {firstName}.
        </h1>

        <p className="text-[#C7D0E0]">
          Your workspace is ready. What would you like to work on today?
        </p>
      </div>

      {/* Personalised workspace tools */}
      <FavoriteTools userId={user.id} planId={planId} />

      {/* Recent Activity */}
      <RecentActivity />

      {/* Explore More */}
      <div>
        <div className="mb-4">
          <h2 className="text-xl font-bold text-white">Explore More</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            href={isFree ? "/dashboard/settings/billing" : "/dashboard/projects"}
            className="bg-[#111A2E] border border-[#27344B] p-6 rounded-xl hover:border-primary/50 transition-all flex items-start gap-4 relative"
          >
            <Calendar className="text-secondary shrink-0" size={24} />

            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-white font-semibold">Project Planner</h3>
                {isFree && <Lock size={12} className="text-[#F59E0B]" />}
              </div>

              <p className="text-xs text-[#64748B]">
                Plan projects and organise milestones.
              </p>

              {isFree && (
                <p className="text-xs text-[#F59E0B] mt-2 font-semibold">
                  Upgrade to Unlock
                </p>
              )}
            </div>
          </Link>

          <Link
            href={isFree ? "/dashboard/settings/billing" : "/dashboard/clients"}
            className="bg-[#111A2E] border border-[#27344B] p-6 rounded-xl hover:border-primary/50 transition-all flex items-start gap-4 relative"
          >
            <Users className="text-secondary shrink-0" size={24} />

            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-white font-semibold">Client Manager</h3>
                {isFree && <Lock size={12} className="text-[#F59E0B]"/>}
              </div>

              <p className="text-xs text-[#64748B]">
                Manage your clients and relationships.
              </p>

              {isFree && (
                <p className="text-xs text-[#F59E0B] mt-2 font-semibold">
                  Upgrade to Unlock
                </p>
              )}
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
