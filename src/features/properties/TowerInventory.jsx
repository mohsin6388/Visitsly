// Builder-only "Inventory by tower" pieces used by PropertyFormModal.
import { Plus, Trash2 } from "lucide-react";

let seq = 0;
const newKey = () => `u${++seq}`;
const num = (v) => (v === "" || v == null ? null : Number(v));

const AREA_KEYS = ["superArea", "carpetArea", "builtUpArea", "balconyArea"];

const blankUnit = () => ({
  key: newKey(),
  bhk: "",
  typeLabel: "",
  superArea: "",
  carpetArea: "",
  builtUpArea: "",
  balconyArea: "",
  totalUnits: "",
  availableUnits: "",
  ratePerSqft: "",
});

/* ---------- form state <-> API ---------- */

// Saved tower -> extra form fields.
export function inventoryFromTower(t) {
  return {
    _id: t._id,
    ratePerSqft: t.ratePerSqft ?? "",
    unitMix: (t.unitMix || []).map((u) => {
      const row = blankUnit();
      for (const k of Object.keys(row)) {
        if (k !== "key") row[k] = u[k] ?? "";
      }
      return { ...row, _id: u._id };
    }),
  };
}

// Extra payload fields. Empty values are left out, so old towers are sent as before.
export function inventoryPayload(t) {
  const out = {};
  if (t._id) out._id = t._id;
  if (num(t.ratePerSqft) != null) out.ratePerSqft = num(t.ratePerSqft);
  if (t.unitMix?.length) {
    out.unitMix = t.unitMix.map((u) => ({
      ...(u._id ? { _id: u._id } : {}),
      bhk: u.bhk.trim(),
      typeLabel: u.typeLabel.trim(),
      superArea: num(u.superArea),
      carpetArea: num(u.carpetArea),
      builtUpArea: num(u.builtUpArea),
      balconyArea: num(u.balconyArea),
      totalUnits: num(u.totalUnits) ?? 0,
      availableUnits: num(u.availableUnits) ?? 0,
      ratePerSqft: num(u.ratePerSqft),
    }));
  }
  return out;
}

/* ---------- validation (same rules as the server) ---------- */

function unitError(u) {
  if (!u.bhk.trim()) return "BHK is required";
  if (AREA_KEYS.some((k) => num(u[k]) != null && !(num(u[k]) > 0)))
    return "Areas must be greater than 0";
  const total = num(u.totalUnits) ?? 0;
  const available = num(u.availableUnits) ?? 0;
  if (![total, available].every((n) => Number.isInteger(n) && n >= 0))
    return "Flat counts must be whole numbers (0 or more)";
  if (available > total) return "Available flats cannot be more than total";
  if (num(u.ratePerSqft) < 0) return "Rate cannot be negative";
  return "";
}

export function validateInventory(towers, errs) {
  towers.forEach((t) => {
    if (num(t.ratePerSqft) < 0) errs[`${t.key}_rate`] = "Cannot be negative";
    (t.unitMix || []).forEach((u) => {
      const message = unitError(u);
      if (message) errs[`${t.key}_${u.key}`] = message;
    });
  });
}

/* ---------- UI ---------- */

const sum = (list, key) => list.reduce((n, u) => n + (Number(u[key]) || 0), 0);

const INPUT =
  "w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 outline-none focus:border-brand-500 dark:border-ink-700 dark:bg-ink-900 dark:text-white";

function Input({ label, ...props }) {
  return (
    <label className="block text-xs font-medium text-ink-500 dark:text-ink-400">
      {label}
      <input {...props} className={`${INPUT} mt-1`} />
    </label>
  );
}

export function InventorySummary({ towers }) {
  const units = towers.flatMap((t) => t.unitMix || []);
  const towerCount = towers.filter(
    (t) => t.name.trim() || t.unitMix?.length,
  ).length;
  const cards = [
    ["Total towers", towerCount],
    ["Total flats", sum(units, "totalUnits")],
    ["Available flats", sum(units, "availableUnits")],
  ];
  return (
    <div>
      <h3 className="mb-2 text-sm font-bold text-ink-800 dark:text-white">
        Inventory by tower
      </h3>
      <div className="grid grid-cols-3 gap-2">
        {cards.map(([label, value]) => (
          <div
            key={label}
            className="rounded-xl border border-ink-100 px-3 py-2 dark:border-ink-800"
          >
            <p className="text-xs text-ink-400">{label}</p>
            <p className="text-lg font-bold text-ink-900 dark:text-white">
              {value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function UnitMixEditor({ tower, errors, onChange }) {
  const units = tower.unitMix || [];
  const setUnit = (key, patch) =>
    onChange({
      unitMix: units.map((u) => (u.key === key ? { ...u, ...patch } : u)),
    });

  const field = (u, name, label, type = "number") => (
    <Input
      label={label}
      type={type}
      min={type === "number" ? "0" : undefined}
      value={u[name]}
      onChange={(e) => setUnit(u.key, { [name]: e.target.value })}
    />
  );

  return (
    <div className="mt-4 space-y-3 border-t border-ink-100 pt-3 dark:border-ink-800">
      <div className="grid grid-cols-2 items-end gap-3">
        <Input
          label="Tower rate / sq.ft"
          type="number"
          min="0"
          value={tower.ratePerSqft}
          onChange={(e) => onChange({ ratePerSqft: e.target.value })}
        />
        <p className="pb-2 text-sm text-ink-600 dark:text-ink-300">
          Total flats: <b>{sum(units, "totalUnits")}</b>
        </p>
      </div>
      {errors[`${tower.key}_rate`] && (
        <p className="text-xs text-red-600">{errors[`${tower.key}_rate`]}</p>
      )}

      {units.map((u) => (
        <div
          key={u.key}
          className="rounded-lg border border-ink-100 p-3 dark:border-ink-800"
        >
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {field(u, "bhk", "BHK (e.g. 3 BHK)", "text")}
            {field(u, "typeLabel", "Type (optional)", "text")}
            {field(u, "superArea", "Super area")}
            {field(u, "carpetArea", "Carpet area")}
            {field(u, "builtUpArea", "Built-up area")}
            {field(u, "totalUnits", "Total flats")}
            {field(u, "availableUnits", "Available flats")}
            {field(u, "ratePerSqft", "Rate override")}
          </div>
          {errors[`${tower.key}_${u.key}`] && (
            <p className="mt-1 text-xs text-red-600">
              {errors[`${tower.key}_${u.key}`]}
            </p>
          )}
          <button
            type="button"
            onClick={() =>
              onChange({ unitMix: units.filter((x) => x.key !== u.key) })
            }
            className="mt-2 flex items-center gap-1 text-xs font-medium text-red-600"
          >
            <Trash2 size={13} /> Remove unit type
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange({ unitMix: [...units, blankUnit()] })}
        className="flex items-center gap-1 text-sm font-semibold text-brand-600 dark:text-brand-400"
      >
        <Plus size={15} /> Add unit type
      </button>
      {units.length > 0 && (
        <p className="text-xs text-ink-400">
          BHK types and area ranges are filled automatically from these rows
          when you save.
        </p>
      )}
    </div>
  );
}
