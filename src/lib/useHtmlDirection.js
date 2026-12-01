import { useEffect } from "react";
import { LANGUAGES } from "./languages.js";

// Arabic / Urdu (rtl: true in languages.js) -> <html dir="rtl" lang="ar|ur">.
// Any other language: does nothing. Old dir/lang are restored on change/unmount.
export function useHtmlDirection(languageName) {
  useEffect(() => {
    const lang = LANGUAGES.find((l) => l.name === languageName);
    if (!lang?.rtl) return undefined;
    const root = document.documentElement;
    const prevDir = root.getAttribute("dir");
    const prevLang = root.getAttribute("lang");
    root.setAttribute("dir", "rtl");
    root.setAttribute("lang", lang.waCode || "ar");
    return () => {
      if (prevDir === null) root.removeAttribute("dir");
      else root.setAttribute("dir", prevDir);
      if (prevLang === null) root.removeAttribute("lang");
      else root.setAttribute("lang", prevLang);
    };
  }, [languageName]);
}
