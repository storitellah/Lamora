/**
 * Science Lab — the hands-on science hub.
 *
 * Every experiment is a safe, on-screen simulation: nothing to spill, nothing
 * sharp, nothing to swallow. A child predicts, tries it, and sees what really
 * happens, then gets the reason in one plain sentence. Each experiment awards
 * stars through the same learn-to-earn loop as the rest of the app.
 */
import React, { useState } from "react";
import { Droplets, Magnet, Flame, Lightbulb, Sprout } from "lucide-react";
import { Shell, Tile } from "../components/UI";
import { SinkOrFloat, MagnetLab, StatesOfMatter, LightTheBulb, LifeCycles } from "./science/Experiments";

type Lab = "sink" | "magnet" | "matter" | "circuit" | "life";

const LABS: { id: Lab; name: string; icon: React.ReactNode }[] = [
  { id: "sink",    name: "Sink or Float?", icon: <Droplets className="text-sky" /> },
  { id: "magnet",  name: "Magnet Lab",     icon: <Magnet className="text-coral" /> },
  { id: "matter",  name: "Hot & Cold",     icon: <Flame className="text-sun" /> },
  { id: "circuit", name: "Light the Bulb", icon: <Lightbulb className="text-plum" /> },
  { id: "life",    name: "Life Cycles",    icon: <Sprout className="text-mint" /> }
];

export default function Science({ onExit }: { onExit: () => void }) {
  const [open, setOpen] = useState<Lab | null>(null);
  const back = () => setOpen(null);

  if (open === "sink") return <SinkOrFloat onBack={back} />;
  if (open === "magnet") return <MagnetLab onBack={back} />;
  if (open === "matter") return <StatesOfMatter onBack={back} />;
  if (open === "circuit") return <LightTheBulb onBack={back} />;
  if (open === "life") return <LifeCycles onBack={back} />;

  return (
    <Shell title="Science Lab 🔬" onBack={onExit} wide>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {LABS.map(l => (
          <Tile key={l.id} icon={l.icon} label={l.name} onClick={() => setOpen(l.id)} />
        ))}
      </div>
    </Shell>
  );
}
