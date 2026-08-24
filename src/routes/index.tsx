import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowRight,
  Check,
  Clipboard,
  Calculator,
  Search,
  History,
  Heart,
  Percent,
  Scale,
  Thermometer,
  Square,
  Droplets,
  Gauge,
  Clock3,
  Database,
  ChevronRight,
  Copy,
  Moon,
  Ruler,
  Sparkles,
  Sun,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { ShortcutsPanel } from "@/components/unitflows/Shortcuts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const SITE_URL = import.meta.env.VITE_SITE_URL || "https://unitflows.vercel.app";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "UnitFlows — Free Length, Height & Unit Converter" },
      {
        name: "description",
        content:
          "Free online unit converter for inches, centimeters, feet, meters, kilometers, miles and millimeters. Convert length and height instantly with accurate results.",
      },
      {
        name: "keywords",
        content:
          "unit converter, length converter, inch to cm, cm to inches, feet to cm, cm to feet, meters to feet, feet to inches, height converter, metric converter",
      },
      { name: "robots", content: "index, follow, max-image-preview:large" },
      { name: "author", content: "UnitFlows" },
      { property: "og:title", content: "UnitFlows — Free Length, Height & Unit Converter" },
      {
        property: "og:description",
        content: "Fast, accurate length and height conversions for everyday use.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: SITE_URL },
      { property: "og:site_name", content: "UnitFlows" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "UnitFlows — Free Length & Height Converter" },
      {
        name: "twitter:description",
        content: "Convert inches, cm, feet, meters, miles and more instantly.",
      },
    ],
    links: [{ rel: "canonical", href: SITE_URL }],
  }),
  component: Index,
});

type Unit = "mm" | "cm" | "m" | "km" | "in" | "ft" | "mi";

type Preset = { label: string; value: string; unit: Unit };

const UNITS: { value: Unit; label: string; factor: number }[] = [
  { value: "mm", label: "Millimeters (mm)", factor: 0.1 },
  { value: "cm", label: "Centimeters (cm)", factor: 1 },
  { value: "m", label: "Meters (m)", factor: 100 },
  { value: "km", label: "Kilometers (km)", factor: 100000 },
  { value: "in", label: "Inches (in)", factor: 2.54 },
  { value: "ft", label: "Feet (ft)", factor: 30.48 },
  { value: "mi", label: "Miles (mi)", factor: 160934.4 },
];

const UNIT_LABELS: Record<Unit, string> = {
  mm: "mm",
  cm: "cm",
  m: "m",
  km: "km",
  in: "in",
  ft: "ft",
  mi: "mi",
};

const UNIT_FULL: Record<Unit, string> = {
  mm: "Millimeters",
  cm: "Centimeters",
  m: "Meters",
  km: "Kilometers",
  in: "Inches",
  ft: "Feet",
  mi: "Miles",
};

const LENGTH_PRESETS: Preset[] = [
  { label: "1 inch", value: "1", unit: "in" },
  { label: "1 foot", value: "1", unit: "ft" },
  { label: "1 meter", value: "1", unit: "m" },
  { label: "1 mile", value: "1", unit: "mi" },
  { label: "100 cm", value: "100", unit: "cm" },
];

const FAQS = [
  {
    question: "How do I convert inches to centimeters?",
    answer: "Multiply inches by 2.54. For example, 10 inches equals 25.4 centimeters.",
  },
  {
    question: "How many centimeters are in a foot?",
    answer: "One foot equals exactly 30.48 centimeters.",
  },
  {
    question: "How do I convert feet and inches to centimeters?",
    answer: "Convert the feet to inches, add the remaining inches, then multiply the total inches by 2.54.",
  },
  {
    question: "Is UnitFlows free to use?",
    answer: "Yes. UnitFlows is designed as a free, fast browser-based converter with no account required.",
  },
];

function formatNumber(value: number): string {
  if (value === 0) return "0";
  if (Math.abs(value) < 0.0001 || Math.abs(value) >= 1000000000) {
    return value.toExponential(4);
  }
  return value.toLocaleString(undefined, {
    maximumFractionDigits: 4,
    minimumFractionDigits: 0,
  });
}

function convertFromCm(valueCm: number, target: Unit): number {
  switch (target) {
    case "mm": return valueCm * 10;
    case "cm": return valueCm;
    case "m": return valueCm / 100;
    case "km": return valueCm / 100000;
    case "in": return valueCm / 2.54;
    case "ft": return valueCm / 30.48;
    case "mi": return valueCm / 160934.4;
  }
}

function feetInchesFromCm(valueCm: number): { feet: number; inches: number } {
  const totalInches = valueCm / 2.54;
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches - feet * 12;
  return { feet, inches };
}

function useReveal() {
  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }),
      { threshold: 0.08 },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
}

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div data-reveal className={`reveal ${className}`}>{children}</div>;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // Clipboard may be unavailable in older browsers or non-secure contexts.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Copied" : "Copy result"}
      title={copied ? "Copied" : "Copy result"}
      className="copy-button inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background/60 text-muted-foreground transition-all hover:-translate-y-0.5 hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
    </button>
  );
}

function SingleUnitConverter({ preset }: { preset: Preset }) {
  const [value, setValue] = useState<string>(preset.value);
  const [from, setFrom] = useState<Unit>(preset.unit);
  const [to, setTo] = useState<Unit>(preset.unit === "in" ? "cm" : preset.unit === "m" ? "ft" : preset.unit === "mi" ? "km" : "cm");

  useEffect(() => {
    setValue(preset.value);
    setFrom(preset.unit);
    setTo(preset.unit === "in" ? "cm" : preset.unit === "m" ? "ft" : preset.unit === "mi" ? "km" : "cm");
  }, [preset]);

  const parsedValue = useMemo(() => {
    const parsed = parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }, [value]);

  const result = convertFromCm(parsedValue * (UNITS.find((u) => u.value === from)?.factor ?? 1), to);
  const fromFactor = UNITS.find((u) => u.value === from)?.factor ?? 1;
  const targetUnits = UNITS.filter((u) => u.value !== from && u.value !== to).map((u) => u.value);
  const valueInCm = parsedValue * fromFactor;

  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  const copyResult = async () => {
    try {
      await navigator.clipboard.writeText(`${value || "0"} ${UNIT_LABELS[from]} = ${formatNumber(result)} ${UNIT_LABELS[to]}`);
    } catch { /* noop */ }
  };

  return (
    <div className="space-y-7">
      <div className="glass-card converter-shell mx-auto max-w-4xl rounded-[2rem] p-5 sm:p-7 subtle-glow">
        <div className="grid items-end gap-4 md:grid-cols-[1fr_auto_1fr]">
          <div className="space-y-2">
            <label htmlFor="single-value" className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">From</label>
            <Input
              id="single-value"
              type="number"
              inputMode="decimal"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="0"
              className="h-16 rounded-2xl border-input bg-background/70 px-5 text-center text-3xl font-bold text-foreground shadow-none input-glow"
            />
            <Select value={from} onValueChange={(v) => setFrom(v as Unit)}>
              <SelectTrigger className="h-12 rounded-2xl border-input bg-background/70 font-semibold text-foreground focus:ring-ring">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-border bg-popover">
                {UNITS.map((u) => <SelectItem key={u.value} value={u.value}>{u.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <button type="button" onClick={swap} className="secondary-button mx-auto min-h-11 px-4" aria-label="Swap units" title="Swap units">
            <ArrowDown className="h-4 w-4 md:hidden" />
            <ArrowUp className="hidden h-4 w-4 md:block" />
            <span>Swap units</span>
          </button>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">To</label>
            <div className="flex h-16 items-center justify-center rounded-2xl border border-border bg-secondary/60 px-4">
              <span className="break-all text-2xl font-black sm:text-3xl">{formatNumber(result)}</span>
              <span className="ml-2 text-lg text-muted-foreground">{UNIT_LABELS[to]}</span>
            </div>
            <Select value={to} onValueChange={(v) => setTo(v as Unit)}>
              <SelectTrigger className="h-12 rounded-2xl border-input bg-background/70 font-semibold text-foreground focus:ring-ring">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-border bg-popover">
                {UNITS.map((u) => <SelectItem key={u.value} value={u.value}>{u.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 rounded-2xl bg-secondary/55 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{value || "0"} {UNIT_LABELS[from]}</span> = {formatNumber(result)} {UNIT_LABELS[to]}
          </div>
          <button type="button" onClick={copyResult} className="secondary-button min-h-10">
            <Clipboard className="h-4 w-4" /> Copy result
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {targetUnits.map((target, index) => (
          <Reveal key={target} className={`stagger-${Math.min(index + 1, 6)}`}>
            <ConversionCard
              label={`${UNIT_FULL[from]} to ${UNIT_FULL[target]}`}
              value={formatNumber(convertFromCm(valueInCm, target))}
              unit={UNIT_LABELS[target]}
              formula={getFormula(from, target)}
            />
          </Reveal>
        ))}
        <Reveal className="stagger-6">
          <ConversionCard
            label={`${UNIT_FULL[from]} to Feet + Inches`}
            value={`${feetInchesFromCm(valueInCm).feet}′ ${feetInchesFromCm(valueInCm).inches.toFixed(2)}″`}
            unit=""
            formula="ft + in"
          />
        </Reveal>
      </div>
    </div>
  );
}

function HeightConverter() {
  const [feet, setFeet] = useState<string>("5");
  const [inches, setInches] = useState<string>("9");
  const parsedFeet = Number.isFinite(parseFloat(feet)) ? parseFloat(feet) : 0;
  const parsedInches = Number.isFinite(parseFloat(inches)) ? parseFloat(inches) : 0;
  const totalInches = parsedFeet * 12 + parsedInches;
  const valueInCm = totalInches * 2.54;

  return (
    <div className="space-y-7">
      <div className="glass-card converter-shell mx-auto max-w-3xl rounded-[2rem] p-5 sm:p-7 subtle-glow">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="height-feet" className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">Feet</label>
            <Input id="height-feet" type="number" inputMode="decimal" value={feet} onChange={(e) => setFeet(e.target.value)} className="h-16 rounded-2xl border-input bg-background/70 px-5 text-center text-3xl font-bold text-foreground shadow-none input-glow" />
          </div>
          <div className="space-y-2">
            <label htmlFor="height-inches" className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">Inches</label>
            <Input id="height-inches" type="number" inputMode="decimal" value={inches} onChange={(e) => setInches(e.target.value)} className="h-16 rounded-2xl border-input bg-background/70 px-5 text-center text-3xl font-bold text-foreground shadow-none input-glow" />
          </div>
        </div>
        <div className="mt-5 rounded-2xl bg-secondary/55 p-4 text-center text-sm text-muted-foreground">
          <span className="font-bold text-foreground">{parsedFeet}′ {parsedInches}″</span> = <span className="font-bold text-foreground">{formatNumber(valueInCm)} cm</span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {UNITS.map((target, index) => (
          <Reveal key={target.value} className={`stagger-${Math.min(index + 1, 6)}`}>
            <ConversionCard
              label={`Height in ${target.label}`}
              value={formatNumber(convertFromCm(valueInCm, target.value))}
              unit={UNIT_LABELS[target.value]}
              formula={`ft + in → ${UNIT_LABELS[target.value]}`}
            />
          </Reveal>
        ))}
      </div>
    </div>
  );
}

function ConversionCard({ label, value, unit, formula }: { label: string; value: string; unit: string; formula: string }) {
  const copyText = `${label}: ${value}${unit ? ` ${unit}` : ""}`;
  return (
    <div className="glass-card group h-full rounded-3xl p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-gradient-start to-gradient-end text-primary-foreground shadow-md transition-transform duration-300 group-hover:rotate-3 group-hover:scale-110">
          <Ruler className="h-5 w-5" />
        </div>
        <CopyButton text={copyText} />
      </div>
      <h3 className="text-sm font-semibold leading-5 text-muted-foreground">{label}</h3>
      <div className="mt-3 flex min-w-0 items-baseline gap-1">
        <span className="break-all text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{value}</span>
        {unit && <span className="text-lg font-medium text-muted-foreground">{unit}</span>}
      </div>
      <div className="mt-4 inline-flex rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">{formula}</div>
    </div>
  );
}

function getFormula(from: Unit, to: Unit): string {
  const fromFactor = UNITS.find((u) => u.value === from)?.factor ?? 1;
  const toFactor = UNITS.find((u) => u.value === to)?.factor ?? 1;
  const ratio = fromFactor / toFactor;
  return ratio >= 1 ? `× ${formatNumber(ratio)}` : `÷ ${formatNumber(1 / ratio)}`;
}

function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("unitflow-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const next = stored ? stored === "dark" : prefersDark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    localStorage.setItem("unitflow-theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  }

  return (
    <button type="button" onClick={toggle} aria-label="Toggle dark mode" title="Toggle dark mode" className="icon-button">
      {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

type UniversalItem = { slug:string; label:string; aliases:string[] };
const UNIVERSAL_ITEMS:UniversalItem[] = [
 {slug:"inch-to-cm",label:"Inches → Centimeters",aliases:["inch to cm","in to cm","inches centimeters"]},
 {slug:"cm-to-inches",label:"Centimeters → Inches",aliases:["cm to inches","centimeters to inches"]},
 {slug:"feet-to-cm",label:"Feet → Centimeters",aliases:["feet to cm","ft to cm"]},
 {slug:"cm-to-feet",label:"Centimeters → Feet",aliases:["cm to feet","centimeters to feet"]},
 {slug:"kg-to-lbs",label:"Kilograms → Pounds",aliases:["kg to lb","kg to lbs","kilograms to pounds"]},
 {slug:"lbs-to-kg",label:"Pounds → Kilograms",aliases:["lb to kg","lbs to kg","pounds to kilograms"]},
 {slug:"celsius-to-fahrenheit",label:"Celsius → Fahrenheit",aliases:["c to f","celsius to fahrenheit"]},
 {slug:"fahrenheit-to-celsius",label:"Fahrenheit → Celsius",aliases:["f to c","fahrenheit to celsius"]},
 {slug:"square-feet-to-square-meters",label:"Square Feet → Square Meters",aliases:["sq ft to sq m","square feet to square meters"]},
 {slug:"liters-to-gallons",label:"Liters → Gallons",aliases:["liters to gallons","l to gal"]},
 {slug:"mph-to-kmh",label:"MPH → KM/H",aliases:["mph to kmh","mph to km/h"]},
 {slug:"minutes-to-hours",label:"Minutes → Hours",aliases:["minutes to hours","min to hours"]},
 {slug:"mb-to-gb",label:"MB → GB",aliases:["mb to gb","megabytes to gigabytes"]},
];
const CATEGORY_LINKS = [
 {label:"Length",icon:Ruler,items:[["inch-to-cm","Inches → CM"],["feet-to-cm","Feet → CM"],["meters-to-feet","Meters → Feet"],["km-to-miles","KM → Miles"]]},
 {label:"Weight",icon:Scale,items:[["kg-to-lbs","KG → LB"],["lbs-to-kg","LB → KG"],["grams-to-ounces","Grams → Ounces"],["ounces-to-grams","Ounces → Grams"]]},
 {label:"Temperature",icon:Thermometer,items:[["celsius-to-fahrenheit","Celsius → Fahrenheit"],["fahrenheit-to-celsius","Fahrenheit → Celsius"],["celsius-to-kelvin","Celsius → Kelvin"]]},
 {label:"Area",icon:Square,items:[["square-feet-to-square-meters","ft² → m²"],["square-meters-to-square-feet","m² → ft²"],["acres-to-hectares","Acres → Hectares"]]},
 {label:"Volume",icon:Droplets,items:[["liters-to-gallons","Liters → Gallons"],["gallons-to-liters","Gallons → Liters"],["ml-to-fluid-ounces","ML → Fluid Ounces"]]},
 {label:"Speed",icon:Gauge,items:[["mph-to-kmh","MPH → KM/H"],["kmh-to-mph","KM/H → MPH"]]},
 {label:"Time",icon:Clock3,items:[["minutes-to-hours","Minutes → Hours"],["hours-to-minutes","Hours → Minutes"]]},
 {label:"Data",icon:Database,items:[["mb-to-gb","MB → GB"],["gb-to-mb","GB → MB"],["gb-to-tb","GB → TB"]]},
];
function UniversalConverter(){
 const [query,setQuery]=useState(""); const [amount,setAmount]=useState(""); const [selected,setSelected]=useState<UniversalItem|null>(null);
 const matches=UNIVERSAL_ITEMS.filter(x=>[x.label,...x.aliases].some(a=>a.toLowerCase().includes(query.toLowerCase()))).slice(0,6);
 const find=()=>{const m=query.match(/([0-9]+(?:\.[0-9]+)?)\s*(.*?)(?:\s+to\s+|\s*→\s*)(.*)/i); if(m){const phrase=`${m[2]} to ${m[3]}`.trim().toLowerCase(); const hit=UNIVERSAL_ITEMS.find(x=>[x.label,...x.aliases].some(a=>a.toLowerCase()===phrase)); if(hit){setSelected(hit);setAmount(m[1]);return;}} if(matches[0]){setSelected(matches[0]);setAmount(amount||"1");}};
 return <div className="glass-card mx-auto max-w-4xl rounded-[2rem] p-5 sm:p-7"><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground"><Search className="h-4 w-4"/> Smart converter</div><h3 className="mt-2 text-2xl font-bold">Type a conversion in plain language</h3><p className="mt-1 text-sm text-muted-foreground">Try “10 kg to lbs”, “100 inches to cm”, or search for a converter.</p><div className="mt-5 flex flex-col gap-3 sm:flex-row"><Input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")find()}} placeholder="10 kg to lbs" className="h-14 rounded-2xl text-lg"/><button type="button" onClick={find} className="primary-button"><Search className="h-4 w-4"/> Find converter</button></div>{query&&matches.length>0&&<div className="mt-3 grid gap-2 sm:grid-cols-2">{matches.map(x=><button key={x.slug} type="button" onClick={()=>{setSelected(x);setQuery(x.label);setAmount("1")}} className="flex w-full items-center justify-between rounded-xl border border-border bg-background/70 p-3 text-left text-sm font-semibold hover:bg-secondary"><span>{x.label}</span><ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground" /></button>)}</div>}{selected&&<div className="mt-5 rounded-2xl bg-secondary/60 p-4"><div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center"><Input type="number" inputMode="decimal" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="Value" className="h-12 bg-background"/><a href={`/${selected.slug}?value=${encodeURIComponent(amount||"1")}`} className="primary-button">Open result <span aria-hidden="true" className="text-base">→</span></a></div><p className="mt-3 text-sm text-muted-foreground">Open {selected.label} with this value pre-filled.</p></div>}</div>
}
function HistoryAndFavorites(){ return <ShortcutsPanel />; }
function OtherCalculators(){const [percent,setPercent]=useState("20");const [base,setBase]=useState("500");const [discount,setDiscount]=useState("20");const [price,setPrice]=useState("1000");const [tip,setTip]=useState("15");const [bill,setBill]=useState("100");const pct=(Number(base)||0)*(Number(percent)||0)/100;const finalDiscount=(Number(price)||0)*(1-(Number(discount)||0)/100);const tipAmount=(Number(bill)||0)*(Number(tip)||0)/100;return <div className="grid gap-5 md:grid-cols-3"><div className="info-card rounded-3xl p-5"><Percent className="h-5 w-5 text-primary"/><h3 className="mt-3 font-bold">Percentage calculator</h3><div className="mt-4 grid gap-2"><Input value={percent} onChange={e=>setPercent(e.target.value)} placeholder="Percent"/><Input value={base} onChange={e=>setBase(e.target.value)} placeholder="Number"/></div><p className="mt-3 text-sm text-muted-foreground">{percent}% of {base} = <strong className="text-foreground">{formatNumber(pct)}</strong></p></div><div className="info-card rounded-3xl p-5"><Calculator className="h-5 w-5 text-primary"/><h3 className="mt-3 font-bold">Discount calculator</h3><div className="mt-4 grid gap-2"><Input value={price} onChange={e=>setPrice(e.target.value)} placeholder="Price"/><Input value={discount} onChange={e=>setDiscount(e.target.value)} placeholder="Discount %"/></div><p className="mt-3 text-sm text-muted-foreground">Final price = <strong className="text-foreground">{formatNumber(finalDiscount)}</strong></p></div><div className="info-card rounded-3xl p-5"><Scale className="h-5 w-5 text-primary"/><h3 className="mt-3 font-bold">Tip calculator</h3><div className="mt-4 grid gap-2"><Input value={bill} onChange={e=>setBill(e.target.value)} placeholder="Bill"/><Input value={tip} onChange={e=>setTip(e.target.value)} placeholder="Tip %"/></div><p className="mt-3 text-sm text-muted-foreground">Tip = <strong className="text-foreground">{formatNumber(tipAmount)}</strong> · Total = <strong className="text-foreground">{formatNumber((Number(bill)||0)+tipAmount)}</strong></p></div></div>}

function Index() {
  useReveal();
  const [preset, setPreset] = useState<Preset>(LENGTH_PRESETS[0]);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        setShowTop(window.scrollY > 650);
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-background">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="floating-shape bg-gradient-start gradient-bg" style={{ width: 420, height: 420, top: "-12%", left: "-10%", animationDelay: "0s" }} />
        <div className="floating-shape bg-gradient-end gradient-bg" style={{ width: 320, height: 320, top: "35%", right: "-8%", animationDelay: "-7s" }} />
        <div className="floating-shape bg-gradient-accent gradient-bg" style={{ width: 280, height: 280, bottom: "4%", left: "18%", animationDelay: "-14s" }} />
        <div className="noise-overlay" />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <header className="sticky top-0 z-40 border-b border-border/50 bg-background/70 px-4 backdrop-blur-xl sm:px-6 lg:px-12">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between">
            <a href="#top" className="flex items-center gap-2.5" aria-label="UnitFlows home">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-gradient-start to-gradient-end text-primary-foreground shadow-lg shadow-primary/20">
                <Ruler className="h-5 w-5" />
              </span>
              <span className="text-lg font-bold tracking-tight text-foreground">UnitFlows</span>
            </a>
            <div className="flex items-center gap-2 sm:gap-5">
              <nav className="hidden items-center gap-5 text-sm font-medium text-muted-foreground sm:flex" aria-label="Main navigation">
                <a href="#converters" className="nav-link">Converters</a>
                <a href="#popular" className="nav-link">Popular</a>
                <a href="#shortcuts" className="nav-link">Favorites</a>
                <a href="#articles" className="nav-link">Guides</a>
                <a href="#faq" className="nav-link">FAQ</a>
              </nav>
              <div className="flex items-center gap-1 sm:hidden">
                <a href="#converters" className="mobile-nav-chip">Convert</a>
                <a href="#shortcuts" className="mobile-nav-chip">Favorites</a>
                <a href="#articles" className="mobile-nav-chip">Guides</a>
              </div>
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main id="top" className="flex-1">
          <section className="px-5 pb-10 pt-14 text-center sm:pt-20 lg:pb-14 lg:pt-24">
            <Reveal className="mx-auto max-w-4xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/65 px-4 py-2 text-xs font-bold uppercase tracking-wider text-muted-foreground shadow-sm backdrop-blur-sm sm:text-sm">
                <Sparkles className="h-4 w-4 text-accent" />
                Free • Fast • Accurate
              </div>
              <h1 className="text-4xl font-black tracking-[-0.04em] text-foreground sm:text-5xl lg:text-7xl">
                Convert <span className="gradient-text">Anything</span> in seconds
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                Fast, accurate converters for length, weight, temperature, area, volume, speed, time and data — plus useful everyday calculators. No sign-up required.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a href="#converters" className="primary-button"><Calculator className="h-4 w-4" /> Start converting <ArrowDown className="h-4 w-4" /></a>
                <a href="#popular" className="secondary-button">Popular conversions <ChevronRight className="h-4 w-4" /></a>
              </div>
            </Reveal>
          </section>

          <section id="converters" className="scroll-mt-24 px-5 py-8 sm:px-6 lg:px-12">
            <div className="mx-auto max-w-6xl">
              <Reveal className="mb-8 text-center">
                <p className="section-kicker">Your everyday converter</p>
                <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">Convert anything, instantly</h2>
                <p className="mx-auto mt-2 max-w-2xl text-muted-foreground">Enter one value and UnitFlows calculates all common length units at the same time.</p>
              </Reveal>

              <Tabs defaultValue="single" className="w-full">
                <TabsList className="mx-auto mb-8 flex h-12 w-full max-w-md rounded-2xl bg-secondary/80 p-1 shadow-sm">
                  <TabsTrigger value="single" className="flex-1 rounded-xl py-2.5 text-sm font-semibold data-[state=active]:bg-gradient-to-br data-[state=active]:from-gradient-start data-[state=active]:to-gradient-end data-[state=active]:text-primary-foreground">Length Converter</TabsTrigger>
                  <TabsTrigger value="height" className="flex-1 rounded-xl py-2.5 text-sm font-semibold data-[state=active]:bg-gradient-to-br data-[state=active]:from-gradient-start data-[state=active]:to-gradient-end data-[state=active]:text-primary-foreground">Height Converter</TabsTrigger>
                </TabsList>
                <TabsContent value="single" className="focus-visible:ring-0">
                  <SingleUnitConverter preset={preset} />
                </TabsContent>
                <TabsContent value="height" className="focus-visible:ring-0"><HeightConverter /></TabsContent>
              </Tabs>
              <div className="mt-8"><UniversalConverter /></div>
            </div>
          </section>

          <section id="popular" className="scroll-mt-24 px-5 py-14 sm:px-6 lg:px-12">
            <div className="mx-auto max-w-6xl">
              <Reveal className="glass-card rounded-3xl p-6 sm:p-8">
                <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="section-kicker">Quick start</p>
                    <h2 className="mt-1 text-xl font-bold text-foreground sm:text-2xl">Popular length conversions</h2>
                    <p className="mt-1 text-sm text-muted-foreground">Tap a preset to instantly load it into the converter.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {LENGTH_PRESETS.map((item) => (
                      <button key={item.label} type="button" onClick={() => { setPreset(item); document.getElementById("converters")?.scrollIntoView({ behavior: "smooth" }); }} className="quick-chip">
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
          </section>

          <section id="converter-directory" className="scroll-mt-24 px-5 py-14 sm:px-6 lg:px-12">
            <div className="mx-auto max-w-6xl"><Reveal><p className="section-kicker text-center">All converter categories</p><h2 className="mt-2 text-center text-2xl font-bold text-foreground sm:text-3xl">UnitFlows converters</h2><p className="mx-auto mt-2 max-w-2xl text-center text-muted-foreground">Length, weight, temperature, area, volume, speed, time and data conversions in one fast place.</p></Reveal><div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{CATEGORY_LINKS.map(({label,icon:Icon,items})=><Reveal key={label}><div className="glass-card h-full rounded-3xl p-5"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary"><Icon className="h-5 w-5 text-primary"/></span><h3 className="font-bold">{label}</h3></div><div className="mt-4 space-y-2">{items.map(([href,text])=><a key={href} href={`/${href}`} className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold hover:bg-secondary">{text}<ChevronRight className="h-4 w-4 text-primary"/></a>)}</div></div></Reveal>)}</div></div>
          </section>
          <section id="shortcuts" className="scroll-mt-24 px-5 py-14 sm:px-6 lg:px-12"><div className="mx-auto max-w-6xl"><Reveal><p className="section-kicker text-center">Your shortcuts</p><h2 className="mt-2 text-center text-2xl font-bold sm:text-3xl">Favorites & recent history</h2><p className="mx-auto mt-2 max-w-2xl text-center text-muted-foreground">Your saved converters and recent visits are available throughout UnitFlows on this device.</p></Reveal><div className="mt-7"><HistoryAndFavorites /></div></div></section>
          <section id="articles" className="scroll-mt-24 px-5 py-14 sm:px-6 lg:px-12"><div className="mx-auto max-w-6xl"><Reveal><p className="section-kicker text-center">Helpful guides</p><h2 className="mt-2 text-center text-2xl font-bold sm:text-3xl">Conversion guides</h2><p className="mx-auto mt-2 max-w-2xl text-center text-muted-foreground">Short, practical guides with a calculator so you can learn the formula and get the answer immediately.</p></Reveal><div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[
            ["how-to-convert-inches-to-cm","How to Convert Inches to Centimeters"],
            ["how-to-convert-feet-to-cm","How to Convert Feet to Centimeters"],
            ["feet-and-inches-to-cm","Feet and Inches to Centimeters"],
            ["kg-to-lbs-conversion-guide","Kilograms to Pounds Guide"],
            ["celsius-to-fahrenheit-guide","Celsius to Fahrenheit Guide"],
            ["mph-to-kmh-conversion-guide","MPH to KM/H Guide"],
            ["cm-to-inches-conversion-guide","Centimeters to Inches Guide"],
            ["how-many-cm-in-a-foot","How Many Centimeters in a Foot?"]
          ].map(([href,title])=><a key={href} href={`/${href}`} className="glass-card rounded-2xl p-5 transition hover:-translate-y-1"><h3 className="font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Learn the formula, see examples, and use a quick converter.</p><span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">Read guide <ChevronRight className="h-4 w-4" /></span></a>)}</div></div></section>
          <section className="px-5 py-14 sm:px-6 lg:px-12"><div className="mx-auto max-w-6xl"><Reveal><p className="section-kicker text-center">More useful tools</p><h2 className="mt-2 text-center text-2xl font-bold sm:text-3xl">Everyday calculators</h2><p className="mx-auto mt-2 max-w-2xl text-center text-muted-foreground">Useful calculations alongside your unit conversions.</p></Reveal><div className="mt-7"><OtherCalculators /></div></div></section>

          <section id="how-it-works" className="scroll-mt-24 px-5 py-14 sm:px-6 lg:px-12">
            <div className="mx-auto max-w-4xl">
              <Reveal className="glass-card rounded-3xl p-7 sm:p-10">
                <p className="section-kicker">Simple math, reliable results</p>
                <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">How UnitFlows works</h2>
                <p className="mt-3 leading-7 text-muted-foreground">UnitFlows uses standard conversion factors for each category. Length, weight, area, volume, speed, time and data are converted from a common base unit, while temperature uses the standard Celsius/Fahrenheit/Kelvin formulas.</p>
                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  {[
                    ["Inches → cm", "Multiply inches by 2.54."],
                    ["Feet → cm", "Multiply feet by 30.48."],
                    ["Meters → feet", "Multiply meters by 3.28084."],
                    ["Height → cm", "Convert total inches to centimeters using 2.54."],
                  ].map(([title, text]) => (
                    <div key={title} className="info-card"><h3 className="font-semibold text-foreground">{title}</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">{text}</p></div>
                  ))}
                </div>
              </Reveal>
            </div>
          </section>

          <section id="faq" className="scroll-mt-24 px-5 py-14 sm:px-6 lg:px-12">
            <div className="mx-auto max-w-4xl">
              <Reveal>
                <p className="section-kicker text-center">Answers</p>
                <h2 className="mt-2 text-center text-2xl font-bold text-foreground sm:text-3xl">Frequently asked questions</h2>
                <Accordion type="single" collapsible className="mt-7 rounded-3xl border border-border bg-card/70 px-5 sm:px-7">
                  {FAQS.map((faq, index) => (
                    <AccordionItem key={faq.question} value={`faq-${index}`}>
                      <AccordionTrigger className="text-left text-sm font-semibold sm:text-base">{faq.question}</AccordionTrigger>
                      <AccordionContent className="leading-7 text-muted-foreground">{faq.answer}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </Reveal>
            </div>
          </section>

          <section className="px-5 pb-16 pt-8 sm:px-6 lg:px-12">
            <Reveal className="mx-auto max-w-4xl rounded-3xl bg-gradient-to-br from-gradient-start to-gradient-end p-7 text-center text-primary-foreground shadow-2xl shadow-primary/20 sm:p-10">
              <h2 className="text-2xl font-black sm:text-3xl">Need a conversion? Just enter it.</h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-primary-foreground/80 sm:text-base">UnitFlows keeps the math simple so you can get back to what you were doing.</p>
              <a href="#converters" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-background px-5 py-3 text-sm font-bold text-foreground shadow-lg transition hover:-translate-y-0.5">Open converter <ArrowUp className="h-4 w-4" /></a>
            </Reveal>
          </section>
        </main>

        <footer className="border-t border-border/60 px-5 py-8 sm:px-6 lg:px-12">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 text-center text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:text-left">
            <p>© {new Date().getFullYear()} UnitFlows. Free online unit converters and everyday calculators.</p>
            <p>Built for fast, everyday conversions.</p>
          </div>
        </footer>
      </div>

      {showTop && (
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="back-to-top" aria-label="Back to top" title="Back to top">
          <ArrowUp className="h-5 w-5" />
        </button>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: "UnitFlows",
        url: SITE_URL,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        description: "Free online length and height converter.",
        featureList: ["Length conversion", "Height conversion", "Inches to centimeters", "Feet to centimeters", "Meters to feet"],
      }) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: FAQS.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })),
      }) }} />
    </div>
  );
}
