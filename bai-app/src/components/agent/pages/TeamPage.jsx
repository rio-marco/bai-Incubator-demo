'use client';

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import { Button, Card, Field, Input, Modal, PageHeader, Select, StatusPill } from "../ui/Primitives";
const ROLES = [
  "Organization Owner",
  "Developer",
  "Technical Support",
  "Finance",
  "Read-only Auditor"
];
const ROLE_DESCRIPTIONS = [
  { role: "Organization Owner", desc: "Full access including payouts and contracts" },
  { role: "Developer", desc: "Agent registration, testing, logs" },
  { role: "Technical Support", desc: "Task logs and client communication" },
  { role: "Finance", desc: "Invoices, payouts, payment methods" },
  { role: "Read-only Auditor", desc: "View everything, change nothing" }
];
function TeamPage() {
  const { state, inviteTeamMember, updateMemberRole, removeTeamMember, pushToast } = useWorkspace();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Developer");
  const [editing, setEditing] = useState(null);
  const [editRole, setEditRole] = useState("Developer");
  const pendingInvites = state.team.filter((m) => m.status === "Invited");
  const handleInvite = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    inviteTeamMember(name, email, role);
    pushToast(`Invitation sent to ${email}`, "success");
    setName("");
    setEmail("");
    setInviteOpen(false);
  };
  const handleSaveRole = (e) => {
    e.preventDefault();
    if (!editing) return;
    updateMemberRole(editing.id, editRole);
    pushToast(`Updated role for ${editing.name}`, "success");
    setEditing(null);
  };
  return <div>
      <PageHeader
    eyebrow="ORGANIZATION"
    title="Team & Access"
    subtitle="People who can manage agents, respond to reviews and view payouts for your organization."
    actions={<Button onClick={() => setInviteOpen(true)}>
            <UserPlus className="h-3.5 w-3.5" />
            Invite member
          </Button>}
  />

      <Card className="min-w-0 overflow-hidden">
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full min-w-[660px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-[#f9fafc]">
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Member</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Role</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Status</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Last Active</th>
                <th aria-label="Actions" className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {state.team.map((member) => <tr key={member.id} className="hover:bg-[#fafbfe]">
                  <td className="px-5 py-3.5">
                    <p className="text-[13px] font-semibold text-foreground">{member.name}</p>
                    <p className="text-[12px] text-muted-foreground">{member.email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-[13px] text-foreground">{member.role}</td>
                  <td className="px-4 py-3.5"><StatusPill status={member.status} /></td>
                  <td className="px-4 py-3.5 text-[12.5px] text-muted-foreground tabular-nums whitespace-nowrap">
                    {member.lastActive}
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <button
    type="button"
    onClick={() => {
      setEditing(member);
      setEditRole(member.role);
    }}
    className="text-[12.5px] font-medium text-primary hover:underline"
  >
                      Change role
                    </button>
                    {member.role !== "Organization Owner" ? <button
    type="button"
    onClick={() => {
      removeTeamMember(member.id);
      pushToast(`Revoked access for ${member.name}`);
    }}
    className="ml-3 text-[12.5px] font-medium text-muted-foreground hover:text-destructive hover:underline"
  >
                        Revoke
                      </button> : null}
                  </td>
                </tr>)}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-[14px] font-semibold text-foreground">Role permissions</h2>
          </div>
          <div className="space-y-2.5 p-5">
            {ROLE_DESCRIPTIONS.map((item) => <div key={item.role} className="rounded-xl border border-border px-4 py-3">
                <p className="text-[13px] font-semibold text-foreground">{item.role}</p>
                <p className="mt-0.5 text-[12px] text-muted-foreground">{item.desc}</p>
              </div>)}
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-[14px] font-semibold text-foreground">Pending invitations</h2>
          </div>
          <div className="p-5">
            {pendingInvites.length === 0 ? <p className="text-[13px] text-muted-foreground">No pending invitations.</p> : <div className="space-y-2.5">
                {pendingInvites.map((invite) => <div
    key={invite.id}
    className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-3"
  >
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-foreground">{invite.email}</p>
                      <p className="mt-0.5 text-[12px] text-muted-foreground">{invite.role}</p>
                    </div>
                    <button
    type="button"
    onClick={() => pushToast(`Resent invitation to ${invite.email}`, "success")}
    className="shrink-0 text-[12.5px] font-medium text-foreground hover:text-primary"
  >
                      Resend
                    </button>
                  </div>)}
              </div>}
          </div>
        </Card>
      </div>

      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title="Invite team member">
        <form onSubmit={handleInvite} className="space-y-4">
          <Field label="Full name">
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Elena Rostova" required />
          </Field>
          <Field label="Work email">
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="elena@neuralworks.ai" required />
          </Field>
          <Field label="Role">
            <Select value={role} onChange={(e) => setRole(e.target.value)}>
              {ROLES.filter((r) => r !== "Organization Owner").map((r) => <option key={r} value={r}>{r}</option>)}
            </Select>
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button type="submit">Send invite</Button>
          </div>
        </form>
      </Modal>

      <Modal
    open={Boolean(editing)}
    onClose={() => setEditing(null)}
    title={editing ? `Change role \u2014 ${editing.name}` : ""}
  >
        <form onSubmit={handleSaveRole} className="space-y-4">
          <Field label="Organization role">
            <Select value={editRole} onChange={(e) => setEditRole(e.target.value)}>
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </Select>
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="submit">Save role</Button>
          </div>
        </form>
      </Modal>
    </div>;
}
export {
  TeamPage
};
