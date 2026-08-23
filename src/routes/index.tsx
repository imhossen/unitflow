import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { ArrowRight, Ruler, Calculator, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export const Route = createFileRoute("/")({
  head: () => {
    const siteUrl = (import.meta.env.VITE_SITE_URL || "").replace(/\/$/, "");
    const title = "UnitFlow – Free Inch to CM, Feet, Meters & Length Converter";
    const description =
      "Convert inches to centimeters, feet to inches, meters to feet, and other length units instantly. Free online length and height converter.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        {
          name: "keywords",
          content:
            "unit converter, length converter, inch to cm, cm to inches, feet to cm, cm to feet, meters to feet, feet to inches, height converter",
        },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        ...(siteUrl ? [{ property: "og:url", content: siteUrl }] : []),
        { name: "twitter:card", content: "summary" },
      ],
      links: siteUrl ? [{ rel: "canonical", href: siteUrl }] : [],
    };
  },
  component: Index,
});

type Unit = "mm" | "cm" | "m" | "km" | "in" | "ft" | "mi";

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
    case "mm":
      return valueCm * 10;
    case "cm":
      return valueCm;
    case "m":
      return valueCm / 100;
    case "km":
      return valueCm / 100000;
    case "in":
      return valueCm / 2.54;
    case "ft":
      return valueCm / 30.48;
    case "mi":
      return valueCm / 160934.4;
  }
}

function feetInchesFromCm(valueCm: number): { feet: number; inches: number } {
  const totalInches = valueCm / 2.54;
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches - feet * 12;
  return { feet, inches };
}

function SingleUnitConverter() {
  const [value, setValue] = useState<string>("1");
  const [unit, setUnit] = useState<Unit>("cm");

  const parsedValue = useMemo(() => {
    const parsed = parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }, [value]);

  const sourceFactor = UNITS.find((u) => u.value === unit)?.factor ?? 1;
  const valueInCm = parsedValue * sourceFactor;

  const targetUnits = UNITS.filter((u) => u.value !== unit).map((u) => u.value);

  return (
    <div className="space-y-6">
      <div className="glass-card mx-auto flex max-w-2xl flex-col gap-4 rounded-3xl p-6 sm:flex-row sm:items-end sm:p-8 subtle-glow">
        <div className="flex-1 space-y-2">
          <label
            htmlFor="single-value"
            className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground"
          >
            <Calculator className="h-4 w-4" />
            Enter value
          </label>
          <Input
            id="single-value"
            type="number"
            inputMode="decimal"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="0"
            className="h-16 rounded-2xl border-input bg-background/60 px-5 text-center text-3xl font-bold text-foreground shadow-none input-glow"
          />
        </div>
        <div className="flex-1 space-y-2">
          <label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            From unit
          </label>
          <Select value={unit} onValueChange={(v) => setUnit(v as Unit)}>
            <SelectTrigger className="h-16 rounded-2xl border-input bg-background/60 px-5 text-lg font-semibold text-foreground focus:ring-ring">
              <SelectValue placeholder="Select unit" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl border-border bg-popover">
              {UNITS.map((u) => (
                <SelectItem key={u.value} value={u.value} className="text-base">
                  {u.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="text-center text-sm text-muted-foreground">
        1 {UNIT_LABELS[unit]} = {formatNumber(convertFromCm(sourceFactor, "cm"))} cm
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {targetUnits.map((target) => {
          const converted = convertFromCm(valueInCm, target);
          return (
            <ConversionCard
              key={target}
              label={`${UNIT_FULL[unit]} to ${UNIT_FULL[target]}`}
              value={formatNumber(converted)}
              unit={UNIT_LABELS[target]}
              formula={getFormula(unit, target)}
            />
          );
        })}
        <ConversionCard
          label={`${UNIT_FULL[unit]} to Feet + Inches`}
          value={`${feetInchesFromCm(valueInCm).feet}′ ${feetInchesFromCm(valueInCm).inches.toFixed(2)}″`}
          unit=""
          formula="ft + in"
        />
      </div>
    </div>
  );
}

function HeightConverter() {
  const [feet, setFeet] = useState<string>("5");
  const [inches, setInches] = useState<string>("9");

  const parsedFeet = useMemo(() => {
    const parsed = parseFloat(feet);
    return Number.isFinite(parsed) ? parsed : 0;
  }, [feet]);

  const parsedInches = useMemo(() => {
    const parsed = parseFloat(inches);
    return Number.isFinite(parsed) ? parsed : 0;
  }, [inches]);

  const totalInches = parsedFeet * 12 + parsedInches;
  const valueInCm = totalInches * 2.54;

  return (
    <div className="space-y-6">
      <div className="glass-card mx-auto flex max-w-2xl flex-col gap-4 rounded-3xl p-6 sm:flex-row sm:items-end sm:p-8 subtle-glow">
        <div className="flex-1 space-y-2">
          <label
            htmlFor="height-feet"
            className="text-sm font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Feet
          </label>
          <Input
            id="height-feet"
            type="number"
            inputMode="decimal"
            value={feet}
            onChange={(e) => setFeet(e.target.value)}
            placeholder="0"
            className="h-16 rounded-2xl border-input bg-background/60 px-5 text-center text-3xl font-bold text-foreground shadow-none input-glow"
          />
        </div>
        <div className="flex-1 space-y-2">
          <label
            htmlFor="height-inches"
            className="text-sm font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Inches
          </label>
          <Input
            id="height-inches"
            type="number"
            inputMode="decimal"
            value={inches}
            onChange={(e) => setInches(e.target.value)}
            placeholder="0"
            className="h-16 rounded-2xl border-input bg-background/60 px-5 text-center text-3xl font-bold text-foreground shadow-none input-glow"
          />
        </div>
      </div>

      <div className="text-center text-sm text-muted-foreground">
        {parsedFeet}′ {parsedInches}″ = {formatNumber(valueInCm)} cm
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {UNITS.map((target) => {
          const converted = convertFromCm(valueInCm, target.value);
          return (
            <ConversionCard
              key={target.value}
              label={`Height in ${target.label}`}
              value={formatNumber(converted)}
              unit={UNIT_LABELS[target.value]}
              formula={`ft+in → ${UNIT_LABELS[target.value]}`}
            />
          );
        })}
      </div>
    </div>
  );
}

function ConversionCard({
  label,
  value,
  unit,
  formula,
}: {
  label: string;
  value: string;
  unit: string;
  formula: string;
}) {
  return (
    <div className="glass-card group rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 hover:subtle-glow">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gradient-start to-gradient-end text-primary-foreground shadow-md transition-transform group-hover:scale-110">
        <Ruler className="h-6 w-6" />
      </div>
      <h3 className="text-sm font-semibold text-muted-foreground">{label}</h3>
      <div className="mt-3 flex items-baseline gap-1">
        <span className="text-3xl font-bold text-foreground">{value}</span>
        {unit && (
          <span className="text-lg font-medium text-muted-foreground">{unit}</span>
        )}
      </div>
      <div className="mt-4 inline-flex items-center rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
        {formula}
      </div>
    </div>
  );
}

function getFormula(from: Unit, to: Unit): string {
  const fromFactor = UNITS.find((u) => u.value === from)?.factor ?? 1;
  const toFactor = UNITS.find((u) => u.value === to)?.factor ?? 1;
  const ratio = fromFactor / toFactor;
  return ratio >= 1
    ? `× ${formatNumber(ratio)}`
    : `÷ ${formatNumber(1 / ratio)}`;
}

function Index() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Dynamic gradient background */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div
          className="floating-shape bg-gradient-start gradient-bg"
          style={{ width: 400, height: 400, top: "-10%", left: "-10%", animationDelay: "0s" }}
        />
        <div
          className="floating-shape bg-gradient-end gradient-bg"
          style={{ width: 300, height: 300, top: "40%", right: "-5%", animationDelay: "-7s" }}
        />
        <div
          className="floating-shape bg-gradient-accent gradient-bg"
          style={{ width: 250, height: 250, bottom: "10%", left: "20%", animationDelay: "-14s" }}
        />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        {/* Header */}
        <header className="w-full px-6 py-6 lg:px-12">
          <div className="mx-auto flex max-w-6xl items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-gradient-start to-gradient-end text-primary-foreground shadow-lg">
                <Ruler className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold tracking-tight text-foreground">UnitFlow</span>
            </div>
            <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground sm:flex">
              <a href="#converters" className="transition-colors hover:text-foreground">
                Converters
              </a>
              <a href="#popular-conversions" className="transition-colors hover:text-foreground">
                Popular Conversions
              </a>
              <a href="#faq" className="transition-colors hover:text-foreground">
                FAQ
              </a>
            </nav>
          </div>
        </header>

        {/* Hero */}
        <section className="flex flex-col items-center justify-center px-6 py-12 text-center lg:py-16">
          <div className="mx-auto max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-2 text-sm font-medium text-muted-foreground backdrop-blur-sm">
              <Sparkles className="h-4 w-4 text-accent" />
              <span>Modern length conversions made simple</span>
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Free <span className="gradient-text">Length & Height Converter</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
              Convert inches to centimeters, centimeters to inches, feet to centimeters, meters to feet,
              and more. Get accurate metric and imperial conversions instantly.
            </p>
          </div>
        </section>

        {/* Converters */}
        <section id="converters" className="px-6 py-8 lg:px-12">
          <div className="mx-auto max-w-6xl">
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-bold text-foreground sm:text-3xl">All Conversions</h2>
              <p className="mt-2 text-muted-foreground">
                Choose a mode, enter a value, and get every common conversion.
              </p>
            </div>

            <Tabs defaultValue="single" className="w-full">
              <TabsList className="mx-auto mb-8 flex h-12 w-full max-w-md items-center rounded-2xl bg-secondary p-1">
                <TabsTrigger
                  value="single"
                  className="flex-1 rounded-xl py-2.5 text-sm font-semibold data-[state=active]:bg-gradient-to-br data-[state=active]:from-gradient-start data-[state=active]:to-gradient-end data-[state=active]:text-primary-foreground"
                >
                  Single Unit
                </TabsTrigger>
                <TabsTrigger
                  value="height"
                  className="flex-1 rounded-xl py-2.5 text-sm font-semibold data-[state=active]:bg-gradient-to-br data-[state=active]:from-gradient-start data-[state=active]:to-gradient-end data-[state=active]:text-primary-foreground"
                >
                  Height Converter
                </TabsTrigger>
              </TabsList>
              <TabsContent value="single" className="focus-visible:ring-0">
                <SingleUnitConverter />
              </TabsContent>
              <TabsContent value="height" className="focus-visible:ring-0">
                <HeightConverter />
              </TabsContent>
            </Tabs>
          </div>
        </section>

        {/* Popular conversions */}
        <section id="popular-conversions" className="px-6 py-12 lg:px-12">
          <div className="mx-auto max-w-6xl">
            <div className="mb-8 max-w-3xl">
              <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
                Popular Length Conversions
              </h2>
              <p className="mt-3 text-muted-foreground">
                Use UnitFlow for common metric and imperial conversions without searching for
                separate calculators. All results are calculated instantly in your browser.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["Inches to Centimeters", "1 inch = 2.54 centimeters"],
                ["Centimeters to Inches", "1 centimeter = 0.3937008 inches"],
                ["Feet to Centimeters", "1 foot = 30.48 centimeters"],
                ["Centimeters to Feet", "1 centimeter = 0.0328084 feet"],
                ["Meters to Feet", "1 meter = 3.28084 feet"],
                ["Feet to Inches", "1 foot = 12 inches"],
              ].map(([name, formula]) => (
                <article key={name} className="glass-card rounded-2xl p-5">
                  <h3 className="font-semibold text-foreground">{name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{formula}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="px-6 py-12 lg:px-12">
          <div className="mx-auto max-w-4xl">
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              Length Converter FAQ
            </h2>
            <div className="mt-6 grid gap-4">
              {[
                [
                  "How do I convert inches to centimeters?",
                  "Multiply the number of inches by 2.54. For example, 10 inches equals 25.4 centimeters.",
                ],
                [
                  "How many centimeters are in a foot?",
                  "One international foot equals exactly 30.48 centimeters.",
                ],
                [
                  "How do I convert feet and inches to centimeters?",
                  "Convert the feet to inches, add the remaining inches, then multiply the total inches by 2.54.",
                ],
                [
                  "Is UnitFlow free to use?",
                  "Yes. UnitFlow is a free online length and height converter that works directly in your web browser.",
                ],
              ].map(([question, answer]) => (
                <details key={question} className="glass-card rounded-2xl p-5">
                  <summary className="cursor-pointer font-semibold text-foreground">
                    {question}
                  </summary>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="px-6 py-16 lg:px-12">
          <div className="mx-auto max-w-4xl">
            <div className="glass-card rounded-3xl p-8 md:p-12">
              <h2 className="text-2xl font-bold text-foreground sm:text-3xl">How it works</h2>
              <p className="mt-3 text-muted-foreground">
                All conversions use standard metric/imperial ratios. The app first converts your
                input to centimeters, then to every target unit.
              </p>
              <div className="mt-8 grid gap-6 sm:grid-cols-2">
                <div className="rounded-2xl bg-secondary/50 p-5">
                  <h3 className="font-semibold text-foreground">Metric to Imperial</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    1 inch = 2.54 cm, 1 foot = 30.48 cm, 1 mile = 160,934.4 cm.
                  </p>
                </div>
                <div className="rounded-2xl bg-secondary/50 p-5">
                  <h3 className="font-semibold text-foreground">Imperial to Metric</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Multiply inches or feet by their cm equivalent to get metric values.
                  </p>
                </div>
                <div className="rounded-2xl bg-secondary/50 p-5">
                  <h3 className="font-semibold text-foreground">Height Converter</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Enter feet and inches separately. Total inches × 2.54 gives centimeters.
                  </p>
                </div>
                <div className="rounded-2xl bg-secondary/50 p-5">
                  <h3 className="font-semibold text-foreground">Smart Display</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Results format automatically for tiny or huge numbers using scientific notation.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="px-6 py-8 text-center text-sm text-muted-foreground lg:px-12">
          <p>Free, fast and accurate length conversions for everyday use.</p>
        </footer>
      </div>
    </div>
  );
}
