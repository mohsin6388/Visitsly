import { useState } from "react";
import { X } from "lucide-react";
import { propertyApi } from "../../api/propertyApi.js";
import { uploadApi } from "../../api/uploadApi.js";
import { uploadErrorMessage } from "../../lib/uploadError.js";
import { useMarket } from "../../lib/market.js";

const PROPERTY_TYPES = [
  "Apartment",
  "Villa",
  "Plot",
  "Commercial",
  "Studio",
  "Penthouse",
];

const EMPTY_FORM = {
  projectName: "",
  builderName: "",
  propertyType: "Apartment",
  bhk: "",
  location: "",
  city: "",
  budgetMin: "",
  budgetMax: "",
  sizeSqft: "",
  amenitiesText: "",
  parking: false,
  reraNumber: "",
  permitNumber: "",
  permitExpiry: "",
  permitQrUrl: "",
  developerName: "",
  handoverDate: "",
  isFreehold: "",
  serviceChargePerSqft: "",
  escrowAccountNote: "",
  nearbyMetro: "",
  nearbySchool: "",
  nearbyHospital: "",
  mapsLink: "",
  description: "",
  imagesText: "",
  isActive: true,
};

export default function PropertyFormModal({ property, onClose, onSaved }) {
  const mk = useMarket();
  const isEdit = Boolean(property);
  const [form, setForm] = useState(() =>
    isEdit
      ? {
          projectName: property.projectName || "",
          builderName: property.builderName || "",
          propertyType: property.propertyType || "Apartment",
          bhk: property.bhk || "",
          location: property.location || "",
          city: property.city || "",
          budgetMin: property.budgetMin ?? "",
          budgetMax: property.budgetMax ?? "",
          sizeSqft: property.sizeSqft ?? "",
          amenitiesText: (property.amenities || []).join(", "),
          parking: property.parking || false,
          reraNumber: property.reraNumber || "",
          permitNumber: property.permitNumber || "",
          permitExpiry: property.permitExpiry
            ? String(property.permitExpiry).slice(0, 10)
            : "",
          permitQrUrl: property.permitQrUrl || "",
          developerName: property.developerName || "",
          handoverDate: property.handoverDate
            ? String(property.handoverDate).slice(0, 10)
            : "",
          isFreehold:
            property.isFreehold === true
              ? "true"
              : property.isFreehold === false
                ? "false"
                : "",
          serviceChargePerSqft: property.serviceChargePerSqft ?? "",
          escrowAccountNote: property.escrowAccountNote || "",
          nearbyMetro: property.nearbyMetro || "",
          nearbySchool: property.nearbySchool || "",
          nearbyHospital: property.nearbyHospital || "",
          mapsLink: property.mapsLink || "",
          description: property.description || "",
          imagesText: (property.images || []).join(", "),
          isActive: property.isActive ?? true,
        }
      : EMPTY_FORM,
  );
  const [saving, setSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [error, setError] = useState("");
  const [imageUrlError, setImageUrlError] = useState("");

  const set = (key) => (e) => {
    const val =
      e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: val }));
  };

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
          ...new Set([
            ...current.imagesText
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean),
            ...urls,
          ]),
        ].join(", "),
      }));
    } catch (err) {
      setError(uploadErrorMessage(err, "Image upload failed."));
    } finally {
      setUploadingImages(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const badImageUrl = form.imagesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .find((u) => {
        try {
          const proto = new URL(u).protocol;
          return proto !== "http:" && proto !== "https:";
        } catch {
          return true;
        }
      });
    if (badImageUrl) {
      setImageUrlError(`Invalid image URL: ${badImageUrl}`);
      return;
    }
    setImageUrlError("");
    setSaving(true);
    try {
      const payload = {
        projectName: form.projectName,
        builderName: form.builderName,
        propertyType: form.propertyType,
        bhk: form.bhk,
        location: form.location,
        city: form.city,
        budgetMin: form.budgetMin === "" ? null : Number(form.budgetMin),
        budgetMax: form.budgetMax === "" ? null : Number(form.budgetMax),
        sizeSqft: form.sizeSqft === "" ? null : Number(form.sizeSqft),
        amenities: form.amenitiesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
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
              serviceChargePerSqft:
                form.serviceChargePerSqft === ""
                  ? null
                  : Number(form.serviceChargePerSqft),
              escrowAccountNote: form.escrowAccountNote,
            }
          : {}),
        nearbyMetro: form.nearbyMetro,
        nearbySchool: form.nearbySchool,
        nearbyHospital: form.nearbyHospital,
        mapsLink: form.mapsLink,
        description: form.description,
        images: form.imagesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        isActive: form.isActive,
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6 dark:bg-ink-900">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">
            {isEdit ? "Edit Property" : "Add Property"}
          </h2>
          <button
            onClick={onClose}
            className="text-ink-400 hover:text-ink-700 dark:hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <Field
            label="Project Name *"
            value={form.projectName}
            onChange={set("projectName")}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Builder Name"
              value={form.builderName}
              onChange={set("builderName")}
            />
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-500 dark:text-ink-400">
                Property Type
              </label>
              <select
                value={form.propertyType}
                onChange={set("propertyType")}
                className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
              >
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field
              label="BHK"
              placeholder='e.g. "2", "2-3", "Studio"'
              value={form.bhk}
              onChange={set("bhk")}
            />
            <Field
              label="Size (sqft)"
              type="number"
              value={form.sizeSqft}
              onChange={set("sizeSqft")}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="City" value={form.city} onChange={set("city")} />
            <Field
              label="Location"
              value={form.location}
              onChange={set("location")}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Budget Min"
              type="number"
              value={form.budgetMin}
              onChange={set("budgetMin")}
            />
            <Field
              label="Budget Max"
              type="number"
              value={form.budgetMax}
              onChange={set("budgetMax")}
            />
          </div>

          <Field
            label="Amenities (comma separated)"
            placeholder="Gym, Pool, Clubhouse"
            value={form.amenitiesText}
            onChange={set("amenitiesText")}
          />

          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 text-sm text-ink-700 dark:text-ink-200">
              <input
                type="checkbox"
                checked={form.parking}
                onChange={set("parking")}
              />
              Parking available
            </label>
            <label className="flex items-center gap-2 text-sm text-ink-700 dark:text-ink-200">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={set("isActive")}
              />
              Active listing
            </label>
          </div>

          <Field
            label={`${mk.complianceLabel} Number`}
            value={mk.isAE ? form.permitNumber : form.reraNumber}
            onChange={set(mk.isAE ? "permitNumber" : "reraNumber")}
          />

          {mk.isAE && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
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
              </div>
              <Field
                label="Permit QR URL"
                type="url"
                placeholder="https://"
                value={form.permitQrUrl}
                onChange={set("permitQrUrl")}
              />
              <Field
                label="Developer Name"
                maxLength={150}
                value={form.developerName}
                onChange={set("developerName")}
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-ink-500 dark:text-ink-400">
                    Ownership
                  </label>
                  <select
                    value={form.isFreehold}
                    onChange={set("isFreehold")}
                    className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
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

          <div className="grid grid-cols-3 gap-3">
            <Field
              label="Nearby Metro"
              value={form.nearbyMetro}
              onChange={set("nearbyMetro")}
            />
            <Field
              label="Nearby School"
              value={form.nearbySchool}
              onChange={set("nearbySchool")}
            />
            <Field
              label="Nearby Hospital"
              value={form.nearbyHospital}
              onChange={set("nearbyHospital")}
            />
          </div>

          <Field
            label="Google Maps Link"
            value={form.mapsLink}
            onChange={set("mapsLink")}
          />
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-500 dark:text-ink-400">
              Property images
            </label>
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
              JPG, PNG, WebP · up to 25 MB per image. Uploaded images are stored
              on Cloudinary.
            </p>
            {form.imagesText
              .split(",")
              .map((url) => url.trim())
              .filter(Boolean).length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {form.imagesText
                  .split(",")
                  .map((url) => url.trim())
                  .filter(Boolean)
                  .map((url) => (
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
                            imagesText: current.imagesText
                              .split(",")
                              .map((item) => item.trim())
                              .filter((item) => item && item !== url)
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

            <details className="mt-3" open={imageUrlError ? true : undefined}>
              <summary className="cursor-pointer text-xs text-ink-500">
                Or paste image URLs manually
              </summary>
              <div className="mt-2">
                <Field
                  label="Image URLs (comma separated)"
                  value={form.imagesText}
                  onChange={(e) => {
                    setImageUrlError("");
                    set("imagesText")(e);
                  }}
                />
                {imageUrlError && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {imageUrlError}
                  </p>
                )}
              </div>
            </details>
          </div>
          <TextArea
            label="Description"
            value={form.description}
            onChange={set("description")}
          />

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-ink-600 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadingImages}
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : isEdit
                  ? "Update Property"
                  : "Add Property"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, ...props }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-ink-500 dark:text-ink-400">
        {label}
      </label>
      <input
        {...props}
        className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
      />
    </div>
  );
}

function TextArea({ label, ...props }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-ink-500 dark:text-ink-400">
        {label}
      </label>
      <textarea
        rows={3}
        {...props}
        className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
      />
    </div>
  );
}
