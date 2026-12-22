function calculateWeightedRating(params) {
  const raw = params.successRate * 0.35 + params.clientSatisfaction * 0.3 + params.latencyScore * 0.2 + params.stabilityScore * 0.15;
  return Math.round(raw * 10) / 10;
}
function calculatePublishedRating(clientStars, selfAssessmentScore, verified) {
  if (!verified) return Math.round(clientStars * 10) / 10;
  const selfStars = selfAssessmentScore / 100 * 5;
  return Math.round((clientStars * 0.6 + selfStars * 0.4) * 10) / 10;
}
function calculateAgentSummary(agents) {
  const total = agents.length;
  const approved = agents.filter((a) => a.status === "Approved").length;
  const underReview = agents.filter((a) => a.status === "Under Review").length;
  const avgCompatibility = total ? Math.round(agents.reduce((s, a) => s + a.compatibility, 0) / total) : 0;
  const avgPerformance = total ? Math.round(agents.reduce((s, a) => s + a.performance, 0) / total) : 0;
  const avgEfficiency = total ? Math.round(agents.reduce((s, a) => s + a.efficiency, 0) / total) : 0;
  return { total, approved, underReview, avgCompatibility, avgPerformance, avgEfficiency };
}
function filterTasks(tasks, statusFilter, searchQuery) {
  const q = searchQuery.trim().toLowerCase();
  return tasks.filter((task) => {
    const matchesStatus = statusFilter === "All tasks" || task.status === statusFilter;
    const matchesQuery = !q || task.id.toLowerCase().includes(q) || task.client.toLowerCase().includes(q) || task.agentName.toLowerCase().includes(q) || task.summary.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });
}
function calculateInvoiceSummary(invoices) {
  const outstanding = invoices.filter((i) => i.status === "Pending");
  const paid = invoices.filter((i) => i.status === "Paid");
  return {
    outstandingAmount: outstanding.reduce((s, i) => s + i.netAmount, 0),
    outstandingCount: outstanding.length,
    paidAmount: paid.reduce((s, i) => s + i.netAmount, 0),
    paidCount: paid.length,
    commissionPaid: Math.round(paid.reduce((s, i) => s + i.commission, 0))
  };
}
function formatCurrency(value, decimals = 0) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value);
}
function buildAgentInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AG";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
function maskApiKey(rawKey) {
  const prefix = rawKey.slice(0, 13);
  return `${prefix}\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022`;
}
function validateAgentSubmission(input) {
  const errors = {};
  if (!input.name.trim()) {
    errors.name = "Agent name is required.";
  }
  if (!input.endpoint.trim()) {
    errors.endpoint = "Endpoint URL is required.";
  } else if (!/^https?:\/\/.+/i.test(input.endpoint.trim())) {
    errors.endpoint = "Endpoint must start with http:// or https://.";
  }
  const price = Number(input.pricePerTask);
  if (Number.isNaN(price) || price <= 0) {
    errors.pricePerTask = "Enter a valid price greater than 0.";
  }
  return errors;
}
function toCsv(headers, rows) {
  const esc = (v) => {
    const str = String(v);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  return [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n");
}
export {
  buildAgentInitials,
  calculateAgentSummary,
  calculateInvoiceSummary,
  calculatePublishedRating,
  calculateWeightedRating,
  filterTasks,
  formatCurrency,
  maskApiKey,
  toCsv,
  validateAgentSubmission
};
