import { useState } from "react";
import { AnimatePresence } from "framer-motion";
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

type Phase = "loading" | "robot" | "main";

export default function Home() {
  const [phase, setPhase] = useState<Phase>("loading");

  return (
    <div
      className="relative bg-black"
      style={{ cursor: "none" }}
      data-testid="home-page"
    >
      <CustomCursor />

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
