'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';

type Agent = {
  id: string;
  name: string;
  description: string;
  category: string;
  provider: string;
  model: string;
  integrationType: string;
  endpoint: string;
  reviewStatus: 'Pending' | 'Approved' | 'Rejected';
  reviewerComments: string;
  createdAt: string | null;
  reviewedAt: string | null;
  capabilities: string[];
  customApi?: { requestFormat: string; responseFormat: string; healthCheckEndpoint: string; webhookEndpoint: string; apiKeyConfigured: boolean } | null;
  mcp?: { authentication: string; protocolVersion: string; tools: string[] } | null;
  pricing?: { pricePerTask: number | null };
  owner?: { organizationName: string; contactPerson: string; email: string } | null;
};

function fmt(value: string | null) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString();
}

export default function AdminAIAgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [status, setStatus] = useState<'Pending' | 'Approved' | 'Rejected' | 'All'>('Pending');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<Agent | null>(null);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const qs = status === 'All' ? '' : `?status=${encodeURIComponent(status)}`;
      const res = await fetch(`/api/admin/ai-agents${qs}`, { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Unable to load submissions.');
        setAgents([]);
        return;
      }
      const list = Array.isArray(data.agents) ? (data.agents as Agent[]) : [];
      setAgents(list);
      setSelected((prev) => (prev ? list.find((a) => a.id === prev.id) ?? list[0] ?? null : list[0] ?? null));
    } catch {
      setError('Unable to load submissions.');
      setAgents([]);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { setComment(selected?.reviewerComments ?? ''); }, [selected?.id, selected?.reviewerComments]);

  async function review(action: 'approve' | 'reject') {
    if (!selected) return;
    if (action === 'reject' && comment.trim().length < 3) {
      setError('Reviewer comments are required when rejecting.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const res = await fetch(`/api/admin/ai-agents/${encodeURIComponent(selected.id)}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, reviewerComments: comment }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Unable to update review.');
        return;
      }
      setNotice(action === 'approve' ? 'AI agent approved.' : 'AI agent rejected.');
      await load();
    } catch {
      setError('Unable to update review.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f6f8fb] px-6 py-8 text-[#161821]">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4763d6]">BAI Admin</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight">AI Agent Review</h1>
            <p className="mt-1 text-sm text-[#6b7285]">Review provider-submitted AI agents. Approval is admin-only and recorded in the database.</p>
          </div>
          <button onClick={() => void load()} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-[#dbe1ee] bg-white px-3 py-2 text-sm font-medium hover:bg-[#f8faff] disabled:opacity-60">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {(['Pending', 'Approved', 'Rejected', 'All'] as const).map((s) => (
            <button key={s} onClick={() => setStatus(s)} className={`rounded-full px-3 py-1.5 text-[12px] font-semibold ${status === s ? 'bg-[#1f4b99] text-white' : 'bg-white text-[#4b5563] border border-[#dbe1ee]'}`}>{s}</button>
          ))}
        </div>

        {error ? <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
        {notice ? <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div> : null}

        <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[380px_minmax(0,1fr)]">
          <div className="rounded-2xl border border-[#e4e8f1] bg-white">
            <div className="border-b border-[#e9ebf1] px-4 py-3 text-sm font-semibold">Submissions ({agents.length})</div>
            <div className="max-h-[70vh] overflow-auto">
              {loading ? <div className="p-4 text-sm text-[#6b7285]">Loading...</div> : null}
              {!loading && agents.length === 0 ? <div className="p-4 text-sm text-[#6b7285]">No submissions found.</div> : null}
              {agents.map((a) => (
                <button key={a.id} onClick={() => setSelected(a)} className={`w-full border-b border-[#eef1f6] px-4 py-3 text-left hover:bg-[#f8faff] ${selected?.id === a.id ? 'bg-[#f3f7ff]' : ''}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-[#1d2433]">{a.name}</p>
                      <p className="mt-0.5 truncate text-[12px] text-[#6b7285]">{a.owner?.organizationName || 'Unknown provider'}</p>
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${a.reviewStatus === 'Approved' ? 'bg-emerald-100 text-emerald-700' : a.reviewStatus === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>{a.reviewStatus}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#7b8498]">{fmt(a.createdAt)}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#e4e8f1] bg-white p-5">
            {!selected ? (
              <div className="text-sm text-[#6b7285]">Select a submission to review.</div>
            ) : (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-[#1d2433]">{selected.name}</h2>
                    <p className="mt-1 text-sm text-[#6b7285]">{selected.provider} / {selected.model} · {selected.integrationType}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${selected.reviewStatus === 'Approved' ? 'bg-emerald-100 text-emerald-700' : selected.reviewStatus === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>{selected.reviewStatus}</span>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-[13px]">
                  <div><p className="text-[#6b7285]">Provider</p><p className="font-medium">{selected.owner?.organizationName || '—'}</p><p className="text-[#6b7285]">{selected.owner?.contactPerson || ''} {selected.owner?.email ? `· ${selected.owner.email}` : ''}</p></div>
                  <div><p className="text-[#6b7285]">Submitted</p><p className="font-medium">{fmt(selected.createdAt)}</p></div>
                  <div className="md:col-span-2"><p className="text-[#6b7285]">Description</p><p className="mt-1 whitespace-pre-wrap">{selected.description}</p></div>
                  <div className="md:col-span-2"><p className="text-[#6b7285]">Endpoint</p><p className="mt-1 break-all font-mono text-[12px]">{selected.endpoint}</p></div>
                  <div><p className="text-[#6b7285]">Category</p><p className="font-medium">{selected.category}</p></div>
                  <div><p className="text-[#6b7285]">Price / task</p><p className="font-medium">{typeof selected.pricing?.pricePerTask === 'number' ? `$${selected.pricing.pricePerTask.toFixed(2)}` : '—'}</p></div>
                  <div className="md:col-span-2"><p className="text-[#6b7285]">Capabilities</p><p className="mt-1">{(selected.capabilities || []).join(', ') || '—'}</p></div>
                </div>

                <div className="rounded-xl border border-[#e9ebf1] bg-[#fbfcfe] p-4 text-[13px]">
                  <p className="font-semibold text-[#1d2433]">Integration details</p>
                  {selected.integrationType === 'MCP connector' ? (
                    <div className="mt-2 space-y-1 text-[#4b5563]">
                      <p><span className="text-[#6b7285]">Auth:</span> {selected.mcp?.authentication || '—'}</p>
                      <p><span className="text-[#6b7285]">Protocol:</span> {selected.mcp?.protocolVersion || '—'}</p>
                      <p><span className="text-[#6b7285]">Tools:</span> {(selected.mcp?.tools || []).join(', ') || '—'}</p>
                    </div>
                  ) : (
                    <div className="mt-2 space-y-1 text-[#4b5563]">
                      <p><span className="text-[#6b7285]">Request format:</span> {selected.customApi?.requestFormat || '—'}</p>
                      <p><span className="text-[#6b7285]">Response format:</span> {selected.customApi?.responseFormat || '—'}</p>
                      <p><span className="text-[#6b7285]">API key:</span> {selected.customApi?.apiKeyConfigured ? 'Configured (encrypted; not shown)' : 'Not configured'}</p>
                      <p className="break-all"><span className="text-[#6b7285]">Health check:</span> {selected.customApi?.healthCheckEndpoint || '—'}</p>
                      <p className="break-all"><span className="text-[#6b7285]">Webhook:</span> {selected.customApi?.webhookEndpoint || '—'}</p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-[12.5px] font-medium text-[#374151]">Reviewer comments {selected.reviewStatus !== 'Approved' ? <span className="text-[#6b7285]">(required for rejection)</span> : null}</label>
                  <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={4} className="mt-1.5 w-full rounded-lg border border-[#dbe1ee] px-3 py-2 text-[13px] outline-none focus:border-[#4763d6]" placeholder="Explain the decision or required fixes..." />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button onClick={() => void review('approve')} disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
                    <ShieldCheck className="h-4 w-4" /> {busy ? 'Saving...' : 'Approve'}
                  </button>
                  <button onClick={() => void review('reject')} disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">
                    {busy ? 'Saving...' : 'Reject'}
                  </button>
                  {selected.reviewedAt ? <span className="text-[12px] text-[#6b7285]">Last reviewed: {fmt(selected.reviewedAt)}</span> : null}
                </div>
                <p className="text-[12px] text-[#6b7285]">This admin action requires an authenticated admin session cookie.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
