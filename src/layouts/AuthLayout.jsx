
import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { publicApi } from "../api/saasApi.js";
import logo from "../assets/auth/visitsly-logo.png";
import heroPhoto from "../assets/auth/auth-hero.jpg";

const HOME_URL = "https://visitsly.com";

/* Restyles the shared .auth-cta / .auth-input only inside the auth pages. */
const FORM_SKIN = [
  "[&_.auth-cta]:rounded-full",
  "[&_.auth-cta]:from-[#3B82F6]",
  "[&_.auth-cta]:to-[#1D4ED8]",
  "[&_.auth-input]:border-[#e6e4ee]",
].join(" ");

export default function AuthLayout() {
  const [brand, setBrand] = useState(null);

  useEffect(() => {
    let active = true;
    publicApi
      .branding(window.location.host)
      .then((response) => {
        if (active) setBrand(response.data.branding);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const configuredName = brand?.productName?.trim();
  const name =
    configuredName && configuredName.toLowerCase() !== "propai"
      ? configuredName
      : "Visitsly";

  return (
    <div className="flex min-h-screen flex-col bg-white font-body text-[#14121f]">
      <header className="border-b border-[#c7d7f5]">
        <div className="mx-auto flex h-[68px] w-full max-w-[1280px] items-center justify-between gap-3 px-5 lg:px-10">
          <a
            href={HOME_URL}
            aria-label={`${name} home`}
            className="flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30"
          >
            <img
              src={brand?.logoUrl || logo}
              alt=""
              className="h-9 w-auto max-w-[56px] object-contain"
            />
            <span className="bg-gradient-to-r from-[#1D4ED8] to-[#38BDF8] bg-clip-text font-display text-2xl font-bold tracking-[-0.03em] text-transparent">
              {name}
            </span>
          </a>
          <a
            href={HOME_URL}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#bfd3fb] px-4 py-2 text-sm font-medium text-[#1D4ED8] transition hover:bg-[#eff5ff]"
          >
            <ArrowLeft size={15} aria-hidden="true" /> Home
          </a>
        </div>
      </header>

      <div className="grid flex-1 lg:grid-cols-[minmax(460px,0.85fr)_1.15fr]">
        <main className="flex items-center justify-center px-5 py-8">
          <div className={`w-full max-w-[380px] ${FORM_SKIN}`}>
            <Outlet />
          </div>
        </main>

        {/* landing page hero (desktop) */}
        <aside className="relative hidden flex-col overflow-hidden bg-[#eff4fc] lg:flex">
          <div className="relative z-10 px-[3.5vw] pt-[min(6vh,56px)]">
            <h2 className="max-w-[600px] font-display text-[clamp(28px,min(5vh,3vw),44px)] font-bold leading-[1.1] tracking-[-0.03em]">
              AI real estate CRM that replies on WhatsApp{" "}
              <span className="bg-gradient-to-r from-[#2563EB] to-[#06B6D4] bg-clip-text text-transparent">
                and books site visits.
              </span>
            </h2>
            <p className="mt-4 max-w-[520px] text-[15px] leading-7 text-[#6b6880]">
              Replies to every property inquiry on WhatsApp in 3 seconds,
              qualifies buyers and books site visits, even at 2 AM.
            </p>
            <p className="mt-3 text-sm text-[#5f5b70]">
              Official WhatsApp Business API · Setup done for you
            </p>
          </div>
          <div className="relative mt-6 min-h-[260px] flex-1">
            <img
              src={heroPhoto}
              alt="Buyers looking at a property on a phone with an agent"
              className="absolute inset-0 h-full w-full object-cover object-[80%_40%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#eff4fc] to-transparent"
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
