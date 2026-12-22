'use client';

import { useState } from "react";
import { Send } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import { Button, Modal, PageHeader, StatusPill, Textarea } from "../ui/Primitives";
const COLUMNS = [
  { id: "New", subtitle: "Awaiting triage", topBorder: "border-t-primary" },
  { id: "In Progress", subtitle: "Being worked on", topBorder: "border-t-warning" },
  { id: "Resolved", subtitle: "Closed with the client", topBorder: "border-t-success" }
];
function SupportBoardPage() {
  const { state, moveTicket, replyToTicket, pushToast } = useWorkspace();
  const [draggingId, setDraggingId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [reply, setReply] = useState("");
  const selectedTicket = state.tickets.find((t) => t.id === selectedId) ?? null;
  const handleReply = (e) => {
    e.preventDefault();
    if (!selectedTicket || !reply.trim()) return;
    replyToTicket(selectedTicket.id, reply);
    setReply("");
    pushToast(`Reply sent on ${selectedTicket.id}`, "success");
  };
  return <div>
      <PageHeader
    eyebrow="SUPPORT"
    title="Support Board"
    subtitle="Drag tickets between columns as you work them. Open a ticket to read the client's report and reply."
    actions={<div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1 text-[12px] font-medium text-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              {state.tickets.length} tickets
            </span>
            <span className="inline-flex items-center rounded-full border border-border bg-white px-3 py-1 text-[12px] font-medium text-muted-foreground">
              Avg. first response 3h 12m
            </span>
          </div>}
  />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {COLUMNS.map((col) => {
    const cards = state.tickets.filter((t) => t.column === col.id);
    return <div
      key={col.id}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (draggingId) {
          moveTicket(draggingId, col.id);
          pushToast(`Moved ${draggingId} to ${col.id}`);
          setDraggingId(null);
        }
      }}
      className={`min-h-[380px] rounded-xl border border-border border-t-[3px] ${col.topBorder} bg-[#f5f6fb] p-3.5`}
    >
              <div className="mb-3 flex items-start justify-between gap-2 px-1">
                <div>
                  <h2 className="text-[13.5px] font-semibold text-foreground">{col.id}</h2>
                  <p className="text-[11.5px] text-muted-foreground">{col.subtitle}</p>
                </div>
                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full border border-border bg-white px-2 text-[11.5px] font-semibold text-muted-foreground tabular-nums">
                  {cards.length}
                </span>
              </div>

              <div className="space-y-3">
                {cards.map((ticket) => <article
      key={ticket.id}
      draggable
      onDragStart={() => setDraggingId(ticket.id)}
      onDragEnd={() => setDraggingId(null)}
      onClick={() => setSelectedId(ticket.id)}
      className="cursor-pointer rounded-xl border border-border bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-colors hover:border-primary/40"
    >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-[13px] font-semibold leading-snug text-foreground">
                        {ticket.title}
                      </h3>
                      <StatusPill status={ticket.priority} showDot={false} />
                    </div>
                    <p className="mt-2 text-[12px] text-muted-foreground">{ticket.agentName}</p>
                    <div className="mt-3 flex items-center justify-between gap-2 text-[11.5px] text-muted-foreground tabular-nums">
                      <span className="font-mono font-medium">{ticket.id}</span>
                      <span>{ticket.updatedAt}</span>
                    </div>
                  </article>)}
              </div>
            </div>;
  })}
      </div>

      <Modal
    open={Boolean(selectedTicket)}
    onClose={() => setSelectedId(null)}
    title={selectedTicket ? selectedTicket.title : ""}
    subtitle={selectedTicket ? `${selectedTicket.id} \xB7 ${selectedTicket.client} \xB7 ${selectedTicket.agentName}` : ""}
    maxWidth="max-w-xl"
  >
        {selectedTicket ? <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <StatusPill status={selectedTicket.priority} showDot={false} />
                <StatusPill status={selectedTicket.column} />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {COLUMNS.filter((c) => c.id !== selectedTicket.column).map((c) => <Button
    key={c.id}
    variant="outline"
    size="sm"
    onClick={() => {
      moveTicket(selectedTicket.id, c.id);
      pushToast(`Moved ${selectedTicket.id} to ${c.id}`);
    }}
  >
                    Move to {c.id}
                  </Button>)}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-[#f9fafc] p-3.5 text-[13px] leading-relaxed text-foreground">
              {selectedTicket.description}
            </div>

            <div className="space-y-3">
              <p className="text-[12px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">
                Conversation
              </p>
              {selectedTicket.messages.map((m, idx) => <div
    key={`${m.timestamp}-${idx}`}
    className={`rounded-xl border p-3.5 text-[13px] ${m.role === "Provider" ? "border-primary/20 bg-accent/35" : "border-border bg-white"}`}
  >
                  <div className="flex items-center justify-between gap-2 text-[11.5px] text-muted-foreground">
                    <span className="font-semibold text-foreground">
                      {m.sender} · {m.role}
                    </span>
                    <span className="tabular-nums">{m.timestamp}</span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-foreground">{m.body}</p>
                </div>)}
            </div>

            <form onSubmit={handleReply} className="space-y-3 border-t border-border pt-4">
              <Textarea
    rows={3}
    value={reply}
    onChange={(e) => setReply(e.target.value)}
    placeholder="Write a reply to the client..."
  />
              <div className="flex justify-end">
                <Button type="submit" disabled={!reply.trim()}>
                  <Send className="h-3.5 w-3.5" />
                  Send reply
                </Button>
              </div>
            </form>
          </div> : null}
      </Modal>
    </div>;
}
export {
  SupportBoardPage
};
