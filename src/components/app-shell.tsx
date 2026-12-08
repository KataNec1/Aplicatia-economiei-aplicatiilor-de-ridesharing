import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { NAV, PAPER, SECTION_TO_NAV, goToSection } from "@/data/proiect";

const WRAP = "mx-auto w-full max-w-[1240px] px-5 md:px-8";

function BrandMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden="true">
      <path d="M3 4 L21 20" stroke="var(--primary)" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M3 20 L21 4" stroke="var(--supply)" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <circle cx="12" cy="12" r="2.6" fill="var(--foreground)" />
    </svg>
  );
}

export function AppShell() {
  const { pathname } = useLocation();
  const [active, setActive] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const pending = useRef<string | null>(null);

  // Which chapter is on screen: the last section whose top passed 40% of the viewport.
  // Scroll position, not IntersectionObserver margins, so it also works inside an embedding frame.
  useEffect(() => {
    const ids = Object.keys(SECTION_TO_NAV);
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      let current = "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = SECTION_TO_NAV[id] ?? "";
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  const jump = (id: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    goToSection(id);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#continut"
        onClick={jump("continut")}
        className="sr-only z-[60] rounded-md bg-background px-4 py-3 text-sm font-medium text-foreground shadow-lg outline-2 outline-offset-2 outline-ring focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:outline-solid"
      >
        Sari la conținut
      </a>
      <header className="sticky top-0 z-40 border-b border-border bg-background">
        <div className={cn(WRAP, "flex h-16 items-center justify-between gap-6")}>
          <a
            href="#continut"
            onClick={jump("continut")}
            className="flex min-h-11 items-center gap-2.5 rounded-md text-[15px] font-semibold tracking-tight outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
          >
            <BrandMark />
            <span>Economia Bolt și Uber</span>
          </a>

          <nav aria-label="Capitole" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {NAV.map((item, index) => {
                const current = active === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={jump(item.id)}
                      aria-current={current ? "location" : undefined}
                      className={cn(
                        "relative flex min-h-11 items-center gap-1.5 rounded-md px-3 text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid",
                        "after:absolute after:inset-x-3 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-primary after:transition-transform after:duration-300 hover:after:scale-x-100",
                        current && "font-medium text-foreground after:scale-x-100",
                      )}
                    >
                      <span className="text-xs tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" className="min-h-11 xl:hidden">
                <Menu aria-hidden="true" />
                Capitole
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              showCloseButton={false}
              aria-describedby={undefined}
              className="w-full max-w-none gap-0 p-0 sm:max-w-md"
              onCloseAutoFocus={(event) => {
                if (pending.current) {
                  event.preventDefault();
                  goToSection(pending.current);
                  pending.current = null;
                }
              }}
            >
              <div className="flex h-16 items-center justify-between border-b border-border px-5">
                <SheetTitle className="text-base">Capitolele lucrării</SheetTitle>
                <SheetClose asChild>
                  <Button variant="ghost" className="min-h-11">
                    <X aria-hidden="true" />
                    Închide
                  </Button>
                </SheetClose>
              </div>
              <nav aria-label="Capitole">
                <ol className="flex flex-col p-3">
                  {NAV.map((item, index) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        aria-current={active === item.id ? "location" : undefined}
                        onClick={(event) => {
                          event.preventDefault();
                          pending.current = item.id;
                          setMenuOpen(false);
                        }}
                        className={cn(
                          "flex min-h-14 items-center gap-4 rounded-lg px-3 text-xl font-medium text-foreground outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid",
                          active === item.id && "bg-muted",
                        )}
                      >
                        <span className="w-7 text-sm tabular-nums text-muted-foreground">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <main className="flex flex-1 flex-col">
        {/* key on pathname → each route re-mounts and replays the entrance. */}
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className="flex-1"
        >
          <Outlet />
        </motion.div>
      </main>

      <footer className="border-t border-border">
        <div className={cn(WRAP, "flex flex-col gap-2 py-8 text-sm text-muted-foreground md:flex-row md:items-baseline md:justify-between md:gap-8")}>
          <p className="max-w-2xl text-foreground">{PAPER.title}</p>
          <p>Cuvinte cheie: {PAPER.keywords.join(", ")}</p>
        </div>
      </footer>
      <Toaster />
    </div>
  );
}

export default AppShell;
