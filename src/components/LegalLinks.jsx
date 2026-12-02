/**
 * Terms / Privacy links. Dono URL khaali (ya http/https nahi) ho to kuch render nahi hota.
 * URLs backend se aate hain (orgSummary: privacyUrl, termsUrl).
 */
const clean = (u) => {
  const v = String(u || "").trim();
  return /^https?:\/\//i.test(v) ? v : "";
};

export default function LegalLinks({
  termsUrl,
  privacyUrl,
  prefix = "",
  joiner = " · ",
  className = "",
}) {
  const t = clean(termsUrl);
  const p = clean(privacyUrl);
  if (!t && !p) return null;
  const cls = "font-medium underline underline-offset-2 hover:opacity-80";
  return (
    <p className={className}>
      {prefix}
      {t && (
        <a href={t} target="_blank" rel="noreferrer" className={cls}>
          Terms
        </a>
      )}
      {t && p && joiner}
      {p && (
        <a href={p} target="_blank" rel="noreferrer" className={cls}>
          Privacy Policy
        </a>
      )}
    </p>
  );
}
