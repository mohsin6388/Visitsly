// Builder-only quick availability update, shown inside the project details.
import { useState } from "react";
import { propertyApi } from "../../api/propertyApi.js";
import { toast } from "../../components/ui/index.jsx";
import { useAuthStore } from "../../store/authStore.js";

const BTN =
  "rounded-md border border-ink-200 px-2 py-0.5 font-semibold disabled:opacity-40 dark:border-ink-700";

const formatDate = (d) =>
  new Date(d).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export default function TowerAvailability({ properties, readOnly, onChanged }) {
  const isBuilder = useAuthStore((s) => s.org?.businessType) === "builder";
  const [fresh, setFresh] = useState({}); // latest server copy per property
  const [busy, setBusy] = useState("");

  if (!isBuilder) return null;

  const current = (p) => {
    const f = fresh[p._id];
    return f && new Date(f.updatedAt) > new Date(p.updatedAt) ? f : p;
  };
  const rows = properties.flatMap((p) => {
    const property = current(p);
    return (property.towers || [])
      .filter((t) => t.unitMix?.length)
      .map((tower) => ({ property, tower }));
  });
  if (!rows.length) return null;

  const update = async (property, tower, unit, body) => {
    setBusy(unit._id);
    try {
      const r = await propertyApi.updateAvailability(
        property._id,
        tower._id,
        unit._id,
        body,
      );
      setFresh((f) => ({ ...f, [property._id]: r.data.property }));
      onChanged?.();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Could not update");
    } finally {
      setBusy("");
    }
  };

  const commit = (property, tower, unit, input) => {
    const value = Number(input.value);
    if (input.value === "" || value === unit.availableUnits) {
      input.value = unit.availableUnits;
      return;
    }
    if (!Number.isInteger(value) || value < 0 || value > unit.totalUnits) {
      toast.error(`Enter a number from 0 to ${unit.totalUnits}`);
      input.value = unit.availableUnits;
      return;
    }
    update(property, tower, unit, { availableUnits: value });
  };

  return (
    <div className="space-y-2">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">
        Availability
      </p>
      {rows.map(({ property, tower }) => (
        <div
          key={tower._id}
          className="rounded-lg border border-ink-100 px-3 py-2 text-xs dark:border-ink-800"
        >
          <p className="font-semibold text-ink-800 dark:text-ink-100">
            {tower.name}
          </p>
          <div className="overflow-x-auto">
            <table className="mt-1 w-full text-left text-ink-700 dark:text-ink-300">
              <thead className="text-ink-400">
                <tr>
                  {["BHK", "Area", "Total", "Available", "Rate"].map((h) => (
                    <th key={h} className="py-1 pr-2 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tower.unitMix.map((u) => {
                  const locked = readOnly || busy !== "";
                  return (
                    <tr key={u._id}>
                      <td className="py-1 pr-2">
                        {[u.bhk, u.typeLabel].filter(Boolean).join(" ")}
                      </td>
                      <td className="pr-2">{u.superArea || "—"}</td>
                      <td className="pr-2">{u.totalUnits}</td>
                      <td className="pr-2">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            className={BTN}
                            disabled={locked || u.availableUnits <= 0}
                            onClick={() =>
                              update(property, tower, u, { delta: -1 })
                            }
                          >
                            −1
                          </button>
                          <input
                            key={u.availableUnits}
                            type="number"
                            min="0"
                            max={u.totalUnits}
                            defaultValue={u.availableUnits}
                            disabled={locked}
                            aria-label={`Available ${u.bhk} in ${tower.name}`}
                            className="w-14 rounded-md border border-ink-200 bg-transparent px-1 py-0.5 text-center dark:border-ink-700"
                            onBlur={(e) => commit(property, tower, u, e.target)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") e.target.blur();
                            }}
                          />
                          <button
                            type="button"
                            className={BTN}
                            disabled={
                              locked || u.availableUnits >= u.totalUnits
                            }
                            onClick={() =>
                              update(property, tower, u, { delta: 1 })
                            }
                          >
                            +1
                          </button>
                        </div>
                      </td>
                      <td>{u.ratePerSqft ?? tower.ratePerSqft ?? "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {tower.inventoryUpdatedAt && (
            <p className="mt-1 text-ink-400">
              Last updated {formatDate(tower.inventoryUpdatedAt)}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
