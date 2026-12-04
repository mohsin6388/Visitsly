import { useEffect, useState } from "react";
import { Download, Trash2, Loader2, Database } from "lucide-react";
import api from "../../api/axios.js";
import { useAuthStore, useOrgRole } from "../../store/authStore.js";
import { useNavigate } from "react-router-dom";
import { authApi } from "../../api/authApi.js";

/**
 * Settings -> "Data" (dono markets, sirf owner).
 * GET  /org/data-export     -> JSON file download (attachment)
 * POST /org/delete-request  -> { purgeAt, alreadyRequested } (account turant band, data grace period ke baad delete)
 */

// responseType "blob" me error body bhi Blob aata hai; usme se message nikalo.
async function errorMessage(err, fallback) {
  const d = err?.response?.data;
  try {
    if (d instanceof Blob)
      return JSON.parse(await d.text()).message || fallback;
  } catch {
    /* ignore */
  }
  return d?.message || fallback;
}

export default function DataSection() {
  const role = useOrgRole();
  const support = useAuthStore((s) => s.support);
  const clearSession = useAuthStore((s) => s.clearSession);
  const navigate = useNavigate();
  const [exporting, setExporting] = useState(false);
  const [msg, setMsg] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [modalError, setModalError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!confirmOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape" && !deleting) setConfirmOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmOpen, deleting]);

  // Sirf owner. Visitsly support (impersonation) me bhi nahi: galti se delete na ho.
  if (role !== "owner" || support) return null;

  const exportData = async () => {
    setExporting(true);
    setMsg(null);
    try {
      const res = await api.get("/org/data-export", { responseType: "blob" });
      const cd = res.headers?.["content-disposition"] || "";
      const name =
        /filename="?([^";]+)"?/i.exec(cd)?.[1] ||
        `data-export-${new Date().toISOString().slice(0, 10)}.json`;
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setMsg({ ok: true, text: "Your data file was downloaded." });
    } catch (err) {
      setMsg({
        ok: false,
        text: await errorMessage(err, "Could not export your data."),
      });
    } finally {
      setExporting(false);
    }
  };

  const openConfirm = () => {
    setTyped("");
    setModalError("");
    setConfirmOpen(true);
  };

  const requestDeletion = async () => {
    setDeleting(true);
    setModalError("");
    try {
      const res = await api.post("/org/delete-request").then((r) => r.data);
      if (res) {
        // Account turant band: server session khatam, ab frontend session bhi clear.
        try {
          await authApi.logout();
        } catch {
          /* account pehle se band ho sakta hai, ignore */
        }
        clearSession();
        navigate("/login", { replace: true });
        return;
      }
      // setResult({
      //   text: res.message,
      //   purgeAt: res.data?.purgeAt || null,
      // });
      // setConfirmOpen(false);
    } catch (err) {
      setModalError(
        err?.response?.data?.message || "Could not send the request.",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="border-t border-ink-100 px-4 py-4 dark:border-ink-800">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-ink-800 dark:text-ink-300">
          <Database size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-ink-900 dark:text-white">
            Data
          </h2>
          <p className="text-xs text-ink-500 dark:text-ink-400">
            Download a copy of your leads, conversations and properties, or ask
            us to close your account and delete your data.
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn-secondary gap-2 !py-1.5 text-xs"
              disabled={exporting}
              onClick={exportData}
            >
              {exporting ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Download size={13} />
              )}
              Export my data
            </button>
            <button
              type="button"
              className="btn-secondary gap-2 !py-1.5 text-xs !text-red-600"
              disabled={!!result}
              onClick={openConfirm}
            >
              <Trash2 size={13} /> Request account deletion
            </button>
          </div>

          {msg && (
            <p
              role="status"
              className={`mt-2 text-xs ${msg.ok ? "text-green-700 dark:text-green-400" : "text-red-600"}`}
            >
              {msg.text}
            </p>
          )}
          {result && (
            <p
              role="status"
              className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-900/20 dark:text-amber-200"
            >
              {result.text}
              {result.purgeAt
                ? ` Data will be deleted on ${new Date(result.purgeAt).toLocaleDateString()}.`
                : ""}
            </p>
          )}
        </div>
      </div>

      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => !deleting && setConfirmOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
            className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl dark:bg-ink-900"
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              id="delete-account-title"
              className="text-base font-semibold text-ink-900 dark:text-white"
            >
              Request account deletion?
            </h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-600 dark:text-ink-300">
              <li>
                Your account is closed right away. Messages and forms stop.
              </li>
              <li>Your data is permanently deleted after a grace period.</li>
              <li>Export your data first if you need a copy.</li>
            </ul>
            <label className="mt-4 block text-sm">
              <span className="mb-1 block font-medium text-ink-700 dark:text-ink-200">
                Type DELETE to confirm
              </span>
              <input
                className="input-field"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                autoFocus
                autoComplete="off"
              />
            </label>
            {modalError && (
              <p className="mt-2 text-sm text-red-600">{modalError}</p>
            )}
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                className="btn-secondary !py-1.5 text-sm"
                disabled={deleting}
                onClick={() => setConfirmOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary gap-2 !bg-red-600 !py-1.5 text-sm hover:!bg-red-700"
                disabled={deleting || typed.trim().toUpperCase() !== "DELETE"}
                onClick={requestDeletion}
              >
                {deleting && <Loader2 size={14} className="animate-spin" />}
                Request deletion
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
