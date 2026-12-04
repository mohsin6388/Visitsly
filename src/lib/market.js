import { useMemo } from "react";
import { useAuthStore } from "../store/authStore";

/**
 * Market helpers (IN / UAE). No org.market (or not loaded yet) => IN, exactly like before.
 * IN output is intentionally identical to the old hard-coded code (en-IN, ₹, L / Cr).
 */

const PROFILES = {
  IN: {
    code: "IN",
    currency: "INR",
    symbol: "₹",
    locale: "en-IN",
    timezone: null,
    taxLabel: "GST",
    taxIdLabel: "GSTIN",
    complianceLabel: "RERA",
    dndLabel: "DND",
    portals: ["99acres", "magicbricks", "housing"],
    isIN: true,
    isAE: false,
  },
  AE: {
    code: "AE",
    currency: "AED",
    symbol: "AED",
    locale: "en-AE",
    timezone: "Asia/Dubai",
    taxLabel: "VAT",
    taxIdLabel: "TRN",
    complianceLabel: "Trakheesi",
    dndLabel: "DNCR",
    portals: ["propertyfinder", "bayut", "dubizzle"],
    isIN: false,
    isAE: true,
  },
};

function validTz(tz) {
  if (!tz || typeof tz !== "string") return null;
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return tz;
  } catch {
    return null;
  }
}

/** `market` can be 'AE', or an object like { code: 'AE', timezone: 'Asia/Dubai' }. */
export function getMarketProfile(market, org) {
  const m = market && typeof market === "object" ? market : {};
  const raw = typeof market === "string" ? market : m.code;
  const code = String(raw || "").toUpperCase() === "AE" ? "AE" : "IN";
  const base = PROFILES[code];
  const isAE = code === "AE";
  return {
    ...base,
    // Backend values win for AE; IN stays exactly as today (en-IN, browser timezone).
    currency: m.currency || base.currency,
    locale: isAE ? m.locale || base.locale : base.locale,
    timezone: isAE
      ? validTz(m.timezone) || validTz(org?.timezone) || base.timezone
      : null,
    taxLabel: m.taxLabel || base.taxLabel,
    taxIdLabel: m.taxIdLabel || base.taxIdLabel,
    complianceLabel: m.complianceLabel || base.complianceLabel,
    dndLabel: m.dndLabel || base.dndLabel,
    portals:
      Array.isArray(m.portals) && m.portals.length ? m.portals : base.portals,
  };
}

export function formatMoney(amount, currency, market) {
  const v = Number(amount) || 0;
  const cur = currency || getMarketProfile(market).currency;
  try {
    return new Intl.NumberFormat(cur === "INR" ? "en-IN" : "en", {
      style: "currency",
      currency: cur,
      maximumFractionDigits: v % 1 ? 2 : 0,
    }).format(v);
  } catch {
    return `${cur} ${v}`;
  }
}

/** IN: same as the old InsightsPanel money() (₹1.5 L / ₹2 Cr). AE: AED 1.5K / AED 2M. Returns null for 0 / empty. */
export function formatCompactMoney(value, market) {
  const n = Number(value);
  if (!n) return null;
  const p = getMarketProfile(market);
  if (p.isAE) {
    if (n >= 1000000)
      return `AED ${(n / 1000000).toFixed(n % 1000000 ? 2 : 0)}M`;
    if (n >= 1000) return `AED ${(n / 1000).toFixed(n % 1000 ? 1 : 0)}K`;
    return `AED ${n.toLocaleString("en")}`;
  }
  if (n >= 10000000)
    return `₹${(n / 10000000).toFixed(n % 10000000 ? 2 : 0)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(n % 100000 ? 1 : 0)} L`;
  return `₹${n.toLocaleString("en-IN")}`;
}

/** Default options = old fmtDate (15 Mar 2025). Pass your own opts to keep a call site's old look. */
export function formatDate(d, opts, market) {
  if (!d) return "—";
  const p = getMarketProfile(market);
  const o = opts || { day: "numeric", month: "short", year: "numeric" };
  return new Date(d).toLocaleDateString(
    p.locale,
    p.timezone ? { ...o, timeZone: p.timezone } : o,
  );
}

/** Default options = old chat time (hh:mm). */
export function formatTime(d, opts, market) {
  if (!d) return "";
  const p = getMarketProfile(market);
  const o = opts || { hour: "2-digit", minute: "2-digit" };
  return new Date(d).toLocaleTimeString(
    p.locale,
    p.timezone ? { ...o, timeZone: p.timezone } : o,
  );
}

/** Hook: reads org.market from authStore. Components use this, then call the bound helpers. */
export function useMarket() {
  const org = useAuthStore((s) => s.org);
  return useMemo(() => {
    const p = getMarketProfile(org?.market, org);
    return {
      ...p,
      formatMoney: (amount, currency) =>
        formatMoney(amount, currency, org?.market),
      formatCompactMoney: (value) => formatCompactMoney(value, org?.market),
      formatDate: (d, opts) => formatDate(d, opts, org?.market),
      formatTime: (d, opts) => formatTime(d, opts, org?.market),
    };
  }, [org]);
}
