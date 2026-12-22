"use client";

import { useMemo, useState } from "react";
import {
  Bell,
  Bot,
  CheckCheck,
  Megaphone,
  TriangleAlert,
} from "lucide-react";

type NotificationKind = "alert" | "agent" | "announcement";

type NotificationItem = {
  id: number;
  title: string;
  message: string;
  category: string;
  timestamp: string;
  read: boolean;
  kind: NotificationKind;
};

const initialNotifications: NotificationItem[] = [
  {
    id: 1,
    title: "Token balance running low",
    message: "Your workspace token balance is below the recommended threshold. Consider adding more tokens.",
    category: "Usage",
    timestamp: "10 minutes ago",
    read: false,
    kind: "alert",
  },
  {
    id: 2,
    title: "AI task completed successfully",
    message: "Your financial reconciliation task has been completed by Claude Business Assistant.",
    category: "Task",
    timestamp: "35 minutes ago",
    read: false,
    kind: "agent",
  },
  {
    id: 3,
    title: "Platform maintenance scheduled",
    message: "Scheduled platform maintenance is planned. Your workspace may experience brief interruptions.",
    category: "Announcement",
    timestamp: "2 hours ago",
    read: false,
    kind: "announcement",
  },
  {
    id: 4,
    title: "Agent execution limit reached",
    message: "An agent has reached its configured execution limit. Review your usage settings.",
    category: "Billing",
    timestamp: "5 hours ago",
    read: true,
    kind: "alert",
  },
  {
    id: 5,
    title: "New agent status update",
    message: "GPT Operations Agent is now available and ready to accept new tasks.",
    category: "Agent",
    timestamp: "Yesterday",
    read: true,
    kind: "agent",
  },
  {
    id: 6,
    title: "Security verification completed",
    message: "Your recent workspace security verification was completed successfully.",
    category: "Security",
    timestamp: "Yesterday",
    read: true,
    kind: "alert",
  },
  {
    id: 7,
    title: "New platform features available",
    message: "Explore the latest workspace improvements and new platform capabilities.",
    category: "Announcement",
    timestamp: "2 days ago",
    read: true,
    kind: "announcement",
  },
  {
    id: 8,
    title: "Task execution started",
    message: "Qwen Business Agent has started processing your sales analytics task.",
    category: "Task",
    timestamp: "3 days ago",
    read: true,
    kind: "agent",
  },
];

const tabs = [
  { id: "all", label: "All" },
  { id: "alert", label: "Alerts" },
  { id: "agent", label: "Agent status" },
  { id: "announcement", label: "Announcements" },
] as const;

function ProgressBar({
  value,
  tone,
}: {
  value: number;
  tone: "warning" | "primary" | "success";
}) {
  const colors = {
    warning: "bg-[#e5a52e]",
    primary: "bg-[#645cff]",
    success: "bg-[#16a26a]",
  };

  return (
    <div className="h-[5px] w-full overflow-hidden rounded-full bg-[#f0f1f5]">
      <div
        className={`h-full rounded-full ${colors[tone]}`}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

export default function NotificationsDesign() {
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(initialNotifications);
  const [tab, setTab] = useState<string>("all");

  const unreadCount = notifications.filter((item) => !item.read).length;
  const alertCount = notifications.filter((item) => item.kind === "alert").length;
  const agentCount = notifications.filter((item) => item.kind === "agent").length;
  const announcementCount = notifications.filter(
    (item) => item.kind === "announcement"
  ).length;

  const filtered = useMemo(
    () =>
      notifications.filter((item) =>
        tab === "all" ? true : item.kind === tab
      ),
    [notifications, tab]
  );

  const markRead = (id: number) => {
    setNotifications((current) =>
      current.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    );
  };

  const markAllRead = () => {
    setNotifications((current) =>
      current.map((item) => ({ ...item, read: true }))
    );
  };

  const cards = [
    {
      label: "Unread",
      value: unreadCount,
      sub: "needs attention",
      icon: Bell,
      iconBg: "bg-[#fffbeb] text-[#da9620]",
      tone: "warning" as const,
      pct: Math.min(100, unreadCount * 20),
    },
    {
      label: "Usage & system alerts",
      value: alertCount,
      sub: "token, balance, limits",
      icon: TriangleAlert,
      iconBg: "bg-[#fffbeb] text-[#da9620]",
      tone: "warning" as const,
      pct: Math.min(100, alertCount * 25),
    },
    {
      label: "Agent updates",
      value: agentCount,
      sub: "task and agent events",
      icon: Bot,
      iconBg: "bg-[#f1f0ff] text-[#645cff]",
      tone: "primary" as const,
      pct: Math.min(100, agentCount * 25),
    },
    {
      label: "Announcements",
      value: announcementCount,
      sub: "from the platform",
      icon: Megaphone,
      iconBg: "bg-[#ecfdf5] text-[#16a26a]",
      tone: "success" as const,
      pct: Math.min(100, announcementCount * 25),
    },
  ];

  return (
    <div className="bai-panel-enter flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#717a8e]">
            Notification Center
          </p>
          <h1 className="mt-1 text-[27px] font-semibold leading-[1.25] tracking-[-0.02em] text-[#161822]">
            Notifications
          </h1>
          <p className="mt-1 text-[13.5px] text-[#717a8e]">
            System alerts, agent status changes and platform announcements for your workspace.
          </p>
        </div>

        <button
          type="button"
          onClick={markAllRead}
          disabled={unreadCount === 0}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e9ebf1] bg-white px-3.5 text-[12.5px] font-medium text-[#161822] hover:bg-[#f1f2f9] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCheck className="h-3.5 w-3.5" />
          Mark all read
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div key={card.label} className="rounded-xl border border-[#e9ebf1] bg-white p-5 shadow-[0_2px_8px_rgba(20,25,45,0.025)]">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#717a8e]">
                  {card.label}
                </span>
                <span className={`flex h-7 w-7 items-center justify-center rounded-full ${card.iconBg}`}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
              </div>

              <p className="mt-3 text-[26px] font-semibold leading-none text-[#161822] tabular-nums">
                {card.value}
              </p>
              <p className="mb-3 mt-2 text-[12px] text-[#717a8e]">
                {card.sub}
              </p>
              <ProgressBar value={card.pct} tone={card.tone} />
            </div>
          );
        })}
      </div>

      <div className="flex w-full flex-wrap items-center gap-1 rounded-xl bg-[#f1f2f9] p-1">
        {tabs.map((item) => {
          const count =
            item.id === "all"
              ? notifications.length
              : notifications.filter((notification) => notification.kind === item.id).length;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-lg px-3.5 py-1.5 text-[12.5px] font-medium ${
                tab === item.id
                  ? "bg-white text-[#161822] shadow-sm"
                  : "text-[#717a8e] hover:text-[#161822]"
              }`}
            >
              {item.label} ({count})
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e9ebf1] bg-white shadow-[0_2px_8px_rgba(20,25,45,0.025)] divide-y divide-[#f0f2f7]">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-[13px] text-[#717a8e]">
            No notifications in this category.
          </div>
        ) : (
          filtered.map((item) => {
            const Icon =
              item.kind === "alert"
                ? TriangleAlert
                : item.kind === "agent"
                  ? Bot
                  : Megaphone;

            const iconBg =
              item.kind === "alert"
                ? "bg-[#fffbeb] text-[#da9620]"
                : item.kind === "agent"
                  ? "bg-[#f1f0ff] text-[#645cff]"
                  : "bg-[#ecfdf5] text-[#16a26a]";

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => markRead(item.id)}
                className="flex w-full items-start justify-between gap-4 p-4 text-left hover:bg-[#fafbfd] sm:p-5"
              >
                <div className="flex min-w-0 items-start gap-3.5">
                  <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${iconBg}`}>
                    <Icon className="h-4 w-4" />
                  </span>

                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-[13.5px] font-semibold text-[#161822]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[12.5px] text-[#717a8e]">
                      {item.message}
                    </p>
                    <p className="mt-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#717a8e]">
                      {item.category}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2.5 pt-0.5">
                  <span className="hidden text-[11.5px] text-[#717a8e] tabular-nums sm:inline">
                    {item.timestamp}
                  </span>
                  {!item.read && (
                    <span
                      className="h-2 w-2 rounded-full bg-[#645cff]"
                      aria-label="Unread"
                    />
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e9ebf1] bg-white px-3.5 text-[12.5px] font-medium text-[#161822] hover:bg-[#f1f2f9]"
        >
          Usage thresholds
        </button>
        <button
          type="button"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e9ebf1] bg-white px-3.5 text-[12.5px] font-medium text-[#161822] hover:bg-[#f1f2f9]"
        >
          Token management
        </button>
      </div>
    </div>
  );
}
