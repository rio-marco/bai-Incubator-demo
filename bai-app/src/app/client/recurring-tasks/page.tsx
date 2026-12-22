import { Bell, ChevronDown, Search } from "lucide-react";
import ClientSidebar from "@/components/client/client-sidebar";
import RecurringTasksDesign from "@/components/client/recurring-tasks-design";
import { getCurrentSession } from "@/lib/session";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";

function initialsFor(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (!parts.length) return "U";

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default async function ClientRecurringTasksPage() {
  const session = await getCurrentSession();
  let userName = "";

  if (session?.panel === "client") {
    await connectDB();
    const user = await User.findById(session.sub).select("name").lean();
    userName = user?.name?.trim() ?? "";
  }

  const userInitials = initialsFor(userName);

  return (
    <div className="min-h-screen bg-[#f7f8fc]">
      <ClientSidebar />

      <header className="fixed left-[252px] right-0 top-0 z-20 flex h-[56px] items-center justify-between border-b border-[#e9ebf1] bg-white px-8">
        <div className="flex h-8 w-[383px] items-center gap-2 rounded-[10px] border border-[#e9edf2] bg-[#f6f7fb] px-3 text-[#8a93a3]">
          <Search size={15} />
          <span className="text-[13px]">Search tasks, agents, clients...</span>
        </div>

        <div className="mr-[7px] flex items-center gap-[15px]">
          <span className="flex items-center gap-1.5 rounded-full border border-[#e9ebf1] bg-[#f6f7fb] px-[10px] py-[5px] text-[10.5px] font-medium text-[#5b6474]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#00a26c]" />
            Demo data
          </span>

          <button
            type="button"
            className="relative text-[#707a8c]"
            aria-label="Notifications"
          >
            <Bell size={17} />
            <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-[#e64d50]" />
          </button>

          <button
            type="button"
            className="ml-1 flex items-center gap-1.5 text-[#707a8c]"
            aria-label="Account menu"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#efeeff] text-[10px] font-semibold text-[#6059f9]">
              {userInitials}
            </span>
            <ChevronDown size={13} />
          </button>
        </div>
      </header>

      <main className="ml-[252px] min-h-screen px-6 pb-12 pt-[56px]">
        <div className="mx-auto max-w-[1296px] pt-8">
          <RecurringTasksDesign />
        </div>
      </main>
    </div>
  );
}
