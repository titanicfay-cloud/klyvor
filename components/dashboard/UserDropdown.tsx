
"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function UserDropdown({
  userEmail,
  userName,
}: {
  userEmail: string;
  userName: string;
  planId: string;
}) {
  const initials = userName
    ? userName.substring(0, 2).toUpperCase()
    : "KL";

  return (
    <div
      className="flex items-center gap-3"
      aria-label={`Signed in as ${userName}`}
    >
      <div className="hidden sm:flex flex-col items-end">
        <span className="text-sm font-medium text-white">
          {userName}
        </span>
        <span className="text-xs text-[#64748B]">
          {userEmail}
        </span>
      </div>

      <Avatar className="h-10 w-10 border border-[#27344B]">
        <AvatarFallback className="bg-[#111A2E] text-primary text-xs font-bold">
          {initials}
        </AvatarFallback>
      </Avatar>
    </div>
  );
}
