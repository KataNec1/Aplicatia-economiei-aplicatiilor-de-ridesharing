import { useState, type MouseEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Area, AreaChart, CartesianGrid, LabelList, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts";
import { ArrowDown, ArrowLeft, ArrowRight, ChevronDown, CloudRain, ExternalLink, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { LiveStatus } from "@/components/live-status";
import { SDChart } from "@/components/labs/sd-chart";
import { SliderField } from "@/components/labs/slider-field";
import { MatchingLab } from "@/components/labs/matching-lab";
import { OrderLab } from "@/components/labs/order-lab";
import { QuizLab } from "@/components/labs/quiz-lab";
import { cn } from "@/lib/utils";
import { EASE, count, curves, demandAt, equilibrium, fmt1, fmt2, fmt3, signedPct, supplyAt } from "@/lib/econ";
import {
  CAPACITY,
  DATA_NEEDED,
  EQUATIONS,
  FACTORS,
  LIMITS,
  PLATFORM_FACTS,
  SOURCE_GROUPS,
  TRIPS,
  goToSection,
} from "@/data/proiect";

const WRAP = "mx-auto w-full max-w-[1240px] px-5 md:px-8";
const SCREEN = "lg:min-h-[min(calc(100svh-4rem),56rem)]";

function jumpTo(id: string) {
  return (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    goToSection(id);
  };
}

function Readouts({ items, cols = "grid-cols-2 md:grid-cols-4" }: { items: { label: string; value: string; unit: string }[]; cols?: string }) {
  return (
    <dl className={cn("grid gap-x-4 gap-y-4", cols)}>
      {items.map((r) => (
        <div key={r.label} className="flex flex-col gap-0.5">
          <dt className="text-xs font-medium text-muted-foreground">{r.label}</dt>
          <dd className="text-2xl font-semibold tabular-nums">{r.value}</dd>
          <dd className="text-xs text-muted-foreground">{r.unit}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ------------------------------------------------------------------ */
/* Primul ecran: simulatorul pieței                                    */
/* ------------------------------------------------------------------ */

const HERO_FACTS = [
  { value: "11,273 mld.", label: "Trips Uber în 2024", to: "date" },
  { value: "−0,55", label: "elasticitatea cererii UberX", to: "studii" },
  { value: "15–20%", label: "comisionul Bolt, după oraș", to: "comanda" },
];

function heroSummary(shock: number, tau: number, dynamic: boolean) {
  const base = curves(0, 0, tau);
  const e0 = equilibrium(base);
  if (shock === 0) {
    return `La o oră obișnuită, cu un comision de ${tau}%, piața se închide la ×${fmt2.format(e0.p)} și ${count(Math.round(e0.q), "curse")}.`;
  }
  const next = curves(shock, 0, tau);
  if (dynamic) {
    const e1 = equilibrium(next);
    return `Cererea crește cu ${shock}%. Prețul dinamic urcă la ×${fmt2.format(e1.p)}: o parte din cereri renunță, apar mai mulți șoferi, iar piața se închide la ${count(Math.round(e1.q), "curse")}.`;
  }
  const gap = Math.round(demandAt(next, e0.p) - supplyAt(next, e0.p));
  return `Cererea crește cu ${shock}%. Cu prețul blocat la ×${fmt2.format(e0.p)}, ${count(gap, "comenzi")} rămân neacoperite.`;
}

function Hero() {
  const reduce = useReducedMotion();
  const [shock, setShock] = useState(0);
  const [tau, setTau] = useState(20);
  const [dynamic, setDynamic] = useState(true);
  const [announcement, setAnnouncement] = useState("");
  const base = curves(0, 0, tau);
  const next = shock > 0 ? curves(shock, 0, tau) : undefined;
  const e0 = equilibrium(base);
  const e1 = next ? equilibrium(next) : e0;
  const moved = shock > 0 && dynamic;
  const price = moved ? e1.p : e0.p;
  const served = moved ? e1.q : e0.q;
  const unmet = shock > 0 && !dynamic && next ? demandAt(next, e0.p) - supplyAt(next, e0.p) : 0;
  const summary = heroSummary(shock, tau, dynamic);
  const announce = (s: number, t: number, d: boolean) => setAnnouncement(heroSummary(s, t, d));
  const enter = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay: 0.1 + i * 0.08, ease: EASE },
        };

  const toggleRain = () => {
    const nextShock = shock > 0 ? 0 : 30;
    setShock(nextShock);
    if (nextShock > 0) setDynamic(true);
    announce(nextShock, tau, nextShock > 0 ? true : dynamic);
  };

  return (
    <section id="continut" tabIndex={-1} aria-labelledby="titlu" className="scroll-mt-16 outline-none">
      <div className={cn(WRAP, SCREEN, "grid grid-cols-1 items-center gap-10 py-10 lg:grid-cols-12 lg:gap-12 lg:py-8")}>
        <div className="flex flex-col gap-6 lg:col-span-5">
          <motion.p {...enter(0)} className="text-sm font-medium text-muted-foreground">
            Proiect de economie · cerere și ofertă
          </motion.p>
          <motion.h1 {...enter(0)} id="titlu" className="font-serif text-[2.4rem] leading-[1.06] tracking-tight text-balance md:text-[2.75rem] xl:text-[3rem]">
            Cum își găsesc cursele Bolt și Uber prețul de echilibru
          </motion.h1>
          <motion.div {...enter(1)} className="border-l-2 border-foreground pl-4">
            <p className="text-sm font-medium text-muted-foreground">Întrebarea lucrării</p>
            <p className="mt-1 font-serif text-xl leading-snug italic">
              Apropie prețurile algoritmice piața de echilibru atunci când cererea și oferta se schimbă rapid?
            </p>
          </motion.div>
          <motion.div {...enter(2)} className="flex flex-col gap-3 sm:flex-row">
            <Button size="lg" className="min-h-11" onClick={toggleRain}>
              {shock > 0 ? <RotateCcw aria-hidden="true" /> : <CloudRain aria-hidden="true" />}
              {shock > 0 ? "Revino la o oră obișnuită" : "Simulează ploaia"}
            </Button>
            <Button size="lg" variant="outline" className="min-h-11" asChild>
              <a href="#model" onClick={jumpTo("model")}>
                Parcurge laboratoarele
                <ArrowDown aria-hidden="true" />
              </a>
            </Button>
          </motion.div>
          <motion.ul {...enter(3)} className="grid gap-2 border-t border-border pt-5 sm:grid-cols-3">
            {HERO_FACTS.map((fact) => (
              <li key={fact.value}>
                <a
                  href={`#${fact.to}`}
                  onClick={jumpTo(fact.to)}
                  className="lift -mx-2 flex h-full min-h-11 items-baseline gap-3 rounded-lg px-2 py-2 outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid sm:flex-col sm:gap-1"
                >
                  <span className="text-xl font-semibold tabular-nums">{fact.value}</span>
                  <span className="text-sm text-muted-foreground">{fact.label}</span>
                </a>
              </li>
            ))}
          </motion.ul>
        </div>

        <motion.figure {...enter(2)} className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-sm md:p-6 lg:col-span-7">
          <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <span className="text-base font-semibold">Piața de curse într-o zonă, la o oră</span>
            <Legend />
          </figcaption>
          <SDChart base={base} next={next} fixedPrice={!dynamic} title="Cererea și oferta de curse" summary={summary} />
          <div className="grid gap-x-6 gap-y-2 sm:grid-cols-3">
            <SliderField label="Șoc de cerere" valueText={`+${shock}%`} value={shock} min={0} max={60} step={5} onChange={setShock} onCommit={(v) => announce(v, tau, dynamic)} />
            <SliderField label="Comision τ" valueText={`${tau}%`} value={tau} min={0} max={30} step={1} onChange={setTau} onCommit={(v) => announce(shock, v, dynamic)} />
            <div className="flex flex-col gap-1">
              <Label htmlFor="pret-dinamic" className="text-sm font-medium">
                Preț dinamic
              </Label>
              <div className="flex h-11 items-center gap-3">
                <Switch
                  id="pret-dinamic"
                  checked={dynamic}
                  onCheckedChange={(checked) => {
                    setDynamic(checked);
                    announce(shock, tau, checked);
                  }}
                />
                <span className="text-sm font-semibold" aria-hidden="true">
                  {dynamic ? "Pornit" : "Oprit"}
                </span>
              </div>
            </div>
          </div>
          <div className="border-t border-border pt-4">
            <Readouts
              items={[
                { label: "Preț", value: `×${fmt2.format(price)}`, unit: "față de tariful obișnuit" },
                { label: "Curse efectuate", value: String(Math.round(served)), unit: "indice, 100 = oră obișnuită" },
                { label: "Comenzi neacoperite", value: String(Math.max(0, Math.round(unmet))), unit: "la prețul curent" },
                { label: "Rămâne șoferului", value: `×${fmt2.format((1 - tau / 100) * price)}`, unit: "(1 − τ) · P" },
              ]}
            />
          </div>
          <p className="text-sm leading-relaxed">{summary}</p>
          <p className="text-xs text-muted-foreground">Unități de model. Pantele reproduc elasticitățile din studii: cererea −0,55, oferta +0,50.</p>
          <LiveStatus>{announcement}</LiveStatus>
        </motion.figure>
      </div>
    </section>
  );
}

function Legend() {
  return (
    <span className="flex items-center gap-4 text-xs text-muted-foreground">
      <span className="flex items-center gap-1.5">
        <span className="h-0.5 w-5 rounded-full bg-primary" aria-hidden="true" />
        Cerere D
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-0.5 w-5 rounded-full bg-supply" aria-hidden="true" />
        Ofertă S
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Secțiunile                                                          */
/* ------------------------------------------------------------------ */

function Section({ id, index, kicker, title, lead, children }: { id: string; index: string; kicker: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <section id={id} tabIndex={-1} aria-labelledby={`${id}-titlu`} className="scroll-mt-16 border-t border-border outline-none">
      <div className={cn(WRAP, SCREEN, "flex flex-col gap-8 py-14 lg:py-16")}>
        <header className="flex flex-col gap-3">
          <p className="text-sm font-medium tabular-nums text-muted-foreground">
            {index} · {kicker}
          </p>
          <h2 id={`${id}-titlu`} className="max-w-3xl font-serif text-[1.75rem] leading-tight tracking-tight md:text-[2rem]">
            {title}
          </h2>
          {lead && <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">{lead}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}

function Disclosure({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Collapsible className="rounded-xl border border-border">
      <CollapsibleTrigger className="group flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-4 text-left text-sm font-medium outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid">
        {label}
        <ChevronDown className="size-4 shrink-0 transition-transform group-data-[state=open]:rotate-180" aria-hidden="true" />
      </CollapsibleTrigger>
      <CollapsibleContent className="px-4 pb-4">{children}</CollapsibleContent>
    </Collapsible>
  );
}

const FORMULAS: Record<number, ReactNode> = {
  1: (
    <>
      Q<sub>d</sub> = a − bP
    </>
  ),
  2: (
    <>
      Q<sub>s</sub> = c + dP
    </>
  ),
  3: (
    <>
      P<sup>*</sup> = (a − c) / (b + d)
    </>
  ),
  4: (
    <>
      Q<sub>s</sub> = c + d(1 − τ)P
    </>
  ),
};

/* 01 · Ce mută curbele */

function ShiftLab() {
  const [on, setOn] = useState<string[]>(["ploaie"]);
  const [last, setLast] = useState("ploaie");
  const active = FACTORS.filter((f) => on.includes(f.id));
  const dSum = active.filter((f) => f.side === "demand").reduce((s, f) => s + f.shift, 0);
  const sSum = active.filter((f) => f.side === "supply").reduce((s, f) => s + f.shift, 0);
  const base = curves(0, 0, 20);
  const next = curves(dSum, sSum, 20);
  const e0 = equilibrium(base);
  const e1 = equilibrium(next);
  const dp = (e1.p / e0.p - 1) * 100;
  const dq = (e1.q / e0.q - 1) * 100;
  const lastFactor = FACTORS.find((f) => f.id === last);
  const summary =
    active.length === 0
      ? "Nicio schimbare: piața rămâne la ×1,00 și 100 de curse."
      : `Prețul ajunge la ×${fmt2.format(e1.p)} (${signedPct(dp)}), iar cursele la ${Math.round(e1.q)} (${signedPct(dq)}).`;

  const toggle = (id: string) => {
    setOn((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setLast(id);
  };

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      <figure className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 md:p-6 lg:col-span-7">
        <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <span className="text-base font-semibold">Curbele înainte și după</span>
          <Legend />
        </figcaption>
        <SDChart base={base} next={next} title="Deplasarea cererii și a ofertei" summary={summary} maxHeight={310} />
        <div className="border-t border-border pt-4">
          <Readouts
            cols="grid-cols-2"
            items={[
              { label: "Preț", value: `×${fmt2.format(e1.p)}`, unit: `${signedPct(dp)} față de ×1,00` },
              { label: "Curse", value: String(Math.round(e1.q)), unit: `${signedPct(dq)} față de 100` },
            ]}
          />
        </div>
        <p className="text-sm leading-relaxed" aria-live="polite">
          {summary}
        </p>
      </figure>

      <div className="flex flex-col gap-6 lg:col-span-5">
        {[
          { side: "demand" as const, title: "Cererea", mark: "bg-primary" },
          { side: "supply" as const, title: "Oferta", mark: "bg-supply" },
        ].map((group) => (
          <div key={group.side} className="flex flex-col gap-2.5">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <span className={cn("h-0.5 w-4 rounded-full", group.mark)} aria-hidden="true" />
              {group.title}
            </p>
            <div className="flex flex-wrap gap-2">
              {FACTORS.filter((f) => f.side === group.side).map((f) => {
                const Icon = f.shift > 0 ? ArrowRight : ArrowLeft;
                return (
                  <Toggle
                    key={f.id}
                    variant="outline"
                    pressed={on.includes(f.id)}
                    onPressedChange={() => toggle(f.id)}
                    className="min-h-11 gap-1.5 rounded-full px-3.5 data-[state=on]:border-primary data-[state=on]:bg-transparent data-[state=on]:text-foreground data-[state=on]:shadow-[inset_0_0_0_1px_var(--primary)]"
                  >
                    <Icon aria-hidden="true" />
                    {f.label}
                    <span className="sr-only">{f.shift > 0 ? ", mută curba spre dreapta" : ", mută curba spre stânga"}</span>
                  </Toggle>
                );
              })}
            </div>
          </div>
        ))}
        {lastFactor && (
          <p className="border-l-2 border-foreground pl-4 font-serif text-lg leading-snug">{lastFactor.note}</p>
        )}
        <Button
          variant="ghost"
          className="min-h-11 self-start"
          onClick={() => {
            setOn([]);
            setLast("");
          }}
        >
          <RotateCcw aria-hidden="true" />
          Resetează factorii
        </Button>
        <Disclosure label="Ecuațiile modelului (1)–(4)">
          <ol className="flex flex-col gap-3">
            {EQUATIONS.map((eq) => (
              <li key={eq.n} className="grid grid-cols-[2rem_1fr] items-baseline gap-x-3">
                <span className="text-xs tabular-nums text-muted-foreground">({eq.n})</span>
                <span className="flex flex-col">
                  <span className="font-serif text-xl italic [&_sub]:text-[0.6em] [&_sup]:text-[0.6em]">{FORMULAS[eq.n]}</span>
                  <span className="text-xs text-muted-foreground">{eq.name}</span>
                </span>
              </li>
            ))}
          </ol>
        </Disclosure>
      </div>
    </div>
  );
}

/* 04 · Date */

const tripsConfig = { value: { label: "Trips (mld.)", color: "var(--primary)" } } satisfies ChartConfig;

function DataLab() {
  const reduce = useReducedMotion();
  const [year, setYear] = useState("2024");
  const [platform, setPlatform] = useState<"Bolt" | "Uber">("Bolt");
  const [answer, setAnswer] = useState<"da" | "nu" | null>(null);
  const i = TRIPS.findIndex((t) => t.year === year);
  const t = TRIPS[i];
  const vsFirst = (t.value / TRIPS[0].value - 1) * 100;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      <figure className="flex flex-col gap-4 lg:col-span-7">
        <figcaption className="flex flex-col gap-1">
          <span className="text-base font-semibold">Uber: Trips pe an (miliarde)</span>
          <span className="text-sm text-muted-foreground">De la 6,368 mld. în 2021 la 11,273 mld. în 2024: +77,0%.</span>
        </figcaption>
        <ChartContainer config={tripsConfig} className="aspect-auto h-[270px] w-full">
          <AreaChart data={TRIPS} margin={{ top: 26, right: 28, left: 0, bottom: 0 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="year" tickLine={false} axisLine={false} tickMargin={10} padding={{ left: 28, right: 28 }} />
            <YAxis domain={[0, 12]} ticks={[0, 4, 8, 12]} tickLine={false} axisLine={false} width={32} />
            <ReferenceLine x={year} stroke="var(--muted-foreground)" strokeDasharray="3 4" />
            <Area
              dataKey="value"
              type="linear"
              stroke="var(--color-value)"
              fill="var(--color-value)"
              fillOpacity={0.12}
              strokeWidth={2.5}
              dot={{ r: 4, fill: "var(--color-value)", fillOpacity: 1, strokeWidth: 0 }}
              activeDot={false}
              isAnimationActive={!reduce}
            >
              <LabelList dataKey="value" position="top" offset={12} fontSize={12} fill="var(--foreground)" formatter={(v) => fmt3.format(Number(v))} />
            </Area>
            <ReferenceDot x={year} y={t.value} r={8} fill="var(--primary)" stroke="var(--card)" strokeWidth={3} />
          </AreaChart>
        </ChartContainer>
        <ToggleGroup
          type="single"
          variant="outline"
          spacing={2}
          value={year}
          onValueChange={(v) => v && setYear(v)}
          aria-label="Anul"
          className="grid w-full grid-cols-2 sm:grid-cols-4"
        >
          {TRIPS.map((row) => (
            <ToggleGroupItem
              key={row.year}
              value={row.year}
              className="flex h-auto min-h-14 flex-col items-start gap-0 rounded-lg px-3 py-2 data-[state=on]:border-primary data-[state=on]:bg-transparent data-[state=on]:text-foreground data-[state=on]:shadow-[inset_0_0_0_1px_var(--primary)]"
            >
              <span className="text-xs text-muted-foreground">{row.year}</span>
              <span className="text-base font-semibold tabular-nums">{fmt3.format(row.value)} mld.</span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <p className="text-sm leading-relaxed" aria-live="polite">
          <span className="font-semibold">{year}:</span> {fmt3.format(t.value)} mld. Trips
          {t.growth !== null ? `, ${signedPct(t.growth)} față de ${TRIPS[i - 1].year}` : ""}
          {i > 0 ? `, ${signedPct(vsFirst)} față de 2021.` : ", primul an din serie."}
        </p>
      </figure>

      <div className="flex flex-col gap-6 lg:col-span-5">
        <div className="flex flex-col gap-3">
          <span id="platforma-aleasa" className="text-sm font-semibold">
            Ce raportează fiecare companie
          </span>
          <ToggleGroup
            type="single"
            variant="outline"
            value={platform}
            onValueChange={(v) => v && setPlatform(v as "Bolt" | "Uber")}
            aria-labelledby="platforma-aleasa"
            className="w-full"
          >
            <ToggleGroupItem value="Bolt" className="min-h-11 flex-1">
              Bolt
            </ToggleGroupItem>
            <ToggleGroupItem value="Uber" className="min-h-11 flex-1">
              Uber
            </ToggleGroupItem>
          </ToggleGroup>
          <dl className="flex flex-col">
            {PLATFORM_FACTS[platform].map((f) => (
              <div key={f.k} className="grid grid-cols-[6.5rem_1fr] gap-3 border-b border-border py-2.5 text-sm last:border-0">
                <dt className="text-muted-foreground">{f.k}</dt>
                <dd className="font-medium">{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
          <p id="cota-intrebare" className="font-serif text-xl leading-snug">
            Se poate calcula cota de piață Bolt și Uber din aceste cifre?
          </p>
          <div role="group" aria-labelledby="cota-intrebare" className="grid grid-cols-2 gap-2">
            {(["da", "nu"] as const).map((a) => (
              <Button key={a} variant="outline" className="min-h-11" aria-pressed={answer === a} onClick={() => setAnswer(a)}>
                {a === "da" ? "Da" : "Nu"}
              </Button>
            ))}
          </div>
          {answer && (
            <p className="text-sm leading-relaxed" aria-live="polite">
              <span className="font-semibold">{answer === "nu" ? "Corect." : "Nu chiar."}</span> Bolt raportează clienți și parteneri pentru toată platforma; Uber, MAPCs și Trips, care includ și livrările. De aceea lucrarea nu calculează cote de piață.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* 05 · Elasticitatea */

function ElasticityLab() {
  const [rise, setRise] = useState(20);
  const [scope, setScope] = useState<"orase" | "sua">("orase");
  const rows = [
    { label: "Prețul cursei", value: rise, bar: "bg-foreground" },
    { label: "Solicitări de curse", value: -0.55 * rise, bar: "bg-primary" },
    { label: "Ore lucrate de șoferi", value: 0.5 * rise, bar: "bg-supply" },
  ];
  const scale = 50;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      <figure className="flex flex-col gap-5 rounded-xl border border-border bg-card p-5 md:p-6 lg:col-span-7">
        <figcaption className="text-base font-semibold">Ce se întâmplă când prețul crește</figcaption>
        <SliderField label="Prețul crește cu" valueText={`+${rise}%`} value={rise} min={0} max={50} step={5} onChange={setRise} />
        <div className="flex flex-col gap-3">
          {rows.map((r) => {
            const width = (Math.abs(r.value) / scale) * 50;
            return (
              <div key={r.label} className="grid grid-cols-[8.5rem_1fr_4.5rem] items-center gap-3 sm:grid-cols-[10rem_1fr_4.5rem]">
                <span className="text-sm">{r.label}</span>
                <div className="relative h-8 rounded-md bg-muted" aria-hidden="true">
                  <div className="absolute inset-y-0 left-1/2 w-px bg-muted-foreground" />
                  <motion.div
                    className={cn("absolute inset-y-1.5 rounded-sm", r.bar)}
                    initial={false}
                    animate={{ left: r.value >= 0 ? "50%" : `${50 - width}%`, width: `${width}%` }}
                    transition={{ duration: 0.35, ease: EASE }}
                  />
                </div>
                <span className="text-right text-sm font-semibold tabular-nums">{signedPct(r.value)}</span>
              </div>
            );
          })}
        </div>
        <p className="text-sm leading-relaxed" aria-live="polite">
          {rise === 0
            ? "Fără schimbare de preț, nimic nu se mișcă."
            : `La +${rise}% preț, solicitările scad cu ${fmt1.format(0.55 * rise)}%: mai puțin decât crește prețul, deci cererea e inelastică. Dacă și câștigul orar urcă la fel, orele șoferilor cresc cu ${fmt1.format(0.5 * rise)}%.`}
        </p>
        <p className="text-xs text-muted-foreground">
          Cohen et al. (2016): −0,55, din ≈48 mil. sesiuni UberX. Chen și Sheldon (2015): +0,50, orele șoferilor UberX. Aproximare liniară.
        </p>
      </figure>

      <div className="flex flex-col gap-5 lg:col-span-5">
        <div className="flex flex-col gap-4 rounded-xl border border-border p-5">
          <span id="surplus-titlu" className="text-sm font-semibold">
            Surplusul consumatorului UberX, 2015
          </span>
          <ToggleGroup
            type="single"
            variant="outline"
            value={scope}
            onValueChange={(v) => v && setScope(v as "orase" | "sua")}
            aria-labelledby="surplus-titlu"
            className="w-full"
          >
            <ToggleGroupItem value="orase" className="min-h-11 flex-1">
              4 orașe
            </ToggleGroupItem>
            <ToggleGroupItem value="sua" className="min-h-11 flex-1">
              SUA, extrapolat
            </ToggleGroupItem>
          </ToggleGroup>
          <p className="flex items-baseline gap-2" aria-live="polite">
            <span className="font-serif text-5xl tabular-nums">{scope === "orase" ? "2,88" : "6,76"}</span>
            <span className="text-base font-medium">mld. USD</span>
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">Cât au câștigat pasagerii peste ce au plătit efectiv.</p>
        </div>
        <ul className="flex flex-col gap-2 text-sm leading-relaxed text-muted-foreground">
          <li>Autorii ambelor studii au avut legături declarate cu Uber.</li>
          <li>Parametrii Bolt nu se pot deduce din datele Uber.</li>
        </ul>
      </div>
    </div>
  );
}

/* 05 · O oră la volan */

function HourLab() {
  const [city, setCity] = useState("San Francisco");
  const c = CAPACITY.find((x) => x.city === city) ?? CAPACITY[0];
  const minutes = (pct: number) => (pct * 60) / 100;
  const rows = [
    { label: "Taxi", year: "2013", pct: c.taxi, fill: "hatch border border-muted-foreground" },
    { label: "UberX", year: "2015", pct: c.uberx, fill: "bg-primary" },
  ];
  const gain = minutes(c.uberx - c.taxi);

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      <figure className="flex flex-col gap-5 rounded-xl border border-border bg-card p-5 md:p-6 lg:col-span-7">
        <figcaption className="text-base font-semibold">Minute cu pasager la bord, dintr-o oră de lucru</figcaption>
        <ToggleGroup type="single" variant="outline" value={city} onValueChange={(v) => v && setCity(v)} aria-label="Orașul" className="w-full">
          {CAPACITY.map((x) => (
            <ToggleGroupItem key={x.city} value={x.city} className="min-h-11 flex-1 px-2">
              {x.city}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <div className="flex flex-col gap-4" aria-hidden="true">
          {rows.map((r) => (
            <div key={r.label} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium">
                  {r.label} <span className="text-xs font-normal text-muted-foreground">({r.year})</span>
                </span>
                <span className="font-semibold tabular-nums">{fmt1.format(minutes(r.pct))} min din 60</span>
              </div>
              <div className="relative h-12 overflow-hidden rounded-md bg-muted">
                <motion.div className={cn("absolute inset-y-0 left-0 rounded-md", r.fill)} initial={false} animate={{ width: `${r.pct}%` }} transition={{ duration: 0.45, ease: EASE }} />
                {Array.from({ length: 11 }, (_, k) => (
                  <span key={k} className="absolute inset-y-0 w-px bg-background" style={{ left: `${((k + 1) / 12) * 100}%` }} />
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="relative h-4 text-xs text-muted-foreground tabular-nums" aria-hidden="true">
          {[0, 15, 30, 45, 60].map((m) => (
            <span
              key={m}
              className={cn("absolute top-0 whitespace-nowrap", m === 0 ? "" : m === 60 ? "-translate-x-full" : "-translate-x-1/2")}
              style={{ left: `${(m / 60) * 100}%` }}
            >
              {m} min
            </span>
          ))}
        </div>
        <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1" aria-live="polite">
          <span className="font-serif text-4xl tabular-nums">+{fmt1.format(gain)} min</span>
          <span className="text-sm text-muted-foreground">cu pasager pe oră la UberX în {city}</span>
        </p>
      </figure>

      <div className="flex flex-col gap-5 lg:col-span-5">
        <Table aria-label="Ponderea timpului lucrat cu pasager" className="text-sm">
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Oraș</TableHead>
              <TableHead scope="col" className="text-right">Taxi</TableHead>
              <TableHead scope="col" className="text-right">UberX</TableHead>
              <TableHead scope="col" className="text-right">Diferență</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {CAPACITY.map((x) => (
              <TableRow key={x.city} data-state={x.city === city ? "selected" : undefined}>
                <TableHead scope="row" className="font-normal">{x.city}</TableHead>
                <TableCell className="text-right tabular-nums">{fmt1.format(x.taxi)}%</TableCell>
                <TableCell className="text-right tabular-nums">{fmt1.format(x.uberx)}%</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">+{fmt1.format(x.uberx - x.taxi)} pp</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm leading-relaxed">
          Cramer și Krueger (2016) leagă diferența de potrivirea digitală, de scara rețelei și de reglementarea taxiurilor. În New York, densitatea mare ține taxiul aproape.
        </p>
        <p className="text-xs text-muted-foreground">Date din ani diferiți și din puține orașe: rezultate sugestive.</p>
      </div>
    </div>
  );
}

/* 06 · România */

function RegulationLab() {
  const [cost, setCost] = useState(15);
  const [trust, setTrust] = useState(10);
  const base = curves(0, 0, 20);
  const next = curves(trust, -cost, 20);
  const e0 = equilibrium(base);
  const e1 = equilibrium(next);
  const dp = (e1.p / e0.p - 1) * 100;
  const dq = (e1.q / e0.q - 1) * 100;
  const verdict =
    cost === 0 && trust === 0
      ? "Fără reglementare, piața rămâne la echilibrul inițial."
      : dq > 0.5
        ? "Încrederea cântărește mai mult: se fac mai multe curse."
        : dq < -0.5
          ? "Costul de intrare cântărește mai mult: se fac mai puține curse."
          : "Cele două efecte aproape se anulează.";
  const summary = `${verdict} Preț ${signedPct(dp)}, curse ${signedPct(dq)}.`;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      <figure className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 md:p-6 lg:col-span-7">
        <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <span className="text-base font-semibold">Oferta și cererea sub O.U.G. nr. 49/2019</span>
          <Legend />
        </figcaption>
        <SDChart base={base} next={next} title="Efectul reglementării asupra curbelor" summary={summary} maxHeight={300} />
        <div className="border-t border-border pt-4">
          <Readouts
            cols="grid-cols-2"
            items={[
              { label: "Preț", value: `×${fmt2.format(e1.p)}`, unit: `${signedPct(dp)} față de ×1,00` },
              { label: "Curse", value: String(Math.round(e1.q)), unit: `${signedPct(dq)} față de 100` },
            ]}
          />
        </div>
      </figure>

      <div className="flex flex-col gap-6 lg:col-span-5">
        <SliderField label="Costul autorizării pentru șoferi" valueText={cost === 0 ? "zero" : `−${cost} curse`} value={cost} min={0} max={30} step={5} onChange={setCost} />
        <SliderField label="Încrederea pasagerilor" valueText={trust === 0 ? "zero" : `+${trust} curse`} value={trust} min={0} max={30} step={5} onChange={setTrust} />
        <p className="border-l-2 border-foreground pl-4 font-serif text-lg leading-snug" aria-live="polite">
          {verdict}
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Operatori autorizați, copie conformă și ecuson pentru fiecare autoturism: oferta scade, încrederea crește.
        </p>
        <div className="flex flex-col gap-2.5 border-t border-border pt-5">
          <p className="text-sm font-semibold">Ce date ar arăta care forță câștigă</p>
          <ul className="flex flex-wrap gap-2">
            {DATA_NEEDED.map((d) => (
              <li key={d} className="rounded-md border border-border px-2.5 py-1 text-sm">
                {d}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* 07 · Concluzii */

function ConclusionsLab() {
  const total = SOURCE_GROUPS.reduce((s, g) => s + g.items.length, 0);
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <QuizLab />
      </div>
      <div className="flex flex-col gap-3 lg:col-span-5">
        <Disclosure label="Limitele datelor">
          <ol className="flex flex-col gap-2 text-sm leading-relaxed">
            {LIMITS.map((l, i) => (
              <li key={l} className="grid grid-cols-[1.25rem_1fr] gap-2">
                <span className="tabular-nums text-muted-foreground">{i + 1}.</span>
                {l}
              </li>
            ))}
          </ol>
        </Disclosure>
        <Disclosure label={`Bibliografia lucrării · ${total} de surse`}>
          <div className="flex flex-col gap-5">
            {SOURCE_GROUPS.map((g) => (
              <div key={g.title} className="flex flex-col gap-2">
                <p className="text-xs font-semibold text-muted-foreground">{g.title}</p>
                <ul className="flex flex-col gap-2 text-sm leading-relaxed">
                  {g.items.map((s) => (
                    <li key={s.text}>
                      {s.url ? (
                        <a href={s.url} target="_blank" rel="noopener noreferrer" className="link-draw rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid">
                          {s.text}
                          {"\u00A0"}
                          <ExternalLink className="inline size-3.5 align-[-2px] text-muted-foreground" aria-hidden="true" />
                          <span className="sr-only"> (se deschide într-o filă nouă)</span>
                        </a>
                      ) : (
                        s.text
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Disclosure>
      </div>
    </div>
  );
}

export function HomePage() {
  return (
    <div className="flex flex-col">
      <Hero />
      <Section id="model" index="01" kicker="Modelul" title="Ce mută cererea și oferta" lead="Fiecare factor mută o curbă; prețul și numărul de curse se reechilibrează.">
        <ShiftLab />
      </Section>
      <Section id="platforma" index="02" kicker="Platforma" title="Potrivirea pe hartă" lead="Mai mulți șoferi în zonă înseamnă așteptare mai scurtă: efectul de rețea.">
        <MatchingLab />
      </Section>
      <Section id="comanda" index="03" kicker="Comanda" title="O comandă, pas cu pas" lead="O cursă comprimă zece decizii economice în câteva minute.">
        <OrderLab />
      </Section>
      <Section id="date" index="04" kicker="Date" title="Cât au crescut rețelele" lead="Seria Uber crește an de an, dar cifrele celor două companii nu se compară direct.">
        <DataLab />
      </Section>
      <Section id="studii" index="05" kicker="Studii" title="Elasticitatea, pe înțeles" lead="Pe datele UberX, cererea reacționează puțin la preț, iar oferta reacționează la câștig.">
        <ElasticityLab />
      </Section>
      <Section id="capacitate" index="05" kicker="Studii" title="O oră la volan: UberX și taxi">
        <HourLab />
      </Section>
      <Section id="romania" index="06" kicker="România" title="Reglementarea: două forțe opuse" lead="Autorizarea împinge oferta în jos, verificările împing cererea în sus.">
        <RegulationLab />
      </Section>
      <Section id="concluzii" index="07" kicker="Concluzii" title="Verifică ce ai reținut" lead="Șase întrebări din lucrare, cu răspunsul explicat pe loc.">
        <ConclusionsLab />
      </Section>
    </div>
  );
}
