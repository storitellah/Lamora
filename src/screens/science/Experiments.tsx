/**
 * Science Lab experiments. Each one is a self-contained simulation that awards
 * stars on completion, the same way the puzzles and lessons do.
 *
 *   SinkOrFloat    — predict whether an object floats, then test it (density)
 *   MagnetLab      — sort objects a magnet pulls from ones it doesn't
 *   StatesOfMatter — heat and cool water between ice, water and steam
 *   LightTheBulb   — complete a circuit so the bulb lights (power + a full loop)
 *   LifeCycles     — put the stages of a plant or animal in order
 */
import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Flame, Snowflake, RotateCcw, Lightbulb, Battery, BatteryWarning } from "lucide-react";
import { Shell, Btn, Confetti, Pips } from "../../components/UI";
import { sfx, speak, haptic } from "../../lib/audio";
import { useStore } from "../../lib/store";

const rnd = (n: number) => Math.floor(Math.random() * n);
const shuffle = <T,>(a: T[]): T[] => a.slice().sort(() => Math.random() - 0.5);
const TOTAL = 5;

/* ======================================================================
   Sink or Float?
   ====================================================================== */

interface Thing { e: string; name: string; floats: boolean; why: string }

const THINGS: Thing[] = [
  { e: "🪵", name: "a log", floats: true, why: "Wood is full of air, so it floats." },
  { e: "🔑", name: "a key", floats: false, why: "Metal is heavy for its size, so it sinks." },
  { e: "🍎", name: "an apple", floats: true, why: "An apple is mostly water and air, so it floats." },
  { e: "🪨", name: "a stone", floats: false, why: "A stone is dense and heavy, so it sinks." },
  { e: "🧽", name: "a sponge", floats: true, why: "A dry sponge is full of air, so it floats." },
  { e: "🪙", name: "a coin", floats: false, why: "A coin is solid metal, so it sinks." },
  { e: "🦆", name: "a rubber duck", floats: true, why: "It is hollow and full of air, so it floats." },
  { e: "🥄", name: "a metal spoon", floats: false, why: "Solid metal is heavier than water, so it sinks." },
  { e: "🧊", name: "an ice cube", floats: true, why: "Ice is a little lighter than water, so it floats." },
  { e: "🔩", name: "a bolt", floats: false, why: "A bolt is heavy metal, so it sinks." },
  { e: "🥥", name: "a coconut", floats: true, why: "A coconut has air inside, so it floats." },
  { e: "⚽", name: "a ball", floats: true, why: "A ball is full of air, so it floats." }
];

export function SinkOrFloat({ onBack }: { onBack: () => void }) {
  const { dispatch } = useStore();
  const [order] = useState(() => shuffle(THINGS));
  const [i, setI] = useState(0);
  const [solved, setSolved] = useState(0);
  const [reveal, setReveal] = useState<null | boolean>(null); // the chosen "floats" guess
  const [celebrate, setCelebrate] = useState(false);
  const thing = order[i % order.length];

  function guess(floats: boolean) {
    if (reveal !== null) return;
    setReveal(floats);
    const right = floats === thing.floats;
    if (right) { sfx.correct(); haptic(12); } else { sfx.wrong(); }
    speak(right ? "Yes! " + thing.why : "Watch… " + thing.why);
    const next = solved + (right ? 1 : 0);
    setTimeout(() => {
      if (right && next >= TOTAL) {
        sfx.win();
        dispatch({ type: "award", stars: 2, activity: "science-sink" });
        setCelebrate(true);
        setTimeout(() => { setCelebrate(false); setSolved(0); setReveal(null); setI(x => x + 1); }, 1900);
      } else {
        setSolved(next); setReveal(null); setI(x => x + 1);
      }
    }, 1900);
  }

  // Where the object rests once revealed: on the surface or at the bottom.
  const sunk = reveal !== null && !thing.floats;

  return (
    <Shell title="Sink or Float? 💧" onBack={onBack}>
      {celebrate && <Confetti />}
      <Pips total={TOTAL} done={solved} current={solved} />

      <div className="glass overflow-hidden rounded-[1.75rem] p-5">
        <p className="text-center text-lg font-bold" role="status">
          {reveal === null ? <>Will {thing.name} float or sink?</> : thing.floats ? "It floats! 🎉" : "It sinks!"}
        </p>

        {/* Water tank */}
        <div className="relative mx-auto mt-4 h-56 w-full max-w-sm overflow-hidden rounded-3xl bg-gradient-to-b from-[#eaf6ff] to-[#bfe6ff] ring-1 ring-sky/30">
          <div className="absolute inset-x-0 top-14 bottom-0 bg-gradient-to-b from-[#7fc9ff]/70 to-[#3aa0ef]/80" aria-hidden />
          <div className="absolute inset-x-0 top-14 h-1.5 bg-white/50" aria-hidden />
          <motion.div
            className="absolute left-1/2 text-6xl"
            style={{ translateX: "-50%" }}
            animate={{ top: reveal === null ? 8 : sunk ? 180 : 64 }}
            transition={{ type: "spring", stiffness: 90, damping: 14 }}
            aria-hidden
          >
            {thing.e}
          </motion.div>
        </div>

        {reveal !== null && <p className="mt-3 text-center text-sm text-ink-2">{thing.why}</p>}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <Btn kind="soft" onClick={() => guess(true)} disabled={reveal !== null}>⬆️ It floats</Btn>
        <Btn kind="soft" onClick={() => guess(false)} disabled={reveal !== null}>⬇️ It sinks</Btn>
      </div>
    </Shell>
  );
}

/* ======================================================================
   Magnet Lab
   ====================================================================== */

interface MagThing { e: string; name: string; magnetic: boolean; why: string }

const MAG_THINGS: MagThing[] = [
  { e: "🔑", name: "a steel key", magnetic: true, why: "Keys are steel, and magnets pull steel." },
  { e: "📎", name: "a paperclip", magnetic: true, why: "Paperclips are steel, so a magnet grabs them." },
  { e: "🔩", name: "a bolt", magnetic: true, why: "Bolts are made of iron, which magnets pull." },
  { e: "✂️", name: "scissors", magnetic: true, why: "The blades are steel, so a magnet sticks to them." },
  { e: "🥫", name: "a tin can", magnetic: true, why: "Tin cans have steel in them, so magnets stick." },
  { e: "🧸", name: "a teddy", magnetic: false, why: "A teddy is soft fabric. Magnets don't pull fabric." },
  { e: "🪵", name: "a stick", magnetic: false, why: "Wood isn't metal, so a magnet does nothing." },
  { e: "🍌", name: "a banana", magnetic: false, why: "Food isn't magnetic." },
  { e: "🧊", name: "an ice cube", magnetic: false, why: "Ice is frozen water, not metal." },
  { e: "🧦", name: "a sock", magnetic: false, why: "Cloth isn't pulled by magnets." },
  { e: "🎈", name: "a balloon", magnetic: false, why: "Rubber isn't magnetic." },
  { e: "🥤", name: "a plastic cup", magnetic: false, why: "Plastic isn't pulled by magnets." }
];

export function MagnetLab({ onBack }: { onBack: () => void }) {
  const { dispatch } = useStore();
  const [order] = useState(() => shuffle(MAG_THINGS));
  const [i, setI] = useState(0);
  const [solved, setSolved] = useState(0);
  const [reveal, setReveal] = useState<null | boolean>(null);
  const [celebrate, setCelebrate] = useState(false);
  const thing = order[i % order.length];

  function guess(magnetic: boolean) {
    if (reveal !== null) return;
    setReveal(magnetic);
    const right = magnetic === thing.magnetic;
    if (right) { sfx.correct(); haptic(12); } else { sfx.wrong(); }
    speak(right ? "Correct! " + thing.why : thing.why);
    const next = solved + (right ? 1 : 0);
    setTimeout(() => {
      if (right && next >= TOTAL) {
        sfx.win();
        dispatch({ type: "award", stars: 2, activity: "science-magnet" });
        setCelebrate(true);
        setTimeout(() => { setCelebrate(false); setSolved(0); setReveal(null); setI(x => x + 1); }, 1900);
      } else { setSolved(next); setReveal(null); setI(x => x + 1); }
    }, 1800);
  }

  const pulled = reveal !== null && thing.magnetic;

  return (
    <Shell title="Magnet Lab 🧲" onBack={onBack}>
      {celebrate && <Confetti />}
      <Pips total={TOTAL} done={solved} current={solved} />

      <div className="glass rounded-[1.75rem] p-5">
        <p className="text-center text-lg font-bold" role="status">
          {reveal === null ? <>Will the magnet grab {thing.name}?</> : thing.magnetic ? "Snap! The magnet grabs it. 🧲" : "No pull — it stays put."}
        </p>

        <div className="relative mx-auto mt-4 flex h-44 w-full max-w-sm items-center justify-between px-6">
          <span className="text-6xl" aria-hidden>🧲</span>
          <motion.span className="text-6xl" aria-hidden
            animate={{ x: pulled ? -90 : 0, rotate: pulled ? [0, -8, 8, 0] : 0 }}
            transition={{ type: "spring", stiffness: 120, damping: 12 }}>
            {thing.e}
          </motion.span>
        </div>

        {reveal !== null && <p className="mt-1 text-center text-sm text-ink-2">{thing.why}</p>}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <Btn kind="soft" onClick={() => guess(true)} disabled={reveal !== null}>🧲 It grabs it</Btn>
        <Btn kind="soft" onClick={() => guess(false)} disabled={reveal !== null}>🚫 It won't</Btn>
      </div>
    </Shell>
  );
}

/* ======================================================================
   States of Matter — Hot & Cold
   ====================================================================== */

const STATES = [
  { e: "🧊", name: "Ice", kind: "a solid" },
  { e: "💧", name: "Water", kind: "a liquid" },
  { e: "☁️", name: "Steam", kind: "a gas" }
];

export function StatesOfMatter({ onBack }: { onBack: () => void }) {
  const { dispatch } = useStore();
  const [s, setS] = useState(1);            // start as water
  const [goal, setGoal] = useState(() => rnd(2) === 0 ? 0 : 2);
  const [solved, setSolved] = useState(0);
  const [note, setNote] = useState("");
  const [celebrate, setCelebrate] = useState(false);
  const GOALS = 4;

  function change(dir: 1 | -1) {
    const nextS = Math.max(0, Math.min(2, s + dir));
    if (nextS === s) {
      setNote(dir === 1 ? "It's already a gas — it can't get any hotter here." : "It's already frozen solid.");
      return;
    }
    sfx.tap(); haptic(8);
    setS(nextS);
    const moves: Record<string, string> = {
      "0>1": "The ice warmed up and melted into water.",
      "1>2": "The water boiled and turned into steam.",
      "2>1": "The steam cooled down and became water.",
      "1>0": "The water got cold and froze into ice."
    };
    setNote(moves[`${s}>${nextS}`] ?? "");

    if (nextS === goal) {
      sfx.correct(); haptic(12);
      const done = solved + 1;
      speak(`You made ${STATES[goal].kind}!`);
      if (done >= GOALS) {
        sfx.win();
        dispatch({ type: "award", stars: 2, activity: "science-matter" });
        setCelebrate(true);
        setTimeout(() => { setCelebrate(false); setSolved(0); newGoal(nextS); }, 1900);
      } else {
        setSolved(done);
        setTimeout(() => newGoal(nextS), 700);
      }
    }
  }

  function newGoal(from: number) {
    let g = rnd(3);
    while (g === from) g = rnd(3);
    setGoal(g);
    setNote("");
  }

  return (
    <Shell title="Hot & Cold 🌡️" onBack={onBack}>
      {celebrate && <Confetti />}
      <Pips total={GOALS} done={solved} current={solved} />

      <div className="glass rounded-[1.75rem] p-6 text-center">
        <p className="text-lg font-bold">Make it {STATES[goal].kind} {STATES[goal].e}</p>

        <motion.div key={s} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 240, damping: 16 }}
          className="mx-auto my-5 grid h-40 w-40 place-items-center rounded-full bg-gradient-to-b from-white to-sky/15 ring-1 ring-ink/5">
          <span className="text-7xl" aria-hidden>{STATES[s].e}</span>
        </motion.div>
        <p className="font-display text-2xl font-bold">{STATES[s].name}</p>
        <p className="min-h-6 text-sm text-ink-2" role="status">{note}</p>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <Btn kind="soft" onClick={() => change(-1)}><Snowflake size={18} aria-hidden /> Cool it down</Btn>
        <Btn kind="soft" onClick={() => change(1)}><Flame size={18} aria-hidden /> Heat it up</Btn>
      </div>
    </Shell>
  );
}

/* ======================================================================
   Light the Bulb — circuits
   ====================================================================== */

/**
 * A round starts with one or more faults in a simple loop: the switch is open,
 * the battery is missing, or a wire is broken. The bulb lights only when the
 * battery is in, the wire is joined and the switch is closed. Children tap each
 * fault to fix it and learn that electricity needs power and a complete loop.
 */
interface Circuit { battery: boolean; wire: boolean; switchOn: boolean }

function faultyCircuit(level: number): Circuit {
  if (level === 0) return { battery: true, wire: true, switchOn: false };            // just close the switch
  if (level === 1) return { battery: false, wire: true, switchOn: false };           // add battery + switch
  return { battery: false, wire: false, switchOn: false };                           // battery + wire + switch
}

export function LightTheBulb({ onBack }: { onBack: () => void }) {
  const { dispatch } = useStore();
  const [level, setLevel] = useState(0);
  const [c, setC] = useState<Circuit>(() => faultyCircuit(0));
  const [celebrate, setCelebrate] = useState(false);
  const LEVELS = 3;
  const lit = c.battery && c.wire && c.switchOn;

  function set(patch: Partial<Circuit>) {
    const next = { ...c, ...patch };
    setC(next);
    sfx.tap(); haptic(8);
    if (next.battery && next.wire && next.switchOn) {
      sfx.win(); haptic(16);
      speak("The bulb lights up! Electricity can flow all the way round.");
      const done = level + 1;
      if (done >= LEVELS) {
        dispatch({ type: "award", stars: 2, activity: "science-circuit" });
        setCelebrate(true);
        setTimeout(() => { setCelebrate(false); setLevel(0); setC(faultyCircuit(0)); }, 2100);
      } else {
        setTimeout(() => { setLevel(done); setC(faultyCircuit(done)); }, 1500);
      }
    }
  }

  const todo =
    !c.battery ? "Tap the battery to put it in." :
    !c.wire ? "Tap the broken wire to join it." :
    !c.switchOn ? "Tap the switch to close the loop." :
    "The circuit is complete!";

  return (
    <Shell title="Light the Bulb 💡" onBack={onBack}>
      {celebrate && <Confetti />}
      <Pips total={LEVELS} done={level} current={level} />

      <div className="glass rounded-[1.75rem] p-6">
        <p className="text-center text-lg font-bold" role="status">{lit ? "It's glowing! 🎉" : todo}</p>

        {/* The loop: bulb on top, battery and switch on the wire below */}
        <div className="relative mx-auto mt-5 h-52 w-full max-w-sm">
          <div className={`absolute inset-x-8 inset-y-6 rounded-3xl border-[6px] ${lit ? "border-sun" : "border-ink/20"}`} aria-hidden />

          {/* Bulb */}
          <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
            <motion.span animate={{ scale: lit ? [1, 1.12, 1] : 1 }} transition={{ duration: 0.5 }}
              className={`grid h-16 w-16 place-items-center rounded-full ring-4 ${lit ? "bg-sun/90 ring-sun/40 shadow-[0_0_40px_10px_rgba(255,178,36,.7)]" : "bg-white ring-ink/10"}`}>
              <Lightbulb size={30} className={lit ? "text-white" : "text-ink-2"} aria-hidden />
            </motion.span>
          </div>

          {/* Battery */}
          <button onClick={() => set({ battery: true })} disabled={c.battery}
            aria-label={c.battery ? "Battery is in" : "Put the battery in"}
            className="absolute bottom-0 left-1/2 flex -translate-x-1/2 translate-y-1/2 items-center gap-2 rounded-2xl bg-white px-4 py-2 font-extrabold shadow ring-1 ring-ink/10 disabled:opacity-100">
            {c.battery
              ? <><Battery className="text-mint" aria-hidden /> Battery</>
              : <><BatteryWarning className="text-coral" aria-hidden /> Add battery</>}
          </button>

          {/* Broken wire (left side) */}
          <button onClick={() => set({ wire: true })} disabled={c.wire}
            aria-label={c.wire ? "Wire is joined" : "Join the broken wire"}
            className="absolute left-8 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white px-3 py-1 text-sm font-extrabold shadow ring-1 ring-ink/10">
            {c.wire ? "🔗" : "✂️ fix"}
          </button>

          {/* Switch (right side) */}
          <button onClick={() => set({ switchOn: !c.switchOn })}
            aria-label={c.switchOn ? "Switch is on" : "Close the switch"}
            aria-pressed={c.switchOn}
            className="absolute right-8 top-1/2 translate-x-1/2 -translate-y-1/2 rounded-full bg-white px-3 py-1 text-sm font-extrabold shadow ring-1 ring-ink/10">
            {c.switchOn ? "🔛 on" : "⭕ off"}
          </button>
        </div>
      </div>

      <div className="mt-5 text-center">
        <Btn kind="ghost" onClick={() => { setC(faultyCircuit(level)); }}>
          <RotateCcw size={18} aria-hidden /> Start this one over
        </Btn>
      </div>
    </Shell>
  );
}

/* ======================================================================
   Life Cycles — ordering
   ====================================================================== */

interface Cycle { name: string; stages: [string, string][] }

const CYCLES: Cycle[] = [
  { name: "a plant", stages: [["🌰", "Seed"], ["🌱", "Sprout"], ["🌿", "Plant"], ["🌻", "Flower"]] },
  { name: "a chicken", stages: [["🥚", "Egg"], ["🐣", "Hatching"], ["🐥", "Chick"], ["🐔", "Hen"]] },
  { name: "a butterfly", stages: [["🥚", "Egg"], ["🐛", "Caterpillar"], ["🦋", "Butterfly"]] },
  { name: "a frog", stages: [["🥚", "Eggs"], ["🐸", "Froglet"], ["🐸", "Frog"]] }
];

export function LifeCycles({ onBack }: { onBack: () => void }) {
  const { dispatch } = useStore();
  const [order] = useState(() => shuffle(CYCLES));
  const [i, setI] = useState(0);
  const [done, setDone] = useState(0);
  const [placed, setPlaced] = useState<number[]>([]);
  const [note, setNote] = useState("");
  const [celebrate, setCelebrate] = useState(false);
  const ROUNDS = Math.min(3, order.length);
  const cycle = order[i % order.length];

  const options = useMemo(() => shuffle(cycle.stages.map((_, idx) => idx)), [cycle]);

  function tap(idx: number) {
    if (placed.includes(idx)) return;
    const expected = placed.length; // next correct stage index
    if (idx === expected) {
      sfx.correct(); haptic(12);
      const np = [...placed, idx];
      setPlaced(np);
      setNote(cycle.stages[idx][1]);
      if (np.length === cycle.stages.length) {
        const d = done + 1;
        speak(`That's the life cycle of ${cycle.name}!`);
        if (d >= ROUNDS) {
          sfx.win();
          dispatch({ type: "award", stars: 2, activity: "science-life" });
          setCelebrate(true);
          setTimeout(() => { setCelebrate(false); setDone(0); setPlaced([]); setNote(""); setI(x => x + 1); }, 2000);
        } else {
          setTimeout(() => { setDone(d); setPlaced([]); setNote(""); setI(x => x + 1); }, 1200);
        }
      }
    } else {
      sfx.wrong();
      setNote("Not yet — what comes first?");
    }
  }

  return (
    <Shell title="Life Cycles 🌱" onBack={onBack}>
      {celebrate && <Confetti />}
      <Pips total={ROUNDS} done={done} current={done} />

      <div className="glass rounded-[1.75rem] p-6 text-center">
        <p className="text-lg font-bold">Put {cycle.name} in order, from the start.</p>

        {/* Ordered slots */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {cycle.stages.map((_, slot) => {
            const idx = placed[slot];
            return (
              <React.Fragment key={slot}>
                <div className={`grid h-20 w-20 place-items-center rounded-2xl text-4xl ${idx === undefined ? "border-4 border-dashed border-ink/20 bg-white/40" : "bg-mint/15 ring-1 ring-mint/40"}`}>
                  {idx === undefined ? <span className="text-xl font-extrabold text-ink-2">{slot + 1}</span> : cycle.stages[idx][0]}
                </div>
                {slot < cycle.stages.length - 1 && <span className="text-xl text-ink-2" aria-hidden>→</span>}
              </React.Fragment>
            );
          })}
        </div>
        <p className="mt-3 min-h-6 text-sm text-ink-2" role="status">{note}</p>
      </div>

      {/* Options to tap */}
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        {options.map(idx => {
          const used = placed.includes(idx);
          return (
            <motion.button key={idx} whileTap={{ scale: 0.9 }} onClick={() => tap(idx)} disabled={used}
              aria-label={cycle.stages[idx][1]}
              className={`glass grid h-24 w-24 place-items-center rounded-3xl ${used ? "opacity-30" : ""}`}>
              <span className="text-5xl" aria-hidden>{cycle.stages[idx][0]}</span>
            </motion.button>
          );
        })}
      </div>
    </Shell>
  );
}
