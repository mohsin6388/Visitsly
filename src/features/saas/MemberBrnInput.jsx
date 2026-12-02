import { useState } from "react";

/**
 * AE only: team member ka BRN (broker registration number) edit karne ka chhota input.
 * onSave(brn) parent ka update() hai (PATCH /org/team/:id { brnNumber }).
 */
export default function MemberBrnInput({ member, onSave }) {
  const saved = member.brnNumber || "";
  const [val, setVal] = useState(saved);
  const [saving, setSaving] = useState(false);
  const dirty = val.trim() !== saved;

  const save = async () => {
    setSaving(true);
    try {
      await onSave(val.trim());
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-1 flex items-center gap-1.5">
      <input
        className="input-field !w-40 !px-2 !py-1 font-mono text-xs"
        placeholder="BRN number"
        maxLength={30}
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && dirty && !saving) save();
        }}
        aria-label={`BRN for ${member.name}`}
      />
      {dirty && (
        <button
          type="button"
          className="btn-secondary !px-2 !py-1 text-xs"
          disabled={saving}
          onClick={save}
        >
          {saving ? "Saving…" : "Save"}
        </button>
      )}
    </div>
  );
}
