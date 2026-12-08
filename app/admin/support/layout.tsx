
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function SupportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: roleRow, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .single();

  if (error || !["owner", "support"].includes(roleRow?.role)) {
    redirect("/dashboard");
  }

  return children;
}
