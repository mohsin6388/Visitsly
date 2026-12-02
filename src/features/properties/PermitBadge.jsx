// AE (Dubai) permit status badge. Sirf AE par use hota hai (caller `mk.isAE` check karta hai).
// Rule backend ke adGuard jaisa: permit number na ho => Missing; expiry ka poora din (Gulf time) guzar jaye => Expired.
const DAY = 86400000;

export function permitStatus(property, now = Date.now()) {
  if (!String(property?.permitNumber || "").trim()) return "missing";
  if (!property.permitExpiry) return "valid";
  const ymd = String(property.permitExpiry).slice(0, 10);
  const end = Date.parse(`${ymd}T23:59:59.999+04:00`);
  if (Number.isNaN(end)) return "valid";
  if (now > end) return "expired";
  return end - now <= 30 * DAY ? "expiring" : "valid";
}

const META = {
  valid: {
    label: "Permit: Valid",
    rank: 1,
    cls: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200",
  },
  expiring: {
    label: "Permit: Expiring in 30 days",
    rank: 2,
    cls: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-200",
  },
  missing: {
    label: "Permit: Missing",
    rank: 3,
    cls: "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-200",
  },
  expired: {
    label: "Permit: Expired",
    rank: 4,
    cls: "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-200",
  },
};

/** units = ek ya zyada property rows. Sabse kharab status dikhata hai. */
export default function PermitBadge({ units = [] }) {
  if (!units.length) return null;
  const statuses = units.map((u) => permitStatus(u));
  const worst = statuses.reduce((a, b) =>
    META[b].rank > META[a].rank ? b : a,
  );
  const count = statuses.filter((s) => s === worst).length;
  const m = META[worst];
  return (
    <span
      title={units.length > 1 ? `${count} of ${units.length} units` : undefined}
      className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${m.cls}`}
    >
      {m.label}
    </span>
  );
}
