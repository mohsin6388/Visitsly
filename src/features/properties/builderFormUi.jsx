// Small shared UI pieces for the Builder form (same look as the existing property form).
import { Plus, Trash2 } from "lucide-react";

export const INPUT_CLS =
  "w-full rounded-lg border bg-white px-3 py-2 text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-ink-800 dark:text-white";
export const INPUT_OK = "border-ink-200 dark:border-ink-700";
export const INPUT_ERR = "border-red-400 dark:border-red-500";

export function Label({ children }) {
  return (
    <label className="mb-1 block text-xs font-medium text-ink-500 dark:text-ink-400">
      {children}
    </label>
  );
}

export function ErrorText({ children }) {
  return children ? (
    <p className="mt-1 text-xs text-red-600 dark:text-red-400">{children}</p>
  ) : null;
}

export function Field({ label, error, hint, ...props }) {
  return (
    <div>
      {label && <Label>{label}</Label>}
      <input
        {...props}
        className={`${INPUT_CLS} ${error ? INPUT_ERR : INPUT_OK}`}
      />
      {hint && !error && (
        <p className="mt-1 text-[11px] text-ink-400">{hint}</p>
      )}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

export function NumField({ label, error, hint, ...props }) {
  return (
    <Field
      label={label}
      error={error}
      hint={hint}
      type="text"
      inputMode="decimal"
      {...props}
    />
  );
}

export function SelectField({ label, error, options, placeholder, ...props }) {
  return (
    <div>
      {label && <Label>{label}</Label>}
      <select
        {...props}
        className={`${INPUT_CLS} ${error ? INPUT_ERR : INPUT_OK}`}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => {
          const [v, l] = Array.isArray(o) ? o : [o, o];
          return (
            <option key={v} value={v}>
              {l}
            </option>
          );
        })}
      </select>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

export function TextArea({ label, error, ...props }) {
  return (
    <div>
      {label && <Label>{label}</Label>}
      <textarea
        rows={3}
        {...props}
        className={`${INPUT_CLS} ${error ? INPUT_ERR : INPUT_OK}`}
      />
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

export function Pill({ active, onClick, children }) {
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

export function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${checked ? "bg-brand-500" : "bg-ink-300 dark:bg-ink-600"}`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`}
      />
    </button>
  );
}

export function Section({ title, hint, action, children }) {
  return (
    <section className="space-y-3 rounded-xl border border-ink-100 p-4 dark:border-ink-800">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-ink-800 dark:text-white">
            {title}
          </h3>
          {hint && <p className="text-xs text-ink-400">{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function AddButton({ onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-lg border border-dashed border-ink-300 px-3 py-1.5 text-xs font-semibold text-ink-600 hover:border-brand-500 hover:text-brand-600 dark:border-ink-600 dark:text-ink-300"
    >
      <Plus size={14} /> {children}
    </button>
  );
}

export function RemoveButton({ onClick, label = "Remove" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="rounded-lg p-1.5 text-ink-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
    >
      <Trash2 size={16} />
    </button>
  );
}

/** Pick several names from a list (towers / phases / configurations). */
export function LinkPills({ label, options, selected, onChange, emptyText }) {
  const has = (n) => selected.some((s) => s.toLowerCase() === n.toLowerCase());
  return (
    <div>
      {label && <Label>{label}</Label>}
      {options.length === 0 ? (
        <p className="text-xs text-ink-400">{emptyText}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {options.map((n) => (
            <Pill
              key={n}
              active={has(n)}
              onClick={() =>
                onChange(
                  has(n)
                    ? selected.filter(
                        (s) => s.toLowerCase() !== n.toLowerCase(),
                      )
                    : [...selected, n],
                )
              }
            >
              {n}
            </Pill>
          ))}
        </div>
      )}
    </div>
  );
}

/** Upload button (images / PDF). `onFiles(FileList as array)`. */
export function UploadButton({
  label,
  accept,
  multiple = true,
  busy,
  onFiles,
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-ink-300 px-3 py-2 text-xs font-semibold text-ink-600 hover:border-brand-500 hover:bg-brand-50/50 dark:border-ink-600 dark:text-ink-300 dark:hover:bg-ink-800">
      <span className={busy ? "animate-spin" : ""}>{busy ? "⟳" : "＋"}</span>
      {busy ? "Uploading…" : label}
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={busy}
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files || []);
          e.target.value = "";
          if (files.length) onFiles(files);
        }}
      />
    </label>
  );
}

export const isPdfUrl = (u) => /\.pdf($|\?)/i.test(String(u || ""));
