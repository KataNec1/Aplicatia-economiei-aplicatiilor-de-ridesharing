import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";
import { MODEL } from "@/data/proiect";
import { useWidth } from "@/hooks/use-width";
import { EASE, PMAX, QMAX, count, demandAt, equilibrium, fmt1, fmt2, supplyAt, type Curves } from "@/lib/econ";

/**
 * Graficul cererii și ofertei. `base` sunt curbele inițiale; `next`, cele după un șoc.
 * Cu `fixedPrice`, prețul rămâne la echilibrul inițial și graficul arată deficitul.
 */
export function SDChart({
  base,
  next,
  fixedPrice = false,
  title,
  summary,
  maxHeight = 330,
}: {
  base: Curves;
  next?: Curves;
  fixedPrice?: boolean;
  title: string;
  summary: string;
  maxHeight?: number;
}) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const reduce = useReducedMotion();
  const uid = useId();
  const markerId = `sageata-${uid.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const h = Math.round(Math.min(maxHeight, Math.max(240, w * 0.56)));
  const [L, R, T, B] = [48, 22, 30, 42];
  const x = (q: number) => L + (q / QMAX) * (w - L - R);
  const y = (p: number) => T + (1 - p / PMAX) * (h - T - B);
  const tr = { duration: reduce ? 0 : 0.6, ease: EASE };

  const k1 = next ?? base;
  const dMoved = Math.abs(k1.a - base.a) > 1e-6;
  const sMoved = Math.abs(k1.c - base.c) > 1e-6 || Math.abs(k1.d - base.d) > 1e-6;
  const moved = dMoved || sMoved;
  const e0 = equilibrium(base);
  const e1 = equilibrium(k1);
  const showE1 = moved && !fixedPrice;
  const gap = fixedPrice && moved ? demandAt(k1, e0.p) - supplyAt(k1, e0.p) : 0;
  const gapCount = Math.round(gap);
  // Cu două echilibre, eticheta celui de jos coboară sub punct, ca să nu se suprapună.
  const e0Below = showE1 && e1.p >= e0.p;
  const pActive = showE1 ? e1.p : e0.p;
  const qActive = showE1 ? e1.q : e0.q;

  const dLine = (k: Curves) => ({ x1: x(k.a - MODEL.B * PMAX), y1: y(PMAX), x2: x(k.a), y2: y(0) });
  const sLine = (k: Curves) => ({ x1: x(k.c), y1: y(0), x2: x(k.c + k.d * PMAX), y2: y(PMAX) });
  const onD = (k: Curves) => ({ x: x(demandAt(k, 0.32)), y: y(0.32) });
  const sTop = (k: Curves) => ({ x: x(k.c + k.d * PMAX), y: y(PMAX) + 5 });
  const dRight = k1.a >= base.a;
  const sRight = k1.c + k1.d * PMAX >= base.c + base.d * PMAX;
  const muted = "var(--muted-foreground)";

  const arrow = (from: number, to: number, p: number) => {
    const x1 = x(from);
    const x2 = x(to);
    if (Math.abs(x2 - x1) < 16) return null;
    const dir = Math.sign(x2 - x1);
    return { x1: x1 + dir * 5, x2: x2 - dir * 5, y: y(p) };
  };
  const dArrow = dMoved ? arrow(demandAt(base, 1.95), demandAt(k1, 1.95), 1.95) : null;
  const sArrow = sMoved ? arrow(supplyAt(base, 0.55), supplyAt(k1, 0.55), 0.55) : null;
  const gapRight = x(demandAt(k1, e0.p));
  const gapLabelX = Math.min(gapRight + 10, w - 96);

  return (
    <div ref={ref} className="w-full" style={{ height: h }}>
      {w > 0 && (
        <svg width={w} height={h} role="img" aria-labelledby={`${uid}-t ${uid}-d`} className="sd-svg block">
          <title id={`${uid}-t`}>{title}</title>
          <desc id={`${uid}-d`}>{summary}</desc>
          <defs>
            <marker id={markerId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill={muted} data-dot />
            </marker>
          </defs>

          {[0.5, 1, 1.5, 2].map((p) => (
            <g key={p}>
              <line x1={x(0)} x2={x(QMAX)} y1={y(p)} y2={y(p)} stroke="var(--border)" />
              <text x={x(0) - 8} y={y(p) + 4} textAnchor="end" fontSize={12} fill={muted}>
                ×{Number.isInteger(p) ? p : fmt1.format(p)}
              </text>
            </g>
          ))}
          {[50, 100, 150, 200].map((q) => (
            <text key={q} x={x(q)} y={y(0) + 18} textAnchor="middle" fontSize={12} fill={muted}>
              {q}
            </text>
          ))}
          <line x1={x(0)} x2={x(QMAX)} y1={y(0)} y2={y(0)} stroke={muted} data-ink />
          <line x1={x(0)} x2={x(0)} y1={y(0)} y2={y(PMAX)} stroke={muted} data-ink />
          <text x={x(0)} y={T - 14} fontSize={12} fill={muted}>
            Preț (× tarif obișnuit)
          </text>
          <text x={x(QMAX)} y={h - 4} textAnchor="end" fontSize={12} fill={muted}>
            Curse (indice)
          </text>

          {/* ghidaje spre echilibrul activ */}
          <motion.line initial={false} animate={{ x1: x(0), x2: x(qActive), y1: y(pActive), y2: y(pActive) }} transition={tr} stroke={muted} strokeDasharray="2 4" data-ink />
          <motion.line initial={false} animate={{ x1: x(qActive), x2: x(qActive), y1: y(pActive), y2: y(0) }} transition={tr} stroke={muted} strokeDasharray="2 4" data-ink />
          <motion.g initial={false} animate={{ x: x(0) + 8, y: y(pActive) - 7 }} transition={tr}>
            <text fontSize={12} fontWeight={600} fill="var(--foreground)">
              ×{fmt2.format(pActive)}
            </text>
          </motion.g>

          {/* oferta inițială și după șoc */}
          <motion.line initial={false} animate={{ ...sLine(base), opacity: sMoved ? 0.55 : 1 }} transition={tr} stroke="var(--supply)" strokeWidth={2.5} strokeDasharray={sMoved ? "6 6" : undefined} strokeLinecap="round" data-ink />
          <text x={sTop(base).x + (sMoved && sRight ? -8 : 8)} y={sTop(base).y} textAnchor={sMoved && sRight ? "end" : "start"} fontSize={13} fontWeight={700} fill="var(--supply)">
            S
          </text>
          {sMoved && (
            <>
              <motion.line initial={{ ...sLine(base), opacity: 0 }} animate={{ ...sLine(k1), opacity: 1 }} transition={tr} stroke="var(--supply)" strokeWidth={2.5} strokeLinecap="round" data-ink />
              <motion.g initial={{ opacity: 0, x: sTop(base).x, y: sTop(base).y }} animate={{ opacity: 1, x: sTop(k1).x + (sRight ? 8 : -8), y: sTop(k1).y }} transition={tr}>
                <text textAnchor={sRight ? "start" : "end"} fontSize={13} fontWeight={700} fill="var(--supply)">
                  S′
                </text>
              </motion.g>
            </>
          )}

          {/* cererea inițială și după șoc */}
          <motion.line initial={false} animate={{ ...dLine(base), opacity: dMoved ? 0.55 : 1 }} transition={tr} stroke="var(--primary)" strokeWidth={2.5} strokeDasharray={dMoved ? "6 6" : undefined} strokeLinecap="round" data-ink />
          <text x={onD(base).x + (dMoved && !dRight ? 8 : -8)} y={onD(base).y} textAnchor={dMoved && !dRight ? "start" : "end"} fontSize={13} fontWeight={700} fill="var(--primary)">
            D
          </text>
          {dMoved && (
            <>
              <motion.line initial={{ ...dLine(base), opacity: 0 }} animate={{ ...dLine(k1), opacity: 1 }} transition={tr} stroke="var(--primary)" strokeWidth={2.5} strokeLinecap="round" data-ink />
              <motion.g initial={{ opacity: 0, x: onD(base).x, y: onD(base).y }} animate={{ opacity: 1, x: onD(k1).x + (dRight ? 8 : -8), y: onD(k1).y }} transition={tr}>
                <text textAnchor={dRight ? "start" : "end"} fontSize={13} fontWeight={700} fill="var(--primary)">
                  D′
                </text>
              </motion.g>
            </>
          )}

          {/* săgețile deplasării */}
          {[dArrow, sArrow].map((a, i) =>
            a ? (
              <line key={i} x1={a.x1} x2={a.x2} y1={a.y} y2={a.y} stroke={muted} strokeWidth={1.5} markerEnd={`url(#${markerId})`} data-ink />
            ) : null,
          )}

          {/* deficitul la prețul vechi */}
          {fixedPrice && gapCount > 0 && (
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={tr}>
              <line x1={x(supplyAt(k1, e0.p))} x2={gapRight} y1={y(e0.p)} y2={y(e0.p)} stroke="var(--foreground)" strokeWidth={4} strokeLinecap="round" data-ink />
              <text fontSize={12} fontWeight={600} fill="var(--foreground)">
                <tspan x={gapLabelX} y={y(e0.p) - 24}>
                  {count(gapCount, "comenzi")}
                </tspan>
                <tspan x={gapLabelX} y={y(e0.p) - 9}>
                  neacoperite
                </tspan>
              </text>
            </motion.g>
          )}

          {/* echilibrele */}
          <motion.circle initial={false} animate={{ cx: x(e0.q), cy: y(e0.p) }} transition={tr} r={5} fill="var(--foreground)" data-dot />
          <motion.g initial={false} animate={{ x: x(e0.q), y: y(e0.p) + (e0Below ? 22 : -12) }} transition={tr}>
            <text textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--foreground)">
              E
            </text>
          </motion.g>
          {showE1 && (
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={tr}>
              <motion.circle initial={false} animate={{ cx: x(e1.q), cy: y(e1.p) }} transition={tr} r={6} fill="var(--primary)" stroke="var(--card)" strokeWidth={2} data-dot />
              <motion.g initial={false} animate={{ x: x(e1.q), y: y(e1.p) + (e0Below ? -13 : 23) }} transition={tr}>
                <text textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--foreground)">
                  E′
                </text>
              </motion.g>
            </motion.g>
          )}
        </svg>
      )}
    </div>
  );
}
