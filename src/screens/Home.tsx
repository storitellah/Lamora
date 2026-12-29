/**
 * Home — the child's dashboard, on one screen with no scrolling.
 *
 * A short greeting sits above a grid of every world. The grid flexes to fill
 * whatever height is left, so all the worlds are reachable with one tap on a
 * phone or a tablet. Each world keeps its own colour, so children find things
 * by colour before they can read.
 */
import React from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useStore, Screen } from "../lib/store";
import { sfx, haptic } from "../lib/audio";
import { WORLDS } from "../data/worlds";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

/** Circular progress toward the next play session. */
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

/** One full-colour world button that fills its grid cell. */
function MiniWorld({ world, wide, onClick }: { world: (typeof WORLDS)[number]; wide?: boolean; onClick: () => void }) {
  return (
    <motion.button
      data-world={world.id}
      whileTap={{ scale: 0.95 }}
      whileHover={{ scale: 1.025 }}
      transition={{ type: "spring", stiffness: 520, damping: 28 }}
      onClick={() => { sfx.tap(); haptic(); onClick(); }}
      aria-label={world.label}
      className={`lift group relative flex h-full min-h-[4.5rem] w-full overflow-hidden rounded-[1.4rem]
        p-3 text-white shadow-[0_10px_26px_-12px_rgba(23,21,59,.6)] sm:p-3.5
        ${wide ? "flex-row items-center gap-3" : "flex-col justify-between"}`}
      style={{ background: world.gradient }}
    >
      <span aria-hidden className="pointer-events-none absolute -left-8 -top-12 h-32 w-32 rounded-full bg-white/25 blur-2xl" />
      <span aria-hidden className={`pointer-events-none absolute opacity-20 transition-transform duration-500
        group-hover:-rotate-12 group-hover:scale-110 [&>svg]:h-24 [&>svg]:w-24 [&>svg]:stroke-[1.4]
        ${wide ? "-bottom-8 right-4" : "-bottom-6 -right-4"}`}>
        {world.icon}
      </span>
      <span aria-hidden className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/22 ring-1 ring-white/40
        backdrop-blur-sm [&>svg]:h-5 [&>svg]:w-5 [&>svg]:stroke-[2.4] sm:h-11 sm:w-11 sm:[&>svg]:h-6 sm:[&>svg]:w-6">
        {world.icon}
      </span>
      <span className={`relative block min-w-0 font-display font-bold leading-[1.1]
        ${wide ? "text-[1.15rem]" : "mt-2 line-clamp-2 text-[0.95rem] sm:text-[1.1rem]"}`}>
        {world.short ?? world.label}
      </span>
    </motion.button>
  );
}

export default function Home({ go }: { go: (s: Screen) => void }) {
  const { state, profile } = useStore();
  const per = state.settings.starsPerToken;

  // One gentle suggestion per day — the same all day, so it feels intentional.
  const learnables = WORLDS.filter(w => w.group !== "me" && w.id !== "games");
  const pick = learnables[(new Date().getDate() + (profile?.name.length ?? 0)) % learnables.length];

  // The last world fills its own row as a wide banner, so an odd count never
  // leaves a lonely tile. (Column counts: 3 / 4 / 6 — all divide the first 12.)
  const main = WORLDS.slice(0, -1);
  const banner = WORLDS[WORLDS.length - 1];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: [0.2, 0.8, 0.2, 1] }}
      className="flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-3 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:gap-3.5 sm:px-4"
    >
      {/* ---- Greeting ---- */}
      <section className="relative flex shrink-0 items-center gap-4 overflow-hidden rounded-[1.5rem] px-4 py-3.5 text-white
        shadow-[0_18px_44px_-20px_rgba(59,43,194,.8)] sm:px-6 sm:py-4"
        style={{ background: "linear-gradient(135deg,#7566ff 0%,#4a36d9 55%,#2f2296 100%)" }}>
        <span aria-hidden className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-[#ff6aa6]/35 blur-3xl" />
        <span aria-hidden className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-[#2aa9f5]/35 blur-3xl" />

        <StarRing value={profile?.stars ?? 0} of={per} />
        <h1 className="relative min-w-0 flex-1 truncate text-[1.7rem] leading-[1.05] sm:text-[2.2rem]">
          {greeting()}, {profile?.name ?? "friend"}! 👋
        </h1>

        <button
          onClick={() => { sfx.tap(); haptic(); go(pick.screen); }}
          aria-label={`Start ${pick.label}`}
          className="shine group relative hidden shrink-0 items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5
            text-ink shadow-[0_12px_28px_-10px_rgba(0,0,0,.45)] transition-transform active:scale-95 sm:inline-flex"
        >
          <span className="grid h-9 w-9 place-items-center rounded-full text-white [&>svg]:h-5 [&>svg]:w-5"
            style={{ background: pick.gradient }} aria-hidden>{pick.icon}</span>
          <span className="font-extrabold">{pick.label}</span>
          <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden />
        </button>
      </section>

      {/* ---- Worlds ---- */}
      <nav aria-label="Choose what to do"
        className="grid min-h-0 flex-1 grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6 [grid-auto-rows:1fr]">
        {main.map((w, i) => (
          <motion.div key={w.id} className="min-h-0"
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.04 + i * 0.03, ease: [0.2, 0.8, 0.2, 1] }}>
            <MiniWorld world={w} onClick={() => go(w.screen)} />
          </motion.div>
        ))}
        <motion.div className="col-span-full min-h-0"
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.04 + main.length * 0.03, ease: [0.2, 0.8, 0.2, 1] }}>
          <MiniWorld world={banner} wide onClick={() => go(banner.screen)} />
        </motion.div>
      </nav>
    </motion.div>
  );
}
