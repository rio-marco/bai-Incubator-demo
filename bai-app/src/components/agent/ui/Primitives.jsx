'use client';

import { useEffect } from "react";
import { X } from "lucide-react";
function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions
}) {
  return <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
          {eyebrow}
        </p>
        <h1 className="mt-1 text-[27px] font-semibold leading-[1.2] tracking-[-0.025em] text-foreground">
          {title}
        </h1>
        <p className="mt-1.5 text-[13.5px] leading-[1.5] text-muted-foreground">
          {subtitle}
        </p>
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div> : null}
    </div>;
}
function Card({
  children,
  className = ""
}) {
  return <div
    className={`rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(16,24,40,0.03)] ${className}`}
  >
      {children}
    </div>;
}
function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}) {
  const base = "inline-flex items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap shrink-0 transition-colors disabled:opacity-50 disabled:pointer-events-none";
  const sizes = {
    sm: "h-8 px-3 text-[12.5px]",
    md: "h-9 px-4 text-[13px]"
  };
  const variants = {
    primary: "bg-primary text-primary-foreground hover:bg-[#534bf2] shadow-[0_1px_2px_rgba(101,92,255,0.22)]",
    outline: "border border-border bg-white text-foreground hover:bg-secondary/70",
    ghost: "text-muted-foreground hover:bg-secondary hover:text-foreground",
    danger: "border border-destructive/30 bg-white text-destructive hover:bg-destructive/5"
  };
  return <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>;
}
function StatusPill({
  status,
  showDot = true
}) {
  let cls = "bg-secondary text-muted-foreground border-border";
  let dot = "bg-muted-foreground";
  const normalized = status.toLowerCase();
  if (normalized === "approved" || normalized === "settled" || normalized === "active" || normalized === "paid" || normalized === "completed" || normalized === "resolved") {
    cls = "bg-[#eafaf3] text-[#118355] border-[#ccefd9]";
    dot = "bg-[#16a26a]";
  } else if (normalized === "under review" || normalized === "pending" || normalized === "in progress" || normalized === "processing" || normalized === "medium" || normalized === "awaiting client review" || normalized === "invited") {
    cls = "bg-[#fef7e6] text-[#a66d0d] border-[#f6e3b3]";
    dot = "bg-[#d99720]";
  } else if (normalized === "failed" || normalized === "high" || normalized === "suspended" || normalized === "rejected") {
    cls = "bg-[#fdeeee] text-[#be3636] border-[#f8d0d0]";
    dot = "bg-[#dc4b4b]";
  } else if (normalized === "running" || normalized === "new" || normalized === "production") {
    cls = "bg-accent text-accent-foreground border-[#d9d6fe]";
    dot = "bg-primary";
  }
  return <span
    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium whitespace-nowrap ${cls}`}
  >
      {showDot ? <span className={`h-1.5 w-1.5 rounded-full ${dot}`} /> : null}
      {status}
    </span>;
}
function KpiCard({
  label,
  value,
  delta,
  deltaTone = "success",
  helper,
  icon,
  iconTone = "primary",
  progress = 40,
  barColor = "var(--primary)"
}) {
  const iconBg = {
    primary: "bg-accent text-primary",
    success: "bg-[#eafaf3] text-[#16a26a]",
    warning: "bg-[#fef7e6] text-[#d99720]",
    muted: "bg-secondary text-muted-foreground"
  }[iconTone];
  const deltaCls = deltaTone === "warning" ? "bg-[#fef7e6] text-[#a66d0d]" : deltaTone === "primary" ? "bg-accent text-accent-foreground" : "bg-[#e6f7ef] text-[#118355]";
  return <Card className="p-5 transition-colors hover:border-[#d9dce8]">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-medium uppercase tracking-[0.055em] text-muted-foreground">
          {label}
        </span>
        {icon ? <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${iconBg}`}>
            {icon}
          </div> : null}
      </div>
      <div className="mt-2.5 text-[24px] font-semibold leading-none tracking-[-0.02em] text-foreground tabular-nums">
        {value}
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[12px] text-muted-foreground">
        {delta ? <span className={`rounded-full px-1.5 py-0.5 text-[11px] font-medium tabular-nums ${deltaCls}`}>
            {delta}
          </span> : null}
        <span>{helper}</span>
      </div>
      <div className="mt-4 h-[3px] w-full overflow-hidden rounded-full bg-secondary">
        <div
    className="h-full rounded-full transition-all duration-300"
    style={{ width: `${Math.min(100, Math.max(8, progress))}%`, backgroundColor: barColor }}
  />
      </div>
    </Card>;
}
function ProgressBar({
  value,
  color = "var(--primary)",
  className = ""
}) {
  return <div className={`h-[5px] w-full overflow-hidden rounded-full bg-secondary ${className}`}>
      <div
    className="h-full rounded-full transition-all duration-300"
    style={{ width: `${Math.min(100, Math.max(0, value))}%`, backgroundColor: color }}
  />
    </div>;
}
function Modal({
  open,
  title,
  subtitle,
  onClose,
  children,
  maxWidth = "max-w-lg"
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/25 p-4 backdrop-blur-[1px]"
    role="dialog"
    aria-modal="true"
    aria-label={title}
    onClick={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}
  >
      <div className={`w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-xl`}>
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
          <div>
            <h2 className="text-[16px] font-semibold text-foreground">{title}</h2>
            {subtitle ? <p className="mt-0.5 text-[12.5px] text-muted-foreground">{subtitle}</p> : null}
          </div>
          <button
    type="button"
    onClick={onClose}
    aria-label="Close modal"
    className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
  >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>;
}
function Input({
  className = "",
  ...props
}) {
  return <input
    className={`h-9 w-full rounded-lg border border-input bg-white px-3 text-[13px] text-foreground placeholder:text-muted-foreground/70 outline-none transition-colors focus:border-primary/60 focus:ring-2 focus:ring-primary/15 ${className}`}
    {...props}
  />;
}
function Select({
  className = "",
  children,
  ...props
}) {
  return <select
    className={`h-9 w-full rounded-lg border border-input bg-white px-3 text-[13px] text-foreground outline-none transition-colors focus:border-primary/60 focus:ring-2 focus:ring-primary/15 ${className}`}
    {...props}
  >
      {children}
    </select>;
}
function Textarea({
  className = "",
  ...props
}) {
  return <textarea
    className={`w-full rounded-lg border border-input bg-white px-3 py-2 text-[13px] text-foreground placeholder:text-muted-foreground/70 outline-none transition-colors focus:border-primary/60 focus:ring-2 focus:ring-primary/15 ${className}`}
    {...props}
  />;
}
function Field({
  label,
  error,
  hint,
  children
}) {
  return <label className="block space-y-1.5">
      <span className="text-[12.5px] font-medium text-foreground">{label}</span>
      {children}
      {error ? <span className="block text-[12px] text-destructive">{error}</span> : hint ? <span className="block text-[12px] text-muted-foreground">{hint}</span> : null}
    </label>;
}
function EmptyState({
  title,
  description,
  action
}) {
  return <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-secondary/30 px-6 py-12 text-center">
      <p className="text-[14px] font-semibold text-foreground">{title}</p>
      <p className="mt-1 max-w-sm text-[13px] text-muted-foreground">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>;
}
function ToggleSwitch({
  checked,
  onChange,
  label
}) {
  return <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-[22px] w-[38px] shrink-0 items-center rounded-full transition-colors ${checked ? "bg-primary" : "bg-[#d8dde8]"}`}
  >
      <span
    className={`inline-block h-[16px] w-[16px] transform rounded-full bg-white shadow-sm transition-transform ${checked ? "translate-x-[19px]" : "translate-x-[3px]"}`}
  />
    </button>;
}
export {
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  KpiCard,
  Modal,
  PageHeader,
  ProgressBar,
  Select,
  StatusPill,
  Textarea,
  ToggleSwitch
};
