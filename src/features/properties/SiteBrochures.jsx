import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ExternalLink,
  FileText,
  ImagePlus,
  Loader2,
  MapPin,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { siteApi, siteKey } from "../../api/siteApi.js";
import UpgradeCard, { useFeature } from "../saas/UpgradeCard.jsx";
import { showUpgrade } from "../../lib/saas.jsx";
import { uploadErrorMessage } from "../../lib/uploadError.js";

/**
 * Properties → "Sites & brochures": one card per site / project, each with
 * its own brochures and photos. Sites come from the Project column of the
 * Excel sheet, so a new project appears here as soon as its row is added.
 * The AI sends the newest brochure of the site the customer asks about.
 */
export default function SiteBrochures({
  readOnly = false,
  focusSite = "",
  onFocusHandled,
  refreshKey = 0,
  onChanged,
  renderExtras,
  siteFilter,
  emptyText,
}) {
  const multiProjectAllowed = useFeature("multiProjectBot");
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyKey, setBusyKey] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [newSite, setNewSite] = useState({ name: "", city: "", location: "" });
  const [labels, setLabels] = useState({});
  const cardRefs = useRef({});

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await siteApi.list();
      setSites(res.data.sites || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Could not load sites.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load, refreshKey]);

  // Excel mode → "Add brochure" jumps straight to that site's card.
  useEffect(() => {
    if (!focusSite || loading) return;
    const key = siteKey(focusSite);
    const card = cardRefs.current[key];
    if (card) {
      const scroller = card.closest("main");
      if (scroller) {
        const top =
          card.getBoundingClientRect().top -
          scroller.getBoundingClientRect().top +
          scroller.scrollTop -
          scroller.clientHeight / 3;
        scroller.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      }
      card.classList.add("ring-2", "ring-brand-500");
      setTimeout(() => card.classList.remove("ring-2", "ring-brand-500"), 2000);
    } else {
      setNewSite({ name: focusSite, city: "", location: "" });
      setAddOpen(true);
    }
    onFocusHandled?.();
  }, [focusSite, loading, onFocusHandled]);

  const upload = async (site, { brochure, images = [] }) => {
    const key = siteKey(site.name);
    if (brochure && !/\.pdf$/i.test(brochure.name)) {
      setError("Brochure must be a PDF.");
      return;
    }
    if (brochure && brochure.size > 30 * 1024 * 1024) {
      setError("Brochure must be under 30 MB.");
      return;
    }
    setBusyKey(key);
    setError("");
    setNotice("");
    try {
      const res = await siteApi.uploadBrochure({
        siteName: site.name,
        city: site.city,
        location: site.location,
        label: labels[key] || "",
        brochure,
        images,
      });
      setNotice(res.message || `Saved for ${site.name}.`);
      setLabels((prev) => ({ ...prev, [key]: "" }));
      await load();
      onChanged?.();
    } catch (err) {
      setError(
        uploadErrorMessage(
          err,
          "Upload failed. Check the file and your connection.",
        ),
      );
    } finally {
      setBusyKey("");
    }
  };

  const removeBrochure = async (site, brochure) => {
    setBusyKey(siteKey(site.name));
    setError("");
    try {
      await siteApi.removeBrochure(site._id, brochure._id);
      await load();
      onChanged?.();
    } catch (err) {
      setError(err?.response?.data?.message || "Could not remove brochure.");
    } finally {
      setBusyKey("");
    }
  };

  const removeImage = async (site, url) => {
    setBusyKey(siteKey(site.name));
    setError("");
    try {
      await siteApi.removeImage(site._id, url);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || "Could not remove photo.");
    } finally {
      setBusyKey("");
    }
  };

  const createSite = async (event) => {
    event.preventDefault();
    if (!newSite.name.trim()) {
      setError("Enter a site / project name.");
      return;
    }
    const input = event.currentTarget.querySelector("input[type=file]");
    const file = input?.files?.[0];
    if (!file) {
      setError("Choose a brochure PDF for this site.");
      return;
    }
    await upload(
      {
        name: newSite.name.trim(),
        city: newSite.city.trim(),
        location: newSite.location.trim(),
      },
      { brochure: file },
    );
    setAddOpen(false);
    setNewSite({ name: "", city: "", location: "" });
  };

  const sitesAllowed = multiProjectAllowed;
  const visibleSites = siteFilter ? sites.filter(siteFilter) : sites;
  const withBrochure = sites.filter(
    (s) => s.brochures?.length || s.legacyBrochure,
  ).length;

  return (
    <div className="mt-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-ink-500 dark:text-ink-400">
          Each site has its own brochure. When a customer asks, AI sends the{" "}
          <b>latest</b> brochure for that site.{" "}
          <span className="whitespace-nowrap">
            {withBrochure} / {sites.length} sites ready.
          </span>
        </p>
        {!readOnly && (
          <button
            type="button"
            onClick={() =>
              sitesAllowed
                ? setAddOpen(true)
                : showUpgrade(
                    "Multi-Project Bot (a brochure, map and photos per project for the AI) is included in the Builder Pro plan. Upgrade to add project sites.",
                  )
            }
            className="btn-primary inline-flex items-center gap-2 !py-2"
          >
            <Plus size={15} /> New site + brochure
          </button>
        )}
      </div>
      {!sitesAllowed && (
        <UpgradeCard
          feature="multiProjectBot"
          title="Multi-Project Bot is on Builder Pro"
          body="Give the AI a brochure, map link and photos for every project, so it answers buyers about each site and sends the right brochure."
        />
      )}
      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-200"
        >
          <span className="flex items-center gap-2">
            <AlertTriangle size={15} />
            {error}
          </span>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>
      )}
      {notice && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 size={15} />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>
      )}

      {addOpen && (
        <form onSubmit={createSite} className="card !p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">
              New site brochure
            </h3>
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="site-name"
                className="mb-1 block text-xs font-semibold text-ink-600 dark:text-ink-300"
              >
                Site / project name
              </label>
              <input
                id="site-name"
                className="input-field"
                value={newSite.name}
                onChange={(e) =>
                  setNewSite((s) => ({ ...s, name: e.target.value }))
                }
                placeholder="Homez Heights"
              />
            </div>
            <div>
              <label
                htmlFor="site-location"
                className="mb-1 block text-xs font-semibold text-ink-600 dark:text-ink-300"
              >
                Location
              </label>
              <input
                id="site-location"
                className="input-field"
                value={newSite.location}
                onChange={(e) =>
                  setNewSite((s) => ({ ...s, location: e.target.value }))
                }
                placeholder="Gomti Nagar"
              />
            </div>
            <div>
              <label
                htmlFor="site-city"
                className="mb-1 block text-xs font-semibold text-ink-600 dark:text-ink-300"
              >
                City
              </label>
              <input
                id="site-city"
                className="input-field"
                value={newSite.city}
                onChange={(e) =>
                  setNewSite((s) => ({ ...s, city: e.target.value }))
                }
                placeholder="Lucknow"
              />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <input
              id="site-brochure"
              type="file"
              accept="application/pdf,.pdf"
              className="text-sm"
              aria-label="Brochure PDF"
            />
            <button
              type="submit"
              disabled={Boolean(busyKey)}
              className="btn-primary inline-flex items-center gap-2"
            >
              {busyKey ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <UploadCloud size={15} />
              )}{" "}
              Save brochure
            </button>
          </div>
          <p className="mt-2 text-[11px] text-ink-400">
            Use the same name as the "Project" column so all its rows link to
            this brochure.
          </p>
        </form>
      )}

      {loading ? (
        <div className="card flex items-center justify-center gap-2 py-12 text-sm text-ink-500">
          <Loader2 size={18} className="animate-spin" /> Loading sites…
        </div>
      ) : visibleSites.length === 0 ? (
        <div className="card py-12 text-center text-sm text-ink-500">
          {emptyText ||
            'No sites yet. Add a property or click "New site + brochure".'}
        </div>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {visibleSites.map((site) => {
            const key = siteKey(site.name);
            const busy = busyKey === key;
            const brochures = [...(site.brochures || [])].reverse();
            return (
              <article
                key={key}
                ref={(el) => {
                  cardRefs.current[key] = el;
                }}
                className="card !p-4 transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300">
                      <Building2 size={19} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-base font-bold text-ink-900 dark:text-white">
                        {site.name}
                      </h3>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-500 dark:text-ink-400">
                        <MapPin size={12} />
                        {[site.location, site.city]
                          .filter(Boolean)
                          .join(", ") || "No location"}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-right text-xs text-ink-500 dark:text-ink-400">
                    <b className="block font-display text-lg text-ink-900 dark:text-white">
                      {site.units}
                    </b>
                    units · {site.available} available
                  </span>
                </div>

                {renderExtras?.(site)}

                <section className="mt-4 rounded-xl border border-ink-100 p-3 dark:border-ink-800">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h4 className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400">
                      <FileText size={13} /> Brochure
                    </h4>
                    {brochures.length > 1 && (
                      <span className="text-[11px] text-ink-400">
                        {brochures.length} versions
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">
                    {brochures.length === 0 && !site.legacyBrochure && (
                      <div className="flex items-start gap-2 rounded-lg border border-dashed border-amber-300 bg-amber-50 px-3 py-2.5 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
                        <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                        <span>
                          <b>No brochure uploaded.</b> If a customer asks, the
                          AI cannot send one.
                        </span>
                      </div>
                    )}
                    {brochures.map((brochure, i) => (
                      <div
                        key={brochure._id}
                        className={`flex flex-wrap items-center gap-3 rounded-lg px-3 py-2.5 ${i === 0 ? "border border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/40 dark:bg-emerald-900/10" : "bg-ink-50 dark:bg-ink-800/60"}`}
                      >
                        <FileText size={20} className="shrink-0 text-red-600" />
                        <div className="min-w-0 flex-1">
                          <a
                            href={brochure.url}
                            target="_blank"
                            rel="noreferrer"
                            title={brochure.label || brochure.name}
                            className="block truncate text-sm font-semibold text-ink-800 hover:underline dark:text-ink-100"
                          >
                            {brochure.label || brochure.name}
                          </a>
                          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-500 dark:text-ink-400">
                            <span>
                              Uploaded{" "}
                              {new Date(brochure.uploadedAt).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                },
                              )}
                            </span>
                            {i === 0 ? (
                              <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                Latest · AI sends this
                              </span>
                            ) : (
                              <span className="text-ink-400">
                                Older version
                              </span>
                            )}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <a
                            href={brochure.url}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-secondary inline-flex items-center gap-1 !px-2.5 !py-1 text-xs"
                            aria-label={`Open ${brochure.name}`}
                          >
                            <ExternalLink size={12} /> Open
                          </a>
                          {!readOnly && site._id && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => removeBrochure(site, brochure)}
                              className="rounded-lg p-1.5 text-ink-400 hover:bg-red-50 hover:text-red-600"
                              aria-label={`Remove ${brochure.name}`}
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                    {!brochures.length && site.legacyBrochure && (
                      <div className="flex items-center gap-3 rounded-lg bg-ink-50 px-3 py-2.5 dark:bg-ink-800/60">
                        <FileText size={20} className="shrink-0 text-red-600" />
                        <a
                          href={site.legacyBrochure.url}
                          target="_blank"
                          rel="noreferrer"
                          className="min-w-0 flex-1 truncate text-sm font-semibold text-ink-800 hover:underline dark:text-ink-100"
                        >
                          {site.legacyBrochure.name}
                        </a>
                        <span className="shrink-0 text-[11px] text-ink-400">
                          Saved on a unit row
                        </span>
                      </div>
                    )}
                  </div>
                </section>

                {site.images?.length > 0 && (
                  <section className="mt-3 rounded-xl border border-ink-100 p-3 dark:border-ink-800">
                    <h4 className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400">
                      <ImagePlus size={13} /> Photos ({site.images.length})
                    </h4>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {site.images.map((url) => (
                        <div
                          key={url}
                          className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-ink-100"
                        >
                          <img
                            src={url}
                            alt={`${site.name} photo`}
                            className="h-full w-full object-cover"
                          />
                          {!readOnly && site._id && (
                            <button
                              type="button"
                              onClick={() => removeImage(site, url)}
                              className="absolute right-1 top-1 rounded bg-black/60 p-0.5 text-white opacity-80 hover:opacity-100"
                              aria-label="Remove photo"
                            >
                              <X size={12} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {!readOnly && (
                  <div className="mt-3 rounded-xl bg-ink-50 p-3 dark:bg-ink-800/40">
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400">
                      Add or update
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <label htmlFor={`label-${key}`} className="sr-only">
                        Brochure name
                      </label>
                      <input
                        id={`label-${key}`}
                        value={labels[key] || ""}
                        onChange={(e) =>
                          setLabels((prev) => ({
                            ...prev,
                            [key]: e.target.value,
                          }))
                        }
                        placeholder="Brochure name (optional), e.g. Tower B"
                        className="input-field !h-9 min-w-0 flex-1 !py-1.5 text-xs"
                      />
                      <label
                        className={`btn-primary inline-flex cursor-pointer items-center gap-1.5 !px-3 !py-2 text-xs ${busy ? "pointer-events-none opacity-60" : ""}`}
                      >
                        {busy ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <UploadCloud size={13} />
                        )}
                        {brochures.length || site.legacyBrochure
                          ? "New brochure"
                          : "Upload brochure"}
                        <input
                          type="file"
                          accept="application/pdf,.pdf"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = "";
                            if (file) upload(site, { brochure: file });
                          }}
                        />
                      </label>
                      <label
                        className={`btn-secondary inline-flex cursor-pointer items-center gap-1.5 !px-3 !py-2 text-xs ${busy ? "pointer-events-none opacity-60" : ""}`}
                      >
                        <ImagePlus size={13} /> Photos
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={(e) => {
                            const files = [...(e.target.files || [])].slice(
                              0,
                              10,
                            );
                            e.target.value = "";
                            if (files.length) upload(site, { images: files });
                          }}
                        />
                      </label>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
