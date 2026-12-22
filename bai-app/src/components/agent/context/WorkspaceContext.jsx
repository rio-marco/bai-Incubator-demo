'use client';

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { createInitialWorkspaceState } from "../data/seedData";
import { buildAgentInitials, maskApiKey } from "../lib/workspaceRules";
const STORAGE_KEY = "bai_agent_workspace_v1";
const WorkspaceContext = createContext(null);
function loadState() {
  const defaults = createInitialWorkspaceState();
  if (typeof window === "undefined") return defaults;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.agents)) {
      return defaults;
    }
    return {
      ...defaults,
      ...parsed,
      settings: {
        ...defaults.settings,
        ...parsed.settings ?? {}
      }
    };
  } catch {
    return defaults;
  }
}
function WorkspaceProvider({ children }) {
  const [state, setState] = useState(() => createInitialWorkspaceState());
  const [hydrated, setHydrated] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [toasts, setToasts] = useState([]);
  useEffect(() => {
    setState(loadState());
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
    }
  }, [state, hydrated]);
  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);
  const pushToast = useCallback((message, tone = "default") => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);
  const resetDemoData = useCallback(() => {
    const fresh = createInitialWorkspaceState();
    setState(fresh);
    setGlobalSearch("");
    pushToast("Demo data restored to defaults", "success");
  }, [pushToast]);
  const addAgent = useCallback(
    (input) => {
      const id = input.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + Date.now().toString(36).slice(-3);
      const colors = ["#c97843", "#0f8e91", "#5b53f5", "#2a7f62", "#8f5bc2"];
      const nowLabel = "Dec 10, 2026, 09:45 AM";
      const created = {
        ...input,
        id,
        initials: buildAgentInitials(input.name),
        avatarColor: colors[Math.floor(Math.random() * colors.length)],
        status: "Under Review",
        compatibility: 92,
        performance: 90,
        efficiency: 91,
        executions: 0,
        tokensTotalLabel: "0",
        revenue: 0,
        rating: 0,
        ratingCount: 0,
        lastEvaluation: nowLabel,
        lastEvaluationShort: "Dec 10, 2026",
        planName: input.privateEnv ? "Enterprise private plan" : "Standard provider plan",
        selfAssessment: 90,
        selfAssessmentVerified: false,
        notes: "Submitted for initial automated harness and security review.",
        testChecks: [
          { label: "HTTPS / MCP handshake", passed: true, latencyMs: 162 },
          { label: "Authentication header check", passed: true, latencyMs: 114 },
          { label: "Tool manifest validation", passed: true, latencyMs: 198 },
          { label: "Security retention review", passed: false, latencyMs: 0 }
        ]
      };
      setState((prev) => ({
        ...prev,
        agents: [created, ...prev.agents],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            event: `Submitted ${created.name} for review`,
            actor: prev.sessionUser.name,
            ip: "198.51.100.24",
            timestamp: nowLabel,
            severity: "info"
          },
          ...prev.auditLogs
        ],
        notifications: [
          {
            id: `notif-${Date.now()}`,
            title: "Agent submitted for review",
            body: `${created.name} entered the evaluation queue.`,
            timestamp: "DEC 10, 2026, 09:45 AM",
            read: false,
            href: "/agent/my-agents"
          },
          ...prev.notifications
        ]
      }));
      return created;
    },
    []
  );
  const runAgentTests = useCallback((agentId) => {
    setState((prev) => ({
      ...prev,
      agents: prev.agents.map(
        (a) => a.id === agentId ? {
          ...a,
          lastEvaluation: "Dec 10, 2026, 09:50 AM",
          lastEvaluationShort: "Dec 10, 2026",
          testChecks: a.testChecks.map((c) => ({
            ...c,
            passed: true,
            latencyMs: c.latencyMs || 148
          }))
        } : a
      )
    }));
  }, []);
  const updateAgentSelfAssessment = useCallback((agentId, score) => {
    setState((prev) => ({
      ...prev,
      agents: prev.agents.map(
        (a) => a.id === agentId ? { ...a, selfAssessment: Math.max(0, Math.min(100, score)) } : a
      )
    }));
  }, []);
  const toggleAgentStatus = useCallback((agentId) => {
    setState((prev) => ({
      ...prev,
      agents: prev.agents.map(
        (a) => a.id === agentId ? { ...a, status: a.status === "Approved" ? "Under Review" : "Approved" } : a
      )
    }));
  }, []);
  const requestPayout = useCallback((amount, methodLabel) => {
    const commission = Math.round(amount * 0.15 * 100) / 100;
    const payout = {
      id: `PO-${Math.floor(772 + Math.random() * 120)}`,
      period: "Dec 2026",
      amount,
      method: methodLabel,
      status: "Processing",
      settlementDate: "Scheduled \xB7 3\u20135 days",
      commission,
      processingFee: 0,
      grossAmount: Math.round((amount + commission) * 100) / 100
    };
    setState((prev) => ({
      ...prev,
      payouts: [payout, ...prev.payouts],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: "Payout requested",
          body: `$${amount.toLocaleString()} queued to ${methodLabel}.`,
          timestamp: "DEC 10, 2026, 09:52 AM",
          read: false,
          href: "/agent/finance"
        },
        ...prev.notifications
      ]
    }));
    return payout;
  }, []);
  const addPaymentMethod = useCallback((label, details, type) => {
    const created = {
      id: `pm-${Date.now()}`,
      type,
      label,
      details,
      primary: false,
      verified: true,
      schedule: "Backup only",
      status: "Backup",
      eta: "3\u20135 business days"
    };
    setState((prev) => ({
      ...prev,
      paymentMethods: [...prev.paymentMethods, created]
    }));
  }, []);
  const updatePayoutSchedule = useCallback((schedule) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, payoutSchedule: schedule },
      paymentMethods: prev.paymentMethods.map(
        (m) => m.primary ? { ...m, schedule } : m
      )
    }));
  }, []);
  const inviteTeamMember = useCallback(
    (name, email, role) => {
      const member = {
        id: `tm-${Date.now()}`,
        name: name.trim(),
        initials: buildAgentInitials(name),
        email: email.trim(),
        role,
        status: "Invited",
        lastActive: "Invitation pending"
      };
      setState((prev) => ({
        ...prev,
        team: [...prev.team, member]
      }));
    },
    []
  );
  const updateMemberRole = useCallback(
    (memberId, role) => {
      setState((prev) => ({
        ...prev,
        team: prev.team.map((m) => m.id === memberId ? { ...m, role } : m)
      }));
    },
    []
  );
  const removeTeamMember = useCallback((memberId) => {
    setState((prev) => ({
      ...prev,
      team: prev.team.filter((m) => m.id !== memberId)
    }));
  }, []);
  const generateApiKey = useCallback(
    (name, environment, scopes) => {
      const rand = Math.random().toString(36).slice(2, 6) + Math.random().toString(36).slice(2, 10);
      const prefix = environment === "production" ? `bai_live_${rand.slice(0, 4)}` : `bai_test_${rand.slice(0, 4)}`;
      const rawKey = `${prefix}${rand}`;
      const record = {
        id: `key-${Date.now()}`,
        name: name.trim(),
        prefix,
        masked: maskApiKey(rawKey),
        environment,
        scopes: scopes.length ? scopes : ["tasks:read"],
        created: "Dec 10, 2026",
        lastUsed: "Never",
        status: "Active",
        requests24h: 0
      };
      setState((prev) => ({
        ...prev,
        apiKeys: [record, ...prev.apiKeys],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            event: `Generated API key ${prefix} (${environment})`,
            actor: prev.sessionUser.name,
            ip: "198.51.100.24",
            timestamp: "Dec 10, 2026, 09:55 AM",
            severity: "info"
          },
          ...prev.auditLogs
        ]
      }));
      return { record, rawKey };
    },
    []
  );
  const revokeApiKey = useCallback((keyId) => {
    setState((prev) => {
      const target = prev.apiKeys.find((k) => k.id === keyId);
      return {
        ...prev,
        apiKeys: prev.apiKeys.map(
          (k) => k.id === keyId ? { ...k, status: "Revoked", requests24h: 0 } : k
        ),
        auditLogs: target ? [
          {
            id: `aud-${Date.now()}`,
            event: `Revoked key ${target.prefix}`,
            actor: prev.sessionUser.name,
            ip: "198.51.100.24",
            timestamp: "Dec 10, 2026, 09:56 AM",
            severity: "warning"
          },
          ...prev.auditLogs
        ] : prev.auditLogs
      };
    });
  }, []);
  const rotateApiKey = useCallback((keyId) => {
    const rand = Math.random().toString(36).slice(2, 14);
    let generated = "";
    setState((prev) => ({
      ...prev,
      apiKeys: prev.apiKeys.map((k) => {
        if (k.id !== keyId) return k;
        const prefix = k.environment === "production" ? `bai_live_${rand.slice(0, 4)}` : `bai_test_${rand.slice(0, 4)}`;
        generated = `${prefix}${rand}`;
        return {
          ...k,
          prefix,
          masked: maskApiKey(generated),
          lastUsed: "Just rotated",
          status: "Active"
        };
      })
    }));
    return generated;
  }, []);
  const moveTicket = useCallback((ticketId, column) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map(
        (t) => t.id === ticketId ? { ...t, column, updatedAt: "Dec 10, 2026, 09:58 AM" } : t
      )
    }));
  }, []);
  const replyToTicket = useCallback((ticketId, body) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map(
        (t) => t.id === ticketId ? {
          ...t,
          updatedAt: "Dec 10, 2026, 09:59 AM",
          messages: [
            ...t.messages,
            {
              sender: prev.sessionUser.name,
              role: "Provider",
              body: body.trim(),
              timestamp: "Dec 10, 2026, 09:59 AM"
            }
          ]
        } : t
      )
    }));
  }, []);
  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true }))
    }));
  }, []);
  const markNotificationRead = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => n.id === id ? { ...n, read: true } : n)
    }));
  }, []);
  const updateSettings = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch }
    }));
  }, []);
  return <WorkspaceContext.Provider
    value={{
      state,
      globalSearch,
      setGlobalSearch,
      toasts,
      pushToast,
      dismissToast,
      resetDemoData,
      addAgent,
      runAgentTests,
      updateAgentSelfAssessment,
      toggleAgentStatus,
      requestPayout,
      addPaymentMethod,
      updatePayoutSchedule,
      inviteTeamMember,
      updateMemberRole,
      removeTeamMember,
      generateApiKey,
      revokeApiKey,
      rotateApiKey,
      moveTicket,
      replyToTicket,
      markAllNotificationsRead,
      markNotificationRead,
      updateSettings
    }}
  >
      {children}
    </WorkspaceContext.Provider>;
}
function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used within WorkspaceProvider");
  }
  return ctx;
}
export {
  WorkspaceProvider,
  useWorkspace
};
