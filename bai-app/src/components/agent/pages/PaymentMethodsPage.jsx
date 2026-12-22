'use client';

import { useState } from "react";
import { Building2, CreditCard, Plus } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import { Button, Card, Field, Input, Modal, PageHeader, Select, StatusPill } from "../ui/Primitives";
function PaymentMethodsPage() {
  const { state, updatePayoutSchedule, addPaymentMethod, pushToast } = useWorkspace();
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [schedule, setSchedule] = useState(state.settings.payoutSchedule);
  const [addOpen, setAddOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [details, setDetails] = useState("");
  const [type, setType] = useState("Bank transfer");
  const primary = state.paymentMethods.find((m) => m.primary) ?? state.paymentMethods[0];
  const backups = state.paymentMethods.filter((m) => !m.primary);
  const handleSaveSchedule = (e) => {
    e.preventDefault();
    updatePayoutSchedule(schedule);
    pushToast(`Payout schedule updated to ${schedule}`, "success");
    setScheduleOpen(false);
  };
  const handleAddMethod = (e) => {
    e.preventDefault();
    if (!label.trim()) return;
    addPaymentMethod(label.trim(), details.trim() || "ACH \xB7 3\u20135 business days", type);
    pushToast(`Added backup method ${label.trim()}`, "success");
    setLabel("");
    setDetails("");
    setAddOpen(false);
  };
  return <div>
      <PageHeader
    eyebrow="BUSINESS"
    title="Payout Methods"
    subtitle="Where BAI settles your service revenue. Payout details are verified before the first settlement."
  />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-[14px] font-semibold text-foreground">Primary payout method</h2>
          {primary ? <div className="mt-4 rounded-xl border border-border p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-primary">
                    <CreditCard className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <p className="text-[13.5px] font-semibold text-foreground">{primary.label}</p>
                    <p className="text-[12px] text-muted-foreground">{primary.details}</p>
                  </div>
                </div>
                <StatusPill status="Active" />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4 border-t border-border pt-3.5 text-[12.5px]">
                <div>
                  <p className="text-muted-foreground">Schedule</p>
                  <p className="mt-0.5 font-semibold text-foreground">{state.settings.payoutSchedule}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Next payout</p>
                  <p className="mt-0.5 font-semibold text-foreground tabular-nums">$650.00</p>
                </div>
              </div>
            </div> : null}
          <Button variant="outline" size="sm" className="mt-4" onClick={() => setScheduleOpen(true)}>
            Edit schedule
          </Button>
        </Card>

        <Card className="p-5">
          <h2 className="text-[14px] font-semibold text-foreground">Bank transfer (backup)</h2>
          <div className="mt-4 space-y-3">
            {backups.map((m) => <div key={m.id} className="flex items-center gap-3 rounded-xl border border-border p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                  <Building2 className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="text-[13.5px] font-semibold text-foreground">{m.label}</p>
                  <p className="text-[12px] text-muted-foreground">{m.details}</p>
                </div>
              </div>)}
          </div>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => setAddOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            Add method
          </Button>
        </Card>
      </div>

      <Card className="mt-5 overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-[14px] font-semibold text-foreground">Verification requirements</h2>
        </div>
        <ul className="space-y-2.5 px-5 py-4 text-[13px] text-muted-foreground">
          <li>• Business registration and tax identification on file.</li>
          <li>• Bank account ownership verified against the legal entity name.</li>
          <li>• Payouts above $10,000 require a second reviewer.</li>
        </ul>
      </Card>

      <Modal open={scheduleOpen} onClose={() => setScheduleOpen(false)} title="Edit payout schedule">
        <form onSubmit={handleSaveSchedule} className="space-y-4">
          <Field label="Settlement frequency">
            <Select
    value={schedule}
    onChange={(e) => setSchedule(e.target.value)}
  >
              <option value="Monthly · 15th">Monthly · 15th</option>
              <option value="Monthly · 1st">Monthly · 1st</option>
              <option value="Bi-weekly">Bi-weekly</option>
            </Select>
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setScheduleOpen(false)}>Cancel</Button>
            <Button type="submit">Save schedule</Button>
          </div>
        </form>
      </Modal>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add backup payout method">
        <form onSubmit={handleAddMethod} className="space-y-4">
          <Field label="Method type">
            <Select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="Bank transfer">Bank transfer</option>
              <option value="Wire transfer">Wire transfer</option>
            </Select>
          </Field>
          <Field label="Account label">
            <Input
    value={label}
    onChange={(e) => setLabel(e.target.value)}
    placeholder="e.g. Silicon Valley Bank · ••2049"
    required
  />
          </Field>
          <Field label="Settlement details">
            <Input
    value={details}
    onChange={(e) => setDetails(e.target.value)}
    placeholder="ACH · 3–5 business days"
  />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit">Add method</Button>
          </div>
        </form>
      </Modal>
    </div>;
}
export {
  PaymentMethodsPage
};
