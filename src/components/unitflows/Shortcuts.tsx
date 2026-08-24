import { useCallback, useEffect, useState } from "react";
import { Heart, History, Trash2 } from "lucide-react";

const RECENT_KEY = "unitflows-recent";
const FAVORITE_PREFIX = "unitflows-fav-";

const LABELS: Record<string, string> = {
  "inch-to-cm": "Inches → Centimeters",
  "cm-to-inches": "Centimeters → Inches",
  "feet-to-cm": "Feet → Centimeters",
  "cm-to-feet": "Centimeters → Feet",
  "feet-to-inches": "Feet → Inches",
  "inches-to-feet": "Inches → Feet",
  "meters-to-feet": "Meters → Feet",
  "feet-to-meters": "Feet → Meters",
  "meters-to-cm": "Meters → Centimeters",
  "cm-to-meters": "Centimeters → Meters",
  "km-to-miles": "Kilometers → Miles",
  "miles-to-km": "Miles → Kilometers",
  "kg-to-lbs": "Kilograms → Pounds",
  "lbs-to-kg": "Pounds → Kilograms",
  "grams-to-ounces": "Grams → Ounces",
  "ounces-to-grams": "Ounces → Grams",
  "celsius-to-fahrenheit": "Celsius → Fahrenheit",
  "fahrenheit-to-celsius": "Fahrenheit → Celsius",
  "celsius-to-kelvin": "Celsius → Kelvin",
  "kelvin-to-celsius": "Kelvin → Celsius",
  "square-feet-to-square-meters": "Square Feet → Square Meters",
  "square-meters-to-square-feet": "Square Meters → Square Feet",
  "acres-to-hectares": "Acres → Hectares",
  "hectares-to-acres": "Hectares → Acres",
  "liters-to-gallons": "Liters → Gallons",
  "gallons-to-liters": "Gallons → Liters",
  "ml-to-fluid-ounces": "Milliliters → Fluid Ounces",
  "mph-to-kmh": "MPH → KM/H",
  "kmh-to-mph": "KM/H → MPH",
  "minutes-to-hours": "Minutes → Hours",
  "hours-to-minutes": "Hours → Minutes",
  "mb-to-gb": "MB → GB",
  "gb-to-mb": "GB → MB",
  "gb-to-tb": "GB → TB",
  "tb-to-gb": "TB → GB",
};

function labelFor(slug: string) {
  return LABELS[slug] || slug.replaceAll("-", " ").replace(/\b\w/g, (m) => m.toUpperCase());
}

function readShortcuts() {
  let recent: string[] = [];
  let favorites: string[] = [];
  try {
    const parsed = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    recent = Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch { /* ignore malformed local data */ }
  try {
    favorites = Object.keys(localStorage)
      .filter((key) => key.startsWith(FAVORITE_PREFIX) && localStorage.getItem(key) === "1")
      .map((key) => key.slice(FAVORITE_PREFIX.length));
  } catch { /* ignore unavailable storage */ }
  return { recent: recent.slice(0, 8), favorites: favorites.slice(0, 12) };
}

export function ShortcutsPanel({ compact = false }: { compact?: boolean }) {
  const [data, setData] = useState({ recent: [] as string[], favorites: [] as string[] });

  const refresh = useCallback(() => setData(readShortcuts()), []);

  useEffect(() => {
    refresh();
    const onStorage = () => refresh();
    const onCustom = () => refresh();
    const onVisible = () => { if (document.visibilityState === "visible") refresh(); };
    window.addEventListener("storage", onStorage);
    window.addEventListener("unitflows-shortcuts-change", onCustom);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("unitflows-shortcuts-change", onCustom);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  const clearHistory = () => {
    localStorage.removeItem(RECENT_KEY);
    refresh();
    window.dispatchEvent(new Event("unitflows-shortcuts-change"));
  };

  return (
    <div className={`grid gap-5 ${compact ? "md:grid-cols-2" : "md:grid-cols-2"}`}>
      <div className="glass-card rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            <h3 className="font-bold">Recent conversions</h3>
          </div>
          {data.recent.length > 0 && (
            <button type="button" onClick={clearHistory} className="icon-button" aria-label="Clear recent conversion history" title="Clear history">
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
        {data.recent.length > 0 ? (
          <div className="mt-4 space-y-2">
            {data.recent.map((slug) => (
              <a key={slug} href={`/${slug}`} className="flex min-h-11 items-center justify-between gap-3 rounded-xl bg-secondary/60 px-3 py-2 text-sm font-semibold hover:bg-secondary">
                <span className="truncate">{labelFor(slug)}</span><span aria-hidden="true">→</span>
              </a>
            ))}
          </div>
        ) : <p className="mt-3 text-sm leading-6 text-muted-foreground">Your recently opened converters will appear here.</p>}
      </div>

      <div className="glass-card rounded-3xl p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Heart className="h-5 w-5 text-primary" />
          <h3 className="font-bold">Favorite converters</h3>
        </div>
        {data.favorites.length > 0 ? (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {data.favorites.map((slug) => (
              <a key={slug} href={`/${slug}`} className="flex min-h-11 items-center justify-between gap-2 rounded-xl bg-secondary/60 px-3 py-2 text-sm font-semibold hover:bg-secondary">
                <span className="truncate">{labelFor(slug)}</span><Heart className="h-4 w-4 shrink-0 fill-current text-primary" />
              </a>
            ))}
          </div>
        ) : <p className="mt-3 text-sm leading-6 text-muted-foreground">Tap “Save” on any converter to keep it here across UnitFlows pages.</p>}
      </div>
    </div>
  );
}

export function notifyShortcutsChanged() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("unitflows-shortcuts-change"));
}
