// import { useEffect, useMemo, useRef, useState } from "react";
// import { X, Check, Plus, AlertTriangle } from "lucide-react";
// import { propertyApi } from "../../api/propertyApi.js";
// import { uploadApi } from "../../api/uploadApi.js";
// import { orgApi } from "../../api/saasApi.js";
// import { uploadErrorMessage } from "../../lib/uploadError.js";
// import { useMarket } from "../../lib/market.js";
// import { useOrgRole } from "../../store/authStore.js";
// import { InventorySummary, UnitMixEditor } from "./TowerInventory.jsx";
// import ConfigurationCard from "./ConfigurationCard.jsx";
// import {
//   BUILDER_STEPS,
//   AMENITY_PRESETS,
//   AREA_UNITS,
//   CHARGE_BASIS,
//   LEGAL_CATEGORIES,
//   MAINTENANCE_BASIS,
//   NEARBY_GROUPS,
//   PROJECT_STATUSES,
//   PROJECT_TYPES,
//   PROPERTY_TYPES,
//   SPEC_CATEGORIES,
//   TOWER_STATUSES,
//   UNIT_STATUSES,
//   blankConfiguration,
//   blankLegalDoc,
//   blankOtherCharge,
//   blankPaymentPlan,
//   blankPhase,
//   blankSpec,
//   blankTower,
//   blankUnitRecord,
//   builderFormToPayload,
//   initBuilderForm,
//   num,
//   removeLinked,
//   renameLinked,
//   stepOfError,
//   summarizeBuilderForm,
//   uid,
//   validateBuilderStep,
// } from "./builderFormUtils.js";
// import {
//   AddButton,
//   ErrorText,
//   Field,
//   Label,
//   LinkPills,
//   NumField,
//   Pill,
//   RemoveButton,
//   Section,
//   SelectField,
//   TextArea,
//   Toggle,
//   UploadButton,
//   isPdfUrl,
// } from "./builderFormUi.jsx";

// const MAX_FILE_MB = 25;
// const FACINGS = ["Park", "Road", "Outside", "Garden", "Pool"];
// const k = (v) =>
//   String(v || "")
//     .trim()
//     .toLowerCase();

// /* ---------- legacy Floor Rise / View PLC (kept so existing builder data is not lost) ---------- */
// const initCharge = (src, withFacings) => {
//   const base = {
//     enabled: Boolean(src?.enabled),
//     type: src?.type === "percent" ? "percent" : "perSqft",
//     value: src?.value ?? "",
//   };
//   return withFacings
//     ? { ...base, facings: Array.isArray(src?.facings) ? src.facings : [] }
//     : { ...base, fromFloor: src?.fromFloor ?? "" };
// };
// const buildCharge = (c, withFacings) => {
//   if (!c.enabled) return { enabled: false, type: c.type };
//   const out = { enabled: true, type: c.type, value: Number(c.value) };
//   if (withFacings) out.facings = c.facings;
//   else if (c.fromFloor !== "") out.fromFloor = Number(c.fromFloor);
//   return out;
// };

// /** Drop links that point to a tower / phase / configuration that no longer exists. */
// function pruneLinks(f) {
//   const t = new Set(f.towers.map((x) => k(x.name)).filter(Boolean));
//   const p = new Set(f.phases.map((x) => k(x.name)).filter(Boolean));
//   const c = new Set(f.configurations.map((x) => k(x.name)).filter(Boolean));
//   const keep = (list, set) => (list || []).filter((n) => set.has(k(n)));
//   return {
//     ...f,
//     configurations: f.configurations.map((x) => ({
//       ...x,
//       towerNames: keep(x.towerNames, t),
//       phaseNames: keep(x.phaseNames, p),
//     })),
//     towers: f.towers.map((x) => ({
//       ...x,
//       configurationNames: keep(x.configurationNames, c),
//       phaseName: p.has(k(x.phaseName)) ? x.phaseName : "",
//     })),
//     phases: f.phases.map((x) => ({ ...x, towerNames: keep(x.towerNames, t) })),
//     legalDocuments: f.legalDocuments.map((x) => ({
//       ...x,
//       phaseName: p.has(k(x.phaseName)) ? x.phaseName : "",
//     })),
//     units: f.units.map((x) => ({
//       ...x,
//       towerName: t.has(k(x.towerName)) ? x.towerName : "",
//       configurationName: c.has(k(x.configurationName))
//         ? x.configurationName
//         : "",
//     })),
//   };
// }

// /**
//  * 8-step Builder form. Used for:
//  *  - adding / editing a project  (property = saved project or null)
//  *  - reviewing AI-extracted brochure data (initialData + onSubmit = confirm call)
//  */
// export default function BuilderPropertyWizard({
//   property = null,
//   initialData = null,
//   warnings = [],
//   title,
//   submitLabel,
//   onSubmit,
//   onClose,
//   onSaved,
// }) {
//   const mk = useMarket();
//   const isOwner = useOrgRole() === "owner";
//   const isEdit = Boolean(property?._id) && !onSubmit;
//   const currency = mk.currency || "INR";

//   const [form, setForm] = useState(() =>
//     initBuilderForm(property || initialData),
//   );
//   const [floorRise, setFloorRise] = useState(() =>
//     initCharge(property?.floorRise, false),
//   );
//   const [viewPlc, setViewPlc] = useState(() =>
//     initCharge(property?.viewPlc, true),
//   );
//   const [step, setStep] = useState(1);
//   const [errors, setErrors] = useState({});
//   const [showErrors, setShowErrors] = useState(false);
//   const [error, setError] = useState("");
//   const [saving, setSaving] = useState(false);
//   const [busy, setBusy] = useState("");
//   const [team, setTeam] = useState([]);
//   const [openCfg, setOpenCfg] = useState(
//     () =>
//       new Set(
//         initBuilderForm(property || initialData)
//           .configurations.slice(0, 1)
//           .map((c) => c.key),
//       ),
//   );
//   const [customAmenity, setCustomAmenity] = useState("");
//   const bodyRef = useRef(null);
//   const nameAtFocus = useRef("");

//   useEffect(() => {
//     if (!isOwner) return;
//     orgApi
//       .team()
//       .then((r) => setTeam((r.data.items || []).filter((m) => m.isActive)))
//       .catch(() => {});
//   }, [isOwner]);
//   useEffect(() => {
//     bodyRef.current?.scrollTo({ top: 0 });
//   }, [step]);

//   const patch = (p) => setForm((f) => ({ ...f, ...p }));
//   const set = (key) => (e) =>
//     patch({
//       [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
//     });
//   const setIn = (group, key) => (e) =>
//     setForm((f) => ({ ...f, [group]: { ...f[group], [key]: e.target.value } }));
//   const upd = (list, key, p) =>
//     setForm((f) => ({
//       ...f,
//       [list]: f[list].map((x) => (x.key === key ? { ...x, ...p } : x)),
//     }));
//   const del = (list, key) =>
//     setForm((f) => ({ ...f, [list]: f[list].filter((x) => x.key !== key) }));

//   const towerNames = form.towers.map((t) => t.name.trim()).filter(Boolean);
//   const phaseNames = form.phases.map((p) => p.name.trim()).filter(Boolean);
//   const configNames = form.configurations
//     .map((c) => c.name.trim())
//     .filter(Boolean);

//   /* ---------- validation ---------- */
//   const legacyErrors = () => {
//     const e = {};
//     for (const [key, c] of [
//       ["floorRise", floorRise],
//       ["viewPlc", viewPlc],
//     ]) {
//       if (!c.enabled) continue;
//       const v = num(c.value);
//       if (v === null || !(v > 0)) e[key] = "Enter an amount";
//       else if (c.type === "percent" && v > 100)
//         e[key] = "Percent cannot be more than 100";
//     }
//     return e;
//   };
//   const validateAll = () => {
//     const all = { ...legacyErrors() };
//     for (let s = 1; s <= 7; s += 1)
//       Object.assign(all, validateBuilderStep(s, form));
//     return all;
//   };
//   useEffect(() => {
//     if (showErrors) setErrors(validateAll()); /* eslint-disable-next-line */
//   }, [form, floorRise, viewPlc, showErrors]);
//   const stepKey = (key) =>
//     key === "floorRise" || key === "viewPlc" ? 6 : stepOfError(key);
//   const errorSteps = useMemo(
//     () => new Set(Object.keys(errors).map(stepKey)),
//     [errors],
//   );

//   const goNext = () => {
//     setError("");
//     const e = {
//       ...validateBuilderStep(step, form),
//       ...(step === 6 ? legacyErrors() : {}),
//     };
//     if (Object.keys(e).length) {
//       setErrors(e);
//       setShowErrors(true);
//       return;
//     }
//     setStep((s) => Math.min(8, s + 1));
//   };
//   const goTo = (n) => {
//     setError("");
//     if (n <= step) return setStep(n);
//     for (let s = step; s < n && s < 8; s += 1) {
//       const e = {
//         ...validateBuilderStep(s, form),
//         ...(s === 6 ? legacyErrors() : {}),
//       };
//       if (Object.keys(e).length) {
//         setErrors(e);
//         setShowErrors(true);
//         return setStep(s);
//       }
//     }
//     setStep(n);
//   };

//   /* ---------- uploads ---------- */
//   const uploadDocs = async (files, busyKey, onUrls) => {
//     const big = files.find((f) => f.size > MAX_FILE_MB * 1024 * 1024);
//     if (big) return setError(`${big.name} is over ${MAX_FILE_MB} MB.`);
//     const bad = files.find(
//       (f) =>
//         !(
//           f.type.startsWith("image/") ||
//           f.type === "application/pdf" ||
//           /\.pdf$/i.test(f.name)
//         ),
//     );
//     if (bad) return setError(`${bad.name} must be an image or a PDF.`);
//     setError("");
//     setBusy(busyKey);
//     try {
//       const urls = [];
//       for (let i = 0; i < files.length; i += 10) {
//         const res = await propertyApi.uploadFloorPlans(files.slice(i, i + 10));
//         urls.push(...(res.data?.urls || []));
//       }
//       onUrls(urls);
//     } catch (err) {
//       setError(uploadErrorMessage(err, "Upload failed."));
//     } finally {
//       setBusy("");
//     }
//   };
//   const uploadImages = async (files) => {
//     const bad = files.find(
//       (f) => !f.type.startsWith("image/") || f.size > MAX_FILE_MB * 1024 * 1024,
//     );
//     if (bad)
//       return setError(`${bad.name} must be an image under ${MAX_FILE_MB} MB.`);
//     setError("");
//     setBusy("images");
//     try {
//       const urls = [];
//       for (const f of files) {
//         const r = await uploadApi.image(f, "properties/images");
//         if (r.data?.url) urls.push(r.data.url);
//       }
//       setForm((cur) => ({
//         ...cur,
//         images: [...new Set([...cur.images, ...urls])],
//       }));
//     } catch (err) {
//       setError(uploadErrorMessage(err, "Image upload failed."));
//     } finally {
//       setBusy("");
//     }
//   };

//   /* ---------- rename helpers (links follow the name when the user leaves the box) ---------- */
//   const renameOnBlur = (kind, oldName, newName) => {
//     if (oldName !== newName && oldName.trim() && newName.trim())
//       setForm((f) => renameLinked(f, kind, oldName, newName));
//   };

//   /* ---------- submit ---------- */
//   const submit = async () => {
//     setError("");
//     const all = validateAll();
//     if (Object.keys(all).length) {
//       setErrors(all);
//       setShowErrors(true);
//       setStep(stepKey(Object.keys(all)[0]));
//       setError("Please fix the highlighted fields.");
//       return;
//     }
//     setSaving(true);
//     try {
//       const payload = {
//         ...builderFormToPayload(pruneLinks(form), {
//           isEdit,
//           isOwner,
//           isAE: mk.isAE,
//         }),
//         floorRise: buildCharge(floorRise, false),
//         viewPlc: buildCharge(viewPlc, true),
//       };
//       if (onSubmit) await onSubmit(payload);
//       else if (isEdit) await propertyApi.update(property._id, payload);
//       else await propertyApi.create(payload);
//       onSaved?.();
//     } catch (err) {
//       setError(
//         err?.response?.data?.message || err?.message || "Something went wrong",
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   /* ---------- amenities ---------- */
//   const hasAmenity = (a) =>
//     form.amenities.some((x) => x.toLowerCase() === a.toLowerCase());
//   const toggleAmenity = (a) =>
//     patch({
//       amenities: hasAmenity(a)
//         ? form.amenities.filter((x) => x.toLowerCase() !== a.toLowerCase())
//         : [...form.amenities, a],
//     });
//   const addCustomAmenity = () => {
//     const v = customAmenity.trim();
//     if (v && !hasAmenity(v)) patch({ amenities: [...form.amenities, v] });
//     setCustomAmenity("");
//   };

//   const allWarnings = [
//     ...new Set([
//       ...warnings,
//       ...(form.brochureExtraction?.warnings || []).map((w) => w.message),
//     ]),
//   ];
//   const counts = summarizeBuilderForm(form);
//   const heading = title || (isEdit ? "Edit project" : "Add project");

//   /* ================================ render ================================ */
//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
//       <form
//         onSubmit={(e) => {
//           e.preventDefault();
//           if (step === 8) submit();
//           else goNext();
//         }}
//         noValidate
//         className="flex h-[92vh] max-h-[860px] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-ink-900"
//       >
//         {/* header + stepper */}
//         <div className="shrink-0 border-b border-ink-100 px-6 pb-4 pt-5 dark:border-ink-800">
//           <div className="flex items-center justify-between">
//             <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">
//               {heading}
//             </h2>
//             <button
//               type="button"
//               onClick={onClose}
//               aria-label="Close"
//               className="text-ink-400 hover:text-ink-700 dark:hover:text-white"
//             >
//               <X size={20} />
//             </button>
//           </div>
//           <ol className="mt-4 flex items-center overflow-x-auto pb-1">
//             {BUILDER_STEPS.map((label, i) => {
//               const n = i + 1,
//                 done = step > n,
//                 active = step === n,
//                 bad = showErrors && errorSteps.has(n);
//               return (
//                 <li key={label} className="flex shrink-0 items-center">
//                   <button
//                     type="button"
//                     onClick={() => goTo(n)}
//                     className="flex items-center gap-2"
//                   >
//                     <span
//                       className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${bad ? "bg-red-500 text-white" : done ? "bg-emerald-500 text-white" : active ? "bg-brand-500 text-white" : "bg-ink-100 text-ink-500 dark:bg-ink-800"}`}
//                     >
//                       {done && !bad ? <Check size={14} /> : n}
//                     </span>
//                     <span
//                       className={`hidden text-xs font-medium lg:inline ${active ? "text-ink-900 dark:text-white" : "text-ink-400"}`}
//                     >
//                       {label}
//                     </span>
//                   </button>
//                   {n < BUILDER_STEPS.length && (
//                     <span className="mx-2 h-px w-4 bg-ink-200 dark:bg-ink-700 lg:w-6" />
//                   )}
//                 </li>
//               );
//             })}
//           </ol>
//           <p className="mt-2 text-xs text-ink-400 lg:hidden">
//             Step {step}: {BUILDER_STEPS[step - 1]}
//           </p>
//         </div>

//         {/* body */}
//         <div
//           ref={bodyRef}
//           className="flex-1 space-y-5 overflow-y-auto px-6 py-5"
//         >
//           {error && (
//             <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">
//               {error}
//             </p>
//           )}

//           {/* ============ 1. PROJECT ============ */}
//           {step === 1 && (
//             <>
//               {allWarnings.length > 0 && (
//                 <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/20">
//                   <p className="flex items-center gap-2 text-sm font-semibold text-amber-800 dark:text-amber-300">
//                     <AlertTriangle size={16} /> Please check these before saving
//                   </p>
//                   <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-amber-800 dark:text-amber-200">
//                     {allWarnings.map((w) => (
//                       <li key={w}>{w}</li>
//                     ))}
//                   </ul>
//                 </div>
//               )}
//               <Section title="Project details">
//                 <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
//                   <Field
//                     label="Project name *"
//                     value={form.projectName}
//                     onChange={set("projectName")}
//                     error={errors.projectName}
//                   />
//                   <Field
//                     label="Builder / developer name"
//                     value={form.builderName}
//                     onChange={set("builderName")}
//                   />
//                   <SelectField
//                     label="Project type"
//                     value={form.projectType}
//                     onChange={set("projectType")}
//                     placeholder="Select"
//                     options={PROJECT_TYPES}
//                   />
//                   <SelectField
//                     label="Property type"
//                     value={form.propertyType}
//                     onChange={set("propertyType")}
//                     options={
//                       PROPERTY_TYPES.includes(form.propertyType)
//                         ? PROPERTY_TYPES
//                         : [form.propertyType, ...PROPERTY_TYPES]
//                     }
//                   />
//                   <SelectField
//                     label="Project status"
//                     value={form.projectStatus}
//                     onChange={set("projectStatus")}
//                     placeholder="Select"
//                     options={PROJECT_STATUSES}
//                   />
//                   <Field
//                     label="Website"
//                     placeholder="https://"
//                     value={form.website}
//                     onChange={set("website")}
//                     error={errors.website}
//                   />
//                   <Field
//                     label="Launch date"
//                     type="date"
//                     value={form.launchDate}
//                     onChange={set("launchDate")}
//                     error={errors.launchDate}
//                   />
//                   <Field
//                     label="Possession date"
//                     type="date"
//                     value={form.possessionDate}
//                     onChange={set("possessionDate")}
//                     error={errors.possessionDate}
//                   />
//                 </div>
//                 <TextArea
//                   label="Project description"
//                   rows={4}
//                   value={form.description}
//                   onChange={set("description")}
//                 />
//               </Section>

//               <Section title="Location">
//                 <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
//                   <Field
//                     label="Address / locality"
//                     value={form.location}
//                     onChange={set("location")}
//                   />
//                   <Field
//                     label="City"
//                     value={form.city}
//                     onChange={set("city")}
//                   />
//                   <Field
//                     label="State"
//                     value={form.state}
//                     onChange={set("state")}
//                   />
//                   <SelectField
//                     label="Country"
//                     value={form.country}
//                     onChange={set("country")}
//                     placeholder="Select"
//                     options={[
//                       ["IN", "India"],
//                       ["AE", "United Arab Emirates"],
//                     ]}
//                   />
//                   <Field
//                     label="PIN code"
//                     value={form.pinCode}
//                     onChange={set("pinCode")}
//                     error={errors.pinCode}
//                   />
//                   <Field
//                     label="Google Maps link"
//                     placeholder="https://maps.google.com/…"
//                     value={form.mapsLink}
//                     onChange={set("mapsLink")}
//                     error={errors.mapsLink}
//                   />
//                 </div>
//               </Section>

//               <Section title="Project size">
//                 <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
//                   <NumField
//                     label="Total land area"
//                     value={form.landValue}
//                     onChange={set("landValue")}
//                     error={errors.landValue}
//                   />
//                   <SelectField
//                     label="Land unit"
//                     value={form.landUnit}
//                     onChange={set("landUnit")}
//                     options={AREA_UNITS}
//                   />
//                   <NumField
//                     label="Total towers"
//                     value={form.totalTowers}
//                     onChange={set("totalTowers")}
//                     error={errors.totalTowers}
//                   />
//                   <NumField
//                     label="Total floors"
//                     value={form.totalFloors}
//                     onChange={set("totalFloors")}
//                     error={errors.totalFloors}
//                   />
//                   <NumField
//                     label="Total units"
//                     value={form.totalUnits}
//                     onChange={set("totalUnits")}
//                     error={errors.totalUnits}
//                   />
//                 </div>
//               </Section>

//               <Section title="Nearby" hint="Separate places with commas.">
//                 <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
//                   {NEARBY_GROUPS.map(([key, label]) => (
//                     <TextArea
//                       key={key}
//                       rows={2}
//                       label={label}
//                       value={form.nearby[key]}
//                       onChange={setIn("nearby", key)}
//                     />
//                   ))}
//                 </div>
//               </Section>

//               {mk.isAE && (
//                 <Section title="Dubai details">
//                   <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
//                     <Field
//                       label="Developer name"
//                       value={form.developerName}
//                       onChange={set("developerName")}
//                     />
//                     <Field
//                       label="Trakheesi / permit number"
//                       value={form.permitNumber}
//                       onChange={set("permitNumber")}
//                     />
//                     <Field
//                       label="Permit expiry"
//                       type="date"
//                       value={form.permitExpiry}
//                       onChange={set("permitExpiry")}
//                     />
//                     <Field
//                       label="Permit QR link"
//                       value={form.permitQrUrl}
//                       onChange={set("permitQrUrl")}
//                     />
//                     <Field
//                       label="Handover date"
//                       type="date"
//                       value={form.handoverDate}
//                       onChange={set("handoverDate")}
//                     />
//                     <SelectField
//                       label="Ownership"
//                       value={form.isFreehold}
//                       onChange={set("isFreehold")}
//                       placeholder="Not specified"
//                       options={[
//                         ["true", "Freehold"],
//                         ["false", "Leasehold"],
//                       ]}
//                     />
//                     <NumField
//                       label={`Service charge (${currency}/sq.ft)`}
//                       value={form.serviceChargePerSqft}
//                       onChange={set("serviceChargePerSqft")}
//                     />
//                     <Field
//                       label="Escrow account note"
//                       value={form.escrowAccountNote}
//                       onChange={set("escrowAccountNote")}
//                     />
//                   </div>
//                 </Section>
//               )}

//               {isOwner && team.length > 0 && (
//                 <Section
//                   title="Assigned to"
//                   hint="New enquiries for this project go to this team member. You (owner) still see everything."
//                 >
//                   <SelectField
//                     value={form.assignedTo}
//                     onChange={set("assignedTo")}
//                     placeholder="Nobody (normal routing)"
//                     options={team.map((m) => [m.id, m.name])}
//                   />
//                 </Section>
//               )}
//               <div className="flex items-center justify-between rounded-xl border border-ink-100 px-4 py-3 dark:border-ink-800">
//                 <div>
//                   <p className="text-sm font-medium text-ink-800 dark:text-ink-100">
//                     Active listing
//                   </p>
//                   <p className="text-xs text-ink-400">
//                     Inactive projects are hidden from AI suggestions.
//                   </p>
//                 </div>
//                 <Toggle
//                   checked={form.isActive}
//                   onChange={(v) => patch({ isActive: v })}
//                 />
//               </div>
//             </>
//           )}

//           {/* ============ 2. CONFIGURATIONS ============ */}
//           {step === 2 && (
//             <>
//               <p className="text-sm text-ink-500 dark:text-ink-400">
//                 Add every apartment type (Type A, Type B …). Each one keeps its
//                 own rooms, areas, price and floor plan.
//               </p>
//               {form.configurations.length === 0 && (
//                 <p className="rounded-xl border border-dashed border-ink-300 px-4 py-8 text-center text-sm text-ink-400 dark:border-ink-700">
//                   No configurations yet. Add the first one below.
//                 </p>
//               )}
//               {form.configurations.map((c, i) => (
//                 <ConfigurationCard
//                   key={c.key}
//                   config={c}
//                   index={i}
//                   errors={errors}
//                   currency={currency}
//                   open={openCfg.has(c.key)}
//                   onToggle={() =>
//                     setOpenCfg((s) => {
//                       const n = new Set(s);
//                       n.has(c.key) ? n.delete(c.key) : n.add(c.key);
//                       return n;
//                     })
//                   }
//                   onChange={(p) => upd("configurations", c.key, p)}
//                   onRename={(o, n) => renameOnBlur("configuration", o, n)}
//                   onRemove={() => {
//                     setForm((f) => removeLinked(f, "configuration", c.name));
//                     del("configurations", c.key);
//                   }}
//                   onDuplicate={() => {
//                     const copy = {
//                       ...c,
//                       key: uid(),
//                       _id: undefined,
//                       source: null,
//                       name: `${c.name} (copy)`,
//                       rooms: c.rooms.map((r) => ({ ...r, key: uid() })),
//                       otherAreas: c.otherAreas.map((o) => ({
//                         ...o,
//                         key: uid(),
//                       })),
//                       otherCharges: c.otherCharges.map((o) => ({
//                         ...o,
//                         key: uid(),
//                       })),
//                     };
//                     setForm((f) => ({
//                       ...f,
//                       configurations: [
//                         ...f.configurations.slice(0, i + 1),
//                         copy,
//                         ...f.configurations.slice(i + 1),
//                       ],
//                     }));
//                     setOpenCfg((s) => new Set(s).add(copy.key));
//                   }}
//                   towerOptions={towerNames}
//                   phaseOptions={phaseNames}
//                   uploading={busy === `cfg-${c.key}`}
//                   onUploadFloorPlans={(files) =>
//                     uploadDocs(files, `cfg-${c.key}`, (urls) =>
//                       setForm((cur) => ({
//                         ...cur,
//                         configurations: cur.configurations.map((x) =>
//                           x.key === c.key
//                             ? {
//                                 ...x,
//                                 floorPlanUrls: [
//                                   ...new Set([...x.floorPlanUrls, ...urls]),
//                                 ],
//                               }
//                             : x,
//                         ),
//                       })),
//                     )
//                   }
//                 />
//               ))}
//               <AddButton
//                 onClick={() => {
//                   const c = blankConfiguration();
//                   patch({ configurations: [...form.configurations, c] });
//                   setOpenCfg((s) => new Set(s).add(c.key));
//                 }}
//               >
//                 Add configuration
//               </AddButton>
//             </>
//           )}

//           {/* ============ 3. TOWERS & INVENTORY ============ */}
//           {step === 3 && (
//             <>
//               <p className="text-sm text-ink-500 dark:text-ink-400">
//                 Add every tower / block. Flat counts (inventory) are optional.
//               </p>
//               <InventorySummary towers={form.towers} />
//               {form.towers.length === 0 && (
//                 <p className="rounded-xl border border-dashed border-ink-300 px-4 py-6 text-center text-sm text-ink-400 dark:border-ink-700">
//                   No towers yet.
//                 </p>
//               )}
//               {form.towers.map((t, i) => (
//                 <div
//                   key={t.key}
//                   className="space-y-4 rounded-xl border border-ink-200 p-4 dark:border-ink-700"
//                 >
//                   <div className="flex items-center justify-between">
//                     <h4 className="text-sm font-semibold text-ink-800 dark:text-white">
//                       Tower {i + 1}
//                     </h4>
//                     <RemoveButton
//                       label="Remove tower"
//                       onClick={() => {
//                         setForm((f) => removeLinked(f, "tower", t.name));
//                         del("towers", t.key);
//                       }}
//                     />
//                   </div>
//                   <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
//                     <Field
//                       label="Tower name *"
//                       value={t.name}
//                       error={errors[`towers.${i}.name`]}
//                       onFocus={() => (nameAtFocus.current = t.name)}
//                       onChange={(e) =>
//                         upd("towers", t.key, { name: e.target.value })
//                       }
//                       onBlur={() =>
//                         renameOnBlur("tower", nameAtFocus.current, t.name)
//                       }
//                     />
//                     <Field
//                       label="Tower number / code"
//                       value={t.number}
//                       onChange={(e) =>
//                         upd("towers", t.key, { number: e.target.value })
//                       }
//                     />
//                     <NumField
//                       label="Total floors"
//                       value={t.totalFloors}
//                       error={errors[`towers.${i}.totalFloors`]}
//                       onChange={(e) =>
//                         upd("towers", t.key, { totalFloors: e.target.value })
//                       }
//                     />
//                     <SelectField
//                       label="Status"
//                       value={t.status}
//                       placeholder="Select"
//                       options={TOWER_STATUSES}
//                       onChange={(e) =>
//                         upd("towers", t.key, { status: e.target.value })
//                       }
//                     />
//                     {phaseNames.length > 0 && (
//                       <SelectField
//                         label="Phase"
//                         value={t.phaseName}
//                         placeholder="Not set"
//                         options={phaseNames}
//                         error={errors[`towers.${i}.phaseName`]}
//                         onChange={(e) =>
//                           upd("towers", t.key, { phaseName: e.target.value })
//                         }
//                       />
//                     )}
//                   </div>
//                   <LinkPills
//                     label="Configurations in this tower"
//                     options={configNames}
//                     selected={t.configurationNames}
//                     onChange={(v) =>
//                       upd("towers", t.key, { configurationNames: v })
//                     }
//                     emptyText="Add configurations in step 2 to link them."
//                   />
//                   <TextArea
//                     rows={2}
//                     label="Tower-specific amenities (comma separated)"
//                     value={t.amenitiesText}
//                     onChange={(e) =>
//                       upd("towers", t.key, { amenitiesText: e.target.value })
//                     }
//                   />
//                   <details className="rounded-lg border border-ink-100 px-3 py-2 dark:border-ink-800">
//                     <summary className="cursor-pointer text-xs font-semibold text-ink-600 dark:text-ink-300">
//                       Flat counts / inventory (optional)
//                       {t.unitMix.length ? ` · ${t.unitMix.length} type(s)` : ""}
//                     </summary>
//                     <div className="mt-3">
//                       <UnitMixEditor
//                         tower={t}
//                         errors={errors}
//                         onChange={(p) => upd("towers", t.key, p)}
//                       />
//                     </div>
//                   </details>
//                 </div>
//               ))}
//               <AddButton
//                 onClick={() =>
//                   patch({ towers: [...form.towers, blankTower()] })
//                 }
//               >
//                 Add tower
//               </AddButton>

//               <Section
//                 title="Individual units (optional)"
//                 hint="Only if you track flat by flat. Totals above stay separate."
//                 action={
//                   <AddButton
//                     onClick={() =>
//                       patch({ units: [...form.units, blankUnitRecord()] })
//                     }
//                   >
//                     Add unit
//                   </AddButton>
//                 }
//               >
//                 {form.units.length === 0 && (
//                   <p className="text-xs text-ink-400">
//                     No individual units added.
//                   </p>
//                 )}
//                 {form.units.map((u, i) => (
//                   <div
//                     key={u.key}
//                     className="space-y-2 rounded-lg border border-ink-100 p-3 dark:border-ink-800"
//                   >
//                     <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
//                       <Field
//                         label="Unit no. *"
//                         value={u.unitNumber}
//                         error={errors[`units.${i}.unitNumber`]}
//                         onChange={(e) =>
//                           upd("units", u.key, { unitNumber: e.target.value })
//                         }
//                       />
//                       <SelectField
//                         label="Tower"
//                         value={u.towerName}
//                         placeholder="—"
//                         options={towerNames}
//                         error={errors[`units.${i}.towerName`]}
//                         onChange={(e) =>
//                           upd("units", u.key, { towerName: e.target.value })
//                         }
//                       />
//                       <NumField
//                         label="Floor"
//                         value={u.floorNumber}
//                         error={errors[`units.${i}.floorNumber`]}
//                         onChange={(e) =>
//                           upd("units", u.key, { floorNumber: e.target.value })
//                         }
//                       />
//                       <SelectField
//                         label="Configuration"
//                         value={u.configurationName}
//                         placeholder="—"
//                         options={configNames}
//                         error={errors[`units.${i}.configurationName`]}
//                         onChange={(e) =>
//                           upd("units", u.key, {
//                             configurationName: e.target.value,
//                           })
//                         }
//                       />
//                       <NumField
//                         label="Area"
//                         value={u.area}
//                         error={errors[`units.${i}.area`]}
//                         onChange={(e) =>
//                           upd("units", u.key, { area: e.target.value })
//                         }
//                       />
//                       <NumField
//                         label="Carpet"
//                         value={u.carpetArea}
//                         error={errors[`units.${i}.carpetArea`]}
//                         onChange={(e) =>
//                           upd("units", u.key, { carpetArea: e.target.value })
//                         }
//                       />
//                       <NumField
//                         label="Balcony"
//                         value={u.balconyArea}
//                         error={errors[`units.${i}.balconyArea`]}
//                         onChange={(e) =>
//                           upd("units", u.key, { balconyArea: e.target.value })
//                         }
//                       />
//                       <NumField
//                         label={`Price (${currency})`}
//                         value={u.price}
//                         error={errors[`units.${i}.price`]}
//                         onChange={(e) =>
//                           upd("units", u.key, { price: e.target.value })
//                         }
//                       />
//                       <Field
//                         label="Facing / view"
//                         value={u.facing}
//                         onChange={(e) =>
//                           upd("units", u.key, { facing: e.target.value })
//                         }
//                       />
//                       <SelectField
//                         label="Status"
//                         value={u.status}
//                         options={UNIT_STATUSES}
//                         onChange={(e) =>
//                           upd("units", u.key, { status: e.target.value })
//                         }
//                       />
//                       <Field
//                         label="Parking"
//                         value={u.parking}
//                         onChange={(e) =>
//                           upd("units", u.key, { parking: e.target.value })
//                         }
//                       />
//                       <div className="flex items-end justify-end">
//                         <RemoveButton
//                           label="Remove unit"
//                           onClick={() => del("units", u.key)}
//                         />
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </Section>
//             </>
//           )}

//           {/* ============ 4. AMENITIES & SPECS ============ */}
//           {step === 4 && (
//             <>
//               <Section title="Project amenities">
//                 <div className="flex flex-wrap gap-2">
//                   {AMENITY_PRESETS.map((a) => (
//                     <Pill
//                       key={a}
//                       active={hasAmenity(a)}
//                       onClick={() => toggleAmenity(a)}
//                     >
//                       {a}
//                     </Pill>
//                   ))}
//                   {form.amenities
//                     .filter(
//                       (a) =>
//                         !AMENITY_PRESETS.some(
//                           (p) => p.toLowerCase() === a.toLowerCase(),
//                         ),
//                     )
//                     .map((a) => (
//                       <Pill key={a} active onClick={() => toggleAmenity(a)}>
//                         {a} ×
//                       </Pill>
//                     ))}
//                 </div>
//                 <div className="flex gap-2">
//                   <input
//                     className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
//                     placeholder="Add another amenity"
//                     value={customAmenity}
//                     aria-label="Custom amenity"
//                     onChange={(e) => setCustomAmenity(e.target.value)}
//                     onKeyDown={(e) => {
//                       if (e.key === "Enter") {
//                         e.preventDefault();
//                         addCustomAmenity();
//                       }
//                     }}
//                   />
//                   <button
//                     type="button"
//                     onClick={addCustomAmenity}
//                     className="shrink-0 rounded-lg border border-ink-200 px-3 text-sm font-medium dark:border-ink-700 dark:text-white"
//                   >
//                     Add
//                   </button>
//                 </div>
//                 <label className="flex items-center gap-2 text-sm text-ink-700 dark:text-ink-200">
//                   <input
//                     type="checkbox"
//                     checked={form.parking}
//                     onChange={set("parking")}
//                     className="accent-emerald-500"
//                   />{" "}
//                   Parking available
//                 </label>
//               </Section>
//               <Section
//                 title="Construction specifications"
//                 hint="Fill only what you have. Add your own lines if needed."
//                 action={
//                   <AddButton
//                     onClick={() =>
//                       patch({
//                         specifications: [
//                           ...form.specifications,
//                           blankSpec("Structure"),
//                         ],
//                       })
//                     }
//                   >
//                     Add line
//                   </AddButton>
//                 }
//               >
//                 {form.specifications.length === 0 && (
//                   <p className="text-xs text-ink-400">
//                     No specifications added.
//                   </p>
//                 )}
//                 {form.specifications.map((x, i) => (
//                   <div
//                     key={x.key}
//                     className="grid grid-cols-1 items-start gap-2 sm:grid-cols-[11rem_1fr_1.5fr_auto]"
//                   >
//                     <SelectField
//                       value={x.category}
//                       options={
//                         SPEC_CATEGORIES.includes(x.category) || !x.category
//                           ? SPEC_CATEGORIES
//                           : [x.category, ...SPEC_CATEGORIES]
//                       }
//                       placeholder="Category"
//                       error={errors[`specifications.${i}.category`]}
//                       onChange={(e) =>
//                         upd("specifications", x.key, {
//                           category: e.target.value,
//                         })
//                       }
//                     />
//                     <Field
//                       placeholder="Item (e.g. Living room)"
//                       value={x.label}
//                       onChange={(e) =>
//                         upd("specifications", x.key, { label: e.target.value })
//                       }
//                     />
//                     <Field
//                       placeholder="Details (e.g. Vitrified tiles)"
//                       value={x.value}
//                       onChange={(e) =>
//                         upd("specifications", x.key, { value: e.target.value })
//                       }
//                     />
//                     <RemoveButton
//                       onClick={() => del("specifications", x.key)}
//                     />
//                   </div>
//                 ))}
//               </Section>
//             </>
//           )}

//           {/* ============ 5. LEGAL & RERA ============ */}
//           {step === 5 && (
//             <>
//               <Section
//                 title="Project registration"
//                 hint="If each phase has its own RERA number, add the phases below."
//               >
//                 <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
//                   <Field
//                     label="RERA registration number"
//                     value={form.reraNumber}
//                     onChange={set("reraNumber")}
//                     hint="Leave blank to fill from the phases."
//                   />
//                   <Field
//                     label="RERA authority"
//                     placeholder="e.g. HRERA Gurugram"
//                     value={form.reraAuthority}
//                     onChange={set("reraAuthority")}
//                   />
//                   <Field
//                     label="RERA website"
//                     placeholder="https://"
//                     value={form.reraWebsite}
//                     onChange={set("reraWebsite")}
//                     error={errors.reraWebsite}
//                   />
//                 </div>
//               </Section>
//               <Section
//                 title="Phases"
//                 action={
//                   <AddButton
//                     onClick={() =>
//                       patch({ phases: [...form.phases, blankPhase()] })
//                     }
//                   >
//                     Add phase
//                   </AddButton>
//                 }
//               >
//                 {form.phases.length === 0 && (
//                   <p className="text-xs text-ink-400">No phases added.</p>
//                 )}
//                 {form.phases.map((p, i) => (
//                   <div
//                     key={p.key}
//                     className="space-y-3 rounded-lg border border-ink-100 p-3 dark:border-ink-800"
//                   >
//                     <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
//                       <Field
//                         label="Phase name *"
//                         placeholder="e.g. Phase 1"
//                         value={p.name}
//                         error={errors[`phases.${i}.name`]}
//                         onFocus={() => (nameAtFocus.current = p.name)}
//                         onChange={(e) =>
//                           upd("phases", p.key, { name: e.target.value })
//                         }
//                         onBlur={() =>
//                           renameOnBlur("phase", nameAtFocus.current, p.name)
//                         }
//                       />
//                       <Field
//                         label="Phase RERA number"
//                         value={p.reraNumber}
//                         onChange={(e) =>
//                           upd("phases", p.key, { reraNumber: e.target.value })
//                         }
//                       />
//                       <Field
//                         label="Authority"
//                         value={p.reraAuthority}
//                         onChange={(e) =>
//                           upd("phases", p.key, {
//                             reraAuthority: e.target.value,
//                           })
//                         }
//                       />
//                       <Field
//                         label="RERA website"
//                         value={p.reraWebsite}
//                         error={errors[`phases.${i}.reraWebsite`]}
//                         onChange={(e) =>
//                           upd("phases", p.key, { reraWebsite: e.target.value })
//                         }
//                       />
//                       <Field
//                         label="Registration date"
//                         type="date"
//                         value={p.registrationDate}
//                         error={errors[`phases.${i}.registrationDate`]}
//                         onChange={(e) =>
//                           upd("phases", p.key, {
//                             registrationDate: e.target.value,
//                           })
//                         }
//                       />
//                       <Field
//                         label="Proposed completion"
//                         type="date"
//                         value={p.proposedCompletionDate}
//                         error={errors[`phases.${i}.proposedCompletionDate`]}
//                         onChange={(e) =>
//                           upd("phases", p.key, {
//                             proposedCompletionDate: e.target.value,
//                           })
//                         }
//                       />
//                       <SelectField
//                         label="Status"
//                         value={p.status}
//                         placeholder="Select"
//                         options={TOWER_STATUSES}
//                         onChange={(e) =>
//                           upd("phases", p.key, { status: e.target.value })
//                         }
//                       />
//                     </div>
//                     <LinkPills
//                       label="Towers in this phase"
//                       options={towerNames}
//                       selected={p.towerNames}
//                       onChange={(v) => upd("phases", p.key, { towerNames: v })}
//                       emptyText="Add towers in step 3 to link them."
//                     />
//                     <div className="flex justify-end">
//                       <RemoveButton
//                         label="Remove phase"
//                         onClick={() => {
//                           setForm((f) => removeLinked(f, "phase", p.name));
//                           del("phases", p.key);
//                         }}
//                       />
//                     </div>
//                   </div>
//                 ))}
//               </Section>
//               <Section
//                 title="Legal, approval and permit documents"
//                 action={
//                   <AddButton
//                     onClick={() =>
//                       patch({
//                         legalDocuments: [
//                           ...form.legalDocuments,
//                           blankLegalDoc(),
//                         ],
//                       })
//                     }
//                   >
//                     Add document
//                   </AddButton>
//                 }
//               >
//                 {form.legalDocuments.length === 0 && (
//                   <p className="text-xs text-ink-400">No documents added.</p>
//                 )}
//                 {form.legalDocuments.map((d, i) => (
//                   <div
//                     key={d.key}
//                     className="space-y-3 rounded-lg border border-ink-100 p-3 dark:border-ink-800"
//                   >
//                     <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
//                       <SelectField
//                         label="Type"
//                         value={d.category}
//                         options={LEGAL_CATEGORIES}
//                         onChange={(e) =>
//                           upd("legalDocuments", d.key, {
//                             category: e.target.value,
//                           })
//                         }
//                       />
//                       <Field
//                         label="Document name *"
//                         value={d.name}
//                         error={errors[`legalDocuments.${i}.name`]}
//                         onChange={(e) =>
//                           upd("legalDocuments", d.key, { name: e.target.value })
//                         }
//                       />
//                       <Field
//                         label="Number"
//                         value={d.number}
//                         onChange={(e) =>
//                           upd("legalDocuments", d.key, {
//                             number: e.target.value,
//                           })
//                         }
//                       />
//                       <Field
//                         label="Issued by"
//                         value={d.issuedBy}
//                         onChange={(e) =>
//                           upd("legalDocuments", d.key, {
//                             issuedBy: e.target.value,
//                           })
//                         }
//                       />
//                       <Field
//                         label="Issued on"
//                         type="date"
//                         value={d.issuedDate}
//                         error={errors[`legalDocuments.${i}.issuedDate`]}
//                         onChange={(e) =>
//                           upd("legalDocuments", d.key, {
//                             issuedDate: e.target.value,
//                           })
//                         }
//                       />
//                       <Field
//                         label="Valid until"
//                         type="date"
//                         value={d.expiryDate}
//                         error={errors[`legalDocuments.${i}.expiryDate`]}
//                         onChange={(e) =>
//                           upd("legalDocuments", d.key, {
//                             expiryDate: e.target.value,
//                           })
//                         }
//                       />
//                       {phaseNames.length > 0 && (
//                         <SelectField
//                           label="Phase"
//                           value={d.phaseName}
//                           placeholder="Whole project"
//                           options={phaseNames}
//                           onChange={(e) =>
//                             upd("legalDocuments", d.key, {
//                               phaseName: e.target.value,
//                             })
//                           }
//                         />
//                       )}
//                     </div>
//                     <div className="flex flex-wrap items-end gap-3">
//                       <div className="min-w-[14rem] flex-1">
//                         <Field
//                           label="Document link"
//                           placeholder="https://"
//                           value={d.url}
//                           error={errors[`legalDocuments.${i}.url`]}
//                           onChange={(e) =>
//                             upd("legalDocuments", d.key, {
//                               url: e.target.value,
//                             })
//                           }
//                         />
//                       </div>
//                       <UploadButton
//                         label="Upload file"
//                         accept="image/*,application/pdf"
//                         multiple={false}
//                         busy={busy === `doc-${d.key}`}
//                         onFiles={(files) =>
//                           uploadDocs(
//                             files,
//                             `doc-${d.key}`,
//                             (urls) =>
//                               urls[0] &&
//                               upd("legalDocuments", d.key, { url: urls[0] }),
//                           )
//                         }
//                       />
//                       <RemoveButton
//                         label="Remove document"
//                         onClick={() => del("legalDocuments", d.key)}
//                       />
//                     </div>
//                   </div>
//                 ))}
//               </Section>
//             </>
//           )}

//           {/* ============ 6. PRICING ============ */}
//           {step === 6 && (
//             <>
//               <Section
//                 title={`Project price range (${currency})`}
//                 hint="Leave blank to calculate it from your configurations."
//               >
//                 <div className="grid grid-cols-2 gap-3">
//                   <NumField
//                     label="Minimum price"
//                     value={form.budgetMin}
//                     onChange={set("budgetMin")}
//                     error={errors.budgetMin}
//                   />
//                   <NumField
//                     label="Maximum price"
//                     value={form.budgetMax}
//                     onChange={set("budgetMax")}
//                     error={errors.budgetMax}
//                   />
//                 </div>
//               </Section>
//               <Section title="Charges">
//                 <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
//                   {[
//                     ["basePrice", "Base price"],
//                     ["ratePerSqft", "Rate / sq. ft."],
//                     ["plc", "PLC"],
//                     ["clubCharges", "Club charges"],
//                     ["parkingCharges", "Parking charges"],
//                     ["maintenanceCharges", "Maintenance"],
//                     ["registrationCharges", "Registration"],
//                     ["gstPercent", "GST / taxes (%)"],
//                   ].map(([key, label]) => (
//                     <NumField
//                       key={key}
//                       label={label}
//                       value={form.charges[key]}
//                       error={errors[`charges.${key}`]}
//                       onChange={setIn("charges", key)}
//                     />
//                   ))}
//                   <SelectField
//                     label="Maintenance basis"
//                     value={form.charges.maintenanceBasis}
//                     options={MAINTENANCE_BASIS}
//                     onChange={setIn("charges", "maintenanceBasis")}
//                   />
//                 </div>
//                 {form.charges.otherCharges.map((o, j) => (
//                   <div
//                     key={o.key}
//                     className="grid grid-cols-2 items-start gap-2 sm:grid-cols-[1fr_8rem_9rem_auto]"
//                   >
//                     <Field
//                       placeholder="Charge name"
//                       value={o.label}
//                       onChange={(e) =>
//                         setForm((f) => ({
//                           ...f,
//                           charges: {
//                             ...f.charges,
//                             otherCharges: f.charges.otherCharges.map((x) =>
//                               x.key === o.key
//                                 ? { ...x, label: e.target.value }
//                                 : x,
//                             ),
//                           },
//                         }))
//                       }
//                     />
//                     <NumField
//                       placeholder="Amount"
//                       value={o.amount}
//                       error={errors[`charges.otherCharges.${j}`]}
//                       onChange={(e) =>
//                         setForm((f) => ({
//                           ...f,
//                           charges: {
//                             ...f.charges,
//                             otherCharges: f.charges.otherCharges.map((x) =>
//                               x.key === o.key
//                                 ? { ...x, amount: e.target.value }
//                                 : x,
//                             ),
//                           },
//                         }))
//                       }
//                     />
//                     <SelectField
//                       value={o.basis}
//                       options={CHARGE_BASIS}
//                       onChange={(e) =>
//                         setForm((f) => ({
//                           ...f,
//                           charges: {
//                             ...f.charges,
//                             otherCharges: f.charges.otherCharges.map((x) =>
//                               x.key === o.key
//                                 ? { ...x, basis: e.target.value }
//                                 : x,
//                             ),
//                           },
//                         }))
//                       }
//                     />
//                     <RemoveButton
//                       onClick={() =>
//                         setForm((f) => ({
//                           ...f,
//                           charges: {
//                             ...f.charges,
//                             otherCharges: f.charges.otherCharges.filter(
//                               (x) => x.key !== o.key,
//                             ),
//                           },
//                         }))
//                       }
//                     />
//                   </div>
//                 ))}
//                 <AddButton
//                   onClick={() =>
//                     setForm((f) => ({
//                       ...f,
//                       charges: {
//                         ...f.charges,
//                         otherCharges: [
//                           ...f.charges.otherCharges,
//                           blankOtherCharge(),
//                         ],
//                       },
//                     }))
//                   }
//                 >
//                   Add other charge
//                 </AddButton>
//                 <TextArea
//                   rows={2}
//                   label="Price notes"
//                   value={form.charges.notes}
//                   onChange={setIn("charges", "notes")}
//                 />
//               </Section>
//               <Section
//                 title="Payment plans"
//                 action={
//                   <AddButton
//                     onClick={() =>
//                       setForm((f) => ({
//                         ...f,
//                         charges: {
//                           ...f.charges,
//                           paymentPlans: [
//                             ...f.charges.paymentPlans,
//                             blankPaymentPlan(),
//                           ],
//                         },
//                       }))
//                     }
//                   >
//                     Add plan
//                   </AddButton>
//                 }
//               >
//                 {form.charges.paymentPlans.length === 0 && (
//                   <p className="text-xs text-ink-400">
//                     No payment plans added.
//                   </p>
//                 )}
//                 {form.charges.paymentPlans.map((pl, i) => {
//                   const setPlan = (p) =>
//                     setForm((f) => ({
//                       ...f,
//                       charges: {
//                         ...f.charges,
//                         paymentPlans: f.charges.paymentPlans.map((x) =>
//                           x.key === pl.key ? { ...x, ...p } : x,
//                         ),
//                       },
//                     }));
//                   return (
//                     <div
//                       key={pl.key}
//                       className="space-y-2 rounded-lg border border-ink-100 p-3 dark:border-ink-800"
//                     >
//                       <div className="flex items-start gap-2">
//                         <div className="flex-1">
//                           <Field
//                             placeholder="Plan name (e.g. Construction linked)"
//                             value={pl.name}
//                             onChange={(e) => setPlan({ name: e.target.value })}
//                           />
//                         </div>
//                         <RemoveButton
//                           onClick={() =>
//                             setForm((f) => ({
//                               ...f,
//                               charges: {
//                                 ...f.charges,
//                                 paymentPlans: f.charges.paymentPlans.filter(
//                                   (x) => x.key !== pl.key,
//                                 ),
//                               },
//                             }))
//                           }
//                         />
//                       </div>
//                       {pl.milestones.map((m, j) => (
//                         <div key={m.key} className="flex items-start gap-2">
//                           <Field
//                             placeholder="Milestone (e.g. On booking)"
//                             value={m.label}
//                             onChange={(e) =>
//                               setPlan({
//                                 milestones: pl.milestones.map((x) =>
//                                   x.key === m.key
//                                     ? { ...x, label: e.target.value }
//                                     : x,
//                                 ),
//                               })
//                             }
//                           />
//                           <div className="w-28">
//                             <NumField
//                               placeholder="%"
//                               value={m.percent}
//                               error={
//                                 errors[
//                                   `charges.paymentPlans.${i}.milestones.${j}`
//                                 ]
//                               }
//                               onChange={(e) =>
//                                 setPlan({
//                                   milestones: pl.milestones.map((x) =>
//                                     x.key === m.key
//                                       ? { ...x, percent: e.target.value }
//                                       : x,
//                                   ),
//                                 })
//                               }
//                             />
//                           </div>
//                           <RemoveButton
//                             onClick={() =>
//                               setPlan({
//                                 milestones: pl.milestones.filter(
//                                   (x) => x.key !== m.key,
//                                 ),
//                               })
//                             }
//                           />
//                         </div>
//                       ))}
//                       <ErrorText>
//                         {errors[`charges.paymentPlans.${i}.total`]}
//                       </ErrorText>
//                       <AddButton
//                         onClick={() =>
//                           setPlan({
//                             milestones: [
//                               ...pl.milestones,
//                               { key: uid(), label: "", percent: "" },
//                             ],
//                           })
//                         }
//                       >
//                         Add milestone
//                       </AddButton>
//                     </div>
//                   );
//                 })}
//               </Section>
//               <Section
//                 title="Project-wide extra charges"
//                 hint="Applied on top of the price when quoting."
//               >
//                 {[
//                   [
//                     "floorRise",
//                     "Floor rise / top floor charge",
//                     floorRise,
//                     setFloorRise,
//                     false,
//                   ],
//                   [
//                     "viewPlc",
//                     "Outside / park / road facing PLC",
//                     viewPlc,
//                     setViewPlc,
//                     true,
//                   ],
//                 ].map(([key, label, st, setSt, withFacings]) => (
//                   <div
//                     key={key}
//                     className="rounded-lg border border-ink-100 p-3 dark:border-ink-800"
//                   >
//                     <div className="flex items-center justify-between">
//                       <p className="text-sm font-medium text-ink-800 dark:text-white">
//                         {label}
//                       </p>
//                       <Toggle
//                         checked={st.enabled}
//                         onChange={(v) => setSt((s) => ({ ...s, enabled: v }))}
//                       />
//                     </div>
//                     {st.enabled && (
//                       <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
//                         <SelectField
//                           label="Charge type"
//                           value={st.type}
//                           options={[
//                             ["perSqft", `${currency} per sq.ft`],
//                             ["percent", "% of base price"],
//                           ]}
//                           onChange={(e) =>
//                             setSt((s) => ({ ...s, type: e.target.value }))
//                           }
//                         />
//                         <NumField
//                           label={
//                             st.type === "percent"
//                               ? "Percent (%)"
//                               : `Amount (${currency}/sq.ft)`
//                           }
//                           value={st.value}
//                           error={errors[key]}
//                           onChange={(e) =>
//                             setSt((s) => ({ ...s, value: e.target.value }))
//                           }
//                         />
//                         {!withFacings && (
//                           <NumField
//                             label="Applies from floor"
//                             value={st.fromFloor}
//                             onChange={(e) =>
//                               setSt((s) => ({
//                                 ...s,
//                                 fromFloor: e.target.value,
//                               }))
//                             }
//                           />
//                         )}
//                         {withFacings && (
//                           <div className="sm:col-span-3">
//                             <Label>Applies to facing</Label>
//                             <div className="flex flex-wrap gap-2">
//                               {FACINGS.map((fc) => (
//                                 <Pill
//                                   key={fc}
//                                   active={st.facings.includes(fc)}
//                                   onClick={() =>
//                                     setSt((s) => ({
//                                       ...s,
//                                       facings: s.facings.includes(fc)
//                                         ? s.facings.filter((x) => x !== fc)
//                                         : [...s.facings, fc],
//                                     }))
//                                   }
//                                 >
//                                   {fc}
//                                 </Pill>
//                               ))}
//                             </div>
//                           </div>
//                         )}
//                       </div>
//                     )}
//                   </div>
//                 ))}
//               </Section>
//             </>
//           )}

//           {/* ============ 7. DOCUMENTS & MEDIA ============ */}
//           {step === 7 && (
//             <>
//               <Section title="Project images">
//                 <UploadButton
//                   label="Upload images"
//                   accept="image/*"
//                   busy={busy === "images"}
//                   onFiles={uploadImages}
//                 />
//                 {form.images.length > 0 && (
//                   <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
//                     {form.images.map((u, i) => (
//                       <div key={u} className="relative">
//                         <img
//                           src={u}
//                           alt="Project"
//                           className="h-20 w-full rounded-lg border border-ink-100 object-cover dark:border-ink-700"
//                         />
//                         <button
//                           type="button"
//                           aria-label="Remove image"
//                           onClick={() =>
//                             patch({
//                               images: form.images.filter((x) => x !== u),
//                             })
//                           }
//                           className="absolute right-1 top-1 rounded-full bg-white/90 px-1.5 py-0.5 text-xs text-red-600 shadow"
//                         >
//                           ×
//                         </button>
//                         <ErrorText>{errors[`images.${i}`]}</ErrorText>
//                       </div>
//                     ))}
//                   </div>
//                 )}
//               </Section>
//               <Section title="Master plan">
//                 <div className="flex flex-wrap items-end gap-3">
//                   <div className="min-w-[14rem] flex-1">
//                     <Field
//                       label="Master plan link"
//                       placeholder="https://"
//                       value={form.masterPlanUrl}
//                       onChange={set("masterPlanUrl")}
//                       error={errors.masterPlanUrl}
//                     />
//                   </div>
//                   <UploadButton
//                     label="Upload master plan"
//                     accept="image/*,application/pdf"
//                     multiple={false}
//                     busy={busy === "master"}
//                     onFiles={(files) =>
//                       uploadDocs(
//                         files,
//                         "master",
//                         (urls) => urls[0] && patch({ masterPlanUrl: urls[0] }),
//                       )
//                     }
//                   />
//                 </div>
//                 {form.masterPlanUrl && !isPdfUrl(form.masterPlanUrl) && (
//                   <img
//                     src={form.masterPlanUrl}
//                     alt="Master plan"
//                     className="h-32 rounded-lg border border-ink-100 object-contain dark:border-ink-700"
//                   />
//                 )}
//               </Section>
//               <Section
//                 title="Floor plans"
//                 hint="Uploaded inside each configuration (step 2)."
//               >
//                 {form.configurations.length === 0 ? (
//                   <p className="text-xs text-ink-400">No configurations yet.</p>
//                 ) : (
//                   <ul className="space-y-1 text-sm text-ink-600 dark:text-ink-300">
//                     {form.configurations.map((c) => (
//                       <li key={c.key}>
//                         {c.name || "Unnamed"}: {c.floorPlanUrls.length} file(s)
//                       </li>
//                     ))}
//                   </ul>
//                 )}
//               </Section>
//               {property?.brochure?.url && (
//                 <p className="text-sm text-ink-500">
//                   Project brochure:{" "}
//                   <a
//                     className="text-brand-600 underline"
//                     href={property.brochure.url}
//                     target="_blank"
//                     rel="noreferrer"
//                   >
//                     open
//                   </a>
//                 </p>
//               )}
//             </>
//           )}

//           {/* ============ 8. REVIEW ============ */}
//           {step === 8 && (
//             <>
//               {Object.keys(errors).length > 0 && (
//                 <div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/20">
//                   <p className="text-sm font-semibold text-red-700">
//                     Fix these first
//                   </p>
//                   <ul className="mt-2 space-y-1 text-xs text-red-700">
//                     {Object.entries(errors)
//                       .slice(0, 12)
//                       .map(([key, msg]) => (
//                         <li key={key}>
//                           <button
//                             type="button"
//                             className="underline"
//                             onClick={() => setStep(stepKey(key))}
//                           >
//                             {BUILDER_STEPS[stepKey(key) - 1]}
//                           </button>
//                           : {msg}
//                         </li>
//                       ))}
//                   </ul>
//                 </div>
//               )}
//               {allWarnings.length > 0 && (
//                 <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/20">
//                   <p className="flex items-center gap-2 text-sm font-semibold text-amber-800">
//                     <AlertTriangle size={16} /> Brochure warnings
//                   </p>
//                   <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-amber-800">
//                     {allWarnings.map((w) => (
//                       <li key={w}>{w}</li>
//                     ))}
//                   </ul>
//                 </div>
//               )}
//               <Section
//                 title={form.projectName || "Untitled project"}
//                 hint={[form.builderName, form.location, form.city, form.state]
//                   .filter(Boolean)
//                   .join(" · ")}
//               >
//                 <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
//                   {[
//                     ["Configurations", counts.configurations],
//                     ["Towers", counts.towers],
//                     ["Phases", counts.phases],
//                     ["Floor plans", counts.floorPlans],
//                     ["Amenities", counts.amenities],
//                     ["Specifications", counts.specifications],
//                     ["Units", counts.units],
//                     ["Images", form.images.length],
//                   ].map(([l, v]) => (
//                     <div
//                       key={l}
//                       className="rounded-lg bg-ink-50 px-3 py-2 dark:bg-ink-800"
//                     >
//                       <dt className="text-[11px] text-ink-400">{l}</dt>
//                       <dd className="font-semibold text-ink-900 dark:text-white">
//                         {v}
//                       </dd>
//                     </div>
//                   ))}
//                 </dl>
//               </Section>
//               {form.configurations.length > 0 && (
//                 <Section title="Configurations">
//                   <div className="overflow-x-auto">
//                     <table className="w-full text-left text-xs">
//                       <thead className="text-ink-400">
//                         <tr>
//                           <th className="pb-2 pr-3">Name</th>
//                           <th className="pr-3">BHK</th>
//                           <th className="pr-3">Toilets</th>
//                           <th className="pr-3">Balconies</th>
//                           <th className="pr-3">Carpet</th>
//                           <th className="pr-3">Super</th>
//                           <th>From</th>
//                         </tr>
//                       </thead>
//                       <tbody className="text-ink-700 dark:text-ink-200">
//                         {form.configurations.map((c) => (
//                           <tr
//                             key={c.key}
//                             className="border-t border-ink-100 dark:border-ink-800"
//                           >
//                             <td className="py-1.5 pr-3 font-medium">
//                               {c.name || "—"}
//                             </td>
//                             <td className="pr-3">{c.bhk || "—"}</td>
//                             <td className="pr-3">{c.toiletCount || "—"}</td>
//                             <td className="pr-3">{c.balconyCount || "—"}</td>
//                             <td className="pr-3">{c.carpetArea || "—"}</td>
//                             <td className="pr-3">
//                               {c.superBuiltUpArea || "—"}
//                             </td>
//                             <td>{c.startingPrice || "—"}</td>
//                           </tr>
//                         ))}
//                       </tbody>
//                     </table>
//                   </div>
//                 </Section>
//               )}
//               {form.phases.length > 0 && (
//                 <Section title="Phases">
//                   <ul className="space-y-1 text-sm text-ink-700 dark:text-ink-200">
//                     {form.phases.map((p) => (
//                       <li key={p.key}>
//                         {p.name || "Unnamed"}
//                         {p.reraNumber ? ` · ${p.reraNumber}` : ""}
//                       </li>
//                     ))}
//                   </ul>
//                 </Section>
//               )}
//               <p className="text-xs text-ink-400">
//                 Nothing is saved until you press the button below.
//               </p>
//             </>
//           )}
//         </div>

//         {/* footer */}
//         <div className="flex shrink-0 items-center justify-between border-t border-ink-100 px-6 py-4 dark:border-ink-800">
//           {step === 1 ? (
//             <button
//               key="cancel"
//               type="button"
//               onClick={onClose}
//               className="rounded-lg px-4 py-2 text-sm font-medium text-ink-600 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800"
//             >
//               Cancel
//             </button>
//           ) : (
//             <button
//               key="back"
//               type="button"
//               onClick={() => {
//                 setError("");
//                 setStep((s) => Math.max(1, s - 1));
//               }}
//               className="rounded-lg border border-ink-200 px-4 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:text-ink-200 dark:hover:bg-ink-800"
//             >
//               ← Back
//             </button>
//           )}
//           <span className="text-xs text-ink-400">
//             Step {step} of {BUILDER_STEPS.length}
//           </span>
//           {step < 8 ? (
//             <button
//               key="next"
//               type="submit"
//               className="rounded-lg bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600"
//             >
//               Next →
//             </button>
//           ) : (
//             <button
//               key="save"
//               type="submit"
//               disabled={saving || Boolean(busy)}
//               className="rounded-lg bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
//             >
//               {saving
//                 ? "Saving..."
//                 : submitLabel || (isEdit ? "Update project" : "Save project")}
//             </button>
//           )}
//         </div>
//       </form>
//     </div>
//   );
// }

import { useEffect, useMemo, useRef, useState } from "react";
import { X, Check, Plus, AlertTriangle } from "lucide-react";
import { propertyApi } from "../../api/propertyApi.js";
import { uploadApi } from "../../api/uploadApi.js";
import { orgApi } from "../../api/saasApi.js";
import { uploadErrorMessage } from "../../lib/uploadError.js";
import { useMarket } from "../../lib/market.js";
import { useOrgRole } from "../../store/authStore.js";
import { InventorySummary, UnitMixEditor } from "./TowerInventory.jsx";
import ConfigurationCard from "./ConfigurationCard.jsx";
import {
  BUILDER_STEPS,
  AMENITY_PRESETS,
  AREA_UNITS,
  CHARGE_BASIS,
  LEGAL_CATEGORIES,
  MAINTENANCE_BASIS,
  NEARBY_GROUPS,
  PROJECT_STATUSES,
  PROJECT_TYPES,
  PROPERTY_TYPES,
  SPEC_CATEGORIES,
  TOWER_STATUSES,
  UNIT_STATUSES,
  blankConfiguration,
  blankLegalDoc,
  blankOtherCharge,
  blankPaymentPlan,
  blankPhase,
  blankSpec,
  blankTower,
  blankUnitRecord,
  builderFormToPayload,
  initBuilderForm,
  num,
  removeLinked,
  renameLinked,
  stepOfError,
  summarizeBuilderForm,
  uid,
  validateBuilderStep,
} from "./builderFormUtils.js";
import {
  AddButton,
  ErrorText,
  Field,
  Label,
  LinkPills,
  NumField,
  Pill,
  RemoveButton,
  Section,
  SelectField,
  TextArea,
  Toggle,
  UploadButton,
  isPdfUrl,
} from "./builderFormUi.jsx";

const MAX_FILE_MB = 25;
const FACINGS = ["Park", "Road", "Outside", "Garden", "Pool"];
const k = (v) =>
  String(v || "")
    .trim()
    .toLowerCase();

/* ---------- legacy Floor Rise / View PLC (kept so existing builder data is not lost) ---------- */
const initCharge = (src, withFacings) => {
  const base = {
    enabled: Boolean(src?.enabled),
    type: src?.type === "percent" ? "percent" : "perSqft",
    value: src?.value ?? "",
  };
  return withFacings
    ? { ...base, facings: Array.isArray(src?.facings) ? src.facings : [] }
    : { ...base, fromFloor: src?.fromFloor ?? "" };
};
const buildCharge = (c, withFacings) => {
  if (!c.enabled) return { enabled: false, type: c.type };
  const out = { enabled: true, type: c.type, value: Number(c.value) };
  if (withFacings) out.facings = c.facings;
  else if (c.fromFloor !== "") out.fromFloor = Number(c.fromFloor);
  return out;
};

/** Drop links that point to a tower / phase / configuration that no longer exists. */
function pruneLinks(f) {
  const t = new Set(f.towers.map((x) => k(x.name)).filter(Boolean));
  const p = new Set(f.phases.map((x) => k(x.name)).filter(Boolean));
  const c = new Set(f.configurations.map((x) => k(x.name)).filter(Boolean));
  const keep = (list, set) => (list || []).filter((n) => set.has(k(n)));
  return {
    ...f,
    configurations: f.configurations.map((x) => ({
      ...x,
      towerNames: keep(x.towerNames, t),
      phaseNames: keep(x.phaseNames, p),
    })),
    towers: f.towers.map((x) => ({
      ...x,
      configurationNames: keep(x.configurationNames, c),
      phaseName: p.has(k(x.phaseName)) ? x.phaseName : "",
    })),
    phases: f.phases.map((x) => ({ ...x, towerNames: keep(x.towerNames, t) })),
    legalDocuments: f.legalDocuments.map((x) => ({
      ...x,
      phaseName: p.has(k(x.phaseName)) ? x.phaseName : "",
    })),
    units: f.units.map((x) => ({
      ...x,
      towerName: t.has(k(x.towerName)) ? x.towerName : "",
      configurationName: c.has(k(x.configurationName))
        ? x.configurationName
        : "",
    })),
  };
}

/**
 * 8-step Builder form. Used for:
 *  - adding / editing a project  (property = saved project or null)
 *  - reviewing AI-extracted brochure data (initialData + onSubmit = confirm call)
 */
export default function BuilderPropertyWizard({
  property = null,
  initialData = null,
  warnings = [],
  notice = "",
  title,
  submitLabel,
  onSubmit,
  onClose,
  onSaved,
}) {
  const mk = useMarket();
  const isOwner = useOrgRole() === "owner";
  const isEdit = Boolean(property?._id) && !onSubmit;
  const currency = mk.currency || "INR";

  const [form, setForm] = useState(() =>
    initBuilderForm(property || initialData),
  );
  const [floorRise, setFloorRise] = useState(() =>
    initCharge(property?.floorRise, false),
  );
  const [viewPlc, setViewPlc] = useState(() =>
    initCharge(property?.viewPlc, true),
  );
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [showErrors, setShowErrors] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState("");
  const [team, setTeam] = useState([]);
  // first card open; in brochure review also every card the AI marked "needs review"
  const [openCfg, setOpenCfg] = useState(
    () =>
      new Set(
        form.configurations
          .filter((c, i) => i === 0 || c.source?.needsReview)
          .map((c) => c.key),
      ),
  );
  const [customAmenity, setCustomAmenity] = useState("");
  const bodyRef = useRef(null);
  const nameAtFocus = useRef("");

  useEffect(() => {
    if (!isOwner) return;
    orgApi
      .team()
      .then((r) => setTeam((r.data.items || []).filter((m) => m.isActive)))
      .catch(() => {});
  }, [isOwner]);
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [step]);

  const patch = (p) => setForm((f) => ({ ...f, ...p }));
  const set = (key) => (e) =>
    patch({
      [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    });
  const setIn = (group, key) => (e) =>
    setForm((f) => ({ ...f, [group]: { ...f[group], [key]: e.target.value } }));
  const upd = (list, key, p) =>
    setForm((f) => ({
      ...f,
      [list]: f[list].map((x) => (x.key === key ? { ...x, ...p } : x)),
    }));
  const del = (list, key) =>
    setForm((f) => ({ ...f, [list]: f[list].filter((x) => x.key !== key) }));

  const towerNames = form.towers.map((t) => t.name.trim()).filter(Boolean);
  const phaseNames = form.phases.map((p) => p.name.trim()).filter(Boolean);
  const configNames = form.configurations
    .map((c) => c.name.trim())
    .filter(Boolean);

  /* ---------- validation ---------- */
  const legacyErrors = () => {
    const e = {};
    for (const [key, c] of [
      ["floorRise", floorRise],
      ["viewPlc", viewPlc],
    ]) {
      if (!c.enabled) continue;
      const v = num(c.value);
      if (v === null || !(v > 0)) e[key] = "Enter an amount";
      else if (c.type === "percent" && v > 100)
        e[key] = "Percent cannot be more than 100";
    }
    return e;
  };
  const validateAll = () => {
    const all = { ...legacyErrors() };
    for (let s = 1; s <= 7; s += 1)
      Object.assign(all, validateBuilderStep(s, form));
    return all;
  };
  useEffect(() => {
    if (showErrors) setErrors(validateAll()); /* eslint-disable-next-line */
  }, [form, floorRise, viewPlc, showErrors]);
  const stepKey = (key) =>
    key === "floorRise" || key === "viewPlc" ? 6 : stepOfError(key);
  const errorSteps = useMemo(
    () => new Set(Object.keys(errors).map(stepKey)),
    [errors],
  );

  const goNext = () => {
    setError("");
    const e = {
      ...validateBuilderStep(step, form),
      ...(step === 6 ? legacyErrors() : {}),
    };
    if (Object.keys(e).length) {
      setErrors(e);
      setShowErrors(true);
      return;
    }
    setStep((s) => Math.min(8, s + 1));
  };
  const goTo = (n) => {
    setError("");
    if (n <= step) return setStep(n);
    for (let s = step; s < n && s < 8; s += 1) {
      const e = {
        ...validateBuilderStep(s, form),
        ...(s === 6 ? legacyErrors() : {}),
      };
      if (Object.keys(e).length) {
        setErrors(e);
        setShowErrors(true);
        return setStep(s);
      }
    }
    setStep(n);
  };

  /* ---------- uploads ---------- */
  const uploadDocs = async (files, busyKey, onUrls) => {
    const big = files.find((f) => f.size > MAX_FILE_MB * 1024 * 1024);
    if (big) return setError(`${big.name} is over ${MAX_FILE_MB} MB.`);
    const bad = files.find(
      (f) =>
        !(
          f.type.startsWith("image/") ||
          f.type === "application/pdf" ||
          /\.pdf$/i.test(f.name)
        ),
    );
    if (bad) return setError(`${bad.name} must be an image or a PDF.`);
    setError("");
    setBusy(busyKey);
    try {
      const urls = [];
      for (let i = 0; i < files.length; i += 10) {
        const res = await propertyApi.uploadFloorPlans(files.slice(i, i + 10));
        urls.push(...(res.data?.urls || []));
      }
      onUrls(urls);
    } catch (err) {
      setError(uploadErrorMessage(err, "Upload failed."));
    } finally {
      setBusy("");
    }
  };
  const uploadImages = async (files) => {
    const bad = files.find(
      (f) => !f.type.startsWith("image/") || f.size > MAX_FILE_MB * 1024 * 1024,
    );
    if (bad)
      return setError(`${bad.name} must be an image under ${MAX_FILE_MB} MB.`);
    setError("");
    setBusy("images");
    try {
      const urls = [];
      for (const f of files) {
        const r = await uploadApi.image(f, "properties/images");
        if (r.data?.url) urls.push(r.data.url);
      }
      setForm((cur) => ({
        ...cur,
        images: [...new Set([...cur.images, ...urls])],
      }));
    } catch (err) {
      setError(uploadErrorMessage(err, "Image upload failed."));
    } finally {
      setBusy("");
    }
  };

  /* ---------- rename helpers (links follow the name when the user leaves the box) ---------- */
  const renameOnBlur = (kind, oldName, newName) => {
    if (oldName !== newName && oldName.trim() && newName.trim())
      setForm((f) => renameLinked(f, kind, oldName, newName));
  };

  /* ---------- submit ---------- */
  const submit = async () => {
    setError("");
    const all = validateAll();
    if (Object.keys(all).length) {
      setErrors(all);
      setShowErrors(true);
      setStep(stepKey(Object.keys(all)[0]));
      setError("Please fix the highlighted fields.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...builderFormToPayload(pruneLinks(form), {
          isEdit,
          isOwner,
          isAE: mk.isAE,
        }),
        floorRise: buildCharge(floorRise, false),
        viewPlc: buildCharge(viewPlc, true),
      };
      if (onSubmit) await onSubmit(payload);
      else if (isEdit) await propertyApi.update(property._id, payload);
      else await propertyApi.create(payload);
      onSaved?.();
    } catch (err) {
      setError(
        err?.response?.data?.message || err?.message || "Something went wrong",
      );
    } finally {
      setSaving(false);
    }
  };

  /* ---------- amenities ---------- */
  const hasAmenity = (a) =>
    form.amenities.some((x) => x.toLowerCase() === a.toLowerCase());
  const toggleAmenity = (a) =>
    patch({
      amenities: hasAmenity(a)
        ? form.amenities.filter((x) => x.toLowerCase() !== a.toLowerCase())
        : [...form.amenities, a],
    });
  const addCustomAmenity = () => {
    const v = customAmenity.trim();
    if (v && !hasAmenity(v)) patch({ amenities: [...form.amenities, v] });
    setCustomAmenity("");
  };

  const allWarnings = [
    ...new Set([
      ...warnings,
      ...(form.brochureExtraction?.warnings || []).map((w) => w.message),
    ]),
  ];
  const counts = summarizeBuilderForm(form);
  const heading = title || (isEdit ? "Edit project" : "Add project");

  /* ================================ render ================================ */
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (step === 8) submit();
          else goNext();
        }}
        noValidate
        className="flex h-[92vh] max-h-[860px] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-ink-900"
      >
        {/* header + stepper */}
        <div className="shrink-0 border-b border-ink-100 px-6 pb-4 pt-5 dark:border-ink-800">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">
              {heading}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="text-ink-400 hover:text-ink-700 dark:hover:text-white"
            >
              <X size={20} />
            </button>
          </div>
          <ol className="mt-4 flex items-center overflow-x-auto pb-1">
            {BUILDER_STEPS.map((label, i) => {
              const n = i + 1,
                done = step > n,
                active = step === n,
                bad = showErrors && errorSteps.has(n);
              return (
                <li key={label} className="flex shrink-0 items-center">
                  <button
                    type="button"
                    onClick={() => goTo(n)}
                    className="flex items-center gap-2"
                  >
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${bad ? "bg-red-500 text-white" : done ? "bg-emerald-500 text-white" : active ? "bg-brand-500 text-white" : "bg-ink-100 text-ink-500 dark:bg-ink-800"}`}
                    >
                      {done && !bad ? <Check size={14} /> : n}
                    </span>
                    <span
                      className={`hidden text-xs font-medium lg:inline ${active ? "text-ink-900 dark:text-white" : "text-ink-400"}`}
                    >
                      {label}
                    </span>
                  </button>
                  {n < BUILDER_STEPS.length && (
                    <span className="mx-2 h-px w-4 bg-ink-200 dark:bg-ink-700 lg:w-6" />
                  )}
                </li>
              );
            })}
          </ol>
          <p className="mt-2 text-xs text-ink-400 lg:hidden">
            Step {step}: {BUILDER_STEPS[step - 1]}
          </p>
        </div>

        {/* body */}
        <div
          ref={bodyRef}
          className="flex-1 space-y-5 overflow-y-auto px-6 py-5"
        >
          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">
              {error}
            </p>
          )}

          {/* ============ 1. PROJECT ============ */}
          {step === 1 && (
            <>
              {notice && (
                <p className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800 dark:border-brand-900 dark:bg-brand-900/20 dark:text-brand-200">
                  {notice}
                </p>
              )}
              {allWarnings.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/20">
                  <p className="flex items-center gap-2 text-sm font-semibold text-amber-800 dark:text-amber-300">
                    <AlertTriangle size={16} /> Please check these before saving
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-amber-800 dark:text-amber-200">
                    {allWarnings.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
              <Section title="Project details">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field
                    label="Project name *"
                    value={form.projectName}
                    onChange={set("projectName")}
                    error={errors.projectName}
                  />
                  <Field
                    label="Builder / developer name"
                    value={form.builderName}
                    onChange={set("builderName")}
                  />
                  <SelectField
                    label="Project type"
                    value={form.projectType}
                    onChange={set("projectType")}
                    placeholder="Select"
                    options={PROJECT_TYPES}
                  />
                  <SelectField
                    label="Property type"
                    value={form.propertyType}
                    onChange={set("propertyType")}
                    options={
                      PROPERTY_TYPES.includes(form.propertyType)
                        ? PROPERTY_TYPES
                        : [form.propertyType, ...PROPERTY_TYPES]
                    }
                  />
                  <SelectField
                    label="Project status"
                    value={form.projectStatus}
                    onChange={set("projectStatus")}
                    placeholder="Select"
                    options={PROJECT_STATUSES}
                  />
                  <Field
                    label="Website"
                    placeholder="https://"
                    value={form.website}
                    onChange={set("website")}
                    error={errors.website}
                  />
                  <Field
                    label="Launch date"
                    type="date"
                    value={form.launchDate}
                    onChange={set("launchDate")}
                    error={errors.launchDate}
                  />
                  <Field
                    label="Possession date"
                    type="date"
                    value={form.possessionDate}
                    onChange={set("possessionDate")}
                    error={errors.possessionDate}
                  />
                </div>
                <TextArea
                  label="Project description"
                  rows={4}
                  value={form.description}
                  onChange={set("description")}
                />
              </Section>

              <Section title="Location">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field
                    label="Address / locality"
                    value={form.location}
                    onChange={set("location")}
                  />
                  <Field
                    label="City"
                    value={form.city}
                    onChange={set("city")}
                  />
                  <Field
                    label="State"
                    value={form.state}
                    onChange={set("state")}
                  />
                  <SelectField
                    label="Country"
                    value={form.country}
                    onChange={set("country")}
                    placeholder="Select"
                    options={[
                      ["IN", "India"],
                      ["AE", "United Arab Emirates"],
                    ]}
                  />
                  <Field
                    label="PIN code"
                    value={form.pinCode}
                    onChange={set("pinCode")}
                    error={errors.pinCode}
                  />
                  <Field
                    label="Google Maps link"
                    placeholder="https://maps.google.com/…"
                    value={form.mapsLink}
                    onChange={set("mapsLink")}
                    error={errors.mapsLink}
                  />
                </div>
              </Section>

              <Section title="Project size">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  <NumField
                    label="Total land area"
                    value={form.landValue}
                    onChange={set("landValue")}
                    error={errors.landValue}
                  />
                  <SelectField
                    label="Land unit"
                    value={form.landUnit}
                    onChange={set("landUnit")}
                    options={AREA_UNITS}
                  />
                  <NumField
                    label="Total towers"
                    value={form.totalTowers}
                    onChange={set("totalTowers")}
                    error={errors.totalTowers}
                  />
                  <NumField
                    label="Total floors"
                    value={form.totalFloors}
                    onChange={set("totalFloors")}
                    error={errors.totalFloors}
                  />
                  <NumField
                    label="Total units"
                    value={form.totalUnits}
                    onChange={set("totalUnits")}
                    error={errors.totalUnits}
                  />
                </div>
              </Section>

              <Section title="Nearby" hint="Separate places with commas.">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {NEARBY_GROUPS.map(([key, label]) => (
                    <TextArea
                      key={key}
                      rows={2}
                      label={label}
                      value={form.nearby[key]}
                      onChange={setIn("nearby", key)}
                    />
                  ))}
                </div>
              </Section>

              {mk.isAE && (
                <Section title="Dubai details">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field
                      label="Developer name"
                      value={form.developerName}
                      onChange={set("developerName")}
                    />
                    <Field
                      label="Trakheesi / permit number"
                      value={form.permitNumber}
                      onChange={set("permitNumber")}
                    />
                    <Field
                      label="Permit expiry"
                      type="date"
                      value={form.permitExpiry}
                      onChange={set("permitExpiry")}
                    />
                    <Field
                      label="Permit QR link"
                      value={form.permitQrUrl}
                      onChange={set("permitQrUrl")}
                    />
                    <Field
                      label="Handover date"
                      type="date"
                      value={form.handoverDate}
                      onChange={set("handoverDate")}
                    />
                    <SelectField
                      label="Ownership"
                      value={form.isFreehold}
                      onChange={set("isFreehold")}
                      placeholder="Not specified"
                      options={[
                        ["true", "Freehold"],
                        ["false", "Leasehold"],
                      ]}
                    />
                    <NumField
                      label={`Service charge (${currency}/sq.ft)`}
                      value={form.serviceChargePerSqft}
                      onChange={set("serviceChargePerSqft")}
                    />
                    <Field
                      label="Escrow account note"
                      value={form.escrowAccountNote}
                      onChange={set("escrowAccountNote")}
                    />
                  </div>
                </Section>
              )}

              {isOwner && team.length > 0 && (
                <Section
                  title="Assigned to"
                  hint="New enquiries for this project go to this team member. You (owner) still see everything."
                >
                  <SelectField
                    value={form.assignedTo}
                    onChange={set("assignedTo")}
                    placeholder="Nobody (normal routing)"
                    options={team.map((m) => [m.id, m.name])}
                  />
                </Section>
              )}
              <div className="flex items-center justify-between rounded-xl border border-ink-100 px-4 py-3 dark:border-ink-800">
                <div>
                  <p className="text-sm font-medium text-ink-800 dark:text-ink-100">
                    Active listing
                  </p>
                  <p className="text-xs text-ink-400">
                    Inactive projects are hidden from AI suggestions.
                  </p>
                </div>
                <Toggle
                  checked={form.isActive}
                  onChange={(v) => patch({ isActive: v })}
                />
              </div>
            </>
          )}

          {/* ============ 2. CONFIGURATIONS ============ */}
          {step === 2 && (
            <>
              <p className="text-sm text-ink-500 dark:text-ink-400">
                Add every apartment type (Type A, Type B …). Each one keeps its
                own rooms, areas, price and floor plan.
              </p>
              {form.configurations.length === 0 && (
                <p className="rounded-xl border border-dashed border-ink-300 px-4 py-8 text-center text-sm text-ink-400 dark:border-ink-700">
                  No configurations yet. Add the first one below.
                </p>
              )}
              {form.configurations.map((c, i) => (
                <ConfigurationCard
                  key={c.key}
                  config={c}
                  index={i}
                  errors={errors}
                  currency={currency}
                  open={openCfg.has(c.key)}
                  onToggle={() =>
                    setOpenCfg((s) => {
                      const n = new Set(s);
                      n.has(c.key) ? n.delete(c.key) : n.add(c.key);
                      return n;
                    })
                  }
                  onChange={(p) => upd("configurations", c.key, p)}
                  onRename={(o, n) => renameOnBlur("configuration", o, n)}
                  onRemove={() => {
                    setForm((f) => removeLinked(f, "configuration", c.name));
                    del("configurations", c.key);
                  }}
                  onDuplicate={() => {
                    const copy = {
                      ...c,
                      key: uid(),
                      _id: undefined,
                      source: null,
                      name: `${c.name} (copy)`,
                      rooms: c.rooms.map((r) => ({ ...r, key: uid() })),
                      otherAreas: c.otherAreas.map((o) => ({
                        ...o,
                        key: uid(),
                      })),
                      otherCharges: c.otherCharges.map((o) => ({
                        ...o,
                        key: uid(),
                      })),
                    };
                    setForm((f) => ({
                      ...f,
                      configurations: [
                        ...f.configurations.slice(0, i + 1),
                        copy,
                        ...f.configurations.slice(i + 1),
                      ],
                    }));
                    setOpenCfg((s) => new Set(s).add(copy.key));
                  }}
                  towerOptions={towerNames}
                  phaseOptions={phaseNames}
                  uploading={busy === `cfg-${c.key}`}
                  onUploadFloorPlans={(files) =>
                    uploadDocs(files, `cfg-${c.key}`, (urls) =>
                      setForm((cur) => ({
                        ...cur,
                        configurations: cur.configurations.map((x) =>
                          x.key === c.key
                            ? {
                                ...x,
                                floorPlanUrls: [
                                  ...new Set([...x.floorPlanUrls, ...urls]),
                                ],
                              }
                            : x,
                        ),
                      })),
                    )
                  }
                />
              ))}
              <AddButton
                onClick={() => {
                  const c = blankConfiguration();
                  patch({ configurations: [...form.configurations, c] });
                  setOpenCfg((s) => new Set(s).add(c.key));
                }}
              >
                Add configuration
              </AddButton>
            </>
          )}

          {/* ============ 3. TOWERS & INVENTORY ============ */}
          {step === 3 && (
            <>
              <p className="text-sm text-ink-500 dark:text-ink-400">
                Add every tower / block. Flat counts (inventory) are optional.
              </p>
              <InventorySummary towers={form.towers} />
              {form.towers.length === 0 && (
                <p className="rounded-xl border border-dashed border-ink-300 px-4 py-6 text-center text-sm text-ink-400 dark:border-ink-700">
                  No towers yet.
                </p>
              )}
              {form.towers.map((t, i) => (
                <div
                  key={t.key}
                  className="space-y-4 rounded-xl border border-ink-200 p-4 dark:border-ink-700"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-ink-800 dark:text-white">
                      Tower {i + 1}
                    </h4>
                    <RemoveButton
                      label="Remove tower"
                      onClick={() => {
                        setForm((f) => removeLinked(f, "tower", t.name));
                        del("towers", t.key);
                      }}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <Field
                      label="Tower name *"
                      value={t.name}
                      error={errors[`towers.${i}.name`]}
                      onFocus={() => (nameAtFocus.current = t.name)}
                      onChange={(e) =>
                        upd("towers", t.key, { name: e.target.value })
                      }
                      onBlur={() =>
                        renameOnBlur("tower", nameAtFocus.current, t.name)
                      }
                    />
                    <Field
                      label="Tower number / code"
                      value={t.number}
                      onChange={(e) =>
                        upd("towers", t.key, { number: e.target.value })
                      }
                    />
                    <NumField
                      label="Total floors"
                      value={t.totalFloors}
                      error={errors[`towers.${i}.totalFloors`]}
                      onChange={(e) =>
                        upd("towers", t.key, { totalFloors: e.target.value })
                      }
                    />
                    <SelectField
                      label="Status"
                      value={t.status}
                      placeholder="Select"
                      options={TOWER_STATUSES}
                      onChange={(e) =>
                        upd("towers", t.key, { status: e.target.value })
                      }
                    />
                    {phaseNames.length > 0 && (
                      <SelectField
                        label="Phase"
                        value={t.phaseName}
                        placeholder="Not set"
                        options={phaseNames}
                        error={errors[`towers.${i}.phaseName`]}
                        onChange={(e) =>
                          upd("towers", t.key, { phaseName: e.target.value })
                        }
                      />
                    )}
                  </div>
                  <LinkPills
                    label="Configurations in this tower"
                    options={configNames}
                    selected={t.configurationNames}
                    onChange={(v) =>
                      upd("towers", t.key, { configurationNames: v })
                    }
                    emptyText="Add configurations in step 2 to link them."
                  />
                  <TextArea
                    rows={2}
                    label="Tower-specific amenities (comma separated)"
                    value={t.amenitiesText}
                    onChange={(e) =>
                      upd("towers", t.key, { amenitiesText: e.target.value })
                    }
                  />
                  <details className="rounded-lg border border-ink-100 px-3 py-2 dark:border-ink-800">
                    <summary className="cursor-pointer text-xs font-semibold text-ink-600 dark:text-ink-300">
                      Flat counts / inventory (optional)
                      {t.unitMix.length ? ` · ${t.unitMix.length} type(s)` : ""}
                    </summary>
                    <div className="mt-3">
                      <UnitMixEditor
                        tower={t}
                        errors={errors}
                        onChange={(p) => upd("towers", t.key, p)}
                      />
                    </div>
                  </details>
                </div>
              ))}
              <AddButton
                onClick={() =>
                  patch({ towers: [...form.towers, blankTower()] })
                }
              >
                Add tower
              </AddButton>

              <Section
                title="Individual units (optional)"
                hint="Only if you track flat by flat. Totals above stay separate."
                action={
                  <AddButton
                    onClick={() =>
                      patch({ units: [...form.units, blankUnitRecord()] })
                    }
                  >
                    Add unit
                  </AddButton>
                }
              >
                {form.units.length === 0 && (
                  <p className="text-xs text-ink-400">
                    No individual units added.
                  </p>
                )}
                {form.units.map((u, i) => (
                  <div
                    key={u.key}
                    className="space-y-2 rounded-lg border border-ink-100 p-3 dark:border-ink-800"
                  >
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      <Field
                        label="Unit no. *"
                        value={u.unitNumber}
                        error={errors[`units.${i}.unitNumber`]}
                        onChange={(e) =>
                          upd("units", u.key, { unitNumber: e.target.value })
                        }
                      />
                      <SelectField
                        label="Tower"
                        value={u.towerName}
                        placeholder="—"
                        options={towerNames}
                        error={errors[`units.${i}.towerName`]}
                        onChange={(e) =>
                          upd("units", u.key, { towerName: e.target.value })
                        }
                      />
                      <NumField
                        label="Floor"
                        value={u.floorNumber}
                        error={errors[`units.${i}.floorNumber`]}
                        onChange={(e) =>
                          upd("units", u.key, { floorNumber: e.target.value })
                        }
                      />
                      <SelectField
                        label="Configuration"
                        value={u.configurationName}
                        placeholder="—"
                        options={configNames}
                        error={errors[`units.${i}.configurationName`]}
                        onChange={(e) =>
                          upd("units", u.key, {
                            configurationName: e.target.value,
                          })
                        }
                      />
                      <NumField
                        label="Area"
                        value={u.area}
                        error={errors[`units.${i}.area`]}
                        onChange={(e) =>
                          upd("units", u.key, { area: e.target.value })
                        }
                      />
                      <NumField
                        label="Carpet"
                        value={u.carpetArea}
                        error={errors[`units.${i}.carpetArea`]}
                        onChange={(e) =>
                          upd("units", u.key, { carpetArea: e.target.value })
                        }
                      />
                      <NumField
                        label="Balcony"
                        value={u.balconyArea}
                        error={errors[`units.${i}.balconyArea`]}
                        onChange={(e) =>
                          upd("units", u.key, { balconyArea: e.target.value })
                        }
                      />
                      <NumField
                        label={`Price (${currency})`}
                        value={u.price}
                        error={errors[`units.${i}.price`]}
                        onChange={(e) =>
                          upd("units", u.key, { price: e.target.value })
                        }
                      />
                      <Field
                        label="Facing / view"
                        value={u.facing}
                        onChange={(e) =>
                          upd("units", u.key, { facing: e.target.value })
                        }
                      />
                      <SelectField
                        label="Status"
                        value={u.status}
                        options={UNIT_STATUSES}
                        onChange={(e) =>
                          upd("units", u.key, { status: e.target.value })
                        }
                      />
                      <Field
                        label="Parking"
                        value={u.parking}
                        onChange={(e) =>
                          upd("units", u.key, { parking: e.target.value })
                        }
                      />
                      <div className="flex items-end justify-end">
                        <RemoveButton
                          label="Remove unit"
                          onClick={() => del("units", u.key)}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </Section>
            </>
          )}

          {/* ============ 4. AMENITIES & SPECS ============ */}
          {step === 4 && (
            <>
              <Section title="Project amenities">
                <div className="flex flex-wrap gap-2">
                  {AMENITY_PRESETS.map((a) => (
                    <Pill
                      key={a}
                      active={hasAmenity(a)}
                      onClick={() => toggleAmenity(a)}
                    >
                      {a}
                    </Pill>
                  ))}
                  {form.amenities
                    .filter(
                      (a) =>
                        !AMENITY_PRESETS.some(
                          (p) => p.toLowerCase() === a.toLowerCase(),
                        ),
                    )
                    .map((a) => (
                      <Pill key={a} active onClick={() => toggleAmenity(a)}>
                        {a} ×
                      </Pill>
                    ))}
                </div>
                <div className="flex gap-2">
                  <input
                    className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                    placeholder="Add another amenity"
                    value={customAmenity}
                    aria-label="Custom amenity"
                    onChange={(e) => setCustomAmenity(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustomAmenity();
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={addCustomAmenity}
                    className="shrink-0 rounded-lg border border-ink-200 px-3 text-sm font-medium dark:border-ink-700 dark:text-white"
                  >
                    Add
                  </button>
                </div>
                <label className="flex items-center gap-2 text-sm text-ink-700 dark:text-ink-200">
                  <input
                    type="checkbox"
                    checked={form.parking}
                    onChange={set("parking")}
                    className="accent-emerald-500"
                  />{" "}
                  Parking available
                </label>
              </Section>
              <Section
                title="Construction specifications"
                hint="Fill only what you have. Add your own lines if needed."
                action={
                  <AddButton
                    onClick={() =>
                      patch({
                        specifications: [
                          ...form.specifications,
                          blankSpec("Structure"),
                        ],
                      })
                    }
                  >
                    Add line
                  </AddButton>
                }
              >
                {form.specifications.length === 0 && (
                  <p className="text-xs text-ink-400">
                    No specifications added.
                  </p>
                )}
                {form.specifications.map((x, i) => (
                  <div
                    key={x.key}
                    className="grid grid-cols-1 items-start gap-2 sm:grid-cols-[11rem_1fr_1.5fr_auto]"
                  >
                    <SelectField
                      value={x.category}
                      options={
                        SPEC_CATEGORIES.includes(x.category) || !x.category
                          ? SPEC_CATEGORIES
                          : [x.category, ...SPEC_CATEGORIES]
                      }
                      placeholder="Category"
                      error={errors[`specifications.${i}.category`]}
                      onChange={(e) =>
                        upd("specifications", x.key, {
                          category: e.target.value,
                        })
                      }
                    />
                    <Field
                      placeholder="Item (e.g. Living room)"
                      value={x.label}
                      onChange={(e) =>
                        upd("specifications", x.key, { label: e.target.value })
                      }
                    />
                    <Field
                      placeholder="Details (e.g. Vitrified tiles)"
                      value={x.value}
                      onChange={(e) =>
                        upd("specifications", x.key, { value: e.target.value })
                      }
                    />
                    <RemoveButton
                      onClick={() => del("specifications", x.key)}
                    />
                  </div>
                ))}
              </Section>
            </>
          )}

          {/* ============ 5. LEGAL & RERA ============ */}
          {step === 5 && (
            <>
              <Section
                title="Project registration"
                hint="If each phase has its own RERA number, add the phases below."
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <Field
                    label="RERA registration number"
                    value={form.reraNumber}
                    onChange={set("reraNumber")}
                    hint="Leave blank to fill from the phases."
                  />
                  <Field
                    label="RERA authority"
                    placeholder="e.g. HRERA Gurugram"
                    value={form.reraAuthority}
                    onChange={set("reraAuthority")}
                  />
                  <Field
                    label="RERA website"
                    placeholder="https://"
                    value={form.reraWebsite}
                    onChange={set("reraWebsite")}
                    error={errors.reraWebsite}
                  />
                </div>
              </Section>
              <Section
                title="Phases"
                action={
                  <AddButton
                    onClick={() =>
                      patch({ phases: [...form.phases, blankPhase()] })
                    }
                  >
                    Add phase
                  </AddButton>
                }
              >
                {form.phases.length === 0 && (
                  <p className="text-xs text-ink-400">No phases added.</p>
                )}
                {form.phases.map((p, i) => (
                  <div
                    key={p.key}
                    className="space-y-3 rounded-lg border border-ink-100 p-3 dark:border-ink-800"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <Field
                        label="Phase name *"
                        placeholder="e.g. Phase 1"
                        value={p.name}
                        error={errors[`phases.${i}.name`]}
                        onFocus={() => (nameAtFocus.current = p.name)}
                        onChange={(e) =>
                          upd("phases", p.key, { name: e.target.value })
                        }
                        onBlur={() =>
                          renameOnBlur("phase", nameAtFocus.current, p.name)
                        }
                      />
                      <Field
                        label="Phase RERA number"
                        value={p.reraNumber}
                        onChange={(e) =>
                          upd("phases", p.key, { reraNumber: e.target.value })
                        }
                      />
                      <Field
                        label="Authority"
                        value={p.reraAuthority}
                        onChange={(e) =>
                          upd("phases", p.key, {
                            reraAuthority: e.target.value,
                          })
                        }
                      />
                      <Field
                        label="RERA website"
                        value={p.reraWebsite}
                        error={errors[`phases.${i}.reraWebsite`]}
                        onChange={(e) =>
                          upd("phases", p.key, { reraWebsite: e.target.value })
                        }
                      />
                      <Field
                        label="Registration date"
                        type="date"
                        value={p.registrationDate}
                        error={errors[`phases.${i}.registrationDate`]}
                        onChange={(e) =>
                          upd("phases", p.key, {
                            registrationDate: e.target.value,
                          })
                        }
                      />
                      <Field
                        label="Proposed completion"
                        type="date"
                        value={p.proposedCompletionDate}
                        error={errors[`phases.${i}.proposedCompletionDate`]}
                        onChange={(e) =>
                          upd("phases", p.key, {
                            proposedCompletionDate: e.target.value,
                          })
                        }
                      />
                      <SelectField
                        label="Status"
                        value={p.status}
                        placeholder="Select"
                        options={TOWER_STATUSES}
                        onChange={(e) =>
                          upd("phases", p.key, { status: e.target.value })
                        }
                      />
                    </div>
                    <LinkPills
                      label="Towers in this phase"
                      options={towerNames}
                      selected={p.towerNames}
                      onChange={(v) => upd("phases", p.key, { towerNames: v })}
                      emptyText="Add towers in step 3 to link them."
                    />
                    <div className="flex justify-end">
                      <RemoveButton
                        label="Remove phase"
                        onClick={() => {
                          setForm((f) => removeLinked(f, "phase", p.name));
                          del("phases", p.key);
                        }}
                      />
                    </div>
                  </div>
                ))}
              </Section>
              <Section
                title="Legal, approval and permit documents"
                action={
                  <AddButton
                    onClick={() =>
                      patch({
                        legalDocuments: [
                          ...form.legalDocuments,
                          blankLegalDoc(),
                        ],
                      })
                    }
                  >
                    Add document
                  </AddButton>
                }
              >
                {form.legalDocuments.length === 0 && (
                  <p className="text-xs text-ink-400">No documents added.</p>
                )}
                {form.legalDocuments.map((d, i) => (
                  <div
                    key={d.key}
                    className="space-y-3 rounded-lg border border-ink-100 p-3 dark:border-ink-800"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <SelectField
                        label="Type"
                        value={d.category}
                        options={LEGAL_CATEGORIES}
                        onChange={(e) =>
                          upd("legalDocuments", d.key, {
                            category: e.target.value,
                          })
                        }
                      />
                      <Field
                        label="Document name *"
                        value={d.name}
                        error={errors[`legalDocuments.${i}.name`]}
                        onChange={(e) =>
                          upd("legalDocuments", d.key, { name: e.target.value })
                        }
                      />
                      <Field
                        label="Number"
                        value={d.number}
                        onChange={(e) =>
                          upd("legalDocuments", d.key, {
                            number: e.target.value,
                          })
                        }
                      />
                      <Field
                        label="Issued by"
                        value={d.issuedBy}
                        onChange={(e) =>
                          upd("legalDocuments", d.key, {
                            issuedBy: e.target.value,
                          })
                        }
                      />
                      <Field
                        label="Issued on"
                        type="date"
                        value={d.issuedDate}
                        error={errors[`legalDocuments.${i}.issuedDate`]}
                        onChange={(e) =>
                          upd("legalDocuments", d.key, {
                            issuedDate: e.target.value,
                          })
                        }
                      />
                      <Field
                        label="Valid until"
                        type="date"
                        value={d.expiryDate}
                        error={errors[`legalDocuments.${i}.expiryDate`]}
                        onChange={(e) =>
                          upd("legalDocuments", d.key, {
                            expiryDate: e.target.value,
                          })
                        }
                      />
                      {phaseNames.length > 0 && (
                        <SelectField
                          label="Phase"
                          value={d.phaseName}
                          placeholder="Whole project"
                          options={phaseNames}
                          onChange={(e) =>
                            upd("legalDocuments", d.key, {
                              phaseName: e.target.value,
                            })
                          }
                        />
                      )}
                    </div>
                    <div className="flex flex-wrap items-end gap-3">
                      <div className="min-w-[14rem] flex-1">
                        <Field
                          label="Document link"
                          placeholder="https://"
                          value={d.url}
                          error={errors[`legalDocuments.${i}.url`]}
                          onChange={(e) =>
                            upd("legalDocuments", d.key, {
                              url: e.target.value,
                            })
                          }
                        />
                      </div>
                      <UploadButton
                        label="Upload file"
                        accept="image/*,application/pdf"
                        multiple={false}
                        busy={busy === `doc-${d.key}`}
                        onFiles={(files) =>
                          uploadDocs(
                            files,
                            `doc-${d.key}`,
                            (urls) =>
                              urls[0] &&
                              upd("legalDocuments", d.key, { url: urls[0] }),
                          )
                        }
                      />
                      <RemoveButton
                        label="Remove document"
                        onClick={() => del("legalDocuments", d.key)}
                      />
                    </div>
                  </div>
                ))}
              </Section>
            </>
          )}

          {/* ============ 6. PRICING ============ */}
          {step === 6 && (
            <>
              <Section
                title={`Project price range (${currency})`}
                hint="Leave blank to calculate it from your configurations."
              >
                <div className="grid grid-cols-2 gap-3">
                  <NumField
                    label="Minimum price"
                    value={form.budgetMin}
                    onChange={set("budgetMin")}
                    error={errors.budgetMin}
                  />
                  <NumField
                    label="Maximum price"
                    value={form.budgetMax}
                    onChange={set("budgetMax")}
                    error={errors.budgetMax}
                  />
                </div>
              </Section>
              <Section title="Charges">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    ["basePrice", "Base price"],
                    ["ratePerSqft", "Rate / sq. ft."],
                    ["plc", "PLC"],
                    ["clubCharges", "Club charges"],
                    ["parkingCharges", "Parking charges"],
                    ["maintenanceCharges", "Maintenance"],
                    ["registrationCharges", "Registration"],
                    ["gstPercent", "GST / taxes (%)"],
                  ].map(([key, label]) => (
                    <NumField
                      key={key}
                      label={label}
                      value={form.charges[key]}
                      error={errors[`charges.${key}`]}
                      onChange={setIn("charges", key)}
                    />
                  ))}
                  <SelectField
                    label="Maintenance basis"
                    value={form.charges.maintenanceBasis}
                    options={MAINTENANCE_BASIS}
                    onChange={setIn("charges", "maintenanceBasis")}
                  />
                </div>
                {form.charges.otherCharges.map((o, j) => (
                  <div
                    key={o.key}
                    className="grid grid-cols-2 items-start gap-2 sm:grid-cols-[1fr_8rem_9rem_auto]"
                  >
                    <Field
                      placeholder="Charge name"
                      value={o.label}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          charges: {
                            ...f.charges,
                            otherCharges: f.charges.otherCharges.map((x) =>
                              x.key === o.key
                                ? { ...x, label: e.target.value }
                                : x,
                            ),
                          },
                        }))
                      }
                    />
                    <NumField
                      placeholder="Amount"
                      value={o.amount}
                      error={errors[`charges.otherCharges.${j}`]}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          charges: {
                            ...f.charges,
                            otherCharges: f.charges.otherCharges.map((x) =>
                              x.key === o.key
                                ? { ...x, amount: e.target.value }
                                : x,
                            ),
                          },
                        }))
                      }
                    />
                    <SelectField
                      value={o.basis}
                      options={CHARGE_BASIS}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          charges: {
                            ...f.charges,
                            otherCharges: f.charges.otherCharges.map((x) =>
                              x.key === o.key
                                ? { ...x, basis: e.target.value }
                                : x,
                            ),
                          },
                        }))
                      }
                    />
                    <RemoveButton
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          charges: {
                            ...f.charges,
                            otherCharges: f.charges.otherCharges.filter(
                              (x) => x.key !== o.key,
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                ))}
                <AddButton
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      charges: {
                        ...f.charges,
                        otherCharges: [
                          ...f.charges.otherCharges,
                          blankOtherCharge(),
                        ],
                      },
                    }))
                  }
                >
                  Add other charge
                </AddButton>
                <TextArea
                  rows={2}
                  label="Price notes"
                  value={form.charges.notes}
                  onChange={setIn("charges", "notes")}
                />
              </Section>
              <Section
                title="Payment plans"
                action={
                  <AddButton
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        charges: {
                          ...f.charges,
                          paymentPlans: [
                            ...f.charges.paymentPlans,
                            blankPaymentPlan(),
                          ],
                        },
                      }))
                    }
                  >
                    Add plan
                  </AddButton>
                }
              >
                {form.charges.paymentPlans.length === 0 && (
                  <p className="text-xs text-ink-400">
                    No payment plans added.
                  </p>
                )}
                {form.charges.paymentPlans.map((pl, i) => {
                  const setPlan = (p) =>
                    setForm((f) => ({
                      ...f,
                      charges: {
                        ...f.charges,
                        paymentPlans: f.charges.paymentPlans.map((x) =>
                          x.key === pl.key ? { ...x, ...p } : x,
                        ),
                      },
                    }));
                  return (
                    <div
                      key={pl.key}
                      className="space-y-2 rounded-lg border border-ink-100 p-3 dark:border-ink-800"
                    >
                      <div className="flex items-start gap-2">
                        <div className="flex-1">
                          <Field
                            placeholder="Plan name (e.g. Construction linked)"
                            value={pl.name}
                            onChange={(e) => setPlan({ name: e.target.value })}
                          />
                        </div>
                        <RemoveButton
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              charges: {
                                ...f.charges,
                                paymentPlans: f.charges.paymentPlans.filter(
                                  (x) => x.key !== pl.key,
                                ),
                              },
                            }))
                          }
                        />
                      </div>
                      {pl.milestones.map((m, j) => (
                        <div key={m.key} className="flex items-start gap-2">
                          <Field
                            placeholder="Milestone (e.g. On booking)"
                            value={m.label}
                            onChange={(e) =>
                              setPlan({
                                milestones: pl.milestones.map((x) =>
                                  x.key === m.key
                                    ? { ...x, label: e.target.value }
                                    : x,
                                ),
                              })
                            }
                          />
                          <div className="w-28">
                            <NumField
                              placeholder="%"
                              value={m.percent}
                              error={
                                errors[
                                  `charges.paymentPlans.${i}.milestones.${j}`
                                ]
                              }
                              onChange={(e) =>
                                setPlan({
                                  milestones: pl.milestones.map((x) =>
                                    x.key === m.key
                                      ? { ...x, percent: e.target.value }
                                      : x,
                                  ),
                                })
                              }
                            />
                          </div>
                          <RemoveButton
                            onClick={() =>
                              setPlan({
                                milestones: pl.milestones.filter(
                                  (x) => x.key !== m.key,
                                ),
                              })
                            }
                          />
                        </div>
                      ))}
                      <ErrorText>
                        {errors[`charges.paymentPlans.${i}.total`]}
                      </ErrorText>
                      <AddButton
                        onClick={() =>
                          setPlan({
                            milestones: [
                              ...pl.milestones,
                              { key: uid(), label: "", percent: "" },
                            ],
                          })
                        }
                      >
                        Add milestone
                      </AddButton>
                    </div>
                  );
                })}
              </Section>
              <Section
                title="Project-wide extra charges"
                hint="Applied on top of the price when quoting."
              >
                {[
                  [
                    "floorRise",
                    "Floor rise / top floor charge",
                    floorRise,
                    setFloorRise,
                    false,
                  ],
                  [
                    "viewPlc",
                    "Outside / park / road facing PLC",
                    viewPlc,
                    setViewPlc,
                    true,
                  ],
                ].map(([key, label, st, setSt, withFacings]) => (
                  <div
                    key={key}
                    className="rounded-lg border border-ink-100 p-3 dark:border-ink-800"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-ink-800 dark:text-white">
                        {label}
                      </p>
                      <Toggle
                        checked={st.enabled}
                        onChange={(v) => setSt((s) => ({ ...s, enabled: v }))}
                      />
                    </div>
                    {st.enabled && (
                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <SelectField
                          label="Charge type"
                          value={st.type}
                          options={[
                            ["perSqft", `${currency} per sq.ft`],
                            ["percent", "% of base price"],
                          ]}
                          onChange={(e) =>
                            setSt((s) => ({ ...s, type: e.target.value }))
                          }
                        />
                        <NumField
                          label={
                            st.type === "percent"
                              ? "Percent (%)"
                              : `Amount (${currency}/sq.ft)`
                          }
                          value={st.value}
                          error={errors[key]}
                          onChange={(e) =>
                            setSt((s) => ({ ...s, value: e.target.value }))
                          }
                        />
                        {!withFacings && (
                          <NumField
                            label="Applies from floor"
                            value={st.fromFloor}
                            onChange={(e) =>
                              setSt((s) => ({
                                ...s,
                                fromFloor: e.target.value,
                              }))
                            }
                          />
                        )}
                        {withFacings && (
                          <div className="sm:col-span-3">
                            <Label>Applies to facing</Label>
                            <div className="flex flex-wrap gap-2">
                              {FACINGS.map((fc) => (
                                <Pill
                                  key={fc}
                                  active={st.facings.includes(fc)}
                                  onClick={() =>
                                    setSt((s) => ({
                                      ...s,
                                      facings: s.facings.includes(fc)
                                        ? s.facings.filter((x) => x !== fc)
                                        : [...s.facings, fc],
                                    }))
                                  }
                                >
                                  {fc}
                                </Pill>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </Section>
            </>
          )}

          {/* ============ 7. DOCUMENTS & MEDIA ============ */}
          {step === 7 && (
            <>
              <Section title="Project images">
                <UploadButton
                  label="Upload images"
                  accept="image/*"
                  busy={busy === "images"}
                  onFiles={uploadImages}
                />
                {form.images.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {form.images.map((u, i) => (
                      <div key={u} className="relative">
                        <img
                          src={u}
                          alt="Project"
                          className="h-20 w-full rounded-lg border border-ink-100 object-cover dark:border-ink-700"
                        />
                        <button
                          type="button"
                          aria-label="Remove image"
                          onClick={() =>
                            patch({
                              images: form.images.filter((x) => x !== u),
                            })
                          }
                          className="absolute right-1 top-1 rounded-full bg-white/90 px-1.5 py-0.5 text-xs text-red-600 shadow"
                        >
                          ×
                        </button>
                        <ErrorText>{errors[`images.${i}`]}</ErrorText>
                      </div>
                    ))}
                  </div>
                )}
              </Section>
              <Section title="Master plan">
                <div className="flex flex-wrap items-end gap-3">
                  <div className="min-w-[14rem] flex-1">
                    <Field
                      label="Master plan link"
                      placeholder="https://"
                      value={form.masterPlanUrl}
                      onChange={set("masterPlanUrl")}
                      error={errors.masterPlanUrl}
                    />
                  </div>
                  <UploadButton
                    label="Upload master plan"
                    accept="image/*,application/pdf"
                    multiple={false}
                    busy={busy === "master"}
                    onFiles={(files) =>
                      uploadDocs(
                        files,
                        "master",
                        (urls) => urls[0] && patch({ masterPlanUrl: urls[0] }),
                      )
                    }
                  />
                </div>
                {form.masterPlanUrl && !isPdfUrl(form.masterPlanUrl) && (
                  <img
                    src={form.masterPlanUrl}
                    alt="Master plan"
                    className="h-32 rounded-lg border border-ink-100 object-contain dark:border-ink-700"
                  />
                )}
              </Section>
              <Section
                title="Floor plans"
                hint="Uploaded inside each configuration (step 2)."
              >
                {form.configurations.length === 0 ? (
                  <p className="text-xs text-ink-400">No configurations yet.</p>
                ) : (
                  <ul className="space-y-1 text-sm text-ink-600 dark:text-ink-300">
                    {form.configurations.map((c) => (
                      <li key={c.key}>
                        {c.name || "Unnamed"}: {c.floorPlanUrls.length} file(s)
                      </li>
                    ))}
                  </ul>
                )}
              </Section>
              {property?.brochure?.url && (
                <p className="text-sm text-ink-500">
                  Project brochure:{" "}
                  <a
                    className="text-brand-600 underline"
                    href={property.brochure.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    open
                  </a>
                </p>
              )}
            </>
          )}

          {/* ============ 8. REVIEW ============ */}
          {step === 8 && (
            <>
              {Object.keys(errors).length > 0 && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/20">
                  <p className="text-sm font-semibold text-red-700">
                    Fix these first
                  </p>
                  <ul className="mt-2 space-y-1 text-xs text-red-700">
                    {Object.entries(errors)
                      .slice(0, 12)
                      .map(([key, msg]) => (
                        <li key={key}>
                          <button
                            type="button"
                            className="underline"
                            onClick={() => setStep(stepKey(key))}
                          >
                            {BUILDER_STEPS[stepKey(key) - 1]}
                          </button>
                          : {msg}
                        </li>
                      ))}
                  </ul>
                </div>
              )}
              {allWarnings.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/20">
                  <p className="flex items-center gap-2 text-sm font-semibold text-amber-800">
                    <AlertTriangle size={16} /> Brochure warnings
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-amber-800">
                    {allWarnings.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
              <Section
                title={form.projectName || "Untitled project"}
                hint={[form.builderName, form.location, form.city, form.state]
                  .filter(Boolean)
                  .join(" · ")}
              >
                <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                  {[
                    ["Configurations", counts.configurations],
                    ["Towers", counts.towers],
                    ["Phases", counts.phases],
                    ["Floor plans", counts.floorPlans],
                    ["Amenities", counts.amenities],
                    ["Specifications", counts.specifications],
                    ["Units", counts.units],
                    ["Images", form.images.length],
                  ].map(([l, v]) => (
                    <div
                      key={l}
                      className="rounded-lg bg-ink-50 px-3 py-2 dark:bg-ink-800"
                    >
                      <dt className="text-[11px] text-ink-400">{l}</dt>
                      <dd className="font-semibold text-ink-900 dark:text-white">
                        {v}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Section>
              {form.configurations.length > 0 && (
                <Section title="Configurations">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="text-ink-400">
                        <tr>
                          <th className="pb-2 pr-3">Name</th>
                          <th className="pr-3">BHK</th>
                          <th className="pr-3">Toilets</th>
                          <th className="pr-3">Balconies</th>
                          <th className="pr-3">Carpet</th>
                          <th className="pr-3">Super</th>
                          <th>From</th>
                        </tr>
                      </thead>
                      <tbody className="text-ink-700 dark:text-ink-200">
                        {form.configurations.map((c) => (
                          <tr
                            key={c.key}
                            className="border-t border-ink-100 dark:border-ink-800"
                          >
                            <td className="py-1.5 pr-3 font-medium">
                              {c.name || "—"}
                            </td>
                            <td className="pr-3">{c.bhk || "—"}</td>
                            <td className="pr-3">{c.toiletCount || "—"}</td>
                            <td className="pr-3">{c.balconyCount || "—"}</td>
                            <td className="pr-3">{c.carpetArea || "—"}</td>
                            <td className="pr-3">
                              {c.superBuiltUpArea || "—"}
                            </td>
                            <td>{c.startingPrice || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Section>
              )}
              {form.phases.length > 0 && (
                <Section title="Phases">
                  <ul className="space-y-1 text-sm text-ink-700 dark:text-ink-200">
                    {form.phases.map((p) => (
                      <li key={p.key}>
                        {p.name || "Unnamed"}
                        {p.reraNumber ? ` · ${p.reraNumber}` : ""}
                      </li>
                    ))}
                  </ul>
                </Section>
              )}
              <p className="text-xs text-ink-400">
                Nothing is saved until you press the button below.
              </p>
            </>
          )}
        </div>

        {/* footer */}
        <div className="flex shrink-0 items-center justify-between border-t border-ink-100 px-6 py-4 dark:border-ink-800">
          {step === 1 ? (
            <button
              key="cancel"
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-ink-600 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800"
            >
              Cancel
            </button>
          ) : (
            <button
              key="back"
              type="button"
              onClick={() => {
                setError("");
                setStep((s) => Math.max(1, s - 1));
              }}
              className="rounded-lg border border-ink-200 px-4 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:text-ink-200 dark:hover:bg-ink-800"
            >
              ← Back
            </button>
          )}
          <span className="text-xs text-ink-400">
            Step {step} of {BUILDER_STEPS.length}
          </span>
          {step < 8 ? (
            <button
              key="next"
              type="submit"
              className="rounded-lg bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600"
            >
              Next →
            </button>
          ) : (
            <button
              key="save"
              type="submit"
              disabled={saving || Boolean(busy)}
              className="rounded-lg bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : submitLabel || (isEdit ? "Update project" : "Save project")}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
