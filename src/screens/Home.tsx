/**
 * Home — the child's dashboard, designed to live on ONE screen.
 *
 * No scrolling: a compact greeting strip sits above a grid of every world,
 * and the grid flexes to fill whatever height is left so all twelve worlds
 * are always reachable with a single tap, on a phone or a big tablet. Each
 * world keeps its own colour so children navigate by colour before they can
 * read the labels.
 */
import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Hourglass } from "lucide-react";
import { useStore, Screen } from "../lib/store";
import { sfx, haptic } from "../lib/audio";
import { WORLDS } from "../data/worlds";

function partOfDay() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

/** Compact circular progress toward the next play session. */
function StarRing({ value, of }: { value: number; of: number }) {
  const R = 30, C = 2 * Math.PI * R;
  const pct = Math.min(1, of ? value / of : 0);
  return (
    <span className="relative grid h-[4.4rem] w-[4.4rem] shrink-0 place-items-center"
      role="img" aria-label={`${value} of ${of} stars toward your next game`}>
      <svg viewBox="0 0 72 72" className="absolute inset-0 -rotate-90">
        <circle cx="36" cy="36" r={R} fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="7" />
        <motion.circle cx="36" cy="36" r={R} fill="none" stroke="#ffd166" strokeWidth="7" strokeLinecap="round"
          strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - pct) }}
          transition={{ duration: 1, ease: [0.2, 0.8, 0.2, 1], delay: 0.2 }} />
      </svg>
      <span className="text-center leading-none">
        <span className="block font-display text-[1.35rem] font-bold">{value}<span className="text-sm text-white/70">/{of}</span></span>
        <span aria-hidden className="text-xs">⭐</span>
      </span>
    </span>
  );
}

/** One full-height, full-colour world button that fills its grid cell. */
function MiniWorld({ world, onClick }: { world: (typeof WORLDS)[number]; onClick: () => void }) {
  return (
    <motion.button
      data-world={world.id}
      whileTap={{ scale: 0.95 }}
      whileHover={{ scale: 1.025 }}
      transition={{ type: "spring", stiffness: 520, damping: 28 }}
      onClick={() => { sfx.tap(); haptic(); onClick(); }}
      aria-label={`${world.label}. ${world.sub}`}
      className="lift group relative flex h-full min-h-[4.75rem] w-full flex-col justify-between overflow-hidden
        rounded-[1.4rem] p-3 text-left text-white shadow-[0_10px_26px_-12px_rgba(23,21,59,.6)] sm:p-3.5"
      style={{ background: world.gradient }}
    >
      <span aria-hidden className="pointer-events-none absolute -left-8 -top-12 h-32 w-32 rounded-full bg-white/25 blur-2xl" />
      <span aria-hidden className="pointer-events-none absolute -bottom-6 -right-4 opacity-20 transition-transform duration-500
        group-hover:-rotate-12 group-hover:scale-110 [&>svg]:h-24 [&>svg]:w-24 [&>svg]:stroke-[1.4]">
        {world.icon}
      </span>
      <span aria-hidden className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/22 ring-1 ring-white/40
        backdrop-blur-sm [&>svg]:h-5 [&>svg]:w-5 [&>svg]:stroke-[2.4] sm:h-11 sm:w-11 sm:[&>svg]:h-6 sm:[&>svg]:w-6">
        {world.icon}
      </span>
      <span className="relative mt-2 block min-w-0">
        <span className="line-clamp-2 font-display text-[0.95rem] font-bold leading-[1.1] sm:text-[1.1rem]">{world.short ?? world.label}</span>
        <span className="mt-0.5 hidden truncate text-[0.82rem] font-semibold leading-snug text-white/85 lg:block">{world.sub}</span>
      </span>
    </motion.button>
  );
}

export default function Home({ go }: { go: (s: Screen) => void }) {
  const { state, profile, remainingSeconds } = useStore();
  const per = state.settings.starsPerToken;
  const mins = Math.ceil(remainingSeconds / 60);
  const need = Math.max(0, per - (profile?.stars ?? 0));

  // One gentle suggestion per day — the same all day, so it feels intentional.
  const learnables = WORLDS.filter(w => w.group !== "me" && w.id !== "games");
  const pick = learnables[(new Date().getDate() + (profile?.name.length ?? 0)) % learnables.length];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: [0.2, 0.8, 0.2, 1] }}
      className="flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-3 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:gap-3.5 sm:px-4"
    >
      {/* ---- Greeting (compact strip) ---- */}
      <section className="relative shrink-0 overflow-hidden rounded-[1.5rem] px-4 py-3.5 text-white
        shadow-[0_18px_44px_-20px_rgba(59,43,194,.8)] sm:px-6 sm:py-4"
        style={{ background: "linear-gradient(135deg,#7566ff 0%,#4a36d9 55%,#2f2296 100%)" }}>
        <span aria-hidden className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-[#ff6aa6]/35 blur-3xl" />
        <span aria-hidden className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-[#2aa9f5]/35 blur-3xl" />

        <div className="relative flex items-center gap-4">
          <StarRing value={profile?.stars ?? 0} of={per} />

          <div className="min-w-0 flex-1">
            <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.16em] text-white/70">{partOfDay()}</p>
            <h1 className="truncate text-[1.6rem] leading-[1.05] sm:text-[2.1rem]">Hello, {profile?.name ?? "friend"}! 👋</h1>
            <p className="mt-0.5 truncate text-[0.95rem] text-white/85">
              {need > 0 ? <>Earn <b>{need} more ⭐</b> to unlock a game</> : <>You've unlocked a game — tap Play! 🎮</>}
              <span className="ml-2 inline-flex items-center gap-1 align-middle text-white/70">
                <Hourglass size={13} aria-hidden /> {mins}m left
              </span>
            </p>
          </div>

          <button
            onClick={() => { sfx.tap(); haptic(); go(pick.screen); }}
            aria-label={`Today's idea: ${pick.label}`}
            className="shine group hidden shrink-0 items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5 text-ink
              shadow-[0_12px_28px_-10px_rgba(0,0,0,.45)] transition-transform active:scale-95 sm:inline-flex"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full text-white [&>svg]:h-5 [&>svg]:w-5"
              style={{ background: pick.gradient }} aria-hidden>{pick.icon}</span>
            <span className="text-left leading-tight">
              <span className="block text-[0.68rem] font-extrabold uppercase tracking-[0.12em] text-ink-2">Today's idea</span>
              <span className="font-extrabold">{pick.label}</span>
            </span>
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden />
          </button>
        </div>
      </section>

      {/* ---- Worlds: a grid that fills the rest of the screen ---- */}
      <nav aria-label="Choose what to do" className="grid min-h-0 flex-1 grid-cols-3 gap-2.5 sm:grid-cols-4
        sm:gap-3 lg:grid-cols-6 [grid-auto-rows:1fr]">
        {WORLDS.map((w, i) => (
          <motion.div key={w.id} className="min-h-0"
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 + i * 0.03, ease: [0.2, 0.8, 0.2, 1] }}>
            <MiniWorld world={w} onClick={() => go(w.screen)} />
          </motion.div>
        ))}
      </nav>

      {/* ---- Dedication (slim) ---- */}
      <p className="shrink-0 text-center text-[0.72rem] font-semibold text-ink-2/70">
        Made for Luna, Lara, Arica &amp; all their friends · No ads · Works offline
      </p>
    </motion.div>
  );
}
