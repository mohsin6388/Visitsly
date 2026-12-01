import {
  Loader2,
  CheckCircle2,
  Clock,
  XCircle,
  Pause,
  Ban,
  Hourglass,
} from "lucide-react";
import { useMarket } from "../../lib/market.js";

export const fmtDateTime = (d, mk) =>
  d
    ? new Date(d).toLocaleString(mk?.locale || "en-IN", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        ...(mk?.timezone ? { timeZone: mk.timezone } : {}),
      })
    : "";

const base =
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap";

/**
 * Status of one contact in a campaign. 'processing' shows a spinner — the worker
 * sends one at a time, so only one spinner shows per channel.
 */
export default function StatusChip({ job }) {
  const mk = useMarket();
  if (job.status === "processing") {
    return (
      <span
        className={`${base} bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200`}
      >
        <Loader2 size={13} className="animate-spin" /> Sending…
      </span>
    );
  }
  if (job.status === "sent") {
    return (
      <span
        className={`${base} bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300`}
      >
        <CheckCircle2 size={13} /> Sent
        {job.sentAt ? ` · ${fmtDateTime(job.sentAt, mk)}` : ""}
      </span>
    );
  }
  if (job.status === "failed") {
    return (
      <span
        className={`${base} bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300`}
      >
        <XCircle size={13} /> Failed
      </span>
    );
  }
  if (job.status === "paused") {
    return (
      <span
        className={`${base} bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300`}
      >
        <Pause size={13} /> Paused
      </span>
    );
  }
  if (job.status === "cancelled") {
    return (
      <span
        className={`${base} bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-400`}
      >
        <Ban size={13} /> Cancelled
      </span>
    );
  }
  // pending
  if (job.scheduled) {
    return (
      <span
        className={`${base} bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-300`}
      >
        <Clock size={13} /> {fmtDateTime(job.nextRunAt, mk)}
      </span>
    );
  }
  return (
    <span
      className={`${base} bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300`}
    >
      <Hourglass size={13} /> Queued
    </span>
  );
}
