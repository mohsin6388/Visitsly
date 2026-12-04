import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Trash2, Loader2, FileText, Send } from "lucide-react";
import { Modal } from "../../components/ui/index.jsx";
import { quoteApi } from "../../api/saasApi.js";
import { errText } from "../../lib/saas.jsx";
import { useMarket } from "../../lib/market.js";
import { propertyApi } from "../../api/propertyApi.js";
import { permitStatus } from "../properties/PermitBadge.jsx";

// Dubai (AE) cost sheet. Sirf AE org me khulta hai (LeadsPage me button AE par hi dikhta hai).
const num = (v) =>
  v === "" || v === null || v === undefined ? 0 : Number(v) || 0;
const LABEL = "mb-1 block text-xs font-semibold text-ink-600 dark:text-ink-300";

export default function CostSheetModal({ lead, onClose }) {
  const mk = useMarket();
  const [project, setProject] = useState("");
  const [unit, setUnit] = useState({
    unitNo: "",
    tower: "",
    floor: "",
    bhk: "",
    areaSqft: "",
  });
  const [pricing, setPricing] = useState({
    ratePerSqft: "",
    baseAmount: "",
    discount: "",
  });
  const [opt, setOpt] = useState({
    saleType: "offplan",
    developerPaysDld: false,
    developerPaysCommission: false,
    escrowNote: true,
  });
  const [plan, setPlan] = useState([]);
  const [notes, setNotes] = useState("");
  const [preview, setPreview] = useState(null);
  const [previewing, setPreviewing] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(null);
  const seq = useRef(0);
  const [propList, setPropList] = useState([]);
  const [propertyId, setPropertyId] = useState("");

  useEffect(() => {
    let alive = true;
    propertyApi
      .list({ limit: 100, page: 1 })
      .then((r) => {
        const items = r.data?.properties || r.data?.items || [];
        if (alive) setPropList(items.filter((p) => p && p.isActive !== false));
      })
      .catch(() => {
        if (alive) setPropList([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  const PERMIT_TEXT = {
    valid: "Permit: Valid",
    expiring: "Permit: Expiring",
    expired: "Permit: Expired",
    missing: "Permit: Missing",
  };
  const chosenProp = propList.find((x) => String(x._id) === propertyId);
  const chosenPermit = chosenProp ? permitStatus(chosenProp) : null;
  const permitBlocked =
    chosenPermit === "missing" || chosenPermit === "expired";
  const pickProperty = (e) => {
    const id = e.target.value;
    setPropertyId(id);
    const p = propList.find((x) => String(x._id) === id);
    if (p && !project.trim()) setProject(p.projectName || "");
  };
  const [quotes, setQuotes] = useState([]);
  const [sendingId, setSendingId] = useState("");
  const [listMsg, setListMsg] = useState({ type: "", text: "" });

  const loadQuotes = async () => {
    try {
      const res = await quoteApi.list({ leadId: lead._id });
      setQuotes(res.data.items || []);
    } catch {
      /* list optional hai, form chalta rahe */
    }
  };
  useEffect(() => {
    loadQuotes();
  }, [lead?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  const sendWa = async (q) => {
    setSendingId(q._id);
    setListMsg({ type: "", text: "" });
    try {
      await quoteApi.sendWhatsapp(q._id);
      setListMsg({ type: "ok", text: `${q.number} sent on WhatsApp.` });
      loadQuotes();
    } catch (err) {
      setListMsg({
        type: "err",
        text: errText(err, "Could not send on WhatsApp"),
      });
    } finally {
      setSendingId("");
    }
  };

  const body = useMemo(
    () => ({
      pricing: {
        ratePerSqft: num(pricing.ratePerSqft),
        baseAmount: num(pricing.baseAmount),
        discount: num(pricing.discount),
      },
      unit: { ...unit, areaSqft: num(unit.areaSqft) },
      ae: { ...opt },
      paymentPlan: plan
        .map((p) => ({ milestone: p.milestone.trim(), pct: num(p.pct) }))
        .filter((p) => p.milestone),
    }),
    [pricing, unit, opt, plan],
  );

  const hasPrice =
    (num(pricing.ratePerSqft) > 0 && num(unit.areaSqft) > 0) ||
    num(pricing.baseAmount) > 0;

  // Live preview (kuch save nahi hota). Typing ruke to 450ms baad.
  useEffect(() => {
    if (!hasPrice) {
      setPreview(null);
      return undefined;
    }
    const my = ++seq.current;
    setPreviewing(true);
    const t = setTimeout(async () => {
      try {
        const res = await quoteApi.preview(body);
        if (my === seq.current) {
          setPreview(res.data);
          setError("");
        }
      } catch (err) {
        if (my === seq.current)
          setError(errText(err, "Could not calculate the preview"));
      } finally {
        if (my === seq.current) setPreviewing(false);
      }
    }, 450);
    return () => clearTimeout(t);
  }, [body, hasPrice]);

  const setU = (k) => (e) => setUnit((u) => ({ ...u, [k]: e.target.value }));
  const setP = (k) => (e) => setPricing((p) => ({ ...p, [k]: e.target.value }));
  const setO = (k) => (e) =>
    setOpt((o) => ({
      ...o,
      [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    }));
  const setRow = (i, k, v) =>
    setPlan((rows) => rows.map((r, idx) => (idx === i ? { ...r, [k]: v } : r)));

  const pctSum = plan.reduce((a, p) => a + num(p.pct), 0);
  const calc = preview?.ae?.calc;

  const save = async () => {
    setError("");
    if (!project.trim()) {
      setError("Project name is required.");
      return;
    }
    if (!hasPrice) {
      setError("Enter rate per sq ft + area, or a base amount.");
      return;
    }
    setSaving(true);
    try {
      const res = await quoteApi.create({
        ...body,
        leadId: lead._id,
        ...(propertyId ? { propertyId } : {}),
        project: project.trim(),
        notes: notes.trim(),
      });
      setSaved(res.data.quote);
      loadQuotes();
    } catch (err) {
      setError(errText(err, "Could not save the cost sheet"));
    } finally {
      setSaving(false);
    }
  };

  const footer = saved ? (
    <>
      {permitBlocked ? (
        <button
          type="button"
          disabled
          title={`This property's permit is ${chosenPermit}. Add or renew the permit to open the PDF.`}
          className="btn-secondary flex cursor-not-allowed items-center gap-2 opacity-60"
        >
          <FileText size={15} /> Open PDF
        </button>
      ) : (
        <a
          href={saved.pdfUrl}
          target="_blank"
          rel="noreferrer"
          className="btn-secondary flex items-center gap-2"
        >
          <FileText size={15} /> Open PDF
        </a>
      )}
      <button type="button" onClick={onClose} className="btn-primary">
        Done
      </button>
    </>
  ) : (
    <>
      <button type="button" onClick={onClose} className="btn-secondary">
        Cancel
      </button>
      <button
        type="button"
        onClick={save}
        disabled={saving}
        className="btn-primary flex items-center gap-2"
      >
        {saving && <Loader2 size={15} className="animate-spin" />} Save cost
        sheet
      </button>
    </>
  );

  return (
    <Modal
      open
      onClose={onClose}
      title={`Cost sheet — ${lead?.name || "Contact"}`}
      size="max-w-2xl"
      footer={footer}
    >
      {saved ? (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200"
        >
          Cost sheet <b>{saved.number}</b> created.{" "}
          {permitBlocked
            ? `PDF is locked because this property's permit is ${chosenPermit}. Add or renew the permit, then open the PDF.`
            : "PDF link ready."}
        </div>
      ) : (
        <div className="space-y-5">
          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-200"
            >
              {error}
            </p>
          )}

          <div>
            <label className={LABEL}>Project *</label>
            <input
              className="input-field"
              value={project}
              onChange={(e) => setProject(e.target.value)}
              placeholder="Project name"
            />
            {propList.length > 0 && (
              <select
                aria-label="Property"
                className="input-field mt-2"
                value={propertyId}
                onChange={pickProperty}
              >
                <option value="">No property selected</option>
                {propList.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.projectName} — {PERMIT_TEXT[permitStatus(p)]}
                  </option>
                ))}
              </select>
            )}
          </div>

          {(chosenPermit === "missing" || chosenPermit === "expired") && (
            <p
              role="alert"
              className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
            >
              Is property par valid permit nahi hai, quote send block ho sakta
              hai.
            </p>
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div>
              <label className={LABEL}>Unit no</label>
              <input
                className="input-field"
                value={unit.unitNo}
                onChange={setU("unitNo")}
              />
            </div>
            <div>
              <label className={LABEL}>Tower</label>
              <input
                className="input-field"
                value={unit.tower}
                onChange={setU("tower")}
              />
            </div>
            <div>
              <label className={LABEL}>Floor</label>
              <input
                className="input-field"
                value={unit.floor}
                onChange={setU("floor")}
              />
            </div>
            <div>
              <label className={LABEL}>BHK</label>
              <input
                className="input-field"
                value={unit.bhk}
                onChange={setU("bhk")}
              />
            </div>
            <div>
              <label className={LABEL}>Area (sq ft)</label>
              <input
                type="number"
                min="0"
                className="input-field"
                value={unit.areaSqft}
                onChange={setU("areaSqft")}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className={LABEL}>Rate per sq ft (AED)</label>
              <input
                type="number"
                min="0"
                className="input-field"
                value={pricing.ratePerSqft}
                onChange={setP("ratePerSqft")}
              />
            </div>
            <div>
              <label className={LABEL}>Base amount (AED)</label>
              <input
                type="number"
                min="0"
                className="input-field"
                value={pricing.baseAmount}
                onChange={setP("baseAmount")}
                placeholder="If no rate / area"
              />
            </div>
            <div>
              <label className={LABEL}>Discount (AED)</label>
              <input
                type="number"
                min="0"
                className="input-field"
                value={pricing.discount}
                onChange={setP("discount")}
              />
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-ink-100 p-3 dark:border-ink-800">
            <div>
              <label className={LABEL}>Sale type</label>
              <select
                className="input-field"
                value={opt.saleType}
                onChange={setO("saleType")}
              >
                <option value="offplan">Off-plan</option>
                <option value="resale">Resale</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-sm text-ink-700 dark:text-ink-200">
              <input
                type="checkbox"
                checked={opt.developerPaysDld}
                onChange={setO("developerPaysDld")}
              />{" "}
              Developer pays DLD fee
            </label>
            <label className="flex items-center gap-2 text-sm text-ink-700 dark:text-ink-200">
              <input
                type="checkbox"
                checked={opt.developerPaysCommission}
                onChange={setO("developerPaysCommission")}
              />{" "}
              Developer pays commission
            </label>
            <label className="flex items-center gap-2 text-sm text-ink-700 dark:text-ink-200">
              <input
                type="checkbox"
                checked={opt.escrowNote}
                onChange={setO("escrowNote")}
              />{" "}
              Show escrow note on the cost sheet
            </label>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className={LABEL + " !mb-0"}>
                Payment plan milestones
              </label>
              <button
                type="button"
                onClick={() =>
                  setPlan((r) => [...r, { milestone: "", pct: "" }])
                }
                className="flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
              >
                <Plus size={13} /> Add milestone
              </button>
            </div>
            {plan.map((r, i) => (
              <div key={i} className="mb-2 flex items-center gap-2">
                <input
                  className="input-field"
                  placeholder="Milestone (e.g. On booking)"
                  value={r.milestone}
                  onChange={(e) => setRow(i, "milestone", e.target.value)}
                />
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="input-field !w-24"
                  placeholder="%"
                  value={r.pct}
                  onChange={(e) => setRow(i, "pct", e.target.value)}
                />
                <button
                  type="button"
                  aria-label="Remove milestone"
                  onClick={() =>
                    setPlan((rows) => rows.filter((_, idx) => idx !== i))
                  }
                  className="rounded-lg p-2 text-ink-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
            {plan.length > 0 && pctSum !== 100 && (
              <p className="text-xs text-amber-600">
                Total {pctSum}% (should be 100%)
              </p>
            )}
          </div>

          <div>
            <label className={LABEL}>Notes</label>
            <textarea
              rows={2}
              className="input-field"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div
            className="rounded-xl bg-ink-50 p-4 text-sm dark:bg-ink-800/60"
            aria-live="polite"
          >
            <div className="mb-2 flex items-center justify-between">
              <p className="font-semibold text-ink-900 dark:text-white">
                Cost breakup (indicative)
              </p>
              {previewing && (
                <Loader2 size={14} className="animate-spin text-ink-400" />
              )}
            </div>
            {!calc ? (
              <p className="text-xs text-ink-500">
                Enter price details to see the AED breakup.
              </p>
            ) : (
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>Property price</span>
                  <b>{mk.formatMoney(calc.price, "AED")}</b>
                </div>
                {calc.lines.map((l) => (
                  <div
                    key={l.key}
                    className="flex justify-between text-ink-600 dark:text-ink-300"
                  >
                    <span>
                      {l.label}{" "}
                      <span className="text-[11px] text-ink-400">
                        ·{" "}
                        {l.paidBy === "developer"
                          ? "developer pays"
                          : "buyer pays"}
                      </span>
                    </span>
                    <span
                      className={
                        l.paidBy === "developer"
                          ? "line-through opacity-60"
                          : ""
                      }
                    >
                      {mk.formatMoney(l.amount, "AED")}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between border-t border-ink-200 pt-1 dark:border-ink-700">
                  <span>Buyer fees</span>
                  <b>{mk.formatMoney(calc.buyerFeesTotal, "AED")}</b>
                </div>
                <div className="flex justify-between text-base">
                  <span className="font-semibold">Buyer total</span>
                  <b>{mk.formatMoney(calc.grandTotal, "AED")}</b>
                </div>
                {preview.paymentPlan?.length > 0 && (
                  <div className="mt-2 border-t border-ink-200 pt-2 dark:border-ink-700">
                    {preview.paymentPlan.map((p, i) => (
                      <div
                        key={i}
                        className="flex justify-between text-ink-600 dark:text-ink-300"
                      >
                        <span>
                          {p.milestone} ({p.pct}%)
                        </span>
                        <span>{mk.formatMoney(p.amount, "AED")}</span>
                      </div>
                    ))}
                  </div>
                )}
                {preview.ae?.escrowNote && (
                  <p className="mt-2 text-[11px] text-ink-500">
                    {preview.ae.escrowNote}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
      {quotes.length > 0 && (
        <div className="mt-5 border-t border-ink-100 pt-4 dark:border-ink-800">
          <p className="mb-2 text-sm font-semibold text-ink-900 dark:text-white">
            Previous cost sheets
          </p>
          {listMsg.text && (
            <p
              role={listMsg.type === "err" ? "alert" : "status"}
              className={`mb-2 rounded-lg px-3 py-2 text-xs ${listMsg.type === "err" ? "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-200" : "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200"}`}
            >
              {listMsg.text}
            </p>
          )}
          {quotes.map((q) => (
            <div
              key={q._id}
              className="flex flex-wrap items-center justify-between gap-2 py-1.5 text-sm"
            >
              <div className="min-w-0">
                <b>{q.number}</b> · {q.project}
                <span className="ml-1 text-xs text-ink-400">
                  {mk.formatDate(q.createdAt)}
                  {q.sentAt ? " · sent" : ""}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <b>
                  {mk.formatMoney(
                    q.totals?.grandTotal,
                    q.ae?.currency || "AED",
                  )}
                </b>
                <a
                  href={q.pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-brand-600 hover:underline"
                >
                  PDF
                </a>
                <button
                  type="button"
                  onClick={() => sendWa(q)}
                  disabled={sendingId === q._id}
                  className="flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline disabled:opacity-50"
                >
                  {sendingId === q._id ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <Send size={12} />
                  )}{" "}
                  WhatsApp
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}
