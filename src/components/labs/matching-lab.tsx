import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SliderField } from "@/components/labs/slider-field";
import { useWidth } from "@/hooks/use-width";
import { count, fmt1 } from "@/lib/econ";

const COLS = 12;
const ROWS = 6;
const MAX_RIDERS = 6;
const MAX_DRIVERS = 14;

type Pt = { x: number; y: number };
type Mode = "rand" | "loturi";
type Assignment = (number | null)[];

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCity(seed: number) {
  const rand = mulberry32(seed);
  const used = new Set<string>();
  const pick = (): Pt => {
    for (;;) {
      const p = { x: Math.floor(rand() * (COLS + 1)), y: Math.floor(rand() * (ROWS + 1)) };
      const key = `${p.x},${p.y}`;
      if (!used.has(key)) {
        used.add(key);
        return p;
      }
    }
  };
  return {
    riders: Array.from({ length: MAX_RIDERS }, pick),
    drivers: Array.from({ length: MAX_DRIVERS }, pick),
  };
}

/** Distanța pe străzi, în cvartale. */
const blocks = (a: Pt, b: Pt) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

/** Pe rând: fiecare cerere, în ordinea sosirii, ia cea mai apropiată mașină liberă. */
function nearestFirst(riders: Pt[], drivers: Pt[]): Assignment {
  const free = new Set(drivers.map((_, i) => i));
  return riders.map((r) => {
    let best = -1;
    let bestD = Infinity;
    for (const i of free) {
      const d = blocks(r, drivers[i]);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    if (best < 0) return null;
    free.delete(best);
    return best;
  });
}

/** Pe loturi: toate cererile odată, cu suma minimă a distanțelor (programare dinamică pe măști). */
function batchOptimal(riders: Pt[], drivers: Pt[]): Assignment {
  const n = drivers.length;
  const m = Math.min(riders.length, n);
  const memo = Array.from({ length: m + 1 }, () => new Float64Array(1 << n).fill(-1));
  const solve = (i: number, mask: number): number => {
    if (i === m) return 0;
    const cached = memo[i][mask];
    if (cached >= 0) return cached;
    let best = Infinity;
    for (let j = 0; j < n; j++) {
      if (mask & (1 << j)) continue;
      best = Math.min(best, blocks(riders[i], drivers[j]) + solve(i + 1, mask | (1 << j)));
    }
    memo[i][mask] = best;
    return best;
  };
  const out: Assignment = riders.map(() => null);
  let mask = 0;
  for (let i = 0; i < m; i++) {
    const target = solve(i, mask);
    for (let j = 0; j < n; j++) {
      if (mask & (1 << j)) continue;
      if (Math.abs(blocks(riders[i], drivers[j]) + solve(i + 1, mask | (1 << j)) - target) < 1e-9) {
        out[i] = j;
        mask |= 1 << j;
        break;
      }
    }
  }
  return out;
}

function stats(waits: (number | null)[]) {
  const done = waits.filter((v): v is number => v !== null);
  return {
    matched: done.length,
    avg: done.length ? done.reduce((s, v) => s + v, 0) / done.length : 0,
    max: done.length ? Math.max(...done) : 0,
  };
}

export function MatchingLab() {
  const reduce = useReducedMotion();
  const [seed, setSeed] = useState(14);
  const [drivers, setDrivers] = useState(6);
  const [riders, setRiders] = useState(5);
  const [mode, setMode] = useState<Mode>("loturi");
  const [ref, w] = useWidth<HTMLDivElement>();

  const sim = useMemo(() => {
    const city = makeCity(seed);
    const rs = city.riders.slice(0, riders);
    const ds = city.drivers.slice(0, drivers);
    const g = nearestFirst(rs, ds);
    const b = batchOptimal(rs, ds);
    const waitsOf = (a: Assignment) => a.map((j, i) => (j === null ? null : blocks(rs[i], ds[j])));
    return { rs, ds, g, b, wg: waitsOf(g), wb: waitsOf(b) };
  }, [seed, drivers, riders]);

  const assign = mode === "rand" ? sim.g : sim.b;
  const waits = mode === "rand" ? sim.wg : sim.wb;
  const cur = stats(waits);
  const sg = stats(sim.wg);
  const sb = stats(sim.wb);
  const unmet = riders - cur.matched;
  const idle = drivers - cur.matched;
  const worse = sim.wb.findIndex((v, i) => v !== null && sim.wg[i] !== null && v > (sim.wg[i] as number));

  let insight: string;
  if (unmet > 0) {
    insight = `${count(drivers, "mașini")} pentru ${count(riders, "cereri")}: ${count(unmet, "comenzi")} rămân neacoperite. Așa arată o piață subțire.`;
  } else if (sb.avg < sg.avg - 1e-9) {
    insight =
      mode === "loturi"
        ? `Pe loturi, așteptarea medie scade de la ${fmt1.format(sg.avg)} la ${fmt1.format(sb.avg)} cvartale` +
          (worse >= 0
            ? `, dar pasagerul ${worse + 1} așteaptă mai mult (${sim.wg[worse]} → ${sim.wb[worse]}). Sistemul optimizează media grupului, nu fiecare comandă.`
            : ".")
        : `Pe rând, fiecare cerere ia cea mai apropiată mașină liberă. Pe loturi, media ar scădea la ${fmt1.format(sb.avg)} cvartale.`;
  } else {
    insight = `Aici ambele metode dau aceeași așteptare medie: ${fmt1.format(sg.avg)} cvartale.`;
  }

  const pad = 18;
  const cell = w > 0 ? (w - pad * 2) / COLS : 0;
  const h = Math.round(cell * ROWS + pad * 2);
  const X = (gx: number) => pad + gx * cell;
  const Y = (gy: number) => pad + gy * cell;
  const runKey = `${mode}-${seed}-${drivers}-${riders}`;

  const readouts = [
    { label: "Așteptare medie", value: `${fmt1.format(cur.avg)}`, unit: "cvartale" },
    { label: "Cea mai lungă", value: String(cur.max), unit: cur.max === 1 ? "cvartal" : "cvartale" },
    { label: "Neacoperite", value: String(unmet), unit: "comenzi" },
    { label: "Fără comandă", value: String(idle), unit: "șoferi" },
  ];

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      <figure className="flex flex-col gap-4 lg:col-span-7">
        <figcaption className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <span className="text-base font-semibold">Un cartier, câteva cereri în același minut</span>
          <Button variant="outline" className="min-h-11" onClick={() => setSeed((v) => v + 1)}>
            <RefreshCw aria-hidden="true" />
            Alt cartier
          </Button>
        </figcaption>
        <div ref={ref} className="w-full rounded-xl border border-border bg-card" style={{ height: h || 300 }}>
          {w > 0 && (
            <svg width={w} height={h} role="img" aria-label={`Harta cartierului. ${insight}`} className="sd-svg block">
              {Array.from({ length: COLS * ROWS }, (_, k) => {
                const bx = k % COLS;
                const by = Math.floor(k / COLS);
                return <rect key={k} x={X(bx) + 4} y={Y(by) + 4} width={cell - 8} height={cell - 8} rx={4} fill="var(--muted)" />;
              })}
              {sim.rs.map((r, i) => {
                const j = assign[i];
                if (j === null) return null;
                const d = sim.ds[j];
                return (
                  <motion.path
                    key={`${runKey}-${i}`}
                    d={`M ${X(d.x)} ${Y(d.y)} L ${X(r.x)} ${Y(r.y)}`}
                    fill="none"
                    stroke="var(--foreground)"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    initial={reduce ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.6, delay: reduce ? 0 : i * 0.08, ease: "easeOut" }}
                    data-ink
                  />
                );
              })}
              {sim.ds.map((d, j) => {
                const busy = assign.includes(j);
                return (
                  <rect
                    key={`d${j}`}
                    x={X(d.x) - 8}
                    y={Y(d.y) - 8}
                    width={16}
                    height={16}
                    rx={4}
                    fill={busy ? "var(--supply)" : "var(--card)"}
                    stroke="var(--supply)"
                    strokeWidth={2.5}
                    data-ink
                  />
                );
              })}
              {sim.rs.map((r, i) => (
                <g key={`r${i}`}>
                  {assign[i] === null && (
                    <circle cx={X(r.x)} cy={Y(r.y)} r={17} fill="none" stroke="var(--foreground)" strokeWidth={1.5} strokeDasharray="3 3" data-ink />
                  )}
                  <circle cx={X(r.x)} cy={Y(r.y)} r={11} fill="var(--primary)" data-dot />
                  <text x={X(r.x)} y={Y(r.y) + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--primary-foreground)">
                    {i + 1}
                  </text>
                </g>
              ))}
            </svg>
          )}
        </div>
        <p className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-3 rounded-full bg-primary" aria-hidden="true" />
            Pasager
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-3 rounded-[3px] bg-supply" aria-hidden="true" />
            Șofer cu comandă
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-3 rounded-[3px] border-2 border-supply" aria-hidden="true" />
            Șofer liber
          </span>
          <span>Așteptarea se măsoară în cvartale, pe străzi.</span>
        </p>
        <Table aria-label="Așteptarea fiecărui pasager, în cvartale" className="text-sm">
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Pasager</TableHead>
              {sim.rs.map((_, i) => (
                <TableHead key={i} scope="col" className="text-right tabular-nums">
                  {i + 1}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {[
              { label: "Pe rând", ws: sim.wg, active: mode === "rand" },
              { label: "Pe loturi", ws: sim.wb, active: mode === "loturi" },
            ].map((row) => (
              <TableRow key={row.label}>
                <TableHead scope="row" className={row.active ? "font-semibold" : "font-normal"}>
                  {row.label}
                </TableHead>
                {row.ws.map((v, i) => (
                  <TableCell key={i} className={`text-right tabular-nums ${row.active ? "font-semibold" : ""}`}>
                    {v === null ? "—" : v}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </figure>

      <div className="flex flex-col gap-6 lg:col-span-5">
        <div className="flex flex-col gap-2">
          <span id="mod-potrivire" className="text-sm font-medium">
            Modul de potrivire
          </span>
          <ToggleGroup
            type="single"
            variant="outline"
            value={mode}
            onValueChange={(v) => v && setMode(v as Mode)}
            aria-labelledby="mod-potrivire"
            className="w-full"
          >
            <ToggleGroupItem value="rand" className="min-h-11 flex-1">
              Pe rând
            </ToggleGroupItem>
            <ToggleGroupItem value="loturi" className="min-h-11 flex-1">
              Pe loturi
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
        <SliderField label="Șoferi disponibili" valueText={String(drivers)} value={drivers} min={3} max={MAX_DRIVERS} step={1} onChange={setDrivers} />
        <SliderField label="Cereri în același minut" valueText={String(riders)} value={riders} min={3} max={MAX_RIDERS} step={1} onChange={setRiders} />
        <dl className="grid grid-cols-2 gap-x-4 gap-y-4 border-t border-border pt-5 sm:grid-cols-4 lg:grid-cols-4">
          {readouts.map((r) => (
            <div key={r.label} className="flex flex-col gap-0.5">
              <dt className="text-xs font-medium text-muted-foreground">{r.label}</dt>
              <dd className="text-2xl font-semibold tabular-nums">{r.value}</dd>
              <dd className="text-xs text-muted-foreground">{r.unit}</dd>
            </div>
          ))}
        </dl>
        <p className="text-sm leading-relaxed" aria-live="polite">
          {insight}
        </p>
      </div>
    </div>
  );
}
