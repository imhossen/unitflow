import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Copy, Heart, Link2, RefreshCw, Ruler } from "lucide-react";
import { Input } from "@/components/ui/input";

const SITE_URL = import.meta.env.VITE_SITE_URL || "https://unitflows.vercel.app";

type Unit = "mm" | "cm" | "m" | "km" | "in" | "ft" | "mi";
type Definition = { slug: string; from: Unit; to: Unit; title: string; description: string; formula: string; example: string };

const U: Record<Unit, { name: string; short: string; cm: number }> = {
  mm: { name: "Millimeters", short: "mm", cm: 0.1 }, cm: { name: "Centimeters", short: "cm", cm: 1 }, m: { name: "Meters", short: "m", cm: 100 }, km: { name: "Kilometers", short: "km", cm: 100000 }, in: { name: "Inches", short: "in", cm: 2.54 }, ft: { name: "Feet", short: "ft", cm: 30.48 }, mi: { name: "Miles", short: "mi", cm: 160934.4 },
};

const DEFINITIONS: Definition[] = [
  ["inch-to-cm","in","cm","Inches to Centimeters Converter","Convert inches to centimeters instantly with the exact 2.54 conversion factor.","cm = inches × 2.54","10 inches = 25.4 cm"],
  ["cm-to-inches","cm","in","Centimeters to Inches Converter","Convert centimeters to inches quickly and accurately.","inches = cm ÷ 2.54","25.4 cm = 10 inches"],
  ["feet-to-cm","ft","cm","Feet to Centimeters Converter","Convert feet to centimeters using the exact 30.48 conversion factor.","cm = feet × 30.48","5 feet = 152.4 cm"],
  ["cm-to-feet","cm","ft","Centimeters to Feet Converter","Convert centimeters to feet with accurate results.","feet = cm ÷ 30.48","152.4 cm = 5 feet"],
  ["feet-to-inches","ft","in","Feet to Inches Converter","Convert feet to inches instantly. One foot equals exactly 12 inches.","inches = feet × 12","5 feet = 60 inches"],
  ["inches-to-feet","in","ft","Inches to Feet Converter","Convert inches to feet quickly and accurately.","feet = inches ÷ 12","60 inches = 5 feet"],
  ["meters-to-feet","m","ft","Meters to Feet Converter","Convert meters to feet using the standard international conversion factor.","feet = meters × 3.28084","2 meters ≈ 6.56168 feet"],
  ["feet-to-meters","ft","m","Feet to Meters Converter","Convert feet to meters with accurate results.","meters = feet × 0.3048","10 feet = 3.048 meters"],
  ["meters-to-cm","m","cm","Meters to Centimeters Converter","Convert meters to centimeters instantly.","cm = meters × 100","2 meters = 200 cm"],
  ["cm-to-meters","cm","m","Centimeters to Meters Converter","Convert centimeters to meters instantly.","meters = cm ÷ 100","200 cm = 2 meters"],
  ["km-to-miles","km","mi","Kilometers to Miles Converter","Convert kilometers to miles quickly and accurately.","miles = km ÷ 1.609344","10 km ≈ 6.21371 miles"],
  ["miles-to-km","mi","km","Miles to Kilometers Converter","Convert miles to kilometers using the exact international conversion factor.","km = miles × 1.609344","10 miles = 16.09344 km"],
];
const DEF = new Map(DEFINITIONS.map((d) => [d[0], { slug:d[0], from:d[1], to:d[2], title:d[3], description:d[4], formula:d[5], example:d[6] }]));

function fmt(n:number){ if(!Number.isFinite(n)) return "0"; return n.toLocaleString(undefined,{maximumFractionDigits:8}); }
function convert(value:number, from:Unit, to:Unit){ return value * U[from].cm / U[to].cm; }
function getRecent(){ try{return JSON.parse(localStorage.getItem("unitflows-recent")||"[]") as string[]}catch{return []} }
function saveRecent(slug:string){ const next=[slug,...getRecent().filter(x=>x!==slug)].slice(0,6); localStorage.setItem("unitflows-recent",JSON.stringify(next)); }

export const Route = createFileRoute("/$slug")({
  head: ({ params }) => {
    const d = DEF.get(params.slug);
    const title = d ? `${d.title} | UnitFlows` : "Unit Converter | UnitFlows";
    const description = d?.description || "Free online unit converter from UnitFlows.";
    const url = `${SITE_URL}/${params.slug}`;
    return { meta:[{title},{name:"description",content:description},{name:"robots",content:"index,follow"},{property:"og:title",content:title},{property:"og:description",content:description},{property:"og:url",content:url},{property:"og:type",content:"website"},{property:"og:site_name",content:"UnitFlows"}], links:[{rel:"canonical",href:url}] };
  },
  component: ConverterLanding,
});

function ConverterLanding(){
  const { slug } = Route.useParams();
  const definition = DEF.get(slug);
  if(!definition) return <NotFound />;
  const d=definition;
  const [value,setValue]=useState("1");
  const [copied,setCopied]=useState(false);
  const [favorite,setFavorite]=useState(false);
  const result=useMemo(()=>convert(Number(value)||0,d.from,d.to),[value,d]);
  const shareUrl=`${SITE_URL}/${d.slug}?value=${encodeURIComponent(value)}`;
  useEffect(()=>{saveRecent(d.slug); setFavorite(localStorage.getItem(`unitflows-fav-${d.slug}`)==="1"); const params=new URLSearchParams(window.location.search); if(params.get("value")) setValue(params.get("value")!);},[d.slug]);
  const copy=async()=>{try{await navigator.clipboard.writeText(`${value} ${U[d.from].short} = ${fmt(result)} ${U[d.to].short}`);setCopied(true);setTimeout(()=>setCopied(false),1200)}catch{}};
  const toggleFavorite=()=>{const next=!favorite;setFavorite(next);localStorage.setItem(`unitflows-fav-${d.slug}`,next?"1":"0")};
  const share=async()=>{try{if(navigator.share) await navigator.share({title:d.title,text:`${value} ${U[d.from].short} = ${fmt(result)} ${U[d.to].short}`,url:shareUrl}); else {await navigator.clipboard.writeText(shareUrl);setCopied(true);setTimeout(()=>setCopied(false),1200)}}catch{}};
  const related=DEFINITIONS.filter(x=>x[0]!==d.slug && (x[1]===d.from || x[2]===d.to || x[1]===d.to || x[2]===d.from)).slice(0,6);
  return <div className="min-h-screen bg-background text-foreground"><header className="sticky top-0 z-40 border-b border-border/50 bg-background/80 backdrop-blur-xl"><div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4"><Link to="/" className="flex items-center gap-2.5"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-gradient-start to-gradient-end text-primary-foreground"><Ruler className="h-5 w-5"/></span><span className="font-bold">UnitFlows</span></Link><Link to="/" className="secondary-button"><ArrowLeft className="h-4 w-4"/> All converters</Link></div></header>
  <main><section className="px-5 pb-8 pt-14 text-center sm:pt-20"><div className="mx-auto max-w-4xl"><p className="section-kicker">Free online converter</p><h1 className="mt-2 text-4xl font-black tracking-tight sm:text-6xl">{d.title}</h1><p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">{d.description}</p></div></section>
  <section className="px-5 py-6"><div className="glass-card converter-shell mx-auto max-w-3xl rounded-[2rem] p-5 sm:p-8 subtle-glow"><div className="grid items-end gap-4 md:grid-cols-[1fr_auto_1fr]"><div><label className="mb-2 block text-xs font-bold uppercase tracking-widest text-muted-foreground">{U[d.from].name}</label><Input autoFocus type="number" inputMode="decimal" value={value} onChange={e=>setValue(e.target.value)} className="h-16 rounded-2xl bg-background/70 text-center text-3xl font-bold"/></div><ArrowRight className="mx-auto hidden h-6 w-6 text-primary md:block"/><div><label className="mb-2 block text-xs font-bold uppercase tracking-widest text-muted-foreground">Result</label><div className="flex h-16 items-center justify-center gap-2 rounded-2xl border border-border bg-secondary/60 px-4"><span className="break-all text-2xl font-black sm:text-3xl">{fmt(result)}</span><span className="text-lg text-muted-foreground">{U[d.to].short}</span></div></div></div><div className="mt-5 rounded-2xl bg-secondary/50 p-4 text-center text-sm text-muted-foreground"><strong className="text-foreground">{value || 0} {U[d.from].short}</strong> = <strong className="text-foreground">{fmt(result)} {U[d.to].short}</strong></div><div className="mt-4 flex flex-wrap justify-center gap-2"><button onClick={copy} className="secondary-button">{copied?<Check className="h-4 w-4"/>:<Copy className="h-4 w-4"/>}{copied?"Copied":"Copy result"}</button><button onClick={toggleFavorite} className="secondary-button"><Heart className={`h-4 w-4 ${favorite?"fill-current":""}`}/>{favorite?"Saved":"Save"}</button><button onClick={share} className="secondary-button"><Link2 className="h-4 w-4"/>Share</button><button onClick={()=>setValue("1")} className="secondary-button"><RefreshCw className="h-4 w-4"/>Reset</button></div></div></section>
  <section className="px-5 py-12"><div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2"><article className="info-card rounded-3xl p-6"><p className="section-kicker">Formula</p><h2 className="mt-2 text-2xl font-bold">How to convert {U[d.from].name.toLowerCase()} to {U[d.to].name.toLowerCase()}</h2><p className="mt-3 leading-7 text-muted-foreground">{d.formula}</p><div className="mt-5 rounded-2xl bg-secondary p-4 font-semibold">Example: {d.example}</div></article><article className="info-card rounded-3xl p-6"><p className="section-kicker">Quick facts</p><h2 className="mt-2 text-2xl font-bold">{U[d.from].name} to {U[d.to].name}</h2><p className="mt-3 leading-7 text-muted-foreground">UnitFlows uses standard international conversion factors and calculates the result instantly in your browser.</p><div className="mt-5 grid grid-cols-2 gap-3 text-sm"><div className="rounded-2xl bg-secondary p-4"><span className="text-muted-foreground">1 {U[d.from].short}</span><strong className="mt-1 block">{fmt(convert(1,d.from,d.to))} {U[d.to].short}</strong></div><div className="rounded-2xl bg-secondary p-4"><span className="text-muted-foreground">10 {U[d.from].short}</span><strong className="mt-1 block">{fmt(convert(10,d.from,d.to))} {U[d.to].short}</strong></div></div></article></div></section>
  <section className="px-5 pb-16"><div className="mx-auto max-w-5xl"><div className="mb-5 flex items-end justify-between gap-4"><div><p className="section-kicker">Keep converting</p><h2 className="mt-1 text-2xl font-bold">Related converters</h2></div><Link to="/" className="text-sm font-semibold text-primary">View all</Link></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{related.map(x=><a key={x[0]} href={`/${x[0]}`} className="glass-card rounded-2xl p-4 transition hover:-translate-y-1"><span className="text-sm font-semibold">{x[3]}</span><ArrowRight className="mt-3 h-4 w-4 text-primary"/></a>)}</div></div></section>
  </main><footer className="border-t border-border/60 px-5 py-8 text-center text-sm text-muted-foreground">© {new Date().getFullYear()} UnitFlows. Free online unit converters.</footer>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"WebApplication",name:d.title,url:`${SITE_URL}/${d.slug}`,applicationCategory:"UtilitiesApplication",operatingSystem:"Any",isAccessibleForFree:true,description:d.description})}}/></div>
}
function NotFound(){return <div className="flex min-h-screen items-center justify-center px-5 text-center"><div><h1 className="text-5xl font-black">404</h1><p className="mt-3 text-muted-foreground">That converter does not exist yet.</p><Link to="/" className="primary-button mt-6">Back to UnitFlows</Link></div></div>}
