
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { createClient } from "@/lib/supabase/client";
import AdminSidebar from "@/components/admin/AdminSidebar";
import FloatingWorkspaceControls from "@/components/dashboard/FloatingWorkspaceControls";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [roleName, setRoleName] = useState("STAFF");
  const [canViewUsers, setCanViewUsers] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    const fetchAccess = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const { data: roleData } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .single();

      const role = roleData?.role?.toUpperCase() || "STAFF";

      setRoleName(role);

      if (role === "OWNER") {
        setCanViewUsers(true);
        return;
      }

      if (role === "ADMIN") {
        const { data } = await supabase.rpc(
          "has_staff_permission",
          { p_permission_key: "users.view" }
        );

        setCanViewUsers(data === true);
      }
    };

    fetchAccess();
  }, []);

  const roleStyles: Record<string, string> = {
    OWNER: "bg-[#EDE9FE] text-[#6D28D9]",
    ADMIN: "bg-[#FEE2E2] text-[#B91C1C]",
    STAFF: "bg-[#FEF3C7] text-[#92400E]",
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1C1917] lg:flex-row">

      {/* Mobile workspace header */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-[#E7E5E4] bg-[#FAF9F6]/95 px-4 backdrop-blur-xl lg:hidden">

        <div className="flex items-center gap-3">
          <Image
            src="/klyvor-symbol.png"
            alt="KLYVOR"
            width={48}
            height={48}
            priority
            className="h-10 w-10 object-contain"
          />

          <span
            className={`rounded-md px-2.5 py-1 text-[10px] font-bold tracking-wider ${
              roleStyles[roleName] || roleStyles.STAFF
            }`}
          >
            {roleName}
          </span>
        </div>

        <Sheet
          open={isMobileOpen}
          onOpenChange={setIsMobileOpen}
        >
          <SheetTrigger
            aria-label="Open staff navigation"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#1C1917] transition hover:bg-[#F1EFEB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#267653]"
          >
            <Menu size={22} strokeWidth={1.8} />
          </SheetTrigger>

          <SheetContent
            side="left"
            className="w-72 border-r border-[#E7E5E4] bg-white p-0"
          >
            <AdminSidebar
              roleName={roleName}
              canViewUsers={canViewUsers}
              onNavigate={() => setIsMobileOpen(false)}
            />
          </SheetContent>
        </Sheet>
      </header>

      {/* Desktop staff navigation */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-[#E7E5E4] bg-white lg:flex">
        <AdminSidebar
          roleName={roleName}
          canViewUsers={canViewUsers}
        />
      </aside>

      {/* Staff workspace content */}
      <main className="min-w-0 flex-1 bg-[#FAF9F6] px-4 pb-28 pt-6 sm:px-8 sm:pb-28 lg:ml-64 lg:px-10 lg:pt-9">

        <div className="mx-auto w-full max-w-[1440px]">
          {children}
        </div>

      </main>

      {/* Existing floating workspace controls */}
      <FloatingWorkspaceControls
        role={roleName.toLowerCase()}
        supportWidgetVisible={false}
      />
    </div>
  );
}
