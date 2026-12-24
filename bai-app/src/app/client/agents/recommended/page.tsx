import { Bell, ChevronDown, Search } from "lucide-react";
import ClientSidebar from "@/components/client/client-sidebar";
import RecommendedAgents from "@/components/client/recommended-agents";
import { getCurrentSession } from "@/lib/session";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";

function initialsFor(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.length
    ? parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("")
    : "U";
}

export default async function RecommendedAgentsPage({
  searchParams,
}: {
  searchParams: { taskId?: string };
}) {
  const session = await getCurrentSession();
  let userName = "";

  if (session?.panel === "client") {
    await connectDB();
    const user = await User.findById(session.sub).select("name").lean();
    userName = user?.name?.trim() ?? "";
  }

  return (
    <div className="min-h-screen bg-[#f7f8fc]">
      <ClientSidebar />
      <header className="fixed left-[252px] right-0 top-0 z-20 flex h-[56px] items-center justify-between border-b border-[#e9ebf1] bg-white px-8">
        <div className="flex h-8 w-[383px] items-center gap-2 rounded-[10px] border border-[#e9edf2] bg-[#f6f7fb] px-3 text-[#8a93a3]">
          <Search size={15} />
          <span className="text-[13px]">Search tasks, agents, clients...</span>
        </div>
        <div className="mr-[7px] flex items-center gap-[15px]">
          <span className="rounded-full border border-[#e9ebf1] bg-[#f6f7fb] px-[10px] py-[5px] text-[10.5px] font-medium text-[#5b6474]">Approved agents</span>
          <button type="button" className="relative text-[#707a8c]" aria-label="Notifications"><Bell size={17} /></button>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#efeeff] text-[10px] font-semibold text-[#6059f9]">
            {initialsFor(userName)}
          </span>
          <ChevronDown size={13} className="text-[#707a8c]" />
        </div>
      </header>
      <main className="ml-[252px] min-h-screen px-6 pb-12 pt-[56px]">
        <div className="mx-auto max-w-[1296px] pt-8">
          <RecommendedAgents taskId={searchParams.taskId ?? ""} />
        </div>
      </main>
    </div>
  );
}
