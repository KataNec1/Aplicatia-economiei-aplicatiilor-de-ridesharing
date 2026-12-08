import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { LiveStatus } from "@/components/live-status";
import { CONCLUSIONS, QUIZ, goToSection } from "@/data/proiect";
import { cn } from "@/lib/utils";

export function QuizLab() {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<(number | null)[]>(() => QUIZ.map(() => null));
  const [said, setSaid] = useState("");
  const resultRef = useRef<HTMLHeadingElement>(null);
  const done = index >= QUIZ.length;
  const score = picked.filter((p, k) => p === QUIZ[k].correct).length;

  useEffect(() => {
    if (done) resultRef.current?.focus();
  }, [done]);

  const restart = () => {
    setPicked(QUIZ.map(() => null));
    setIndex(0);
    setSaid("Testul a început din nou.");
  };

  if (done) {
    return (
      <>
      <div className="flex flex-col gap-6 rounded-xl border border-border bg-card p-6 md:p-8">
        <h3 ref={resultRef} tabIndex={-1} className="font-serif text-3xl outline-none">
          {score} din {QUIZ.length} răspunsuri corecte
        </h3>
        <div className="flex flex-col gap-3">
          <p className="text-sm font-semibold">Ce reține lucrarea</p>
          <ol className="flex flex-col gap-3">
            {CONCLUSIONS.map((c, i) => (
              <li key={c} className="grid grid-cols-[1.75rem_1fr] gap-2 text-[15px] leading-relaxed">
                <span className="font-serif text-lg tabular-nums">{i + 1}</span>
                {c}
              </li>
            ))}
          </ol>
        </div>
        <Button variant="outline" className="min-h-11 self-start" onClick={restart}>
          <RotateCcw aria-hidden="true" />
          Reia testul
        </Button>
      </div>
      <LiveStatus>{said}</LiveStatus>
      </>
    );
  }

  const q = QUIZ[index];
  const answer = picked[index];
  const revealed = answer !== null;

  const choose = (k: number) => {
    if (revealed) return;
    setPicked((prev) => prev.map((p, i) => (i === index ? k : p)));
    setSaid(k === q.correct ? `Corect. ${q.why}` : `Greșit. Răspunsul corect: ${q.options[q.correct]}. ${q.why}`);
  };

  return (
    <>
    <div className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6 md:p-8">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground tabular-nums">
          Întrebarea {index + 1} din {QUIZ.length}
        </p>
        <Progress value={(index / QUIZ.length) * 100} className="w-32 bg-muted" aria-label="Progresul testului" />
      </div>
      <h3 id="intrebare-curenta" className="font-serif text-[1.6rem] leading-snug">
        {q.q}
      </h3>
      <div role="group" aria-labelledby="intrebare-curenta" className="grid gap-2">
        {q.options.map((opt, k) => {
          const isPicked = answer === k;
          const isCorrect = k === q.correct;
          return (
            <button
              key={opt}
              type="button"
              aria-pressed={isPicked}
              aria-disabled={revealed}
              onClick={() => choose(k)}
              className={cn(
                "flex min-h-12 items-center justify-between gap-3 rounded-xl border px-4 py-2 text-left text-sm font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid",
                !revealed && "border-border hover:bg-muted",
                revealed && !isCorrect && !isPicked && "border-border text-muted-foreground",
                revealed && isCorrect && "border-green-700 bg-green-50 text-green-900 dark:border-green-400 dark:bg-green-950 dark:text-green-100",
                revealed && isPicked && !isCorrect && "border-red-700 bg-red-50 text-red-900 dark:border-red-400 dark:bg-red-950 dark:text-red-100",
              )}
            >
              {opt}
              {revealed && isCorrect && (
                <span className="flex shrink-0 items-center gap-1 text-xs font-semibold">
                  <Check className="size-4" aria-hidden="true" />
                  Corect
                </span>
              )}
              {revealed && isPicked && !isCorrect && (
                <span className="flex shrink-0 items-center gap-1 text-xs font-semibold">
                  <X className="size-4" aria-hidden="true" />
                  Alegerea ta
                </span>
              )}
            </button>
          );
        })}
      </div>
      {revealed && (
        <div className="flex flex-col gap-2 border-t border-border pt-4">
          <p className="text-[15px] leading-relaxed">
            <span className="font-semibold">{answer === q.correct ? "Corect." : "Nu chiar."}</span> {q.why}
          </p>
          <a
            href={`#${q.to}`}
            onClick={(event) => {
              event.preventDefault();
              goToSection(q.to);
            }}
            className="link-draw self-start rounded-sm text-sm font-medium text-primary outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid"
          >
            Vezi capitolul
          </a>
        </div>
      )}
      <Button className="min-h-11 self-end" disabled={!revealed} onClick={() => setIndex((i) => i + 1)}>
        {index === QUIZ.length - 1 ? "Vezi rezultatul" : "Întrebarea următoare"}
        <ArrowRight aria-hidden="true" />
      </Button>
    </div>
    <LiveStatus>{said}</LiveStatus>
    </>
  );
}
