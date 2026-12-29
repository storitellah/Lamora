/**
 * Welcome — the front door of Lamora, on one screen with no scrolling.
 *
 * A child needs one thing here: "Who's playing today?". Everything written
 * for adults lives on the For grown-ups page. Sizes follow the height of the
 * window as well as its width (see .picker in index.css), so up to six
 * children fit on a phone held either way.
 */
import React from "react";
import { motion } from "framer-motion";
import { Info, Lock } from "lucide-react";
import { useStore, Screen, todayKey } from "../lib/store";
import { Btn } from "../components/UI";
import { sfx, speak, haptic } from "../lib/audio";

/** Decorative pieces that float around the page. Hidden from assistive tech. */
const FLOATERS: { e: string; cls: string; tilt: string; slow?: boolean }[] = [
  { e: "🚀", cls: "left-[4%] top-[8%]", tilt: "-12deg" },
  { e: "🎨", cls: "right-[4%] top-[6%]", tilt: "10deg", slow: true },
  { e: "🦋", cls: "left-[3%] top-[44%]", tilt: "8deg", slow: true },
  { e: "⭐", cls: "right-[4%] top-[42%]", tilt: "-8deg" },
  { e: "📚", cls: "left-[6%] bottom-[8%]", tilt: "-6deg" },
  { e: "🧩", cls: "right-[6%] bottom-[8%]", tilt: "12deg", slow: true }
];

const AVATAR_RINGS = [
  "from-[#7566ff] to-[#2aa9f5]", "from-[#ff6aa6] to-[#ffbe3b]", "from-[#22cfa0] to-[#1c74dd]",
  "from-[#c06bf5] to-[#ff6aa6]", "from-[#ffbe3b] to-[#ff5c6c]", "from-[#3dbcff] to-[#7566ff]"
];

export default function Welcome({ go }: { go: (s: Screen) => void }) {
  const { state, dispatch } = useStore();
  const n = state.profiles.length;

  function play(id: string) {
    const p = state.profiles.find(x => x.id === id)!;
    sfx.chime(); haptic(15);
    dispatch({ type: "select", id });
    const used = p.usage[todayKey()] ?? 0;
    if (state.settings.dailyLimitMin * 60 - used <= 0) go({ name: "break" });
    else { go({ name: "home" }); speak(`Hello ${p.name}! Let's learn and play!`); }
  }

  return (
    <div className="flex min-h-full flex-col">
      <nav className="mx-auto flex w-full max-w-6xl shrink-0 items-center justify-between gap-2 px-4 sm:px-5" aria-label="Lamora"
        style={{ paddingTop: "max(min(0.75rem, 1.5dvh), env(safe-area-inset-top))" }}>
        <span className="flex items-center gap-2">
          {/* Brand mark (in-app only — exported keepsakes carry no branding) */}
          <img src="/icons/icon-192.png" alt="" aria-hidden className="h-10 w-10 shrink-0 rounded-[0.8rem] shadow-md" />
          <span className="font-display text-2xl font-bold tracking-tight max-[439px]:sr-only">Lamora</span>
        </span>
        <span className="flex gap-2">
          <Btn kind="soft" className="whitespace-nowrap !px-3.5 !py-2 !text-sm sm:!px-4" onClick={() => go({ name: "about" })}>
            <Info size={15} className="max-[359px]:hidden" aria-hidden /> Grown-ups
          </Btn>
          <Btn kind="soft" className="whitespace-nowrap !px-3.5 !py-2 !text-sm sm:!px-4" onClick={() => go({ name: "parent-gate" })}>
            <Lock size={15} className="max-[359px]:hidden" aria-hidden /> Parent zone
          </Btn>
        </span>
      </nav>

      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-[clamp(0.75rem,3.5dvh,2.5rem)] px-4 py-2 text-center short:py-1
        short:flex-row short:gap-5">
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden text-[clamp(2.5rem,8dvh,4.5rem)] leading-none lg:block short:hidden">
          {FLOATERS.map(f => (
            <span key={f.e} className={`absolute drop-shadow-[0_14px_18px_rgba(23,21,59,.18)] ${f.cls}`}
              style={{ ["--tilt" as any]: f.tilt, animation: f.slow ? "var(--animate-float-slow)" : "var(--animate-float)" }}>
              {f.e}
            </span>
          ))}
        </div>

        <h1 className="max-w-3xl text-[clamp(1.9rem,min(10.5vw,8.5dvh),4.4rem)] leading-[1.04]
          short:w-[30%] short:shrink-0 short:text-[clamp(1.3rem,3.9vw,2.4rem)]">
          Big adventures for <span className="text-tint">little minds.</span>
        </h1>

        <motion.section initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }} aria-labelledby="who"
          className="picker glass-heavy relative w-full max-w-3xl rounded-[2rem] px-3 py-[clamp(0.75rem,3dvh,2rem)] sm:px-6 short:min-w-0 short:flex-1 short:px-3"
          style={{ ["--n" as any]: n, ["--rows" as any]: Math.ceil(n / 3) }}>
          <h2 id="who" className="text-[clamp(1.25rem,3.6dvh,1.9rem)] leading-tight">Who's playing today?</h2>
          <div className="picker-grid mt-[clamp(0.5rem,2.4dvh,1.5rem)]">
            {state.profiles.map((p, i) => (
              <motion.button key={p.id} whileTap={{ scale: 0.93 }} whileHover={{ scale: 1.04 }}
                transition={{ type: "spring", stiffness: 420, damping: 20 }}
                onClick={() => play(p.id)} aria-label={`Play as ${p.name}`}
                className="flex min-w-0 flex-col items-center gap-1">
                <span className={`picker-face grid place-items-center rounded-full bg-gradient-to-br p-[5px] shadow-[0_10px_22px_-10px_rgba(23,21,59,.45)] ${AVATAR_RINGS[i % AVATAR_RINGS.length]}`}>
                  <span className="grid h-full w-full place-items-center rounded-full bg-white leading-none" aria-hidden>{p.avatar}</span>
                </span>
                <span className="max-w-full truncate font-extrabold leading-tight">{p.name}</span>
                <span className={`rounded-full bg-sun/20 px-2.5 text-sm font-extrabold ${n > 3 ? "short:hidden" : ""}`}>⭐ {p.totalStars}</span>
              </motion.button>
            ))}
          </div>
        </motion.section>
      </div>

      <footer className="shrink-0 px-4 pt-1 text-center" style={{ paddingBottom: "max(min(0.75rem, 1.5dvh), env(safe-area-inset-bottom))" }}>
        <p className="font-display text-[0.95rem] italic leading-tight text-ink-2 sm:text-lg short:text-sm">Made for Luna, Lara, Arica and all their friends.</p>
      </footer>
    </div>
  );
}
