import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { CountdownGate } from "@/components/CountdownGate";
import { LoadingScene } from "@/components/sections/LoadingScene";
import { RobotIntro } from "@/components/sections/RobotIntro";
import { HeroSection } from "@/components/sections/HeroSection";
import { FireworksSection } from "@/components/sections/FireworksSection";
import { CakeScene } from "@/components/sections/CakeScene";
import { PartyMode } from "@/components/sections/PartyMode";
import { MemoryCards } from "@/components/sections/MemoryCards";
import { FinalMessage } from "@/components/sections/FinalMessage";
import { CustomCursor } from "@/components/CustomCursor";
import { MusicToggle } from "@/components/MusicToggle";

type Phase = "countdown" | "loading" | "robot" | "main";

const TARGET = new Date("2026-05-07T00:00:00");
const isUnlocked = () =>
  Date.now() >= TARGET.getTime() ||
  new URLSearchParams(window.location.search).get("preview") === "true";

export default function Home() {
  const [phase, setPhase] = useState<Phase>(isUnlocked() ? "loading" : "countdown");

  return (
    <div
      className="relative bg-black"
      style={{ cursor: "none" }}
      data-testid="home-page"
    >
      <CustomCursor />

      <AnimatePresence>
        {phase === "countdown" && (
          <CountdownGate onUnlocked={() => setPhase("loading")} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase === "loading" && (
          <LoadingScene onComplete={() => setPhase("robot")} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase === "robot" && (
          <RobotIntro onComplete={() => setPhase("main")} />
        )}
      </AnimatePresence>

      {phase === "main" && (
        <div>
          <HeroSection />
          <FireworksSection />
          <CakeScene />
          <PartyMode />
          <MemoryCards />
          <FinalMessage />
          <MusicToggle />
        </div>
      )}
    </div>
  );
}
