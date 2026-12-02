import { useEffect, useState } from "react";
import { Info } from "lucide-react";
import { propertyApi } from "../../api/propertyApi.js";
import { useAuthStore } from "../../store/authStore.js";
import { useMarket } from "../../lib/market.js";

/** AE only: agar org me demo properties (isDemo) hain to ek chhota "Demo mode" strip. Baaki orgs me kuch nahi, API call bhi nahi. */
export default function DemoBanner() {
  const mk = useMarket();
  const orgId = useAuthStore((s) => s.org?.id);
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    if (!mk.isAE || !orgId) {
      setIsDemo(false);
      return undefined;
    }
    let alive = true;
    propertyApi
      .list({ limit: 50, page: 1 })
      .then((r) => {
        const items = r.data?.properties || r.data?.items || [];
        if (alive) setIsDemo(items.some((p) => p && p.isDemo));
      })
      .catch(() => {
        if (alive) setIsDemo(false);
      });
    return () => {
      alive = false;
    };
  }, [mk.isAE, orgId]);

  if (!mk.isAE || !isDemo) return null;
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
    >
      <Info size={13} /> Demo mode — sample data, not real listings.
    </div>
  );
}
