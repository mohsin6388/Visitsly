// // import { useCallback, useEffect, useMemo, useState } from "react";
// // import { Car, ChevronDown, Home, MapPin, Pencil, Trash2 } from "lucide-react";
// // import { propertyApi } from "../../api/propertyApi.js";
// // import { siteKey } from "../../api/siteApi.js";
// // import { confirmDialog, toast } from "../../components/ui/index.jsx";
// // import SiteBrochures from "./SiteBrochures.jsx";
// // import PermitBadge from "./PermitBadge.jsx";
// // import { useMarket } from "../../lib/market.js";

// // const PAGE = 100;
// // const MAX_PAGES = 5;

// // const fmtMoney = (n) =>
// //   n >= 10000000
// //     ? `₹${(n / 10000000).toFixed(2).replace(/\.?0+$/, "")} Cr`
// //     : n >= 100000
// //       ? `₹${(n / 100000).toFixed(1).replace(/\.0$/, "")} L`
// //       : `₹${Number(n).toLocaleString("en-IN")}`;
// // const range = (values, fmt) => {
// //   const nums = values.filter((v) => Number.isFinite(v) && v > 0);
// //   if (!nums.length) return "";
// //   const lo = Math.min(...nums);
// //   const hi = Math.max(...nums);
// //   return lo === hi ? fmt(lo) : `${fmt(lo)} – ${fmt(hi)}`;
// // };
// // const first = (units, key) =>
// //   units.map((u) => u[key]).find((v) => v && String(v).trim()) || "";
// // const uniq = (list) => [
// //   ...new Set(
// //     list.map((v) => (v == null ? "" : String(v).trim())).filter(Boolean),
// //   ),
// // ];

// // function Detail({ label, children }) {
// //   if (!children) return null;
// //   return (
// //     <div className="min-w-0">
// //       <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">
// //         {label}
// //       </dt>
// //       <dd className="mt-0.5 break-words text-xs text-ink-800 dark:text-ink-100">
// //         {children}
// //       </dd>
// //     </div>
// //   );
// // }

// // /**
// //  * Properties → "Projects": the old "Sites & brochures" and "Cards" views in one.
// //  * One card per project with every detail (from its unit rows), its brochure(s) and photos
// //  * (the brochure / photo actions of SiteBrochures), plus select / edit / delete for its units.
// //  */
// // export default function ProjectsView({
// //   readOnly = false,
// //   search,
// //   city,
// //   selected,
// //   onSelectedChange,
// //   refreshKey,
// //   focusSite,
// //   onFocusHandled,
// //   onChanged,
// //   onEdit,
// // }) {
// //   const [units, setUnits] = useState([]);
// //   const [error, setError] = useState("");
// //   const [open, setOpen] = useState({});
// //   const mk = useMarket();

// //   const loadUnits = useCallback(async () => {
// //     setError("");
// //     try {
// //       const all = [];
// //       for (let page = 1; page <= MAX_PAGES; page += 1) {
// //         const res = await propertyApi.list({
// //           page,
// //           limit: PAGE,
// //           ...(search ? { search } : {}),
// //           ...(city ? { city } : {}),
// //         });
// //         all.push(...(res.data.properties || []));
// //         if (page >= (res.data.pagination?.totalPages || 1)) break;
// //       }
// //       setUnits(all);
// //     } catch (err) {
// //       setError(err?.response?.data?.message || "Could not load properties.");
// //     }
// //   }, [search, city]);
// //   useEffect(() => {
// //     loadUnits();
// //   }, [loadUnits, refreshKey]);

// //   const byProject = useMemo(() => {
// //     const map = new Map();
// //     units.forEach((u) => {
// //       const k = siteKey(u.projectName);
// //       if (!map.has(k)) map.set(k, []);
// //       map.get(k).push(u);
// //     });
// //     return map;
// //   }, [units]);

// //   // With a search / city filter only projects that match are shown (same filters as the Excel sheet).
// //   const filtering = Boolean(search || city);
// //   const siteFilter = (site) => {
// //     if (!filtering) return true;
// //     if (byProject.has(siteKey(site.name))) return true;
// //     const q = search.trim().toLowerCase();
// //     const nameHit =
// //       q && `${site.name} ${site.location || ""}`.toLowerCase().includes(q);
// //     const cityHit =
// //       city &&
// //       String(site.city || "")
// //         .toLowerCase()
// //         .includes(city.trim().toLowerCase());
// //     return Boolean((!q || nameHit) && (!city || cityHit) && (q || city));
// //   };

// //   const toggleIds = (ids, on) =>
// //     onSelectedChange(
// //       on
// //         ? [...new Set([...selected, ...ids])]
// //         : selected.filter((id) => !ids.includes(id)),
// //     );

// //   const removeUnit = async (unit) => {
// //     if (
// //       !(await confirmDialog({
// //         title: "Delete property?",
// //         message: `${unit.projectName}${unit.bhk ? ` · ${unit.bhk} BHK` : ""} will be deleted. This cannot be undone.`,
// //         confirmLabel: "Delete",
// //         cancelLabel: "Cancel",
// //         danger: true,
// //       }))
// //     )
// //       return;
// //     try {
// //       await propertyApi.remove(unit._id);
// //       toast.success("Property deleted.");
// //       onSelectedChange(selected.filter((id) => id !== unit._id));
// //       onChanged?.();
// //     } catch (err) {
// //       toast.error(
// //         err?.response?.data?.message || "Could not delete the property.",
// //       );
// //     }
// //   };

// //   const renderExtras = (site) => {
// //     const list = byProject.get(siteKey(site.name)) || [];
// //     if (!list.length)
// //       return (
// //         <p className="mt-3 rounded-lg bg-ink-50 px-3 py-2 text-xs text-ink-500 dark:bg-ink-800/60 dark:text-ink-400">
// //           No unit rows for this project yet — add a property with this project
// //           name.
// //         </p>
// //       );
// //     const ids = list.map((u) => u._id);
// //     const picked = ids.filter((id) => selected.includes(id)).length;
// //     const price = range(
// //       list.flatMap((u) => [u.budgetMin, u.budgetMax]),
// //       (n) => (mk.isAE ? mk.formatCompactMoney(n) : fmtMoney(n)),
// //     );
// //     const size = range(
// //       list.map((u) => u.sizeSqft),
// //       (n) => `${Number(n).toLocaleString(mk.isAE ? "en-AE" : "en-IN")} sq ft`,
// //     );
// //     const bhks = uniq(list.map((u) => u.bhk)).join(", ");
// //     const types = uniq(list.map((u) => u.propertyType)).join(", ");
// //     const amenities = uniq(list.flatMap((u) => u.amenities || []));
// //     const rera = uniq(list.map((u) => u.reraNumber)).join(", ");
// //     const metro = first(list, "nearbyMetro");
// //     const school = first(list, "nearbySchool");
// //     const hospital = first(list, "nearbyHospital");
// //     const maps = first(list, "mapsLink");
// //     const unitPhotos = !site.images?.length
// //       ? uniq(list.flatMap((u) => u.images || [])).slice(0, 6)
// //       : [];
// //     const inactive = list.every((u) => u.isActive === false);
// //     const isOpen = Boolean(open[site.nameKey || siteKey(site.name)]);
// //     const toggleOpen = () =>
// //       setOpen((o) => ({ ...o, [site.nameKey || siteKey(site.name)]: !isOpen }));
// //     return (
// //       <div className="mt-3 space-y-3">
// //         <div className="flex flex-wrap items-center gap-2 text-[11px]">
// //           {!readOnly && (
// //             <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-ink-600 dark:text-ink-300">
// //               <input
// //                 type="checkbox"
// //                 checked={picked === ids.length}
// //                 ref={(el) => {
// //                   if (el) el.indeterminate = picked > 0 && picked < ids.length;
// //                 }}
// //                 onChange={(e) => toggleIds(ids, e.target.checked)}
// //                 aria-label={`Select all units of ${site.name}`}
// //                 className="h-4 w-4"
// //               />
// //               {picked ? `${picked} selected` : "Select"}
// //             </label>
// //           )}
// //           {inactive && (
// //             <span className="rounded-full bg-ink-800/80 px-2 py-0.5 font-medium text-white">
// //               Inactive
// //             </span>
// //           )}
// //           {types && (
// //             <span className="rounded-full bg-ink-100 px-2 py-0.5 text-ink-600 dark:bg-ink-800 dark:text-ink-300">
// //               {types}
// //             </span>
// //           )}
// //           {bhks && (
// //             <span className="rounded-full bg-brand-100 px-2 py-0.5 font-medium text-brand-700 dark:bg-brand-900/30 dark:text-brand-200">
// //               {bhks} BHK
// //             </span>
// //           )}
// //           {mk.isAE && <PermitBadge units={list} />}
// //           {list.some((u) => u.parking) && (
// //             <span className="inline-flex items-center gap-1 rounded-full bg-ink-100 px-2 py-0.5 text-ink-600 dark:bg-ink-800 dark:text-ink-300">
// //               <Car size={10} /> Parking
// //             </span>
// //           )}
// //         </div>

// //         <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5">
// //           <Detail label="Builder">{first(list, "builderName")}</Detail>
// //           <Detail label="Price">{price || "Not set"}</Detail>
// //           <Detail label="Size">{size}</Detail>
// //           <Detail label={mk.isAE ? "Trakheesi" : "RERA"}>
// //             {mk.isAE ? uniq(list.map((u) => u.permitNumber)).join(", ") : rera}
// //           </Detail>
// //           <Detail label="Nearby metro">{metro}</Detail>
// //           <Detail label="Nearby school">{school}</Detail>
// //           <Detail label="Nearby hospital">{hospital}</Detail>
// //           <Detail label="Map">
// //             {maps && (
// //               <a
// //                 href={maps}
// //                 target="_blank"
// //                 rel="noreferrer"
// //                 className="inline-flex items-center gap-1 text-brand-600 hover:underline"
// //               >
// //                 <MapPin size={11} /> Open map
// //               </a>
// //             )}
// //           </Detail>
// //         </dl>
// //         {amenities.length > 0 && (
// //           <div className="flex flex-wrap gap-1">
// //             {amenities.slice(0, 12).map((a) => (
// //               <span
// //                 key={a}
// //                 className="rounded-full bg-ink-100 px-2 py-0.5 text-[11px] text-ink-600 dark:bg-ink-800 dark:text-ink-300"
// //               >
// //                 {a}
// //               </span>
// //             ))}
// //             {amenities.length > 12 && (
// //               <span className="px-1 text-[11px] text-ink-400">
// //                 +{amenities.length - 12} more
// //               </span>
// //             )}
// //           </div>
// //         )}
// //         {first(list, "description") && (
// //           <p className="line-clamp-3 text-xs text-ink-600 dark:text-ink-300">
// //             {first(list, "description")}
// //           </p>
// //         )}
// //         {unitPhotos.length > 0 && (
// //           <div className="flex gap-2 overflow-x-auto pb-1">
// //             {unitPhotos.map((url) => (
// //               <img
// //                 key={url}
// //                 src={url}
// //                 alt={`${site.name} photo`}
// //                 className="h-16 w-24 shrink-0 rounded-lg object-cover"
// //               />
// //             ))}
// //           </div>
// //         )}

// //         <div className="rounded-lg border border-ink-100 dark:border-ink-800">
// //           <button
// //             type="button"
// //             onClick={toggleOpen}
// //             aria-expanded={isOpen}
// //             className="flex w-full items-center justify-between px-3 py-2 text-xs font-semibold text-ink-700 dark:text-ink-200"
// //           >
// //             <span className="inline-flex items-center gap-1.5">
// //               <Home size={13} /> {list.length}{" "}
// //               {list.length === 1 ? "unit" : "units"} · edit / delete
// //             </span>
// //             <ChevronDown
// //               size={14}
// //               className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
// //             />
// //           </button>
// //           {isOpen && (
// //             <ul className="divide-y divide-ink-100 border-t border-ink-100 dark:divide-ink-800 dark:border-ink-800">
// //               {list.map((u) => (
// //                 <li
// //                   key={u._id}
// //                   className="flex items-center gap-2 px-3 py-2 text-xs"
// //                 >
// //                   {!readOnly && (
// //                     <input
// //                       type="checkbox"
// //                       checked={selected.includes(u._id)}
// //                       onChange={(e) => toggleIds([u._id], e.target.checked)}
// //                       aria-label={`Select ${u.projectName} ${u.bhk || ""}`}
// //                       className="h-4 w-4 shrink-0"
// //                     />
// //                   )}
// //                   <span className="min-w-0 flex-1 truncate text-ink-700 dark:text-ink-200">
// //                     {[
// //                       u.bhk && `${u.bhk} BHK`,
// //                       u.floor && `Floor ${u.floor}`,
// //                       u.sizeSqft && `${u.sizeSqft} sq ft`,
// //                       range([u.budgetMin, u.budgetMax], (n) =>
// //                         mk.isAE ? mk.formatCompactMoney(n) : fmtMoney(n),
// //                       ),
// //                       u.availability && u.availability !== "available"
// //                         ? u.availability
// //                         : "",
// //                     ]
// //                       .filter(Boolean)
// //                       .join(" · ") || "Unit"}
// //                   </span>
// //                   {mk.isAE && <PermitBadge units={[u]} />}
// //                   {!readOnly && (
// //                     <button
// //                       type="button"
// //                       onClick={() => onEdit(u)}
// //                       className="rounded p-1 text-ink-400 hover:text-brand-600"
// //                       aria-label="Edit unit"
// //                     >
// //                       <Pencil size={14} />
// //                     </button>
// //                   )}
// //                   {!readOnly && (
// //                     <button
// //                       type="button"
// //                       onClick={() => removeUnit(u)}
// //                       className="rounded p-1 text-ink-400 hover:text-red-600"
// //                       aria-label="Delete unit"
// //                     >
// //                       <Trash2 size={14} />
// //                     </button>
// //                   )}
// //                 </li>
// //               ))}
// //             </ul>
// //           )}
// //         </div>
// //       </div>
// //     );
// //   };

// //   return (
// //     <>
// //       {error && (
// //         <div
// //           role="alert"
// //           className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-200"
// //         >
// //           {error}
// //         </div>
// //       )}
// //       <SiteBrochures
// //         readOnly={readOnly}
// //         focusSite={focusSite}
// //         onFocusHandled={onFocusHandled}
// //         refreshKey={refreshKey}
// //         onChanged={onChanged}
// //         renderExtras={renderExtras}
// //         siteFilter={siteFilter}
// //         emptyText={filtering ? "No projects match your search." : undefined}
// //       />
// //     </>
// //   );
// // }

// import { useCallback, useEffect, useMemo, useState } from "react";
// import {
//   Car,
//   ChevronDown,
//   Home,
//   MapPin,
//   Pencil,
//   Trash2,
//   UserCheck,
// } from "lucide-react";
// import { propertyApi } from "../../api/propertyApi.js";
// import { orgApi } from "../../api/saasApi.js";
// import { siteKey } from "../../api/siteApi.js";
// import { confirmDialog, toast } from "../../components/ui/index.jsx";
// import SiteBrochures from "./SiteBrochures.jsx";
// import PermitBadge from "./PermitBadge.jsx";
// import { useMarket } from "../../lib/market.js";

// const PAGE = 100;
// const MAX_PAGES = 5;

// const fmtMoney = (n) =>
//   n >= 10000000
//     ? `₹${(n / 10000000).toFixed(2).replace(/\.?0+$/, "")} Cr`
//     : n >= 100000
//       ? `₹${(n / 100000).toFixed(1).replace(/\.0$/, "")} L`
//       : `₹${Number(n).toLocaleString("en-IN")}`;
// const range = (values, fmt) => {
//   const nums = values.filter((v) => Number.isFinite(v) && v > 0);
//   if (!nums.length) return "";
//   const lo = Math.min(...nums);
//   const hi = Math.max(...nums);
//   return lo === hi ? fmt(lo) : `${fmt(lo)} – ${fmt(hi)}`;
// };
// const first = (units, key) =>
//   units.map((u) => u[key]).find((v) => v && String(v).trim()) || "";
// const uniq = (list) => [
//   ...new Set(
//     list.map((v) => (v == null ? "" : String(v).trim())).filter(Boolean),
//   ),
// ];

// // Floor Rise / View PLC ko ek chhoti line me dikhao: "₹250 / sq ft from floor 20" ya "5%"
// const chargeText = (c, fmt) => {
//   if (!c || !c.enabled || !(Number(c.value) > 0)) return "";
//   const amount =
//     c.type === "percent"
//       ? `${Number(c.value)}%`
//       : `${fmt(Number(c.value))} / sq ft`;
//   const from = Number(c.fromFloor) > 0 ? ` from floor ${c.fromFloor}` : "";
//   const facings =
//     Array.isArray(c.facings) && c.facings.length
//       ? ` (${c.facings.join(", ")})`
//       : "";
//   return `${amount}${from}${facings}`;
// };

// function Detail({ label, children }) {
//   if (!children) return null;
//   return (
//     <div className="min-w-0">
//       <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">
//         {label}
//       </dt>
//       <dd className="mt-0.5 break-words text-xs text-ink-800 dark:text-ink-100">
//         {children}
//       </dd>
//     </div>
//   );
// }

// /**
//  * Properties → "Projects": the old "Sites & brochures" and "Cards" views in one.
//  * One card per project with every detail (from its unit rows), its brochure(s) and photos
//  * (the brochure / photo actions of SiteBrochures), plus select / edit / delete for its units.
//  */
// export default function ProjectsView({
//   readOnly = false,
//   search,
//   city,
//   selected,
//   onSelectedChange,
//   refreshKey,
//   focusSite,
//   onFocusHandled,
//   onChanged,
//   onEdit,
//   onExtractBrochure,
// }) {
//   const [units, setUnits] = useState([]);
//   const [error, setError] = useState("");
//   const [open, setOpen] = useState({});
//   const [team, setTeam] = useState([]);
//   const mk = useMarket();

//   // Owner only: team members a project can be assigned to.
//   useEffect(() => {
//     if (readOnly) return;
//     orgApi
//       .team()
//       .then((r) => setTeam((r.data.items || []).filter((m) => m.isActive)))
//       .catch(() => {});
//   }, [readOnly]);

//   const loadUnits = useCallback(async () => {
//     setError("");
//     try {
//       const all = [];
//       for (let page = 1; page <= MAX_PAGES; page += 1) {
//         const res = await propertyApi.list({
//           page,
//           limit: PAGE,
//           ...(search ? { search } : {}),
//           ...(city ? { city } : {}),
//         });
//         all.push(...(res.data.properties || []));
//         if (page >= (res.data.pagination?.totalPages || 1)) break;
//       }
//       setUnits(all);
//     } catch (err) {
//       setError(err?.response?.data?.message || "Could not load properties.");
//     }
//   }, [search, city]);
//   useEffect(() => {
//     loadUnits();
//   }, [loadUnits, refreshKey]);

//   const byProject = useMemo(() => {
//     const map = new Map();
//     units.forEach((u) => {
//       const k = siteKey(u.projectName);
//       if (!map.has(k)) map.set(k, []);
//       map.get(k).push(u);
//     });
//     return map;
//   }, [units]);

//   // With a search / city filter only projects that match are shown (same filters as the Excel sheet).
//   const filtering = Boolean(search || city);
//   const siteFilter = (site) => {
//     if (!filtering) return true;
//     if (byProject.has(siteKey(site.name))) return true;
//     const q = search.trim().toLowerCase();
//     const nameHit =
//       q && `${site.name} ${site.location || ""}`.toLowerCase().includes(q);
//     const cityHit =
//       city &&
//       String(site.city || "")
//         .toLowerCase()
//         .includes(city.trim().toLowerCase());
//     return Boolean((!q || nameHit) && (!city || cityHit) && (q || city));
//   };

//   const toggleIds = (ids, on) =>
//     onSelectedChange(
//       on
//         ? [...new Set([...selected, ...ids])]
//         : selected.filter((id) => !ids.includes(id)),
//     );

//   const removeUnit = async (unit) => {
//     if (
//       !(await confirmDialog({
//         title: "Delete property?",
//         message: `${unit.projectName}${unit.bhk ? ` · ${unit.bhk} BHK` : ""} will be deleted. This cannot be undone.`,
//         confirmLabel: "Delete",
//         cancelLabel: "Cancel",
//         danger: true,
//       }))
//     )
//       return;
//     try {
//       await propertyApi.remove(unit._id);
//       toast.success("Property deleted.");
//       onSelectedChange(selected.filter((id) => id !== unit._id));
//       onChanged?.();
//     } catch (err) {
//       toast.error(
//         err?.response?.data?.message || "Could not delete the property.",
//       );
//     }
//   };

//   // Assign every unit of a project to one team member (or nobody).
//   const assignProject = async (list, memberId) => {
//     const ids = list.map((u) => u._id);
//     try {
//       await Promise.all(
//         ids.map((id) =>
//           propertyApi.update(id, { assignedTo: memberId || null }),
//         ),
//       );
//       setUnits((prev) =>
//         prev.map((u) =>
//           ids.includes(u._id) ? { ...u, assignedTo: memberId || null } : u,
//         ),
//       );
//       toast.success(
//         memberId
//           ? "Project assigned. New enquiries go to this member."
//           : "Assignment removed.",
//       );
//     } catch (err) {
//       toast.error(
//         err?.response?.data?.message || "Could not assign the project.",
//       );
//     }
//   };

//   const renderExtras = (site) => {
//     const list = byProject.get(siteKey(site.name)) || [];
//     if (!list.length)
//       return {
//         summary: (
//           <p className="mt-3 rounded-lg bg-ink-50 px-3 py-2 text-xs text-ink-500 dark:bg-ink-800/60 dark:text-ink-400">
//             No unit rows for this project yet. Upload a brochure (AI fills the
//             details) or add a property with this project name.
//           </p>
//         ),
//         details: null,
//       };
//     const ids = list.map((u) => u._id);
//     const picked = ids.filter((id) => selected.includes(id)).length;
//     const price = range(
//       list.flatMap((u) => [u.budgetMin, u.budgetMax]),
//       (n) => (mk.isAE ? mk.formatCompactMoney(n) : fmtMoney(n)),
//     );
//     const size = range(
//       list.map((u) => u.sizeSqft),
//       (n) => `${Number(n).toLocaleString(mk.isAE ? "en-AE" : "en-IN")} sq ft`,
//     );
//     const bhks = uniq(list.map((u) => u.bhk)).join(", ");
//     const types = uniq(list.map((u) => u.propertyType)).join(", ");
//     const amenities = uniq(list.flatMap((u) => u.amenities || []));
//     const rera = uniq(list.map((u) => u.reraNumber)).join(", ");
//     const metro = first(list, "nearbyMetro");
//     const school = first(list, "nearbySchool");
//     const hospital = first(list, "nearbyHospital");
//     const maps = first(list, "mapsLink");
//     const money = (n) => (mk.isAE ? mk.formatCompactMoney(n) : fmtMoney(n));
//     const towers = list.flatMap((u) =>
//       (u.towers || []).map((t, i) => ({ ...t, _k: `${u._id}-${t._id || i}` })),
//     );
//     const floorRiseText = chargeText(
//       list.find((u) => u.floorRise?.enabled)?.floorRise,
//       money,
//     );
//     const viewPlcText = chargeText(
//       list.find((u) => u.viewPlc?.enabled)?.viewPlc,
//       money,
//     );
//     const unitPhotos = !site.images?.length
//       ? uniq(list.flatMap((u) => u.images || [])).slice(0, 6)
//       : [];
//     const inactive = list.every((u) => u.isActive === false);
//     const assignedIds = uniq(list.map((u) => u.assignedTo));
//     const amKey = `am-${site.nameKey || siteKey(site.name)}`;
//     const amOpen = Boolean(open[amKey]);
//     const isOpen = Boolean(open[site.nameKey || siteKey(site.name)]);
//     const toggleOpen = () =>
//       setOpen((o) => ({ ...o, [site.nameKey || siteKey(site.name)]: !isOpen }));
//     return {
//       summary: (
//         <div className="mt-3 space-y-3">
//           <div className="flex flex-wrap items-center gap-2 text-[11px]">
//             {!readOnly && (
//               <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-ink-600 dark:text-ink-300">
//                 <input
//                   type="checkbox"
//                   checked={picked === ids.length}
//                   ref={(el) => {
//                     if (el)
//                       el.indeterminate = picked > 0 && picked < ids.length;
//                   }}
//                   onChange={(e) => toggleIds(ids, e.target.checked)}
//                   aria-label={`Select all units of ${site.name}`}
//                   className="h-4 w-4"
//                 />
//                 {picked ? `${picked} selected` : "Select"}
//               </label>
//             )}
//             {inactive && (
//               <span className="rounded-full bg-ink-800/80 px-2 py-0.5 font-medium text-white">
//                 Inactive
//               </span>
//             )}
//             {types && (
//               <span className="rounded-full bg-ink-100 px-2 py-0.5 text-ink-600 dark:bg-ink-800 dark:text-ink-300">
//                 {types}
//               </span>
//             )}
//             {bhks && (
//               <span className="rounded-full bg-brand-100 px-2 py-0.5 font-medium text-brand-700 dark:bg-brand-900/30 dark:text-brand-200">
//                 {bhks} BHK
//               </span>
//             )}
//             {mk.isAE && <PermitBadge units={list} />}
//             {list.some((u) => u.parking) && (
//               <span className="inline-flex items-center gap-1 rounded-full bg-ink-100 px-2 py-0.5 text-ink-600 dark:bg-ink-800 dark:text-ink-300">
//                 <Car size={10} /> Parking
//               </span>
//             )}
//           </div>

//           <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-xl bg-ink-50 px-3.5 py-3 sm:grid-cols-4 dark:bg-ink-800/50">
//             {[
//               ["BHK", bhks ? `${bhks} BHK` : ""],
//               [
//                 mk.isAE ? "Trakheesi" : "RERA no.",
//                 mk.isAE
//                   ? uniq(list.map((u) => u.permitNumber)).join(", ")
//                   : rera,
//               ],
//               ["Price", price],
//               ["Size", size],
//             ].map(([label, value]) => (
//               <div key={label} className="min-w-0">
//                 <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">
//                   {label}
//                 </dt>
//                 <dd className="mt-0.5 break-words text-sm font-semibold text-ink-900 dark:text-white">
//                   {value || "—"}
//                 </dd>
//               </div>
//             ))}
//           </dl>

//           {!readOnly && team.length > 0 && (
//             <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 dark:border-emerald-900/40 dark:bg-emerald-900/10">
//               <div className="flex items-center gap-2.5">
//                 <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
//                   <UserCheck size={15} />
//                 </span>
//                 <div>
//                   <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
//                     Assigned to
//                   </p>
//                   <p className="text-xs text-ink-500 dark:text-ink-400">
//                     New enquiries for this project go to this member.
//                   </p>
//                 </div>
//               </div>
//               <select
//                 aria-label={`Assign ${site.name} to a team member`}
//                 className="input-field !w-auto min-w-[150px] !py-1.5 text-sm font-semibold"
//                 value={
//                   assignedIds.length === 1
//                     ? assignedIds[0]
//                     : assignedIds.length > 1
//                       ? "__mixed"
//                       : ""
//                 }
//                 onChange={(e) => assignProject(list, e.target.value)}
//               >
//                 <option value="">Nobody</option>
//                 {assignedIds.length > 1 && (
//                   <option value="__mixed" disabled>
//                     Mixed (pick to set all)
//                   </option>
//                 )}
//                 {team.map((m) => (
//                   <option key={m.id} value={m.id}>
//                     {m.name}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           )}
//         </div>
//       ),
//       details: (
//         <div className="space-y-3">
//           <section className="rounded-xl border border-ink-100 p-3 dark:border-ink-800">
//             <h4 className="mb-2 text-[11px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400">
//               Project details
//             </h4>
//             <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
//               <Detail label="Builder">{first(list, "builderName")}</Detail>
//               <Detail label="Property type">{types}</Detail>
//               <Detail label="Parking">
//                 {list.some((u) => u.parking) ? "Available" : ""}
//               </Detail>
//             </dl>
//             {(metro || school || hospital || maps) && (
//               <div className="mt-3 border-t border-ink-100 pt-3 dark:border-ink-800">
//                 <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-ink-400">
//                   Nearby
//                 </p>
//                 <dl className="space-y-1.5 text-xs">
//                   {[
//                     ["Metro", metro],
//                     ["School", school],
//                     ["Hospital", hospital],
//                   ]
//                     .filter(([, v]) => v)
//                     .map(([k, v]) => (
//                       <div key={k} className="flex gap-2">
//                         <dt className="w-16 shrink-0 text-ink-400">{k}</dt>
//                         <dd className="min-w-0 flex-1 break-words text-ink-800 dark:text-ink-100">
//                           {v}
//                         </dd>
//                       </div>
//                     ))}
//                 </dl>
//                 {maps && (
//                   <a
//                     href={maps}
//                     target="_blank"
//                     rel="noreferrer"
//                     className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline"
//                   >
//                     <MapPin size={12} /> Open map
//                   </a>
//                 )}
//               </div>
//             )}
//           </section>
//           {(floorRiseText || viewPlcText) && (
//             <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-lg bg-amber-50 px-3 py-2 dark:bg-amber-900/10">
//               <Detail label="Floor rise">{floorRiseText}</Detail>
//               <Detail label="Facing PLC">{viewPlcText}</Detail>
//             </dl>
//           )}
//           {towers.length > 0 && (
//             <div className="space-y-1.5">
//               <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">
//                 Towers ({towers.length})
//               </p>
//               {towers.map((t, i) => {
//                 const sba = range(
//                   [t.superBuiltUpMin, t.superBuiltUpMax],
//                   (n) =>
//                     `${Number(n).toLocaleString(mk.isAE ? "en-AE" : "en-IN")}`,
//                 );
//                 const carpet = range(
//                   [t.carpetMin, t.carpetMax],
//                   (n) =>
//                     `${Number(n).toLocaleString(mk.isAE ? "en-AE" : "en-IN")}`,
//                 );
//                 return (
//                   <div
//                     key={t._k}
//                     className="rounded-lg border border-ink-100 px-3 py-2 text-xs dark:border-ink-800"
//                   >
//                     <div className="flex items-center justify-between gap-2">
//                       <span className="font-semibold text-ink-800 dark:text-ink-100">
//                         {t.name || `Tower ${i + 1}`}
//                       </span>
//                       {t.totalFloors ? (
//                         <span className="text-ink-400">
//                           {t.totalFloors} floors
//                         </span>
//                       ) : null}
//                     </div>
//                     {Array.isArray(t.unitTypes) && t.unitTypes.length > 0 && (
//                       <div className="mt-1 flex flex-wrap gap-1">
//                         {t.unitTypes.map((u) => (
//                           <span
//                             key={u}
//                             className="rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-medium text-brand-700 dark:bg-brand-900/30 dark:text-brand-200"
//                           >
//                             {u}
//                           </span>
//                         ))}
//                       </div>
//                     )}
//                     {(sba || carpet) && (
//                       <p className="mt-1 text-ink-500 dark:text-ink-400">
//                         {[
//                           sba && `Super built-up ${sba} sq ft`,
//                           carpet && `Carpet ${carpet} sq ft`,
//                         ]
//                           .filter(Boolean)
//                           .join(" · ")}
//                       </p>
//                     )}
//                   </div>
//                 );
//               })}
//             </div>
//           )}
//           {amenities.length > 0 && (
//             <div>
//               <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-ink-400">
//                 Amenities ({amenities.length})
//               </p>
//               <div className="flex flex-wrap gap-1">
//                 {(amOpen ? amenities : amenities.slice(0, 8)).map((a) => (
//                   <span
//                     key={a}
//                     className="rounded-full bg-ink-100 px-2 py-0.5 text-[11px] text-ink-600 dark:bg-ink-800 dark:text-ink-300"
//                   >
//                     {a}
//                   </span>
//                 ))}
//                 {amenities.length > 8 && (
//                   <button
//                     type="button"
//                     onClick={() => setOpen((o) => ({ ...o, [amKey]: !amOpen }))}
//                     className="px-1 text-[11px] font-medium text-brand-600 hover:underline"
//                   >
//                     {amOpen ? "Show less" : `+${amenities.length - 8} more`}
//                   </button>
//                 )}
//               </div>
//             </div>
//           )}
//           {first(list, "description") && (
//             <p className="line-clamp-3 text-xs text-ink-600 dark:text-ink-300">
//               {first(list, "description")}
//             </p>
//           )}
//           {unitPhotos.length > 0 && (
//             <div className="flex gap-2 overflow-x-auto pb-1">
//               {unitPhotos.map((url) => (
//                 <img
//                   key={url}
//                   src={url}
//                   alt={`${site.name} photo`}
//                   className="h-16 w-24 shrink-0 rounded-lg object-cover"
//                 />
//               ))}
//             </div>
//           )}

//           <div className="rounded-lg border border-ink-100 dark:border-ink-800">
//             <button
//               type="button"
//               onClick={toggleOpen}
//               aria-expanded={isOpen}
//               className="flex w-full items-center justify-between px-3 py-2 text-xs font-semibold text-ink-700 dark:text-ink-200"
//             >
//               <span className="inline-flex items-center gap-1.5">
//                 <Home size={13} /> {list.length}{" "}
//                 {list.length === 1 ? "unit" : "units"} · edit / delete
//               </span>
//               <ChevronDown
//                 size={14}
//                 className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
//               />
//             </button>
//             {isOpen && (
//               <ul className="divide-y divide-ink-100 border-t border-ink-100 dark:divide-ink-800 dark:border-ink-800">
//                 {list.map((u) => (
//                   <li
//                     key={u._id}
//                     className="flex items-center gap-2 px-3 py-2 text-xs"
//                   >
//                     {!readOnly && (
//                       <input
//                         type="checkbox"
//                         checked={selected.includes(u._id)}
//                         onChange={(e) => toggleIds([u._id], e.target.checked)}
//                         aria-label={`Select ${u.projectName} ${u.bhk || ""}`}
//                         className="h-4 w-4 shrink-0"
//                       />
//                     )}
//                     <span className="min-w-0 flex-1 truncate text-ink-700 dark:text-ink-200">
//                       {[
//                         u.bhk && `${u.bhk} BHK`,
//                         u.towers?.length > 0 &&
//                           `${u.towers.length} ${u.towers.length === 1 ? "tower" : "towers"}`,
//                         u.floor && `Floor ${u.floor}`,
//                         u.sizeSqft && `${u.sizeSqft} sq ft`,
//                         range([u.budgetMin, u.budgetMax], (n) =>
//                           mk.isAE ? mk.formatCompactMoney(n) : fmtMoney(n),
//                         ),
//                         u.availability && u.availability !== "available"
//                           ? u.availability
//                           : "",
//                       ]
//                         .filter(Boolean)
//                         .join(" · ") || "Unit"}
//                     </span>
//                     {mk.isAE && <PermitBadge units={[u]} />}
//                     {!readOnly && (
//                       <button
//                         type="button"
//                         onClick={() => onEdit(u)}
//                         className="rounded p-1 text-ink-400 hover:text-brand-600"
//                         aria-label="Edit unit"
//                       >
//                         <Pencil size={14} />
//                       </button>
//                     )}
//                     {!readOnly && (
//                       <button
//                         type="button"
//                         onClick={() => removeUnit(u)}
//                         className="rounded p-1 text-ink-400 hover:text-red-600"
//                         aria-label="Delete unit"
//                       >
//                         <Trash2 size={14} />
//                       </button>
//                     )}
//                   </li>
//                 ))}
//               </ul>
//             )}
//           </div>
//         </div>
//       ),
//     };
//   };

//   return (
//     <>
//       {error && (
//         <div
//           role="alert"
//           className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-200"
//         >
//           {error}
//         </div>
//       )}
//       <SiteBrochures
//         readOnly={readOnly}
//         focusSite={focusSite}
//         onFocusHandled={onFocusHandled}
//         refreshKey={refreshKey}
//         onChanged={onChanged}
//         renderExtras={renderExtras}
//         onExtractBrochure={onExtractBrochure}
//         siteFilter={siteFilter}
//         emptyText={filtering ? "No projects match your search." : undefined}
//       />
//     </>
//   );
// }

// import { useCallback, useEffect, useMemo, useState } from "react";
// import { Car, ChevronDown, Home, MapPin, Pencil, Trash2 } from "lucide-react";
// import { propertyApi } from "../../api/propertyApi.js";
// import { siteKey } from "../../api/siteApi.js";
// import { confirmDialog, toast } from "../../components/ui/index.jsx";
// import SiteBrochures from "./SiteBrochures.jsx";
// import PermitBadge from "./PermitBadge.jsx";
// import { useMarket } from "../../lib/market.js";

// const PAGE = 100;
// const MAX_PAGES = 5;

// const fmtMoney = (n) =>
//   n >= 10000000
//     ? `₹${(n / 10000000).toFixed(2).replace(/\.?0+$/, "")} Cr`
//     : n >= 100000
//       ? `₹${(n / 100000).toFixed(1).replace(/\.0$/, "")} L`
//       : `₹${Number(n).toLocaleString("en-IN")}`;
// const range = (values, fmt) => {
//   const nums = values.filter((v) => Number.isFinite(v) && v > 0);
//   if (!nums.length) return "";
//   const lo = Math.min(...nums);
//   const hi = Math.max(...nums);
//   return lo === hi ? fmt(lo) : `${fmt(lo)} – ${fmt(hi)}`;
// };
// const first = (units, key) =>
//   units.map((u) => u[key]).find((v) => v && String(v).trim()) || "";
// const uniq = (list) => [
//   ...new Set(
//     list.map((v) => (v == null ? "" : String(v).trim())).filter(Boolean),
//   ),
// ];

// function Detail({ label, children }) {
//   if (!children) return null;
//   return (
//     <div className="min-w-0">
//       <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">
//         {label}
//       </dt>
//       <dd className="mt-0.5 break-words text-xs text-ink-800 dark:text-ink-100">
//         {children}
//       </dd>
//     </div>
//   );
// }

// /**
//  * Properties → "Projects": the old "Sites & brochures" and "Cards" views in one.
//  * One card per project with every detail (from its unit rows), its brochure(s) and photos
//  * (the brochure / photo actions of SiteBrochures), plus select / edit / delete for its units.
//  */
// export default function ProjectsView({
//   readOnly = false,
//   search,
//   city,
//   selected,
//   onSelectedChange,
//   refreshKey,
//   focusSite,
//   onFocusHandled,
//   onChanged,
//   onEdit,
// }) {
//   const [units, setUnits] = useState([]);
//   const [error, setError] = useState("");
//   const [open, setOpen] = useState({});
//   const mk = useMarket();

//   const loadUnits = useCallback(async () => {
//     setError("");
//     try {
//       const all = [];
//       for (let page = 1; page <= MAX_PAGES; page += 1) {
//         const res = await propertyApi.list({
//           page,
//           limit: PAGE,
//           ...(search ? { search } : {}),
//           ...(city ? { city } : {}),
//         });
//         all.push(...(res.data.properties || []));
//         if (page >= (res.data.pagination?.totalPages || 1)) break;
//       }
//       setUnits(all);
//     } catch (err) {
//       setError(err?.response?.data?.message || "Could not load properties.");
//     }
//   }, [search, city]);
//   useEffect(() => {
//     loadUnits();
//   }, [loadUnits, refreshKey]);

//   const byProject = useMemo(() => {
//     const map = new Map();
//     units.forEach((u) => {
//       const k = siteKey(u.projectName);
//       if (!map.has(k)) map.set(k, []);
//       map.get(k).push(u);
//     });
//     return map;
//   }, [units]);

//   // With a search / city filter only projects that match are shown (same filters as the Excel sheet).
//   const filtering = Boolean(search || city);
//   const siteFilter = (site) => {
//     if (!filtering) return true;
//     if (byProject.has(siteKey(site.name))) return true;
//     const q = search.trim().toLowerCase();
//     const nameHit =
//       q && `${site.name} ${site.location || ""}`.toLowerCase().includes(q);
//     const cityHit =
//       city &&
//       String(site.city || "")
//         .toLowerCase()
//         .includes(city.trim().toLowerCase());
//     return Boolean((!q || nameHit) && (!city || cityHit) && (q || city));
//   };

//   const toggleIds = (ids, on) =>
//     onSelectedChange(
//       on
//         ? [...new Set([...selected, ...ids])]
//         : selected.filter((id) => !ids.includes(id)),
//     );

//   const removeUnit = async (unit) => {
//     if (
//       !(await confirmDialog({
//         title: "Delete property?",
//         message: `${unit.projectName}${unit.bhk ? ` · ${unit.bhk} BHK` : ""} will be deleted. This cannot be undone.`,
//         confirmLabel: "Delete",
//         cancelLabel: "Cancel",
//         danger: true,
//       }))
//     )
//       return;
//     try {
//       await propertyApi.remove(unit._id);
//       toast.success("Property deleted.");
//       onSelectedChange(selected.filter((id) => id !== unit._id));
//       onChanged?.();
//     } catch (err) {
//       toast.error(
//         err?.response?.data?.message || "Could not delete the property.",
//       );
//     }
//   };

//   const renderExtras = (site) => {
//     const list = byProject.get(siteKey(site.name)) || [];
//     if (!list.length)
//       return (
//         <p className="mt-3 rounded-lg bg-ink-50 px-3 py-2 text-xs text-ink-500 dark:bg-ink-800/60 dark:text-ink-400">
//           No unit rows for this project yet — add a property with this project
//           name.
//         </p>
//       );
//     const ids = list.map((u) => u._id);
//     const picked = ids.filter((id) => selected.includes(id)).length;
//     const price = range(
//       list.flatMap((u) => [u.budgetMin, u.budgetMax]),
//       (n) => (mk.isAE ? mk.formatCompactMoney(n) : fmtMoney(n)),
//     );
//     const size = range(
//       list.map((u) => u.sizeSqft),
//       (n) => `${Number(n).toLocaleString(mk.isAE ? "en-AE" : "en-IN")} sq ft`,
//     );
//     const bhks = uniq(list.map((u) => u.bhk)).join(", ");
//     const types = uniq(list.map((u) => u.propertyType)).join(", ");
//     const amenities = uniq(list.flatMap((u) => u.amenities || []));
//     const rera = uniq(list.map((u) => u.reraNumber)).join(", ");
//     const metro = first(list, "nearbyMetro");
//     const school = first(list, "nearbySchool");
//     const hospital = first(list, "nearbyHospital");
//     const maps = first(list, "mapsLink");
//     const unitPhotos = !site.images?.length
//       ? uniq(list.flatMap((u) => u.images || [])).slice(0, 6)
//       : [];
//     const inactive = list.every((u) => u.isActive === false);
//     const isOpen = Boolean(open[site.nameKey || siteKey(site.name)]);
//     const toggleOpen = () =>
//       setOpen((o) => ({ ...o, [site.nameKey || siteKey(site.name)]: !isOpen }));
//     return (
//       <div className="mt-3 space-y-3">
//         <div className="flex flex-wrap items-center gap-2 text-[11px]">
//           {!readOnly && (
//             <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-ink-600 dark:text-ink-300">
//               <input
//                 type="checkbox"
//                 checked={picked === ids.length}
//                 ref={(el) => {
//                   if (el) el.indeterminate = picked > 0 && picked < ids.length;
//                 }}
//                 onChange={(e) => toggleIds(ids, e.target.checked)}
//                 aria-label={`Select all units of ${site.name}`}
//                 className="h-4 w-4"
//               />
//               {picked ? `${picked} selected` : "Select"}
//             </label>
//           )}
//           {inactive && (
//             <span className="rounded-full bg-ink-800/80 px-2 py-0.5 font-medium text-white">
//               Inactive
//             </span>
//           )}
//           {types && (
//             <span className="rounded-full bg-ink-100 px-2 py-0.5 text-ink-600 dark:bg-ink-800 dark:text-ink-300">
//               {types}
//             </span>
//           )}
//           {bhks && (
//             <span className="rounded-full bg-brand-100 px-2 py-0.5 font-medium text-brand-700 dark:bg-brand-900/30 dark:text-brand-200">
//               {bhks} BHK
//             </span>
//           )}
//           {mk.isAE && <PermitBadge units={list} />}
//           {list.some((u) => u.parking) && (
//             <span className="inline-flex items-center gap-1 rounded-full bg-ink-100 px-2 py-0.5 text-ink-600 dark:bg-ink-800 dark:text-ink-300">
//               <Car size={10} /> Parking
//             </span>
//           )}
//         </div>

//         <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5">
//           <Detail label="Builder">{first(list, "builderName")}</Detail>
//           <Detail label="Price">{price || "Not set"}</Detail>
//           <Detail label="Size">{size}</Detail>
//           <Detail label={mk.isAE ? "Trakheesi" : "RERA"}>
//             {mk.isAE ? uniq(list.map((u) => u.permitNumber)).join(", ") : rera}
//           </Detail>
//           <Detail label="Nearby metro">{metro}</Detail>
//           <Detail label="Nearby school">{school}</Detail>
//           <Detail label="Nearby hospital">{hospital}</Detail>
//           <Detail label="Map">
//             {maps && (
//               <a
//                 href={maps}
//                 target="_blank"
//                 rel="noreferrer"
//                 className="inline-flex items-center gap-1 text-brand-600 hover:underline"
//               >
//                 <MapPin size={11} /> Open map
//               </a>
//             )}
//           </Detail>
//         </dl>
//         {amenities.length > 0 && (
//           <div className="flex flex-wrap gap-1">
//             {amenities.slice(0, 12).map((a) => (
//               <span
//                 key={a}
//                 className="rounded-full bg-ink-100 px-2 py-0.5 text-[11px] text-ink-600 dark:bg-ink-800 dark:text-ink-300"
//               >
//                 {a}
//               </span>
//             ))}
//             {amenities.length > 12 && (
//               <span className="px-1 text-[11px] text-ink-400">
//                 +{amenities.length - 12} more
//               </span>
//             )}
//           </div>
//         )}
//         {first(list, "description") && (
//           <p className="line-clamp-3 text-xs text-ink-600 dark:text-ink-300">
//             {first(list, "description")}
//           </p>
//         )}
//         {unitPhotos.length > 0 && (
//           <div className="flex gap-2 overflow-x-auto pb-1">
//             {unitPhotos.map((url) => (
//               <img
//                 key={url}
//                 src={url}
//                 alt={`${site.name} photo`}
//                 className="h-16 w-24 shrink-0 rounded-lg object-cover"
//               />
//             ))}
//           </div>
//         )}

//         <div className="rounded-lg border border-ink-100 dark:border-ink-800">
//           <button
//             type="button"
//             onClick={toggleOpen}
//             aria-expanded={isOpen}
//             className="flex w-full items-center justify-between px-3 py-2 text-xs font-semibold text-ink-700 dark:text-ink-200"
//           >
//             <span className="inline-flex items-center gap-1.5">
//               <Home size={13} /> {list.length}{" "}
//               {list.length === 1 ? "unit" : "units"} · edit / delete
//             </span>
//             <ChevronDown
//               size={14}
//               className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
//             />
//           </button>
//           {isOpen && (
//             <ul className="divide-y divide-ink-100 border-t border-ink-100 dark:divide-ink-800 dark:border-ink-800">
//               {list.map((u) => (
//                 <li
//                   key={u._id}
//                   className="flex items-center gap-2 px-3 py-2 text-xs"
//                 >
//                   {!readOnly && (
//                     <input
//                       type="checkbox"
//                       checked={selected.includes(u._id)}
//                       onChange={(e) => toggleIds([u._id], e.target.checked)}
//                       aria-label={`Select ${u.projectName} ${u.bhk || ""}`}
//                       className="h-4 w-4 shrink-0"
//                     />
//                   )}
//                   <span className="min-w-0 flex-1 truncate text-ink-700 dark:text-ink-200">
//                     {[
//                       u.bhk && `${u.bhk} BHK`,
//                       u.floor && `Floor ${u.floor}`,
//                       u.sizeSqft && `${u.sizeSqft} sq ft`,
//                       range([u.budgetMin, u.budgetMax], (n) =>
//                         mk.isAE ? mk.formatCompactMoney(n) : fmtMoney(n),
//                       ),
//                       u.availability && u.availability !== "available"
//                         ? u.availability
//                         : "",
//                     ]
//                       .filter(Boolean)
//                       .join(" · ") || "Unit"}
//                   </span>
//                   {mk.isAE && <PermitBadge units={[u]} />}
//                   {!readOnly && (
//                     <button
//                       type="button"
//                       onClick={() => onEdit(u)}
//                       className="rounded p-1 text-ink-400 hover:text-brand-600"
//                       aria-label="Edit unit"
//                     >
//                       <Pencil size={14} />
//                     </button>
//                   )}
//                   {!readOnly && (
//                     <button
//                       type="button"
//                       onClick={() => removeUnit(u)}
//                       className="rounded p-1 text-ink-400 hover:text-red-600"
//                       aria-label="Delete unit"
//                     >
//                       <Trash2 size={14} />
//                     </button>
//                   )}
//                 </li>
//               ))}
//             </ul>
//           )}
//         </div>
//       </div>
//     );
//   };

//   return (
//     <>
//       {error && (
//         <div
//           role="alert"
//           className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-200"
//         >
//           {error}
//         </div>
//       )}
//       <SiteBrochures
//         readOnly={readOnly}
//         focusSite={focusSite}
//         onFocusHandled={onFocusHandled}
//         refreshKey={refreshKey}
//         onChanged={onChanged}
//         renderExtras={renderExtras}
//         siteFilter={siteFilter}
//         emptyText={filtering ? "No projects match your search." : undefined}
//       />
//     </>
//   );
// }

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Car,
  ChevronDown,
  Home,
  MapPin,
  Pencil,
  Trash2,
  UserCheck,
} from "lucide-react";
import { propertyApi } from "../../api/propertyApi.js";
import { orgApi } from "../../api/saasApi.js";
import { siteKey } from "../../api/siteApi.js";
import { confirmDialog, toast } from "../../components/ui/index.jsx";
import SiteBrochures from "./SiteBrochures.jsx";
import PermitBadge from "./PermitBadge.jsx";
import { useMarket } from "../../lib/market.js";

const PAGE = 100;
const MAX_PAGES = 5;

const fmtMoney = (n) =>
  n >= 10000000
    ? `₹${(n / 10000000).toFixed(2).replace(/\.?0+$/, "")} Cr`
    : n >= 100000
      ? `₹${(n / 100000).toFixed(1).replace(/\.0$/, "")} L`
      : `₹${Number(n).toLocaleString("en-IN")}`;
const range = (values, fmt) => {
  const nums = values.filter((v) => Number.isFinite(v) && v > 0);
  if (!nums.length) return "";
  const lo = Math.min(...nums);
  const hi = Math.max(...nums);
  return lo === hi ? fmt(lo) : `${fmt(lo)} – ${fmt(hi)}`;
};
const first = (units, key) =>
  units.map((u) => u[key]).find((v) => v && String(v).trim()) || "";
const uniq = (list) => [
  ...new Set(
    list.map((v) => (v == null ? "" : String(v).trim())).filter(Boolean),
  ),
];

// Floor Rise / View PLC ko ek chhoti line me dikhao: "₹250 / sq ft from floor 20" ya "5%"
const chargeText = (c, fmt) => {
  if (!c || !c.enabled || !(Number(c.value) > 0)) return "";
  const amount =
    c.type === "percent"
      ? `${Number(c.value)}%`
      : `${fmt(Number(c.value))} / sq ft`;
  const from = Number(c.fromFloor) > 0 ? ` from floor ${c.fromFloor}` : "";
  const facings =
    Array.isArray(c.facings) && c.facings.length
      ? ` (${c.facings.join(", ")})`
      : "";
  return `${amount}${from}${facings}`;
};

function Detail({ label, children }) {
  if (!children) return null;
  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">
        {label}
      </dt>
      <dd className="mt-0.5 break-words text-xs text-ink-800 dark:text-ink-100">
        {children}
      </dd>
    </div>
  );
}

/**
 * Properties → "Projects": the old "Sites & brochures" and "Cards" views in one.
 * One card per project with every detail (from its unit rows), its brochure(s) and photos
 * (the brochure / photo actions of SiteBrochures), plus select / edit / delete for its units.
 */
export default function ProjectsView({
  readOnly = false,
  search,
  city,
  selected,
  onSelectedChange,
  refreshKey,
  focusSite,
  onFocusHandled,
  onChanged,
  onEdit,
  onExtractBrochure,
}) {
  const [units, setUnits] = useState([]);
  const [error, setError] = useState("");
  const [open, setOpen] = useState({});
  const [team, setTeam] = useState([]);
  const mk = useMarket();

  // Owner only: team members a project can be assigned to.
  useEffect(() => {
    if (readOnly) return;
    orgApi
      .team()
      .then((r) => setTeam((r.data.items || []).filter((m) => m.isActive)))
      .catch(() => {});
  }, [readOnly]);

  const loadUnits = useCallback(async () => {
    setError("");
    try {
      const all = [];
      for (let page = 1; page <= MAX_PAGES; page += 1) {
        const res = await propertyApi.list({
          page,
          limit: PAGE,
          ...(search ? { search } : {}),
          ...(city ? { city } : {}),
        });
        all.push(...(res.data.properties || []));
        if (page >= (res.data.pagination?.totalPages || 1)) break;
      }
      setUnits(all);
    } catch (err) {
      setError(err?.response?.data?.message || "Could not load properties.");
    }
  }, [search, city]);
  useEffect(() => {
    loadUnits();
  }, [loadUnits, refreshKey]);

  const byProject = useMemo(() => {
    const map = new Map();
    units.forEach((u) => {
      const k = siteKey(u.projectName);
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(u);
    });
    return map;
  }, [units]);

  // With a search / city filter only projects that match are shown (same filters as the Excel sheet).
  const filtering = Boolean(search || city);
  const siteFilter = (site) => {
    if (!filtering) return true;
    if (byProject.has(siteKey(site.name))) return true;
    const q = search.trim().toLowerCase();
    const nameHit =
      q && `${site.name} ${site.location || ""}`.toLowerCase().includes(q);
    const cityHit =
      city &&
      String(site.city || "")
        .toLowerCase()
        .includes(city.trim().toLowerCase());
    return Boolean((!q || nameHit) && (!city || cityHit) && (q || city));
  };

  const toggleIds = (ids, on) =>
    onSelectedChange(
      on
        ? [...new Set([...selected, ...ids])]
        : selected.filter((id) => !ids.includes(id)),
    );

  const removeUnit = async (unit) => {
    if (
      !(await confirmDialog({
        title: "Delete property?",
        message: `${unit.projectName}${unit.bhk ? ` · ${unit.bhk} BHK` : ""} will be deleted. This cannot be undone.`,
        confirmLabel: "Delete",
        cancelLabel: "Cancel",
        danger: true,
      }))
    )
      return;
    try {
      await propertyApi.remove(unit._id);
      toast.success("Property deleted.");
      onSelectedChange(selected.filter((id) => id !== unit._id));
      onChanged?.();
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Could not delete the property.",
      );
    }
  };

  // Assign every unit of a project to one team member (or nobody).
  const assignProject = async (list, memberId) => {
    const ids = list.map((u) => u._id);
    try {
      await Promise.all(
        ids.map((id) =>
          propertyApi.update(id, { assignedTo: memberId || null }),
        ),
      );
      setUnits((prev) =>
        prev.map((u) =>
          ids.includes(u._id) ? { ...u, assignedTo: memberId || null } : u,
        ),
      );
      toast.success(
        memberId
          ? "Project assigned. New enquiries go to this member."
          : "Assignment removed.",
      );
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Could not assign the project.",
      );
    }
  };

  const renderExtras = (site) => {
    const list = byProject.get(siteKey(site.name)) || [];
    if (!list.length)
      return {
        summary: (
          <p className="mt-3 rounded-lg bg-ink-50 px-3 py-2 text-xs text-ink-500 dark:bg-ink-800/60 dark:text-ink-400">
            No unit rows for this project yet. Upload a brochure (AI fills the
            details) or add a property with this project name.
          </p>
        ),
        details: null,
      };
    const ids = list.map((u) => u._id);
    const picked = ids.filter((id) => selected.includes(id)).length;
    const price = range(
      list.flatMap((u) => [u.budgetMin, u.budgetMax]),
      (n) => (mk.isAE ? mk.formatCompactMoney(n) : fmtMoney(n)),
    );
    const size = range(
      list.map((u) => u.sizeSqft),
      (n) => `${Number(n).toLocaleString(mk.isAE ? "en-AE" : "en-IN")} sq ft`,
    );
    const bhks = uniq(list.map((u) => u.bhk)).join(", ");
    const types = uniq(list.map((u) => u.propertyType)).join(", ");
    const amenities = uniq(list.flatMap((u) => u.amenities || []));
    const rera = uniq(list.map((u) => u.reraNumber)).join(", ");
    const metro = first(list, "nearbyMetro");
    const school = first(list, "nearbySchool");
    const hospital = first(list, "nearbyHospital");
    const maps = first(list, "mapsLink");
    const money = (n) => (mk.isAE ? mk.formatCompactMoney(n) : fmtMoney(n));
    const towers = list.flatMap((u) =>
      (u.towers || []).map((t, i) => ({ ...t, _k: `${u._id}-${t._id || i}` })),
    );
    const floorRiseText = chargeText(
      list.find((u) => u.floorRise?.enabled)?.floorRise,
      money,
    );
    const viewPlcText = chargeText(
      list.find((u) => u.viewPlc?.enabled)?.viewPlc,
      money,
    );
    const unitPhotos = !site.images?.length
      ? uniq(list.flatMap((u) => u.images || [])).slice(0, 6)
      : [];
    const inactive = list.every((u) => u.isActive === false);
    const assignedIds = uniq(list.map((u) => u.assignedTo));
    const amKey = `am-${site.nameKey || siteKey(site.name)}`;
    const amOpen = Boolean(open[amKey]);
    const isOpen = Boolean(open[site.nameKey || siteKey(site.name)]);
    const toggleOpen = () =>
      setOpen((o) => ({ ...o, [site.nameKey || siteKey(site.name)]: !isOpen }));
    const factsDl = (
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-xl bg-ink-50 px-3.5 py-3 sm:grid-cols-4 dark:bg-ink-800/50">
        {[
          ["BHK", bhks ? `${bhks} BHK` : ""],
          [
            mk.isAE ? "Trakheesi" : "RERA no.",
            mk.isAE ? uniq(list.map((u) => u.permitNumber)).join(", ") : rera,
          ],
          ["Price", price],
          ["Size", size],
        ].map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">
              {label}
            </dt>
            <dd className="mt-0.5 break-words text-sm font-semibold text-ink-900 dark:text-white">
              {value || "—"}
            </dd>
          </div>
        ))}
      </dl>
    );

    return {
      summary: (
        <div className="mt-3 space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            {!readOnly && (
              <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-ink-600 dark:text-ink-300">
                <input
                  type="checkbox"
                  checked={picked === ids.length}
                  ref={(el) => {
                    if (el)
                      el.indeterminate = picked > 0 && picked < ids.length;
                  }}
                  onChange={(e) => toggleIds(ids, e.target.checked)}
                  aria-label={`Select all units of ${site.name}`}
                  className="h-4 w-4"
                />
                {picked ? `${picked} selected` : "Select"}
              </label>
            )}
            {inactive && (
              <span className="rounded-full bg-ink-800/80 px-2 py-0.5 font-medium text-white">
                Inactive
              </span>
            )}
            {types && (
              <span className="rounded-full bg-ink-100 px-2 py-0.5 text-ink-600 dark:bg-ink-800 dark:text-ink-300">
                {types}
              </span>
            )}
            {bhks && (
              <span className="rounded-full bg-brand-100 px-2 py-0.5 font-medium text-brand-700 dark:bg-brand-900/30 dark:text-brand-200">
                {bhks} BHK
              </span>
            )}
            {mk.isAE && <PermitBadge units={list} />}
            {list.some((u) => u.parking) && (
              <span className="inline-flex items-center gap-1 rounded-full bg-ink-100 px-2 py-0.5 text-ink-600 dark:bg-ink-800 dark:text-ink-300">
                <Car size={10} /> Parking
              </span>
            )}
          </div>

          {factsDl}

          {!readOnly && team.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 dark:border-emerald-900/40 dark:bg-emerald-900/10">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <UserCheck size={15} />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                    Assigned to
                  </p>
                  <p className="text-xs text-ink-500 dark:text-ink-400">
                    New enquiries for this project go to this member.
                  </p>
                </div>
              </div>
              <select
                aria-label={`Assign ${site.name} to a team member`}
                className="input-field !w-auto min-w-[150px] !py-1.5 text-sm font-semibold"
                value={
                  assignedIds.length === 1
                    ? assignedIds[0]
                    : assignedIds.length > 1
                      ? "__mixed"
                      : ""
                }
                onChange={(e) => assignProject(list, e.target.value)}
              >
                <option value="">Nobody</option>
                {assignedIds.length > 1 && (
                  <option value="__mixed" disabled>
                    Mixed (pick to set all)
                  </option>
                )}
                {team.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      ),
      details: (
        <div className="space-y-3">
          {factsDl}
          <section className="rounded-xl border border-ink-100 p-3 dark:border-ink-800">
            <h4 className="mb-2 text-[11px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400">
              Project details
            </h4>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
              <Detail label="Builder">{first(list, "builderName")}</Detail>
              <Detail label="Property type">{types}</Detail>
              <Detail label="Parking">
                {list.some((u) => u.parking) ? "Available" : ""}
              </Detail>
            </dl>
            {(metro || school || hospital || maps) && (
              <div className="mt-3 border-t border-ink-100 pt-3 dark:border-ink-800">
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-ink-400">
                  Nearby
                </p>
                <dl className="space-y-1.5 text-xs">
                  {[
                    ["Metro", metro],
                    ["School", school],
                    ["Hospital", hospital],
                  ]
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <div key={k} className="flex gap-2">
                        <dt className="w-16 shrink-0 text-ink-400">{k}</dt>
                        <dd className="min-w-0 flex-1 break-words text-ink-800 dark:text-ink-100">
                          {v}
                        </dd>
                      </div>
                    ))}
                </dl>
                {maps && (
                  <a
                    href={maps}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline"
                  >
                    <MapPin size={12} /> Open map
                  </a>
                )}
              </div>
            )}
          </section>
          {(floorRiseText || viewPlcText) && (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-lg bg-amber-50 px-3 py-2 dark:bg-amber-900/10">
              <Detail label="Floor rise">{floorRiseText}</Detail>
              <Detail label="Facing PLC">{viewPlcText}</Detail>
            </dl>
          )}
          {towers.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">
                Towers ({towers.length})
              </p>
              {towers.map((t, i) => {
                const sba = range(
                  [t.superBuiltUpMin, t.superBuiltUpMax],
                  (n) =>
                    `${Number(n).toLocaleString(mk.isAE ? "en-AE" : "en-IN")}`,
                );
                const carpet = range(
                  [t.carpetMin, t.carpetMax],
                  (n) =>
                    `${Number(n).toLocaleString(mk.isAE ? "en-AE" : "en-IN")}`,
                );
                return (
                  <div
                    key={t._k}
                    className="rounded-lg border border-ink-100 px-3 py-2 text-xs dark:border-ink-800"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-ink-800 dark:text-ink-100">
                        {t.name || `Tower ${i + 1}`}
                      </span>
                      {t.totalFloors ? (
                        <span className="text-ink-400">
                          {t.totalFloors} floors
                        </span>
                      ) : null}
                    </div>
                    {Array.isArray(t.unitTypes) && t.unitTypes.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {t.unitTypes.map((u) => (
                          <span
                            key={u}
                            className="rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-medium text-brand-700 dark:bg-brand-900/30 dark:text-brand-200"
                          >
                            {u}
                          </span>
                        ))}
                      </div>
                    )}
                    {(sba || carpet) && (
                      <p className="mt-1 text-ink-500 dark:text-ink-400">
                        {[
                          sba && `Super built-up ${sba} sq ft`,
                          carpet && `Carpet ${carpet} sq ft`,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
          {amenities.length > 0 && (
            <div>
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-ink-400">
                Amenities ({amenities.length})
              </p>
              <div className="flex flex-wrap gap-1">
                {(amOpen ? amenities : amenities.slice(0, 8)).map((a) => (
                  <span
                    key={a}
                    className="rounded-full bg-ink-100 px-2 py-0.5 text-[11px] text-ink-600 dark:bg-ink-800 dark:text-ink-300"
                  >
                    {a}
                  </span>
                ))}
                {amenities.length > 8 && (
                  <button
                    type="button"
                    onClick={() => setOpen((o) => ({ ...o, [amKey]: !amOpen }))}
                    className="px-1 text-[11px] font-medium text-brand-600 hover:underline"
                  >
                    {amOpen ? "Show less" : `+${amenities.length - 8} more`}
                  </button>
                )}
              </div>
            </div>
          )}
          {first(list, "description") && (
            <p className="line-clamp-3 text-xs text-ink-600 dark:text-ink-300">
              {first(list, "description")}
            </p>
          )}
          {unitPhotos.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {unitPhotos.map((url) => (
                <img
                  key={url}
                  src={url}
                  alt={`${site.name} photo`}
                  className="h-16 w-24 shrink-0 rounded-lg object-cover"
                />
              ))}
            </div>
          )}

          <div className="rounded-lg border border-ink-100 dark:border-ink-800">
            <button
              type="button"
              onClick={toggleOpen}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between px-3 py-2 text-xs font-semibold text-ink-700 dark:text-ink-200"
            >
              <span className="inline-flex items-center gap-1.5">
                <Home size={13} /> {list.length}{" "}
                {list.length === 1 ? "unit" : "units"} · edit / delete
              </span>
              <ChevronDown
                size={14}
                className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
              />
            </button>
            {isOpen && (
              <ul className="divide-y divide-ink-100 border-t border-ink-100 dark:divide-ink-800 dark:border-ink-800">
                {list.map((u) => (
                  <li
                    key={u._id}
                    className="flex items-center gap-2 px-3 py-2 text-xs"
                  >
                    {!readOnly && (
                      <input
                        type="checkbox"
                        checked={selected.includes(u._id)}
                        onChange={(e) => toggleIds([u._id], e.target.checked)}
                        aria-label={`Select ${u.projectName} ${u.bhk || ""}`}
                        className="h-4 w-4 shrink-0"
                      />
                    )}
                    <span className="min-w-0 flex-1 truncate text-ink-700 dark:text-ink-200">
                      {[
                        u.bhk && `${u.bhk} BHK`,
                        u.towers?.length > 0 &&
                          `${u.towers.length} ${u.towers.length === 1 ? "tower" : "towers"}`,
                        u.floor && `Floor ${u.floor}`,
                        u.sizeSqft && `${u.sizeSqft} sq ft`,
                        range([u.budgetMin, u.budgetMax], (n) =>
                          mk.isAE ? mk.formatCompactMoney(n) : fmtMoney(n),
                        ),
                        u.availability && u.availability !== "available"
                          ? u.availability
                          : "",
                      ]
                        .filter(Boolean)
                        .join(" · ") || "Unit"}
                    </span>
                    {mk.isAE && <PermitBadge units={[u]} />}
                    {!readOnly && (
                      <button
                        type="button"
                        onClick={() => onEdit(u)}
                        className="rounded p-1 text-ink-400 hover:text-brand-600"
                        aria-label="Edit unit"
                      >
                        <Pencil size={14} />
                      </button>
                    )}
                    {!readOnly && (
                      <button
                        type="button"
                        onClick={() => removeUnit(u)}
                        className="rounded p-1 text-ink-400 hover:text-red-600"
                        aria-label="Delete unit"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ),
    };
  };

  return (
    <>
      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-200"
        >
          {error}
        </div>
      )}
      <SiteBrochures
        readOnly={readOnly}
        focusSite={focusSite}
        onFocusHandled={onFocusHandled}
        refreshKey={refreshKey}
        onChanged={onChanged}
        renderExtras={renderExtras}
        onExtractBrochure={onExtractBrochure}
        siteFilter={siteFilter}
        emptyText={filtering ? "No projects match your search." : undefined}
      />
    </>
  );
}
