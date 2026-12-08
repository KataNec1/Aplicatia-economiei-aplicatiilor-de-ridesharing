import { MODEL } from "@/data/proiect";

/** Curbele modelului: cererea Qd = a − bP, oferta Qs = c + d·P (d include deja 1 − τ). */
export type Curves = { a: number; c: number; d: number };

export const QMAX = 240;
export const PMAX = 2.4;

export function curves(demandShift = 0, supplyShift = 0, tauPct = 20): Curves {
  return { a: MODEL.A + demandShift, c: MODEL.C + supplyShift, d: MODEL.D * (1 - tauPct / 100) };
}

export function equilibrium(k: Curves) {
  const p = (k.a - k.c) / (MODEL.B + k.d);
  return { p, q: k.c + k.d * p };
}

export const demandAt = (k: Curves, p: number) => k.a - MODEL.B * p;
export const supplyAt = (k: Curves, p: number) => k.c + k.d * p;

export const fmt1 = new Intl.NumberFormat("ro-RO", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const fmt2 = new Intl.NumberFormat("ro-RO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fmt3 = new Intl.NumberFormat("ro-RO", { minimumFractionDigits: 3, maximumFractionDigits: 3 });

/** Acordul numeralului: „114 curse”, „100 de curse”. */
export function count(n: number, noun: string) {
  const r = n % 100;
  return n < 20 || (r >= 1 && r <= 19) ? `${n} ${noun}` : `${n} de ${noun}`;
}

/** Variație procentuală cu semn tipografic: „+12,0%”, „−5,5%”. */
export function signedPct(value: number) {
  const rounded = Math.round(value * 10) / 10;
  if (rounded === 0) return "0%";
  return `${rounded > 0 ? "+" : "−"}${fmt1.format(Math.abs(rounded))}%`;
}

export const EASE = [0.22, 1, 0.36, 1] as const;
