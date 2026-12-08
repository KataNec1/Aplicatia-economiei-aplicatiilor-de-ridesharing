import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Banknote, CarFront, Check, CreditCard, MapPin, RotateCcw, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { LiveStatus } from "@/components/live-status";
import { SliderField } from "@/components/labs/slider-field";
import { CANDIDATES, DESTINATIONS, STEPS } from "@/data/proiect";
import { cn } from "@/lib/utils";

type DriverAnswer = "accept" | "refuz" | "timp" | null;
type Checks = { nume: boolean; pin: boolean; dest: boolean };

const CHECK_ITEMS: { key: keyof Checks; label: string }[] = [
  { key: "nume", label: "Numele șoferului" },
  { key: "pin", label: "PIN-ul cursei" },
  { key: "dest", label: "Destinația" },
];

function Countdown({ seconds }: { seconds: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative size-16 shrink-0">
      <svg viewBox="0 0 64 64" className="size-16 -rotate-90" aria-hidden="true">
        <circle cx="32" cy="32" r={r} fill="none" stroke="var(--muted)" strokeWidth="5" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - seconds / 15)}
          className="transition-[stroke-dashoffset] duration-1000 ease-linear"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-lg font-semibold tabular-nums">{seconds}</span>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border py-2 last:border-0">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="text-right font-medium">{v}</dd>
    </div>
  );
}

export function OrderLab() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(1);
  const [dest, setDest] = useState(DESTINATIONS[0]);
  const [rain, setRain] = useState(true);
  const [declined, setDeclined] = useState(false);
  const [pay, setPay] = useState("card");
  const [seconds, setSeconds] = useState(15);
  const [paused, setPaused] = useState(false);
  const [driver, setDriver] = useState<DriverAnswer>(null);
  const [checks, setChecks] = useState<Checks>({ nume: false, pin: false, dest: false });
  const [tip, setTip] = useState(true);
  const [tau, setTau] = useState(20);
  const [stars, setStars] = useState(0);
  const [said, setSaid] = useState("");
  const [log, setLog] = useState<Record<number, string>>({});
  const note = (n: number, text: string) => setLog((l) => ({ ...l, [n]: text }));
  const screenRef = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  const price = rain ? "×1,29" : "×1,00";
  const info = STEPS[step - 1];
  const allChecked = checks.nume && checks.pin && checks.dest;
  const secondDriver = driver === "refuz" || driver === "timp";

  const go = (n: number) => {
    moved.current = true;
    setStep(n);
    setDeclined(false);
    if (n === 5) {
      setSeconds(15);
      setPaused(false);
      setDriver(null);
    }
    setSaid(`Pasul ${n} din 10: ${STEPS[n - 1].title}.`);
  };

  const reset = () => {
    setDest(DESTINATIONS[0]);
    setRain(true);
    setPay("card");
    setDriver(null);
    setChecks({ nume: false, pin: false, dest: false });
    setTip(true);
    setTau(20);
    setStars(0);
    setLog({});
    go(1);
  };

  // După fiecare pas, focusul trece pe ecranul telefonului, nu se pierde pe pagină.
  useEffect(() => {
    if (moved.current) screenRef.current?.focus({ preventScroll: true });
  }, [step]);

  // Cele 15 secunde pentru decizia șoferului.
  useEffect(() => {
    if (step !== 5 || driver !== null || paused) return;
    if (seconds <= 0) {
      setDriver("timp");
      setLog((l) => ({ ...l, 5: "15 secunde fără răspuns: cererea a trecut la alt șofer" }));
      return;
    }
    const t = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [step, driver, paused, seconds]);

  let screen: ReactNode;
  switch (step) {
    case 1:
      screen = (
        <>
          <h4 id="ecran-titlu" className="text-lg font-semibold">
            Unde mergi?
          </h4>
          <div className="flex flex-col gap-2">
            {DESTINATIONS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setDest(d);
                  note(1, `Destinația: ${d}`);
                  go(2);
                }}
                className="lift flex min-h-12 items-center gap-3 rounded-xl border border-border px-4 text-left text-sm font-medium outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid"
              >
                <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
                {d}
              </button>
            ))}
          </div>
        </>
      );
      break;
    case 2:
      screen = (
        <>
          <div className="flex flex-col gap-1">
            <h4 id="ecran-titlu" className="text-lg font-semibold">
              Prețul anticipat
            </h4>
            <p className="text-sm text-muted-foreground">Spre {dest}</p>
          </div>
          <ul className="flex flex-wrap gap-1.5" aria-label="Ce intră în preț">
            {["distanța", "durata", "traficul", "cererea din zonă"].map((c) => (
              <li key={c} className="rounded-full border border-border px-2.5 py-1 text-xs">
                {c}
              </li>
            ))}
          </ul>
          <div className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-border px-4">
            <Label htmlFor="comanda-ploaie">Plouă în zonă</Label>
            <Switch id="comanda-ploaie" checked={rain} onCheckedChange={setRain} />
          </div>
          <div className="rounded-xl bg-muted p-4">
            <p className="text-xs text-muted-foreground">Preț estimat</p>
            <p className="text-3xl font-semibold tabular-nums">{price}</p>
            <p className="text-xs text-muted-foreground">față de tariful obișnuit{rain ? " · preț dinamic" : ""}</p>
          </div>
          {declined ? (
            <div className="mt-auto flex flex-col gap-3">
              <p className="rounded-xl border border-border p-3 text-sm leading-snug">
                Ai renunțat. La prețul mai mare, unii pasageri renunță: cantitatea cerută scade, exact ce urmărește prețul dinamic.
              </p>
              <Button className="min-h-11" variant="outline" onClick={() => setDeclined(false)}>
                Revino la ofertă
              </Button>
            </div>
          ) : (
            <div className="mt-auto grid grid-cols-2 gap-2">
              <Button
                className="min-h-11"
                onClick={() => {
                  note(2, `Ai acceptat prețul ${price}`);
                  go(3);
                }}
              >
                Comandă
              </Button>
              <Button
                className="min-h-11"
                variant="outline"
                onClick={() => {
                  note(2, `Ai renunțat la prețul ${price}`);
                  setDeclined(true);
                }}
              >
                Renunț
              </Button>
            </div>
          )}
        </>
      );
      break;
    case 3:
      screen = (
        <>
          <h4 id="ecran-titlu" className="text-lg font-semibold">
            Confirmă comanda
          </h4>
          <dl className="text-sm">
            <Row k="Destinația" v={dest} />
            <Row k="Preț" v={`${price} tarif`} />
          </dl>
          <RadioGroup value={pay} onValueChange={setPay} aria-label="Metoda de plată" className="gap-2">
            {[
              { value: "card", label: "Card", Icon: CreditCard },
              { value: "numerar", label: "Numerar", Icon: Banknote },
            ].map(({ value, label, Icon }) => (
              <label key={value} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-border px-4 text-sm font-medium hover:bg-muted">
                <RadioGroupItem value={value} />
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </label>
            ))}
          </RadioGroup>
          <Button
            className="mt-auto min-h-11"
            onClick={() => {
              note(3, `Plată: ${pay === "card" ? "card" : "numerar"}`);
              go(4);
            }}
          >
            Confirmă comanda
          </Button>
        </>
      );
      break;
    case 4:
      screen = (
        <>
          <h4 id="ecran-titlu" className="text-lg font-semibold">
            Căutăm un șofer
          </h4>
          <ul className="flex flex-col gap-2">
            {CANDIDATES.map((c) => (
              <li
                key={c.id}
                className={cn(
                  "flex items-center gap-3 rounded-xl border p-3",
                  c.chosen ? "border-primary ring-1 ring-primary" : "border-border",
                )}
              >
                <CarFront className="size-5 shrink-0" aria-hidden="true" />
                <div className="flex min-w-0 flex-col">
                  <span className="text-sm font-medium">{c.title}</span>
                  <span className="text-xs text-muted-foreground">{c.detail}</span>
                </div>
                {c.chosen && <span className="ml-auto text-xs font-semibold text-primary">Ales</span>}
              </li>
            ))}
          </ul>
          <Button
            className="mt-auto min-h-11"
            onClick={() => {
              note(4, "Ales: șoferul care ajunge cel mai repede");
              go(5);
            }}
          >
            Trimite oferta șoferului
          </Button>
        </>
      );
      break;
    case 5:
      screen = (
        <>
          <h4 id="ecran-titlu" className="text-lg font-semibold">
            Cursă nouă pentru tine
          </h4>
          <div className="flex items-center gap-4">
            <Countdown seconds={seconds} />
            <dl className="min-w-0 flex-1 text-sm">
              <Row k="Spre" v={dest} />
              <Row k="Preț" v={`${price} tarif`} />
            </dl>
          </div>
          {driver === null ? (
            <div className="mt-auto flex flex-col gap-2">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  className="min-h-11"
                  onClick={() => {
                    setDriver("accept");
                    note(5, `Șoferul a acceptat după ${15 - seconds} s`);
                    go(6);
                  }}
                >
                  Accept
                </Button>
                <Button
                  className="min-h-11"
                  variant="outline"
                  onClick={() => {
                    setDriver("refuz");
                    note(5, "Primul șofer a refuzat: cererea a trecut la alt șofer");
                  }}
                >
                  Refuz
                </Button>
              </div>
              <Button variant="ghost" className="min-h-11" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
                {paused ? "Pornește din nou cronometrul" : "Oprește cronometrul"}
              </Button>
            </div>
          ) : (
            <div className="mt-auto flex flex-col gap-3">
              <p className="rounded-xl border border-border p-3 text-sm leading-snug">
                {driver === "timp" ? "Au trecut 15 secunde fără răspuns." : "Ai refuzat cursa."} Solicitarea merge la alt șofer, iar pasagerul așteaptă mai mult.
              </p>
              <Button className="min-h-11" onClick={() => go(6)}>
                Continuă ca pasager
              </Button>
            </div>
          )}
        </>
      );
      break;
    case 6:
      screen = (
        <>
          <h4 id="ecran-titlu" className="text-lg font-semibold">
            {secondDriver ? "Al doilea șofer vine spre tine" : "Șoferul vine spre tine"}
          </h4>
          <div className="relative h-24 overflow-hidden rounded-xl bg-muted" aria-hidden="true">
            <div className="absolute top-1/2 right-10 left-6 h-0.5 -translate-y-1/2 border-t-2 border-dashed border-muted-foreground" />
            <MapPin className="absolute top-1/2 right-4 size-6 -translate-y-1/2 text-primary" />
            <motion.div
              key={`${step}-${secondDriver}`}
              className="absolute top-1/2 left-3 flex size-8 -translate-y-1/2 items-center justify-center rounded-md bg-supply text-background"
              initial={reduce ? false : { x: 0 }}
              animate={{ x: secondDriver ? 120 : 170 }}
              transition={{ duration: reduce ? 0 : 2.4, ease: "easeInOut" }}
            >
              <CarFront className="size-4" />
            </motion.div>
          </div>
          <p className="text-sm leading-snug text-muted-foreground">
            Timpul estimat de sosire se actualizează pe drum{secondDriver ? "; refuzul l-a prelungit." : "."}
          </p>
          <Button className="mt-auto min-h-11" onClick={() => go(7)}>
            Șoferul a ajuns
          </Button>
        </>
      );
      break;
    case 7:
      screen = (
        <>
          <h4 id="ecran-titlu" className="text-lg font-semibold">
            Înainte să pornești, verifică
          </h4>
          <div className="flex flex-col gap-2">
            {CHECK_ITEMS.map(({ key, label }) => (
              <label key={key} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-border px-4 text-sm font-medium hover:bg-muted">
                <Checkbox checked={checks[key]} onCheckedChange={(v) => setChecks((c) => ({ ...c, [key]: v === true }))} />
                {label}
              </label>
            ))}
          </div>
          <div className="mt-auto flex flex-col gap-2">
            {!allChecked && (
              <p id="verificari-lipsa" className="text-xs text-muted-foreground">
                Bifează toate cele trei verificări.
              </p>
            )}
            <Button className="min-h-11" disabled={!allChecked} aria-describedby={allChecked ? undefined : "verificari-lipsa"} onClick={() => {
                note(7, "Nume, PIN și destinație verificate");
                go(8);
              }}
            >
              Pornește cursa
            </Button>
          </div>
        </>
      );
      break;
    case 8:
      screen = (
        <>
          <h4 id="ecran-titlu" className="text-lg font-semibold">
            Ai ajuns: {dest}
          </h4>
          <div className="flex items-center gap-3 rounded-xl border border-border p-3">
            {pay === "card" ? <CreditCard className="size-5 shrink-0" aria-hidden="true" /> : <Banknote className="size-5 shrink-0" aria-hidden="true" />}
            <p className="text-sm font-medium">{pay === "card" ? "Plata cu cardul pornește automat." : "Plătești numerar, direct șoferului."}</p>
          </div>
          <div className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-border px-4">
            <Label htmlFor="comanda-bacsis">Adaugă bacșiș</Label>
            <Switch id="comanda-bacsis" checked={tip} onCheckedChange={setTip} />
          </div>
          <Button
            className="mt-auto min-h-11"
            onClick={() => {
              note(8, tip ? "Plată încheiată, cu bacșiș" : "Plată încheiată, fără bacșiș");
              go(9);
            }}
          >
            Încheie plata
          </Button>
        </>
      );
      break;
    case 9:
      screen = (
        <>
          <h4 id="ecran-titlu" className="text-lg font-semibold">
            Unde merg banii
          </h4>
          <SliderField label="Comision Bolt" valueText={`${tau}%`} value={tau} min={15} max={20} step={1} onChange={setTau} />
          <div className="flex flex-col gap-1.5">
            <p className="text-xs font-medium text-muted-foreground">Tariful cursei</p>
            <div className="flex h-9 overflow-hidden rounded-lg text-xs font-semibold tabular-nums">
              <div className="flex items-center bg-supply px-2.5 text-background" style={{ width: `${100 - tau}%` }}>
                Șofer {100 - tau}%
              </div>
              <div className="flex flex-1 items-center justify-end bg-foreground px-2.5 text-background">{tau}%</div>
            </div>
          </div>
          {tip && (
            <div className="flex flex-col gap-1.5">
              <p className="text-xs font-medium text-muted-foreground">Bacșișul</p>
              <div className="flex h-9 items-center rounded-lg bg-supply px-2.5 text-xs font-semibold text-background">Șofer 100%</div>
            </div>
          )}
          <Button
            className="mt-auto min-h-11"
            onClick={() => {
              note(9, `Comision ${tau}%: șoferului ${100 - tau}% din tarif${tip ? " și tot bacșișul" : ""}`);
              go(10);
            }}
          >
            Evaluează cursa
          </Button>
        </>
      );
      break;
    default:
      screen = (
        <>
          <h4 id="ecran-titlu" className="text-lg font-semibold">
            Cum a fost cursa?
          </h4>
          <div role="group" aria-label="Nota pentru cursă" className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={stars === n}
                aria-label={n === 1 ? "1 stea" : `${n} stele`}
                onClick={() => {
                  setStars(n);
                  note(10, `Nota: ${n} din 5`);
                }}
                className="flex size-11 items-center justify-center rounded-lg outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid"
              >
                <Star className={cn("size-7", n <= stars ? "fill-primary text-primary" : "text-muted-foreground")} aria-hidden="true" />
              </button>
            ))}
          </div>
          {stars > 0 && (
            <p className="rounded-xl bg-muted p-3 text-sm leading-snug">
              Nota {stars} din 5 devine semnal de reputație pentru următoarele curse.
            </p>
          )}
          <Button className="mt-auto min-h-11" variant="outline" onClick={reset}>
            <RotateCcw aria-hidden="true" />
            Comandă din nou
          </Button>
        </>
      );
  }

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
      <div className="flex justify-center lg:col-span-5">
        <div className="w-full max-w-[340px] rounded-[2.25rem] bg-foreground p-2.5 shadow-xl">
          <div
            ref={screenRef}
            tabIndex={-1}
            role="region"
            aria-labelledby="ecran-titlu"
            className="flex h-[540px] flex-col overflow-hidden rounded-[1.75rem] bg-background outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid"
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-3 text-xs">
              <span className="font-semibold">{step === 5 ? "Aplicația șoferului" : "Aplicația pasagerului"}</span>
              <span className="text-muted-foreground tabular-nums">Pasul {step}/10</span>
            </div>
            <div key={step} className="flex flex-1 animate-in flex-col gap-4 overflow-y-auto p-5 duration-300 fade-in-0">
              {screen}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6 lg:col-span-7">
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">
            Pasul {step} din 10 · {info.title}
          </p>
          <p className="max-w-xl font-serif text-[1.6rem] leading-snug">{info.short}</p>
          {info.param && (
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-2xl font-semibold tabular-nums">{info.param.value}</span>
              <span className="text-sm text-muted-foreground">
                {info.param.label}
                {info.source ? ` · ${info.source}` : ""}
              </span>
            </p>
          )}
        </div>
        <ol className="grid grid-cols-5 gap-2">
          {STEPS.map((s) => (
            <li key={s.n}>
              <button
                type="button"
                onClick={() => go(s.n)}
                aria-current={s.n === step ? "step" : undefined}
                aria-label={`Pasul ${s.n}: ${s.title}`}
                className={cn(
                  "lift flex h-full min-h-11 w-full flex-col items-center justify-center gap-1 rounded-lg border px-2 py-2 text-left outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid sm:min-h-16 sm:items-start sm:justify-start sm:px-3",
                  s.n === step ? "border-primary ring-1 ring-primary" : "border-border hover:bg-muted",
                )}
              >
                <span className="flex items-center gap-1.5 text-xs font-semibold tabular-nums">
                  {s.n < step ? <Check className="size-3.5" aria-hidden="true" /> : null}
                  {s.n}
                </span>
                <span className="hidden text-xs leading-tight sm:block">{s.title}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold">Deciziile tale</p>
          {Object.keys(log).length === 0 ? (
            <p className="text-sm text-muted-foreground">Încă nicio decizie.</p>
          ) : (
            <ol className="flex flex-col">
              {Object.entries(log)
                .sort(([a], [b]) => Number(a) - Number(b))
                .map(([n, text]) => (
                  <li key={n} className="grid grid-cols-[1.75rem_1fr] gap-2 border-b border-border py-2 text-sm last:border-0">
                    <span className="tabular-nums text-muted-foreground">{n}</span>
                    {text}
                  </li>
                ))}
            </ol>
          )}
        </div>
        <LiveStatus>{said}</LiveStatus>
      </div>
    </div>
  );
}
