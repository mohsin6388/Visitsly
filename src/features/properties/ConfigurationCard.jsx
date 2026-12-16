import { useRef } from "react";
import {
  ChevronDown,
  ChevronUp,
  Copy,
  FileText,
  AlertTriangle,
} from "lucide-react";
import {
  AREA_UNITS,
  CHARGE_BASIS,
  ROOM_PRESETS,
  blankOtherCharge,
  blankRoom,
  uid,
} from "./builderFormUtils.js";
import {
  AddButton,
  ErrorText,
  Field,
  LinkPills,
  NumField,
  Pill,
  RemoveButton,
  SelectField,
  TextArea,
  UploadButton,
  isPdfUrl,
  Label,
} from "./builderFormUi.jsx";

/**
 * One apartment configuration (Type A, Type B ...). Every configuration has its own
 * rooms, areas, pricing and floor plans, and is never merged with another one.
 * Names are saved when the user leaves the name box (so links to towers / phases follow a rename).
 */
export default function ConfigurationCard({
  config: c,
  index,
  errors,
  open,
  onToggle,
  onChange,
  onRemove,
  onDuplicate,
  onRename,
  towerOptions,
  phaseOptions,
  onUploadFloorPlans,
  uploading,
  currency,
}) {
  const p = `configurations.${index}`;
  const err = (k) => errors[`${p}.${k}`];
  const nameAtFocus = useRef(c.name);
  const set = (k) => (e) => onChange({ [k]: e.target.value });

  const hasRoom = (t) =>
    c.rooms.some((r) => r.type.toLowerCase() === t.toLowerCase());
  const toggleRoom = (t) =>
    onChange({
      rooms: hasRoom(t)
        ? c.rooms.filter((r) => r.type.toLowerCase() !== t.toLowerCase())
        : [...c.rooms, blankRoom(t)],
    });
  const setRoom = (key, patch) =>
    onChange({
      rooms: c.rooms.map((r) => (r.key === key ? { ...r, ...patch } : r)),
    });

  const summary = [
    c.bhk !== "" && `${c.bhk} BHK`,
    c.toiletCount !== "" && `${c.toiletCount} Toilet`,
    c.balconyCount !== "" && `${c.balconyCount} Balcony`,
    ...c.rooms.map((r) => r.type),
  ]
    .filter(Boolean)
    .join(" · ");
  const src = c.source;
  const needsCheck = src?.needsReview;
  const hasError = Object.keys(errors).some((k) => k.startsWith(`${p}.`));

  return (
    <div
      className={`rounded-xl border ${hasError ? "border-red-300" : "border-ink-200 dark:border-ink-700"}`}
    >
      <div className="flex items-center gap-2 px-4 py-3">
        <button
          type="button"
          onClick={onToggle}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
          aria-expanded={open}
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-600 dark:bg-ink-800">
            {index + 1}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-ink-900 dark:text-white">
              {c.name.trim() || "New configuration"}
            </span>
            {summary && (
              <span className="block truncate text-xs text-ink-400">
                {summary}
              </span>
            )}
          </span>
          {needsCheck && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
              <AlertTriangle size={12} /> Check
              {src?.pages?.length ? ` p.${src.pages.join(", ")}` : ""}
            </span>
          )}
          {open ? (
            <ChevronUp size={16} className="ml-auto shrink-0 text-ink-400" />
          ) : (
            <ChevronDown size={16} className="ml-auto shrink-0 text-ink-400" />
          )}
        </button>
        <button
          type="button"
          onClick={onDuplicate}
          title="Duplicate"
          aria-label="Duplicate configuration"
          className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800"
        >
          <Copy size={16} />
        </button>
        <RemoveButton onClick={onRemove} label="Remove configuration" />
      </div>

      {open && (
        <div className="space-y-5 border-t border-ink-100 px-4 py-4 dark:border-ink-800">
          {src?.evidence && (
            <p className="rounded-lg bg-ink-50 px-3 py-2 text-xs text-ink-500 dark:bg-ink-800">
              From brochure
              {src.pages?.length ? ` (page ${src.pages.join(", ")})` : ""}: “
              {src.evidence}”
              {typeof src.confidence === "number"
                ? ` · confidence ${Math.round(src.confidence * 100)}%`
                : ""}
            </p>
          )}

          {/* identity */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field
              label="Configuration name *"
              placeholder="e.g. Type A"
              value={c.name}
              error={err("name")}
              onFocus={() => (nameAtFocus.current = c.name)}
              onChange={set("name")}
              onBlur={() => onRename(nameAtFocus.current, c.name)}
            />
            <Field
              label="Label"
              placeholder="e.g. 3 BHK + 3 Toilet + 3 Balcony"
              value={c.label}
              onChange={set("label")}
            />
            <SelectField
              label="Apartment type"
              value={c.apartmentType}
              onChange={set("apartmentType")}
              placeholder="Select"
              options={[
                "Apartment",
                "Duplex",
                "Penthouse",
                "Sky Villa",
                "Villa",
                "Studio",
                "Plot",
                "Shop / Office",
              ]}
            />
            <NumField
              label="BHK"
              placeholder="3 (studio = 0)"
              value={c.bhk}
              onChange={set("bhk")}
              error={err("bhk")}
            />
          </div>

          {/* counts */}
          <div>
            <Label>Rooms and layout</Label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {[
                ["bedroomCount", "Bedrooms"],
                ["toiletCount", "Toilets (total)"],
                ["attachedToilets", "Attached"],
                ["commonToilets", "Common"],
                ["balconyCount", "Balconies"],
              ].map(([k, l]) => (
                <NumField
                  key={k}
                  label={l}
                  value={c[k]}
                  onChange={set(k)}
                  error={err(k)}
                />
              ))}
            </div>
            <p className="mb-1 mt-3 text-xs text-ink-400">
              Extra rooms (only the ones this configuration really has)
            </p>
            <div className="flex flex-wrap gap-2">
              {ROOM_PRESETS.map((t) => (
                <Pill key={t} active={hasRoom(t)} onClick={() => toggleRoom(t)}>
                  {t}
                </Pill>
              ))}
              {c.rooms
                .filter(
                  (r) =>
                    !ROOM_PRESETS.some(
                      (t) => t.toLowerCase() === r.type.toLowerCase(),
                    ),
                )
                .map((r) => (
                  <Pill
                    key={r.key}
                    active
                    onClick={() =>
                      onChange({
                        rooms: c.rooms.filter((x) => x.key !== r.key),
                      })
                    }
                  >
                    {r.type || "Custom"} ×
                  </Pill>
                ))}
            </div>
            {c.rooms.length > 0 && (
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {c.rooms.map((r, j) => (
                  <div key={r.key} className="flex items-center gap-2">
                    <input
                      className="min-w-0 flex-1 rounded-lg border border-ink-200 bg-white px-3 py-1.5 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                      value={r.type}
                      onChange={(e) => setRoom(r.key, { type: e.target.value })}
                      aria-label="Room name"
                    />
                    <input
                      className="w-16 rounded-lg border border-ink-200 bg-white px-2 py-1.5 text-center text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                      value={r.count}
                      onChange={(e) =>
                        setRoom(r.key, { count: e.target.value })
                      }
                      aria-label={`${r.type} count`}
                    />
                    <RemoveButton
                      onClick={() =>
                        onChange({
                          rooms: c.rooms.filter((x) => x.key !== r.key),
                        })
                      }
                      label="Remove room"
                    />
                    <ErrorText>{errors[`${p}.rooms.${j}`]}</ErrorText>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-2">
              <AddButton
                onClick={() => onChange({ rooms: [...c.rooms, blankRoom("")] })}
              >
                Add custom room
              </AddButton>
            </div>
          </div>

          {/* areas */}
          <div>
            <Label>Area (each configuration has its own)</Label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <NumField
                label="Super built-up"
                value={c.superBuiltUpArea}
                onChange={set("superBuiltUpArea")}
                error={err("superBuiltUpArea")}
              />
              <NumField
                label="Built-up"
                value={c.builtUpArea}
                onChange={set("builtUpArea")}
                error={err("builtUpArea")}
              />
              <NumField
                label="Carpet"
                value={c.carpetArea}
                onChange={set("carpetArea")}
                error={err("carpetArea")}
              />
              <NumField
                label="Balcony"
                value={c.balconyArea}
                onChange={set("balconyArea")}
                error={err("balconyArea")}
              />
              <SelectField
                label="Unit"
                value={c.areaUnit}
                onChange={set("areaUnit")}
                options={AREA_UNITS}
              />
            </div>
            {c.otherAreas.map((o, j) => (
              <div key={o.key} className="mt-2 flex items-start gap-2">
                <Field
                  placeholder="Area name (e.g. Terrace)"
                  value={o.label}
                  onChange={(e) =>
                    onChange({
                      otherAreas: c.otherAreas.map((x) =>
                        x.key === o.key ? { ...x, label: e.target.value } : x,
                      ),
                    })
                  }
                />
                <NumField
                  placeholder="Value"
                  value={o.value}
                  error={errors[`${p}.otherAreas.${j}`]}
                  onChange={(e) =>
                    onChange({
                      otherAreas: c.otherAreas.map((x) =>
                        x.key === o.key ? { ...x, value: e.target.value } : x,
                      ),
                    })
                  }
                />
                <RemoveButton
                  onClick={() =>
                    onChange({
                      otherAreas: c.otherAreas.filter((x) => x.key !== o.key),
                    })
                  }
                />
              </div>
            ))}
            <div className="mt-2">
              <AddButton
                onClick={() =>
                  onChange({
                    otherAreas: [
                      ...c.otherAreas,
                      { key: uid(), label: "", value: "" },
                    ],
                  })
                }
              >
                Add other area
              </AddButton>
            </div>
          </div>

          {/* pricing */}
          <div>
            <Label>Pricing of this configuration ({currency})</Label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <NumField
                label="Starting price"
                value={c.startingPrice}
                onChange={set("startingPrice")}
                error={err("startingPrice")}
              />
              <NumField
                label="Maximum price"
                value={c.maxPrice}
                onChange={set("maxPrice")}
                error={err("maxPrice")}
              />
              <NumField
                label="Base rate / sq. ft."
                value={c.baseRatePerSqft}
                onChange={set("baseRatePerSqft")}
                error={err("baseRatePerSqft")}
              />
              <NumField
                label="PLC"
                value={c.plc}
                onChange={set("plc")}
                error={err("plc")}
              />
              <NumField
                label="Floor rise"
                value={c.floorRise}
                onChange={set("floorRise")}
                error={err("floorRise")}
              />
            </div>
            {c.otherCharges.map((o, j) => (
              <div
                key={o.key}
                className="mt-2 grid grid-cols-2 items-start gap-2 sm:grid-cols-[1fr_8rem_9rem_auto]"
              >
                <Field
                  placeholder="Charge name"
                  value={o.label}
                  onChange={(e) =>
                    onChange({
                      otherCharges: c.otherCharges.map((x) =>
                        x.key === o.key ? { ...x, label: e.target.value } : x,
                      ),
                    })
                  }
                />
                <NumField
                  placeholder="Amount"
                  value={o.amount}
                  error={errors[`${p}.otherCharges.${j}`]}
                  onChange={(e) =>
                    onChange({
                      otherCharges: c.otherCharges.map((x) =>
                        x.key === o.key ? { ...x, amount: e.target.value } : x,
                      ),
                    })
                  }
                />
                <SelectField
                  value={o.basis}
                  options={CHARGE_BASIS}
                  onChange={(e) =>
                    onChange({
                      otherCharges: c.otherCharges.map((x) =>
                        x.key === o.key ? { ...x, basis: e.target.value } : x,
                      ),
                    })
                  }
                />
                <RemoveButton
                  onClick={() =>
                    onChange({
                      otherCharges: c.otherCharges.filter(
                        (x) => x.key !== o.key,
                      ),
                    })
                  }
                />
              </div>
            ))}
            <div className="mt-2">
              <AddButton
                onClick={() =>
                  onChange({
                    otherCharges: [...c.otherCharges, blankOtherCharge()],
                  })
                }
              >
                Add other charge
              </AddButton>
            </div>
            <div className="mt-3">
              <TextArea
                rows={2}
                label="Price notes"
                value={c.priceNotes}
                onChange={set("priceNotes")}
              />
            </div>
          </div>

          {/* floor plans */}
          <div>
            <Label>Floor plans (images or PDF)</Label>
            <UploadButton
              label="Upload floor plans"
              accept="image/*,application/pdf"
              busy={uploading}
              onFiles={onUploadFloorPlans}
            />
            {c.floorPlanUrls.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {c.floorPlanUrls.map((u) => (
                  <div key={u} className="relative">
                    {isPdfUrl(u) ? (
                      <a
                        href={u}
                        target="_blank"
                        rel="noreferrer"
                        className="flex h-20 flex-col items-center justify-center gap-1 rounded-lg border border-ink-100 text-xs text-ink-500 dark:border-ink-700"
                      >
                        <FileText size={18} />
                        PDF
                      </a>
                    ) : (
                      <a href={u} target="_blank" rel="noreferrer">
                        <img
                          src={u}
                          alt="Floor plan"
                          className="h-20 w-full rounded-lg border border-ink-100 object-cover dark:border-ink-700"
                        />
                      </a>
                    )}
                    <button
                      type="button"
                      aria-label="Remove floor plan"
                      onClick={() =>
                        onChange({
                          floorPlanUrls: c.floorPlanUrls.filter((x) => x !== u),
                        })
                      }
                      className="absolute right-1 top-1 rounded-full bg-white/90 px-1.5 py-0.5 text-xs text-red-600 shadow"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* links */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <LinkPills
              label="Available in towers"
              options={towerOptions}
              selected={c.towerNames}
              onChange={(v) => onChange({ towerNames: v })}
              emptyText="Add towers in the next step to link them."
            />
            <LinkPills
              label="Part of phases"
              options={phaseOptions}
              selected={c.phaseNames}
              onChange={(v) => onChange({ phaseNames: v })}
              emptyText="Add phases in the Legal & RERA step to link them."
            />
          </div>
          <TextArea
            rows={2}
            label="Notes"
            value={c.notes}
            onChange={set("notes")}
          />
        </div>
      )}
    </div>
  );
}
