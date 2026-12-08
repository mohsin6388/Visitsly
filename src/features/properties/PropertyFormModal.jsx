// import { useState } from "react";
// import { X } from "lucide-react";
// import { propertyApi } from "../../api/propertyApi.js";
// import { uploadApi } from "../../api/uploadApi.js";
// import { uploadErrorMessage } from "../../lib/uploadError.js";
// import { useMarket } from "../../lib/market.js";

// const PROPERTY_TYPES = [
//   "Apartment",
//   "Villa",
//   "Plot",
//   "Commercial",
//   "Studio",
//   "Penthouse",
// ];

// const EMPTY_FORM = {
//   projectName: "",
//   builderName: "",
//   propertyType: "Apartment",
//   bhk: "",
//   location: "",
//   city: "",
//   budgetMin: "",
//   budgetMax: "",
//   sizeSqft: "",
//   amenitiesText: "",
//   parking: false,
//   reraNumber: "",
//   permitNumber: "",
//   permitExpiry: "",
//   permitQrUrl: "",
//   developerName: "",
//   handoverDate: "",
//   isFreehold: "",
//   serviceChargePerSqft: "",
//   escrowAccountNote: "",
//   nearbyMetro: "",
//   nearbySchool: "",
//   nearbyHospital: "",
//   mapsLink: "",
//   description: "",
//   imagesText: "",
//   isActive: true,
// };

// export default function PropertyFormModal({ property, onClose, onSaved }) {
//   const mk = useMarket();
//   const isEdit = Boolean(property);
//   const [form, setForm] = useState(() =>
//     isEdit
//       ? {
//           projectName: property.projectName || "",
//           builderName: property.builderName || "",
//           propertyType: property.propertyType || "Apartment",
//           bhk: property.bhk || "",
//           location: property.location || "",
//           city: property.city || "",
//           budgetMin: property.budgetMin ?? "",
//           budgetMax: property.budgetMax ?? "",
//           sizeSqft: property.sizeSqft ?? "",
//           amenitiesText: (property.amenities || []).join(", "),
//           parking: property.parking || false,
//           reraNumber: property.reraNumber || "",
//           permitNumber: property.permitNumber || "",
//           permitExpiry: property.permitExpiry
//             ? String(property.permitExpiry).slice(0, 10)
//             : "",
//           permitQrUrl: property.permitQrUrl || "",
//           developerName: property.developerName || "",
//           handoverDate: property.handoverDate
//             ? String(property.handoverDate).slice(0, 10)
//             : "",
//           isFreehold:
//             property.isFreehold === true
//               ? "true"
//               : property.isFreehold === false
//                 ? "false"
//                 : "",
//           serviceChargePerSqft: property.serviceChargePerSqft ?? "",
//           escrowAccountNote: property.escrowAccountNote || "",
//           nearbyMetro: property.nearbyMetro || "",
//           nearbySchool: property.nearbySchool || "",
//           nearbyHospital: property.nearbyHospital || "",
//           mapsLink: property.mapsLink || "",
//           description: property.description || "",
//           imagesText: (property.images || []).join(", "),
//           isActive: property.isActive ?? true,
//         }
//       : EMPTY_FORM,
//   );
//   const [saving, setSaving] = useState(false);
//   const [uploadingImages, setUploadingImages] = useState(false);
//   const [error, setError] = useState("");
//   const [imageUrlError, setImageUrlError] = useState("");

//   const set = (key) => (e) => {
//     const val =
//       e.target.type === "checkbox" ? e.target.checked : e.target.value;
//     setForm((f) => ({ ...f, [key]: val }));
//   };

//   const handleImagesUpload = async (event) => {
//     const files = Array.from(event.target.files || []);
//     event.target.value = "";
//     if (!files.length) return;
//     const tooLarge = files.find((file) => file.size > 25 * 1024 * 1024);
//     if (tooLarge) {
//       setError(
//         `${tooLarge.name} is over 25 MB. Each image must be under 25 MB.`,
//       );
//       return;
//     }
//     const invalid = files.find((file) => !file.type.startsWith("image/"));
//     if (invalid) {
//       setError(`${invalid.name} is not a valid image.`);
//       return;
//     }
//     setError("");
//     setUploadingImages(true);
//     try {
//       const urls = [];
//       for (const file of files) {
//         const result = await uploadApi.image(file, "properties/images");
//         if (result.data?.url) urls.push(result.data.url);
//       }
//       setForm((current) => ({
//         ...current,
//         imagesText: [
//           ...new Set([
//             ...current.imagesText
//               .split(",")
//               .map((item) => item.trim())
//               .filter(Boolean),
//             ...urls,
//           ]),
//         ].join(", "),
//       }));
//     } catch (err) {
//       setError(uploadErrorMessage(err, "Image upload failed."));
//     } finally {
//       setUploadingImages(false);
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     const badImageUrl = form.imagesText
//       .split(",")
//       .map((s) => s.trim())
//       .filter(Boolean)
//       .find((u) => {
//         try {
//           const proto = new URL(u).protocol;
//           return proto !== "http:" && proto !== "https:";
//         } catch {
//           return true;
//         }
//       });
//     if (badImageUrl) {
//       setImageUrlError(`Invalid image URL: ${badImageUrl}`);
//       return;
//     }
//     setImageUrlError("");
//     setSaving(true);
//     try {
//       const payload = {
//         projectName: form.projectName,
//         builderName: form.builderName,
//         propertyType: form.propertyType,
//         bhk: form.bhk,
//         location: form.location,
//         city: form.city,
//         budgetMin: form.budgetMin === "" ? null : Number(form.budgetMin),
//         budgetMax: form.budgetMax === "" ? null : Number(form.budgetMax),
//         sizeSqft: form.sizeSqft === "" ? null : Number(form.sizeSqft),
//         amenities: form.amenitiesText
//           .split(",")
//           .map((s) => s.trim())
//           .filter(Boolean),
//         parking: form.parking,
//         reraNumber: form.reraNumber,
//         ...(mk.isAE
//           ? {
//               permitNumber: form.permitNumber,
//               permitExpiry: form.permitExpiry || null,
//               permitQrUrl: form.permitQrUrl,
//               developerName: form.developerName,
//               handoverDate: form.handoverDate || null,
//               isFreehold:
//                 form.isFreehold === "" ? null : form.isFreehold === "true",
//               serviceChargePerSqft:
//                 form.serviceChargePerSqft === ""
//                   ? null
//                   : Number(form.serviceChargePerSqft),
//               escrowAccountNote: form.escrowAccountNote,
//             }
//           : {}),
//         nearbyMetro: form.nearbyMetro,
//         nearbySchool: form.nearbySchool,
//         nearbyHospital: form.nearbyHospital,
//         mapsLink: form.mapsLink,
//         description: form.description,
//         images: form.imagesText
//           .split(",")
//           .map((s) => s.trim())
//           .filter(Boolean),
//         isActive: form.isActive,
//       };
//       if (isEdit) {
//         await propertyApi.update(property._id, payload);
//       } else {
//         await propertyApi.create(payload);
//       }
//       onSaved();
//     } catch (err) {
//       setError(err?.response?.data?.message || "Something went wrong");
//     } finally {
//       setSaving(false);
//     }
//   };

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
//       <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6 dark:bg-ink-900">
//         <div className="mb-4 flex items-center justify-between">
//           <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">
//             {isEdit ? "Edit Property" : "Add Property"}
//           </h2>
//           <button
//             onClick={onClose}
//             className="text-ink-400 hover:text-ink-700 dark:hover:text-white"
//           >
//             <X size={20} />
//           </button>
//         </div>

//         {error && (
//           <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
//             {error}
//           </div>
//         )}

//         <form onSubmit={handleSubmit} className="space-y-3">
//           <Field
//             label="Project Name *"
//             value={form.projectName}
//             onChange={set("projectName")}
//             required
//           />
//           <div className="grid grid-cols-2 gap-3">
//             <Field
//               label="Builder Name"
//               value={form.builderName}
//               onChange={set("builderName")}
//             />
//             <div>
//               <label className="mb-1 block text-xs font-medium text-ink-500 dark:text-ink-400">
//                 Property Type
//               </label>
//               <select
//                 value={form.propertyType}
//                 onChange={set("propertyType")}
//                 className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
//               >
//                 {PROPERTY_TYPES.map((t) => (
//                   <option key={t} value={t}>
//                     {t}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           </div>

//           <div className="grid grid-cols-2 gap-3">
//             <Field
//               label="BHK"
//               placeholder='e.g. "2", "2-3", "Studio"'
//               value={form.bhk}
//               onChange={set("bhk")}
//             />
//             <Field
//               label="Size (sqft)"
//               type="number"
//               value={form.sizeSqft}
//               onChange={set("sizeSqft")}
//             />
//           </div>

//           <div className="grid grid-cols-2 gap-3">
//             <Field label="City" value={form.city} onChange={set("city")} />
//             <Field
//               label="Location"
//               value={form.location}
//               onChange={set("location")}
//             />
//           </div>

//           <div className="grid grid-cols-2 gap-3">
//             <Field
//               label="Budget Min"
//               type="number"
//               value={form.budgetMin}
//               onChange={set("budgetMin")}
//             />
//             <Field
//               label="Budget Max"
//               type="number"
//               value={form.budgetMax}
//               onChange={set("budgetMax")}
//             />
//           </div>

//           <Field
//             label="Amenities (comma separated)"
//             placeholder="Gym, Pool, Clubhouse"
//             value={form.amenitiesText}
//             onChange={set("amenitiesText")}
//           />

//           <div className="flex items-center gap-6">
//             <label className="flex items-center gap-2 text-sm text-ink-700 dark:text-ink-200">
//               <input
//                 type="checkbox"
//                 checked={form.parking}
//                 onChange={set("parking")}
//               />
//               Parking available
//             </label>
//             <label className="flex items-center gap-2 text-sm text-ink-700 dark:text-ink-200">
//               <input
//                 type="checkbox"
//                 checked={form.isActive}
//                 onChange={set("isActive")}
//               />
//               Active listing
//             </label>
//           </div>

//           <Field
//             label={`${mk.complianceLabel} Number`}
//             value={mk.isAE ? form.permitNumber : form.reraNumber}
//             onChange={set(mk.isAE ? "permitNumber" : "reraNumber")}
//           />

//           {mk.isAE && (
//             <div className="space-y-3">
//               <div className="grid grid-cols-2 gap-3">
//                 <Field
//                   label="Permit Expiry"
//                   type="date"
//                   value={form.permitExpiry}
//                   onChange={set("permitExpiry")}
//                 />
//                 <Field
//                   label="Handover Date"
//                   type="date"
//                   value={form.handoverDate}
//                   onChange={set("handoverDate")}
//                 />
//               </div>
//               <Field
//                 label="Permit QR URL"
//                 type="url"
//                 placeholder="https://"
//                 value={form.permitQrUrl}
//                 onChange={set("permitQrUrl")}
//               />
//               <Field
//                 label="Developer Name"
//                 maxLength={150}
//                 value={form.developerName}
//                 onChange={set("developerName")}
//               />
//               <div className="grid grid-cols-2 gap-3">
//                 <div>
//                   <label className="mb-1 block text-xs font-medium text-ink-500 dark:text-ink-400">
//                     Ownership
//                   </label>
//                   <select
//                     value={form.isFreehold}
//                     onChange={set("isFreehold")}
//                     className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
//                   >
//                     <option value="">Not specified</option>
//                     <option value="true">Freehold</option>
//                     <option value="false">Leasehold</option>
//                   </select>
//                 </div>
//                 <Field
//                   label="Service charge (AED / sq.ft / year)"
//                   type="number"
//                   min="0"
//                   step="0.01"
//                   value={form.serviceChargePerSqft}
//                   onChange={set("serviceChargePerSqft")}
//                 />
//               </div>
//               <TextArea
//                 label="Escrow account note"
//                 rows={2}
//                 maxLength={500}
//                 value={form.escrowAccountNote}
//                 onChange={set("escrowAccountNote")}
//               />
//             </div>
//           )}

//           <div className="grid grid-cols-3 gap-3">
//             <Field
//               label="Nearby Metro"
//               value={form.nearbyMetro}
//               onChange={set("nearbyMetro")}
//             />
//             <Field
//               label="Nearby School"
//               value={form.nearbySchool}
//               onChange={set("nearbySchool")}
//             />
//             <Field
//               label="Nearby Hospital"
//               value={form.nearbyHospital}
//               onChange={set("nearbyHospital")}
//             />
//           </div>

//           <Field
//             label="Google Maps Link"
//             value={form.mapsLink}
//             onChange={set("mapsLink")}
//           />
//           <div>
//             <label className="mb-1 block text-xs font-medium text-ink-500 dark:text-ink-400">
//               Property images
//             </label>
//             <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-ink-300 px-4 py-4 text-sm font-semibold text-ink-600 hover:border-brand-500 hover:bg-brand-50/50 dark:border-ink-700 dark:text-ink-300 dark:hover:bg-ink-800">
//               {uploadingImages ? (
//                 <span className="animate-spin">⟳</span>
//               ) : (
//                 <span>＋</span>
//               )}
//               {uploadingImages
//                 ? "Uploading images to Cloudinary…"
//                 : "Upload high-quality images"}
//               <input
//                 type="file"
//                 accept="image/*"
//                 multiple
//                 className="hidden"
//                 disabled={uploadingImages}
//                 onChange={handleImagesUpload}
//               />
//             </label>
//             <p className="mt-1 text-[11px] text-ink-400">
//               JPG, PNG, WebP · up to 25 MB per image. Uploaded images are stored
//               on Cloudinary.
//             </p>
//             {form.imagesText
//               .split(",")
//               .map((url) => url.trim())
//               .filter(Boolean).length > 0 && (
//               <div className="mt-3 grid grid-cols-3 gap-2">
//                 {form.imagesText
//                   .split(",")
//                   .map((url) => url.trim())
//                   .filter(Boolean)
//                   .map((url) => (
//                     <div key={url} className="relative">
//                       <img
//                         src={url}
//                         alt="Property"
//                         className="h-20 w-full rounded-lg border border-ink-100 object-cover dark:border-ink-700"
//                       />
//                       <button
//                         type="button"
//                         onClick={() =>
//                           setForm((current) => ({
//                             ...current,
//                             imagesText: current.imagesText
//                               .split(",")
//                               .map((item) => item.trim())
//                               .filter((item) => item && item !== url)
//                               .join(", "),
//                           }))
//                         }
//                         className="absolute right-1 top-1 rounded-full bg-white/90 px-1.5 py-0.5 text-xs text-red-600 shadow"
//                         aria-label="Remove property image"
//                       >
//                         ×
//                       </button>
//                     </div>
//                   ))}
//               </div>
//             )}

//             <details className="mt-3" open={imageUrlError ? true : undefined}>
//               <summary className="cursor-pointer text-xs text-ink-500">
//                 Or paste image URLs manually
//               </summary>
//               <div className="mt-2">
//                 <Field
//                   label="Image URLs (comma separated)"
//                   value={form.imagesText}
//                   onChange={(e) => {
//                     setImageUrlError("");
//                     set("imagesText")(e);
//                   }}
//                 />
//                 {imageUrlError && (
//                   <p className="mt-1 text-xs text-red-600 dark:text-red-400">
//                     {imageUrlError}
//                   </p>
//                 )}
//               </div>
//             </details>
//           </div>
//           <TextArea
//             label="Description"
//             value={form.description}
//             onChange={set("description")}
//           />

//           <div className="mt-4 flex justify-end gap-2">
//             <button
//               type="button"
//               onClick={onClose}
//               className="rounded-lg px-4 py-2 text-sm font-medium text-ink-600 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800"
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               disabled={saving || uploadingImages}
//               className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
//             >
//               {saving
//                 ? "Saving..."
//                 : isEdit
//                   ? "Update Property"
//                   : "Add Property"}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }

// function Field({ label, ...props }) {
//   return (
//     <div>
//       <label className="mb-1 block text-xs font-medium text-ink-500 dark:text-ink-400">
//         {label}
//       </label>
//       <input
//         {...props}
//         className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
//       />
//     </div>
//   );
// }

// function TextArea({ label, ...props }) {
//   return (
//     <div>
//       <label className="mb-1 block text-xs font-medium text-ink-500 dark:text-ink-400">
//         {label}
//       </label>
//       <textarea
//         rows={3}
//         {...props}
//         className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
//       />
//     </div>
//   );
// }

import { useEffect, useRef, useState } from "react";
import { X, Check, Plus, Trash2 } from "lucide-react";
import { propertyApi } from "../../api/propertyApi.js";
import { uploadApi } from "../../api/uploadApi.js";
import { uploadErrorMessage } from "../../lib/uploadError.js";
import { useMarket } from "../../lib/market.js";
import { orgApi } from "../../api/saasApi.js";
import { useOrgRole } from "../../store/authStore.js";

/* ------------------------------------------------------------------ */
/* Constants                                                           */
/* ------------------------------------------------------------------ */

const STEPS = ["Basic Info", "Towers & Units", "Pricing & Media"];

const BASE_PROPERTY_TYPES = [
  "Luxury Apartment",
  "Penthouse",
  "Sky Villa",
  "Villa",
  "Plot",
];

const UNIT_TYPE_PRESETS = [
  "1 BHK",
  "2 BHK",
  "3 BHK",
  "4 BHK",
  "5 BHK",
  "Studio",
  "Duplex",
  "Penthouse",
];

const AMENITY_PRESETS = [
  "Private Lift",
  "Infinity Pool",
  "Clubhouse",
  "Covered Parking",
  "Gym",
  "Concierge",
  "Spa",
  "Private Terrace",
  "Smart Home",
  "24x7 Security",
];

const FACING_PRESETS = ["Park", "Road", "Outside", "Garden", "Pool"];

const INPUT_CLS =
  "w-full rounded-lg border bg-white px-3 py-2 text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-ink-800 dark:text-white";
const INPUT_OK = "border-ink-200 dark:border-ink-700";
const INPUT_ERR = "border-red-400 dark:border-red-500";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

let _uid = 0;
const uid = () => `t${++_uid}`;

const toNum = (v) => (v === "" || v == null ? null : Number(v));
const splitList = (text) =>
  String(text || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

const blankTower = () => ({
  key: uid(),
  name: "",
  totalFloors: "",
  unitTypes: [],
  superBuiltUpMin: "",
  superBuiltUpMax: "",
  carpetMin: "",
  carpetMax: "",
  customUnit: "",
});

// Purani property (jisme towers nahi hain) edit karte waqt, bhk / sizeSqft se
// ek default tower bana do taaki data na khoye.
function legacyTower(p) {
  const raw = String(p.bhk || "").trim();
  const nums = (raw.match(/\d+(\.\d+)?/g) || []).map(Number);
  let unitTypes = [];
  if (nums.length) {
    const isRange = /[-–]/.test(raw);
    const lo = Math.min(...nums);
    const hi = Math.max(...nums);
    if (
      isRange &&
      Number.isInteger(lo) &&
      Number.isInteger(hi) &&
      hi - lo <= 6
    ) {
      for (let i = lo; i <= hi; i++) unitTypes.push(`${i} BHK`);
    } else {
      unitTypes = [...new Set(nums.map((n) => `${n} BHK`))];
    }
  } else if (raw) {
    unitTypes = [raw];
  }
  const hasData = unitTypes.length > 0 || p.sizeSqft != null;
  if (!hasData) return blankTower();
  return {
    ...blankTower(),
    name: "Tower A",
    unitTypes,
    superBuiltUpMin: p.sizeSqft ?? "",
  };
}

function initTowers(property) {
  if (!property) return [blankTower()];
  if (Array.isArray(property.towers) && property.towers.length) {
    return property.towers.map((t) => ({
      key: uid(),
      name: t.name || "",
      totalFloors: t.totalFloors ?? "",
      unitTypes: Array.isArray(t.unitTypes) ? t.unitTypes : [],
      superBuiltUpMin: t.superBuiltUpMin ?? "",
      superBuiltUpMax: t.superBuiltUpMax ?? "",
      carpetMin: t.carpetMin ?? "",
      carpetMax: t.carpetMax ?? "",
      customUnit: "",
    }));
  }
  return [legacyTower(property)];
}

function initCharge(src, withFacings) {
  const base = {
    enabled: Boolean(src?.enabled),
    type: src?.type === "percent" ? "percent" : "perSqft",
    value: src?.value ?? "",
  };
  return withFacings
    ? { ...base, facings: Array.isArray(src?.facings) ? src.facings : [] }
    : { ...base, fromFloor: src?.fromFloor ?? "" };
}

const towerHasData = (t) =>
  Boolean(
    t.name.trim() ||
    t.totalFloors !== "" ||
    t.unitTypes.length ||
    t.superBuiltUpMin !== "" ||
    t.superBuiltUpMax !== "" ||
    t.carpetMin !== "" ||
    t.carpetMax !== "",
  );

const isHttpUrl = (u) => {
  try {
    const p = new URL(u).protocol;
    return p === "http:" || p === "https:";
  } catch {
    return false;
  }
};

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

export default function PropertyFormModal({ property, onClose, onSaved }) {
  const mk = useMarket();
  const isEdit = Boolean(property);
  const isOwner = useOrgRole() === "owner";
  // Team members the owner can hand this property's enquiries to.
  const [team, setTeam] = useState([]);
  useEffect(() => {
    if (!isOwner) return;
    orgApi
      .team()
      .then((r) => setTeam((r.data.items || []).filter((m) => m.isActive)))
      .catch(() => {});
  }, [isOwner]);

  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const bodyRef = useRef(null);

  const [form, setForm] = useState(() => ({
    projectName: property?.projectName || "",
    builderName: property?.builderName || "",
    propertyType: property?.propertyType || "Luxury Apartment",
    location: property?.location || "",
    city: property?.city || "",
    reraNumber: property?.reraNumber || "",
    permitNumber: property?.permitNumber || "",
    permitExpiry: property?.permitExpiry
      ? String(property.permitExpiry).slice(0, 10)
      : "",
    permitQrUrl: property?.permitQrUrl || "",
    developerName: property?.developerName || "",
    handoverDate: property?.handoverDate
      ? String(property.handoverDate).slice(0, 10)
      : "",
    isFreehold:
      property?.isFreehold === true
        ? "true"
        : property?.isFreehold === false
          ? "false"
          : "",
    serviceChargePerSqft: property?.serviceChargePerSqft ?? "",
    escrowAccountNote: property?.escrowAccountNote || "",
    nearbyMetro: property?.nearbyMetro || "",
    nearbySchool: property?.nearbySchool || "",
    nearbyHospital: property?.nearbyHospital || "",
    mapsLink: property?.mapsLink || "",
    isActive: property?.isActive ?? true,
    assignedTo: property?.assignedTo ? String(property.assignedTo) : "",
    budgetMin: property?.budgetMin ?? "",
    budgetMax: property?.budgetMax ?? "",
    amenitiesText: (property?.amenities || []).join(", "),
    parking: property?.parking || false,
    description: property?.description || "",
    imagesText: (property?.images || []).join(", "),
  }));
  const [towers, setTowers] = useState(() => initTowers(property));
  const [floorRise, setFloorRise] = useState(() =>
    initCharge(property?.floorRise, false),
  );
  const [viewPlc, setViewPlc] = useState(() =>
    initCharge(property?.viewPlc, true),
  );

  // Legacy property types (Apartment / Commercial / Studio) bhi dropdown me dikhen.
  const typeOptions =
    property?.propertyType &&
    !BASE_PROPERTY_TYPES.includes(property.propertyType)
      ? [property.propertyType, ...BASE_PROPERTY_TYPES]
      : BASE_PROPERTY_TYPES;

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [step]);

  const set = (key) => (e) => {
    const val =
      e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: val }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  /* ---------------- towers ---------------- */

  const updateTower = (key, patch) =>
    setTowers((list) =>
      list.map((t) => (t.key === key ? { ...t, ...patch } : t)),
    );
  const addTower = () => setTowers((list) => [...list, blankTower()]);
  const removeTower = (key) =>
    setTowers((list) =>
      list.length > 1 ? list.filter((t) => t.key !== key) : list,
    );
  const toggleUnitType = (key, type) =>
    setTowers((list) =>
      list.map((t) =>
        t.key !== key
          ? t
          : {
              ...t,
              unitTypes: t.unitTypes.includes(type)
                ? t.unitTypes.filter((u) => u !== type)
                : [...t.unitTypes, type],
            },
      ),
    );
  const addCustomUnit = (key) =>
    setTowers((list) =>
      list.map((t) => {
        if (t.key !== key) return t;
        const v = t.customUnit.trim();
        if (!v || t.unitTypes.some((u) => u.toLowerCase() === v.toLowerCase()))
          return { ...t, customUnit: "" };
        return { ...t, unitTypes: [...t.unitTypes, v], customUnit: "" };
      }),
    );

  /* ---------------- amenities ---------------- */

  const amenityList = splitList(form.amenitiesText);
  const hasAmenity = (name) =>
    amenityList.some((a) => a.toLowerCase() === name.toLowerCase());
  const toggleAmenity = (name) => {
    const next = hasAmenity(name)
      ? amenityList.filter((a) => a.toLowerCase() !== name.toLowerCase())
      : [...amenityList, name];
    setForm((f) => ({ ...f, amenitiesText: next.join(", ") }));
  };

  /* ---------------- images ---------------- */

  const imageList = splitList(form.imagesText);

  const handleImagesUpload = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;
    const tooLarge = files.find((file) => file.size > 25 * 1024 * 1024);
    if (tooLarge) {
      setError(
        `${tooLarge.name} is over 25 MB. Each image must be under 25 MB.`,
      );
      return;
    }
    const invalid = files.find((file) => !file.type.startsWith("image/"));
    if (invalid) {
      setError(`${invalid.name} is not a valid image.`);
      return;
    }
    setError("");
    setUploadingImages(true);
    try {
      const urls = [];
      for (const file of files) {
        const result = await uploadApi.image(file, "properties/images");
        if (result.data?.url) urls.push(result.data.url);
      }
      setForm((current) => ({
        ...current,
        imagesText: [
          ...new Set([...splitList(current.imagesText), ...urls]),
        ].join(", "),
      }));
    } catch (err) {
      setError(uploadErrorMessage(err, "Image upload failed."));
    } finally {
      setUploadingImages(false);
    }
  };

  /* ---------------- validation ---------------- */

  const validate = (s) => {
    const errs = {};
    if (s === 1) {
      if (!form.projectName.trim())
        errs.projectName = "Project name is required";
      if (form.mapsLink.trim() && !isHttpUrl(form.mapsLink.trim()))
        errs.mapsLink = "Enter a valid link (https://…)";
      if (
        mk.isAE &&
        form.permitQrUrl.trim() &&
        !isHttpUrl(form.permitQrUrl.trim())
      )
        errs.permitQrUrl = "Enter a valid link (https://…)";
    }
    if (s === 2) {
      towers.forEach((t) => {
        if (!towerHasData(t)) return;
        if (!t.name.trim()) errs[`${t.key}_name`] = "Tower name is required";
        if (t.totalFloors !== "" && !(Number(t.totalFloors) >= 1))
          errs[`${t.key}_floors`] = "Must be 1 or more";
        const sMin = toNum(t.superBuiltUpMin);
        const sMax = toNum(t.superBuiltUpMax);
        if (sMin != null && sMax != null && sMin > sMax)
          errs[`${t.key}_super`] = "Min cannot be more than Max";
        const cMin = toNum(t.carpetMin);
        const cMax = toNum(t.carpetMax);
        if (cMin != null && cMax != null && cMin > cMax)
          errs[`${t.key}_carpet`] = "Min cannot be more than Max";
      });
    }
    if (s === 3) {
      const bMin = toNum(form.budgetMin);
      const bMax = toNum(form.budgetMax);
      if (bMin != null && bMax != null && bMin > bMax)
        errs.budgetMax = "Max budget must be more than Min";
      const checkCharge = (c, key) => {
        if (!c.enabled) return;
        const v = toNum(c.value);
        if (v == null || !(v > 0)) errs[key] = "Enter an amount";
        else if (c.type === "percent" && v > 100)
          errs[key] = "Percent cannot be more than 100";
      };
      checkCharge(floorRise, "floorRise");
      checkCharge(viewPlc, "viewPlc");
      const bad = imageList.find((u) => !isHttpUrl(u));
      if (bad) errs.imagesText = `Invalid image URL: ${bad}`;
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    setError("");
    if (validate(step)) setStep((s) => Math.min(3, s + 1));
  };
  const handleBack = () => {
    setError("");
    setErrors({});
    setStep((s) => Math.max(1, s - 1));
  };
  const goTo = (n) => {
    setError("");
    if (n <= step) {
      setErrors({});
      setStep(n);
      return;
    }
    for (let s = step; s < n; s++) {
      if (!validate(s)) {
        setStep(s);
        return;
      }
    }
    setStep(n);
  };

  /* ---------------- submit ---------------- */

  const buildCharge = (c, withFacings) => {
    if (!c.enabled) return { enabled: false, type: c.type };
    const out = { enabled: true, type: c.type, value: Number(c.value) };
    if (withFacings) out.facings = c.facings;
    else if (c.fromFloor !== "") out.fromFloor = Number(c.fromFloor);
    return out;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step < 3) {
      handleNext();
      return;
    }
    setError("");
    for (const s of [1, 2, 3]) {
      if (!validate(s)) {
        setStep(s);
        return;
      }
    }
    setSaving(true);
    try {
      const cleanTowers = towers.filter(towerHasData).map((t) => ({
        name: t.name.trim(),
        totalFloors: toNum(t.totalFloors),
        unitTypes: t.unitTypes,
        superBuiltUpMin: toNum(t.superBuiltUpMin),
        superBuiltUpMax: toNum(t.superBuiltUpMax),
        carpetMin: toNum(t.carpetMin),
        carpetMax: toNum(t.carpetMax),
      }));

      // NOTE: bhk / sizeSqft yahan nahi bhej rahe. Backend inhe towers se
      // auto-derive karta hai (Phase 1).
      const payload = {
        projectName: form.projectName.trim(),
        builderName: form.builderName,
        propertyType: form.propertyType,
        location: form.location,
        city: form.city,
        budgetMin: toNum(form.budgetMin),
        budgetMax: toNum(form.budgetMax),
        amenities: amenityList,
        parking: form.parking,
        reraNumber: form.reraNumber,
        ...(mk.isAE
          ? {
              permitNumber: form.permitNumber,
              permitExpiry: form.permitExpiry || null,
              permitQrUrl: form.permitQrUrl,
              developerName: form.developerName,
              handoverDate: form.handoverDate || null,
              isFreehold:
                form.isFreehold === "" ? null : form.isFreehold === "true",
              serviceChargePerSqft: toNum(form.serviceChargePerSqft),
              escrowAccountNote: form.escrowAccountNote,
            }
          : {}),
        nearbyMetro: form.nearbyMetro,
        nearbySchool: form.nearbySchool,
        nearbyHospital: form.nearbyHospital,
        mapsLink: form.mapsLink.trim(),
        description: form.description,
        images: imageList,
        isActive: form.isActive,
        ...(isOwner ? { assignedTo: form.assignedTo || null } : {}),
        floorRise: buildCharge(floorRise, false),
        viewPlc: buildCharge(viewPlc, true),
        ...(cleanTowers.length
          ? { towers: cleanTowers }
          : isEdit
            ? { towers: [] }
            : {}),
      };

      if (isEdit) {
        await propertyApi.update(property._id, payload);
      } else {
        await propertyApi.create(payload);
      }
      onSaved();
    } catch (err) {
      setError(err?.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const currency = mk.currency || "INR";

  /* ------------------------------------------------------------------ */
  /* Render                                                              */
  /* ------------------------------------------------------------------ */

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex h-[90vh] max-h-[800px] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-ink-900"
      >
        {/* ---------- Fixed header + stepper ---------- */}
        <div className="shrink-0 border-b border-ink-100 px-6 pb-4 pt-5 dark:border-ink-800">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">
              {isEdit ? "Edit Property" : "Add Property"}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="text-ink-400 hover:text-ink-700 dark:hover:text-white"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>

          <ol className="mt-4 flex items-center">
            {STEPS.map((label, i) => {
              const n = i + 1;
              const done = step > n;
              const active = step === n;
              return (
                <li
                  key={label}
                  className={`flex items-center ${n < STEPS.length ? "flex-1" : ""}`}
                >
                  <button
                    type="button"
                    onClick={() => goTo(n)}
                    className="flex items-center gap-2"
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${
                        done || active
                          ? "bg-brand-500 text-white"
                          : "bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-400"
                      } ${active ? "ring-4 ring-brand-100 dark:ring-brand-900/40" : ""}`}
                    >
                      {done ? <Check size={14} /> : n}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        active
                          ? "text-ink-900 dark:text-white"
                          : "hidden text-ink-500 sm:inline dark:text-ink-400"
                      }`}
                    >
                      {n}. {label}
                    </span>
                  </button>
                  {n < STEPS.length && (
                    <span
                      className={`mx-3 h-px flex-1 ${
                        done ? "bg-brand-500" : "bg-ink-200 dark:bg-ink-700"
                      }`}
                    />
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        {/* ---------- Scrollable body ---------- */}
        <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          {error && (
            <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
              {error}
            </div>
          )}

          {/* ======================= STEP 1 ======================= */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field
                  label="Project Name *"
                  value={form.projectName}
                  onChange={set("projectName")}
                  error={errors.projectName}
                  autoFocus
                />
                <Field
                  label="Builder Name"
                  value={form.builderName}
                  onChange={set("builderName")}
                />
                <div>
                  <Label>Property Type</Label>
                  <select
                    value={form.propertyType}
                    onChange={set("propertyType")}
                    className={`${INPUT_CLS} ${INPUT_OK}`}
                  >
                    {typeOptions.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <Field
                  label={`${mk.complianceLabel} Number`}
                  value={mk.isAE ? form.permitNumber : form.reraNumber}
                  onChange={set(mk.isAE ? "permitNumber" : "reraNumber")}
                />
                <Field label="City" value={form.city} onChange={set("city")} />
                <Field
                  label="Locality / Location"
                  value={form.location}
                  onChange={set("location")}
                />
              </div>

              {mk.isAE && (
                <div className="space-y-3 rounded-xl border border-ink-100 p-4 dark:border-ink-800">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">
                    Dubai details
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field
                      label="Permit Expiry"
                      type="date"
                      value={form.permitExpiry}
                      onChange={set("permitExpiry")}
                    />
                    <Field
                      label="Handover Date"
                      type="date"
                      value={form.handoverDate}
                      onChange={set("handoverDate")}
                    />
                    <Field
                      label="Permit QR URL"
                      type="url"
                      placeholder="https://"
                      value={form.permitQrUrl}
                      onChange={set("permitQrUrl")}
                      error={errors.permitQrUrl}
                    />
                    <Field
                      label="Developer Name"
                      maxLength={150}
                      value={form.developerName}
                      onChange={set("developerName")}
                    />
                    <div>
                      <Label>Ownership</Label>
                      <select
                        value={form.isFreehold}
                        onChange={set("isFreehold")}
                        className={`${INPUT_CLS} ${INPUT_OK}`}
                      >
                        <option value="">Not specified</option>
                        <option value="true">Freehold</option>
                        <option value="false">Leasehold</option>
                      </select>
                    </div>
                    <Field
                      label="Service charge (AED / sq.ft / year)"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.serviceChargePerSqft}
                      onChange={set("serviceChargePerSqft")}
                    />
                  </div>
                  <TextArea
                    label="Escrow account note"
                    rows={2}
                    maxLength={500}
                    value={form.escrowAccountNote}
                    onChange={set("escrowAccountNote")}
                  />
                </div>
              )}

              <div>
                <Label>Nearby Landmarks</Label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    value={form.nearbyMetro}
                    onChange={set("nearbyMetro")}
                    placeholder="Metro / station"
                    className={`${INPUT_CLS} ${INPUT_OK}`}
                  />
                  <input
                    value={form.nearbySchool}
                    onChange={set("nearbySchool")}
                    placeholder="School"
                    className={`${INPUT_CLS} ${INPUT_OK}`}
                  />
                  <input
                    value={form.nearbyHospital}
                    onChange={set("nearbyHospital")}
                    placeholder="Hospital"
                    className={`${INPUT_CLS} ${INPUT_OK}`}
                  />
                </div>
              </div>

              <Field
                label="Google Maps Link"
                placeholder="https://maps.google.com/…"
                value={form.mapsLink}
                onChange={set("mapsLink")}
                error={errors.mapsLink}
              />

              {isOwner && team.length > 0 && (
                <div className="rounded-xl border border-ink-100 px-4 py-3 dark:border-ink-800">
                  <label className="block text-sm font-medium text-ink-800 dark:text-ink-100">
                    Assigned to
                    <select
                      className="input-field mt-1.5"
                      value={form.assignedTo}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, assignedTo: e.target.value }))
                      }
                    >
                      <option value="">— Nobody (normal routing) —</option>
                      {team.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <p className="mt-1 text-xs text-ink-400">
                    New enquiries for this property go to this team member. You
                    (owner) still see everything.
                  </p>
                </div>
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
                  onChange={(v) => setForm((f) => ({ ...f, isActive: v }))}
                />
              </div>
            </div>
          )}

          {/* ======================= STEP 2 ======================= */}
          {step === 2 && (
            <div className="space-y-4">
              <p className="text-sm text-ink-500 dark:text-ink-400">
                Add every tower / block in this project with its floors, unit
                types and size range.
              </p>

              {towers.map((t, idx) => {
                const presetsPlusCustom = [
                  ...UNIT_TYPE_PRESETS,
                  ...t.unitTypes.filter((u) => !UNIT_TYPE_PRESETS.includes(u)),
                ];
                return (
                  <div
                    key={t.key}
                    className="rounded-xl border border-ink-200 p-4 dark:border-ink-700"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-sm font-bold text-ink-800 dark:text-white">
                        Tower {idx + 1}
                      </span>
                      {towers.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeTower(t.key)}
                          className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                          <Trash2 size={14} /> Remove
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Field
                        label="Tower Name / Block"
                        placeholder="Tower A - Sapphire"
                        value={t.name}
                        onChange={(e) =>
                          updateTower(t.key, { name: e.target.value })
                        }
                        error={errors[`${t.key}_name`]}
                      />
                      <Field
                        label="Total Floors"
                        type="number"
                        min="1"
                        value={t.totalFloors}
                        onChange={(e) =>
                          updateTower(t.key, { totalFloors: e.target.value })
                        }
                        error={errors[`${t.key}_floors`]}
                      />
                    </div>

                    <div className="mt-3">
                      <Label>Available BHK / Unit Types</Label>
                      <div className="flex flex-wrap gap-2">
                        {presetsPlusCustom.map((u) => (
                          <Pill
                            key={u}
                            active={t.unitTypes.includes(u)}
                            onClick={() => toggleUnitType(t.key, u)}
                          >
                            {u}
                          </Pill>
                        ))}
                      </div>
                      <div className="mt-2 flex gap-2">
                        <input
                          value={t.customUnit}
                          onChange={(e) =>
                            updateTower(t.key, { customUnit: e.target.value })
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              addCustomUnit(t.key);
                            }
                          }}
                          placeholder="Custom type, e.g. Sky Duplex"
                          className={`${INPUT_CLS} ${INPUT_OK}`}
                        />
                        <button
                          type="button"
                          onClick={() => addCustomUnit(t.key)}
                          className="shrink-0 rounded-lg border border-ink-200 px-3 text-sm font-medium text-ink-600 hover:bg-ink-50 dark:border-ink-700 dark:text-ink-300 dark:hover:bg-ink-800"
                        >
                          Add
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <RangeField
                        label="Super Built-up Area (sq.ft)"
                        min={t.superBuiltUpMin}
                        max={t.superBuiltUpMax}
                        onMin={(v) =>
                          updateTower(t.key, { superBuiltUpMin: v })
                        }
                        onMax={(v) =>
                          updateTower(t.key, { superBuiltUpMax: v })
                        }
                        error={errors[`${t.key}_super`]}
                      />
                      <RangeField
                        label="Carpet Area (sq.ft)"
                        min={t.carpetMin}
                        max={t.carpetMax}
                        onMin={(v) => updateTower(t.key, { carpetMin: v })}
                        onMax={(v) => updateTower(t.key, { carpetMax: v })}
                        error={errors[`${t.key}_carpet`]}
                      />
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={addTower}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-brand-400 px-4 py-3 text-sm font-semibold text-brand-600 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-900/20"
              >
                <Plus size={16} /> Add Another Tower
              </button>
            </div>
          )}

          {/* ======================= STEP 3 ======================= */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <Label>Base Price / Starting Budget ({currency})</Label>
                <div className="grid grid-cols-2 gap-3">
                  <Field
                    placeholder="Min"
                    type="number"
                    min="0"
                    value={form.budgetMin}
                    onChange={set("budgetMin")}
                  />
                  <Field
                    placeholder="Max"
                    type="number"
                    min="0"
                    value={form.budgetMax}
                    onChange={set("budgetMax")}
                    error={errors.budgetMax}
                  />
                </div>
              </div>

              <ChargeCard
                title="Floor Rise / Top Floor Extra Charge"
                hint="Extra charge for higher floors and penthouses."
                state={floorRise}
                setState={setFloorRise}
                error={errors.floorRise}
                currency={currency}
              >
                <Field
                  label="Applies from floor (optional)"
                  type="number"
                  min="1"
                  placeholder="e.g. 20"
                  value={floorRise.fromFloor}
                  onChange={(e) =>
                    setFloorRise((s) => ({ ...s, fromFloor: e.target.value }))
                  }
                />
              </ChargeCard>

              <ChargeCard
                title="Outside / Park / Road Facing PLC"
                hint="Extra charge for premium views."
                state={viewPlc}
                setState={setViewPlc}
                error={errors.viewPlc}
                currency={currency}
              >
                <div>
                  <Label>Applies to facing</Label>
                  <div className="flex flex-wrap gap-2">
                    {FACING_PRESETS.map((f) => (
                      <Pill
                        key={f}
                        active={viewPlc.facings.includes(f)}
                        onClick={() =>
                          setViewPlc((s) => ({
                            ...s,
                            facings: s.facings.includes(f)
                              ? s.facings.filter((x) => x !== f)
                              : [...s.facings, f],
                          }))
                        }
                      >
                        {f}
                      </Pill>
                    ))}
                  </div>
                </div>
              </ChargeCard>

              <div>
                <Label>Amenities</Label>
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
                </div>
                <div className="mt-2">
                  <input
                    value={form.amenitiesText}
                    onChange={set("amenitiesText")}
                    placeholder="Or type comma separated: Gym, Pool, Clubhouse"
                    className={`${INPUT_CLS} ${INPUT_OK}`}
                  />
                </div>
                <label className="mt-3 flex items-center gap-2 text-sm text-ink-700 dark:text-ink-200">
                  <input
                    type="checkbox"
                    checked={form.parking}
                    onChange={set("parking")}
                    className="accent-emerald-500"
                  />
                  Parking available
                </label>
              </div>

              <div>
                <Label>Property images</Label>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-ink-300 px-4 py-4 text-sm font-semibold text-ink-600 hover:border-brand-500 hover:bg-brand-50/50 dark:border-ink-700 dark:text-ink-300 dark:hover:bg-ink-800">
                  {uploadingImages ? (
                    <span className="animate-spin">⟳</span>
                  ) : (
                    <span>＋</span>
                  )}
                  {uploadingImages
                    ? "Uploading images to Cloudinary…"
                    : "Upload high-quality images"}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    disabled={uploadingImages}
                    onChange={handleImagesUpload}
                  />
                </label>
                <p className="mt-1 text-[11px] text-ink-400">
                  JPG, PNG, WebP · up to 25 MB per image. Uploaded images are
                  stored on Cloudinary.
                </p>

                {imageList.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {imageList.map((url) => (
                      <div key={url} className="relative">
                        <img
                          src={url}
                          alt="Property"
                          className="h-20 w-full rounded-lg border border-ink-100 object-cover dark:border-ink-700"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((current) => ({
                              ...current,
                              imagesText: splitList(current.imagesText)
                                .filter((item) => item !== url)
                                .join(", "),
                            }))
                          }
                          className="absolute right-1 top-1 rounded-full bg-white/90 px-1.5 py-0.5 text-xs text-red-600 shadow"
                          aria-label="Remove property image"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <details
                  className="mt-3"
                  open={errors.imagesText ? true : undefined}
                >
                  <summary className="cursor-pointer text-xs text-ink-500">
                    Or paste image URLs manually
                  </summary>
                  <div className="mt-2">
                    <Field
                      label="Image URLs (comma separated)"
                      value={form.imagesText}
                      onChange={set("imagesText")}
                      error={errors.imagesText}
                    />
                  </div>
                </details>
              </div>

              <TextArea
                label="Description"
                rows={4}
                value={form.description}
                onChange={set("description")}
              />
            </div>
          )}
        </div>

        {/* ---------- Fixed footer ---------- */}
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
              onClick={handleBack}
              className="rounded-lg border border-ink-200 px-4 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:text-ink-200 dark:hover:bg-ink-800"
            >
              ← Back
            </button>
          )}

          <span className="text-xs text-ink-400">Step {step} of 3</span>

          {step < 3 ? (
            <button
              key="next"
              type="button"
              onClick={handleNext}
              className="rounded-lg bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600"
            >
              Next →
            </button>
          ) : (
            <button
              key="submit"
              type="submit"
              disabled={saving || uploadingImages}
              className="rounded-lg bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : isEdit
                  ? "Update Property"
                  : "Add Property"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Small UI pieces                                                     */
/* ------------------------------------------------------------------ */

function Label({ children }) {
  return (
    <label className="mb-1 block text-xs font-medium text-ink-500 dark:text-ink-400">
      {children}
    </label>
  );
}

function Field({ label, error, ...props }) {
  return (
    <div>
      {label && <Label>{label}</Label>}
      <input
        {...props}
        className={`${INPUT_CLS} ${error ? INPUT_ERR : INPUT_OK}`}
      />
      {error && (
        <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}

function TextArea({ label, ...props }) {
  return (
    <div>
      <Label>{label}</Label>
      <textarea rows={3} {...props} className={`${INPUT_CLS} ${INPUT_OK}`} />
    </div>
  );
}

function RangeField({ label, min, max, onMin, onMax, error }) {
  return (
    <div>
      <Label>{label}</Label>
      <div className="grid grid-cols-2 gap-2">
        <input
          type="number"
          min="0"
          placeholder="Min"
          value={min}
          onChange={(e) => onMin(e.target.value)}
          className={`${INPUT_CLS} ${error ? INPUT_ERR : INPUT_OK}`}
        />
        <input
          type="number"
          min="0"
          placeholder="Max"
          value={max}
          onChange={(e) => onMax(e.target.value)}
          className={`${INPUT_CLS} ${error ? INPUT_ERR : INPUT_OK}`}
        />
      </div>
      {error && (
        <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}

function Pill({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
        active
          ? "border-brand-500 bg-brand-500 text-white"
          : "border-ink-200 text-ink-600 hover:border-brand-400 hover:text-brand-600 dark:border-ink-700 dark:text-ink-300"
      }`}
    >
      {children}
    </button>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
        checked ? "bg-brand-500" : "bg-ink-300 dark:bg-ink-600"
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
          checked ? "left-[22px]" : "left-0.5"
        }`}
      />
    </button>
  );
}

// Floor Rise / View PLC ka shared card: toggle + (% ya ₹/sqft) + value.
function ChargeCard({
  title,
  hint,
  state,
  setState,
  error,
  currency,
  children,
}) {
  return (
    <div className="rounded-xl border border-ink-200 p-4 dark:border-ink-700">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-ink-800 dark:text-white">
            {title}
          </p>
          <p className="text-xs text-ink-400">{hint}</p>
        </div>
        <Toggle
          checked={state.enabled}
          onChange={(v) => setState((s) => ({ ...s, enabled: v }))}
        />
      </div>

      {state.enabled && (
        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Charge type</Label>
              <select
                value={state.type}
                onChange={(e) =>
                  setState((s) => ({ ...s, type: e.target.value }))
                }
                className={`${INPUT_CLS} ${INPUT_OK}`}
              >
                <option value="perSqft">{currency} per sq.ft</option>
                <option value="percent">% of base price</option>
              </select>
            </div>
            <Field
              label={
                state.type === "percent"
                  ? "Percent (%)"
                  : `Amount (${currency}/sq.ft)`
              }
              type="number"
              min="0"
              step="0.01"
              value={state.value}
              onChange={(e) =>
                setState((s) => ({ ...s, value: e.target.value }))
              }
              error={error}
            />
          </div>
          {children}
        </div>
      )}
    </div>
  );
}
