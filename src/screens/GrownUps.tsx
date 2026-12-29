/**
 * For grown-ups — privacy, limits, curriculum and how to install.
 * Opened from the welcome page, which stays on one screen for the children.
 */
import React from "react";
import {
  ShieldCheck, Timer, GraduationCap, HeartHandshake, Tablet, Smartphone, MonitorSmartphone
} from "lucide-react";
import { Shell } from "../components/UI";

export default function GrownUps({ onBack }: { onBack: () => void }) {
  return (
    <Shell title="For grown-ups" onBack={onBack} wide>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { Icon: ShieldCheck, c: "text-mint bg-mint/12", t: "Private by design", d: "Progress, drawings and photos stay on this device. There are no ads, accounts or analytics, and nothing is uploaded." },
            { Icon: Timer, c: "text-coral bg-coral/12", t: "You set the limits", d: "A daily screen-time cap, short reward-game sessions earned by learning, and a PIN-protected parent zone. When time is up, Lamora suggests something to do away from the screen." },
            { Icon: GraduationCap, c: "text-tint bg-tint/12", t: "Follows a real curriculum", d: "Workbooks map to the Cambridge Early Years and Primary frameworks, from Pre-Primary 1 to Grade 3." }
          ].map(f => (
            <article key={f.t} className="glass h-full rounded-[1.75rem] p-7">
                <span className={`grid h-12 w-12 place-items-center rounded-2xl ${f.c}`}><f.Icon size={24} aria-hidden /></span>
                <h3 className="mt-4 font-display text-[1.45rem] font-bold leading-tight tracking-tight">{f.t}</h3>
                <p className="mt-2 text-ink-2">{f.d}</p>
              </article>
          ))}
        </div>

      <section className="mt-4 grid gap-4 md:grid-cols-2">
          <article className="relative h-full overflow-hidden rounded-[2rem] p-8 text-white" style={{ background: "linear-gradient(140deg,#7566ff,#3b2bc2)" }}>
            <span aria-hidden className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/15 blur-2xl" />
            <HeartHandshake size={30} aria-hidden />
            <h3 className="mt-4 font-display text-[1.9rem] font-bold leading-[1.08] tracking-tight">Gentle with mistakes</h3>
            <p className="mt-3 text-white/85">
              A wrong answer gets a hint and another try. Children earn game time by learning, and there is nothing to buy.
            </p>
          </article>
          <article className="glass h-full rounded-[2rem] p-8">
            <MonitorSmartphone size={30} className="text-tint" aria-hidden />
            <h3 className="mt-4 font-display text-[1.9rem] font-bold leading-[1.08] tracking-tight">How to install</h3>
            <ul className="mt-4 space-y-3 text-ink-2">
              <li className="flex gap-3"><Tablet size={20} className="mt-0.5 shrink-0 text-tint" aria-hidden /><span><b className="text-ink">iPad & iPhone:</b> in Safari tap Share, then <i>Add to Home Screen</i>.</span></li>
              <li className="flex gap-3"><Smartphone size={20} className="mt-0.5 shrink-0 text-tint" aria-hidden /><span><b className="text-ink">Android:</b> install the Lamora app, or Chrome menu → <i>Install app</i>.</span></li>
              <li className="flex gap-3"><MonitorSmartphone size={20} className="mt-0.5 shrink-0 text-tint" aria-hidden /><span><b className="text-ink">Mac & Windows:</b> use the install button in the address bar.</span></li>
            </ul>
            <p className="mt-4 text-sm font-semibold text-ink-2">After the first visit it works without internet.</p>
          </article>
      </section>
    </Shell>
  );
}
