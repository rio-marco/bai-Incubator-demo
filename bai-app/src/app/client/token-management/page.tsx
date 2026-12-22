import { Bell, ChevronDown, Search } from "lucide-react";
import ClientSidebar from "@/components/client/client-sidebar";
import { TokenManagementDesign } from "@/components/client/account-billing-designs";
import { getCurrentSession } from "@/lib/session";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";

function initialsFor(name: string) {
  const parts = name.trim().split(/\\s+/).filter(Boolean);
  if (!parts.length) return "U";
  return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
}

export default async function TokenManagementPage() {
  const session = await getCurrentSession();
  let userName = "";

  if (session?.panel === "client") {
    await connectDB();
    const user = await User.findById(session.sub).select("name").lean();
    userName = user?.name?.trim() ?? "";
  }

  const initials = initialsFor(userName);

  return (
    <div className="min-h-screen bg-[#f7f8fc]">
      <ClientSidebar />
      <header className="fixed left-[252px] right-0 top-0 z-30 flex h-[56px] items-center justify-between border-b border-[#e9ebf1] bg-white px-7">
        <div className="flex items-center gap-2 text-[13px] text-[#717a8e]">
          <Search size={15} />
          <span>Search</span>
        </div>
        <div className="flex items-center gap-4">
          <button className="relative text-[#717a8e]"><Bell size={18} /><span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#645cff]" /></button>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eeedff] text-[11px] font-semibold text-[#645cff]">{initials}</div>
            <span className="text-[12px] font-medium text-[#343849]">{userName}</span>
            <ChevronDown size={14} className="text-[#9299a9]" />
          </div>
        </div>
      </header>
      <main className="ml-[252px] min-h-screen px-7 pb-10 pt-[56px]">
        <div className="mx-auto max-w-[1296px] py-7">
          <TokenManagementDesign />
        </div>
      </main>
    </div>
  );
}
