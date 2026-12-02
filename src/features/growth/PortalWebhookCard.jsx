import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Webhook, Loader2, RefreshCw } from "lucide-react";
import api from "../../api/axios.js";
import { CopyBox, Notice, errText } from "../../lib/saas.jsx";
import { confirmDialog } from "../../components/ui/index.jsx";

const PORTAL_LABEL = {
  propertyfinder: "Property Finder",
  bayut: "Bayut",
  dubizzle: "Dubizzle",
};

/**
 * AE only: Dubai portal webhook card (Property Finder / Bayut / Dubizzle).
 * GET  /org/lead-sources/portal-webhook         -> { hasSecret, last4, rotatedAt, header, urls }
 * POST /org/lead-sources/portal-webhook/rotate  -> same + { secret } (secret sirf ek baar)
 * syncKey: lead-sources ka hostedFormUrl. "New link" se key badalti hai to URLs dobara aate hain.
 */
export default function PortalWebhookCard({ syncKey }) {
  const qc = useQueryClient();
  const qk = ["portal-webhook", syncKey];
  const { data, isLoading, error } = useQuery({
    queryKey: qk,
    queryFn: () =>
      api.get("/org/lead-sources/portal-webhook").then((r) => r.data),
    retry: false,
  });
  const [secret, setSecret] = useState(null); // sirf memory me, cache me nahi
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const st = data?.data;

  const rotate = async () => {
    if (
      st?.hasSecret &&
      !(await confirmDialog({
        title: "Rotate secret?",
        message:
          "The old secret stops working immediately. Update it in your portal settings right after.",
        confirmLabel: "Rotate secret",
      }))
    )
      return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await api
        .post("/org/lead-sources/portal-webhook/rotate")
        .then((r) => r.data);
      const { secret: fresh, ...status } = res.data;
      setSecret(fresh);
      qc.setQueryData(qk, { ...res, data: status });
    } catch (err) {
      setMsg({ ok: false, text: errText(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card min-w-0 space-y-4">
      <div>
        <h2 className="flex items-center gap-2 font-semibold text-ink-900 dark:text-white">
          <Webhook size={18} /> Portal webhook
        </h2>
        <p className="mt-1 text-sm text-ink-500">
          Send leads from Property Finder, Bayut or Dubizzle straight into
          Visitsly. Paste the matching URL and the secret in the portal's
          webhook settings.
        </p>
      </div>
      <Notice msg={msg} />

      {isLoading && (
        <div className="flex justify-center py-6">
          <Loader2 className="animate-spin text-ink-400" />
        </div>
      )}
      {error && <p className="text-sm text-red-600">{errText(error)}</p>}

      {st && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-ink-50 px-3 py-2 text-sm dark:bg-ink-800">
            <span className="text-ink-700 dark:text-ink-200">
              {st.hasSecret ? (
                <>
                  Secret active
                  {st.last4 ? ` (ends with ${st.last4})` : ""}
                  {st.rotatedAt
                    ? ` · created ${new Date(st.rotatedAt).toLocaleString()}`
                    : ""}
                </>
              ) : (
                "No secret yet. Portal leads are rejected until you create one."
              )}
            </span>
            <button
              type="button"
              className="btn-secondary gap-2 !py-1.5 text-xs"
              disabled={busy}
              onClick={rotate}
            >
              {busy ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <RefreshCw size={13} />
              )}
              {st.hasSecret ? "Rotate secret" : "Create secret"}
            </button>
          </div>

          {secret && (
            <div className="space-y-2 rounded-lg border border-amber-300 bg-amber-50 p-3 dark:border-amber-700 dark:bg-amber-900/20">
              <p className="text-sm font-medium text-amber-900 dark:text-amber-100">
                Copy this secret now. It will not be shown again.
              </p>
              <CopyBox value={secret} />
              <button
                type="button"
                className="btn-secondary !py-1.5 text-xs"
                onClick={() => setSecret(null)}
              >
                I have copied it
              </button>
            </div>
          )}

          <div className="space-y-3">
            {Object.entries(st.urls || {}).map(([portal, url]) => (
              <CopyBox
                key={portal}
                label={`${PORTAL_LABEL[portal] || portal} URL`}
                value={url}
              />
            ))}
            <CopyBox
              label="Secret header name"
              value={st.header}
              help="Send the secret in this header, or as Authorization: Bearer <secret>."
            />
          </div>
        </>
      )}
    </section>
  );
}
