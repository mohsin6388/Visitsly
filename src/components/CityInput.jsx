import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { MapPin, Search } from "lucide-react";
import { searchCities } from "../lib/cities.js";

/**
 * City search box with a dropdown. Type to filter, pick with click or ↑ ↓ Enter.
 * If the city isn't in the list the typed text is still accepted.
 */
const CityInput = forwardRef(function CityInput(
  { country, value, onChange, placeholder, maxLength = 80 },
  ref,
) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrapRef = useRef(null);
  const options = useMemo(() => searchCities(country, value), [country, value]);

  useEffect(() => {
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target))
        setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  useEffect(() => {
    setActive(0);
  }, [value, country]);

  const pick = (city) => {
    onChange(city);
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, Math.max(options.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && open && options[active]) {
      e.preventDefault(); // select the city instead of submitting the form
      pick(options[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={wrapRef} className="relative">
      <Search
        size={18}
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
      />
      <input
        ref={ref}
        id="city"
        role="combobox"
        aria-expanded={open}
        aria-controls="city-options"
        aria-autocomplete="list"
        autoComplete="off"
        className="auth-input !pl-11 pr-4 text-base"
        placeholder={placeholder}
        value={value}
        maxLength={maxLength}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        aria-label="City"
      />
      {open && options.length > 0 && (
        <ul
          id="city-options"
          role="listbox"
          className="absolute left-0 right-0 z-20 mt-2 max-h-60 overflow-auto rounded-xl bg-white py-1 shadow-[0_16px_40px_-12px_rgba(37,63,160,.35)] ring-1 ring-[#dbe3f5]"
        >
          {options.map((c, i) => (
            <li
              key={c}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(c);
              }}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-center gap-2 px-4 py-2.5 text-sm ${i === active ? "bg-lp-card text-lp-ink" : "text-slate-700"}`}
            >
              <MapPin size={14} className="text-lp-teal" /> {c}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
});

export default CityInput;
