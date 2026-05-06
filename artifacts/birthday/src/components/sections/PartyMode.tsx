import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { gsap } from "gsap";
import { playPartyHorn } from "@/lib/sounds";

function MiniRobot({ index }: { index: number }) {
  const colors = ["#FFD700", "#00BFFF", "#FF69B4", "#ADFF2F"];
  const eyeColor = colors[index % colors.length];
  const delay = index * 0.2;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay + 0.3, duration: 0.5 }}
      style={{
        animation: `robotDance ${0.4 + index * 0.08}s ease-in-out infinite alternate`,
        animationDelay: `${delay}s`,
        display: "inline-block",
      }}
    >
      <div style={{ position: "relative", width: 60, height: 80 }}>
        {/* Head */}
        <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 44, height: 36, borderRadius: 8, background: "linear-gradient(135deg, #1a1a2e, #16213e)", border: `1.5px solid ${eyeColor}40`, boxShadow: `0 0 10px ${eyeColor}30` }}>
          <div style={{ position: "absolute", top: 10, left: 8, width: 9, height: 6, borderRadius: 3, background: eyeColor, boxShadow: `0 0 5px ${eyeColor}` }} />
          <div style={{ position: "absolute", top: 10, right: 8, width: 9, height: 6, borderRadius: 3, background: eyeColor, boxShadow: `0 0 5px ${eyeColor}` }} />
          <div style={{ position: "absolute", top: -10, left: "50%", transform: "translateX(-50%)", width: 2, height: 10, background: "rgba(212,175,55,0.6)" }}>
            <div style={{ position: "absolute", top: -4, left: -3, width: 7, height: 7, borderRadius: "50%", background: "#ffd700" }} />
          </div>
        </div>
        {/* Body */}
        <div style={{ position: "absolute", top: 42, left: "50%", transform: "translateX(-50%)", width: 50, height: 30, borderRadius: 6, background: "linear-gradient(135deg, #0f3460, #16213e)", border: `1px solid ${eyeColor}30` }}>
          <div style={{ position: "absolute", top: 8, left: "50%", transform: "translateX(-50%)", width: 18, height: 4, borderRadius: 2, background: `${eyeColor}60` }} />
        </div>
        {/* Arms dancing */}
        <div style={{ position: "absolute", top: 44, left: -5, width: 9, height: 22, borderRadius: 4, background: "#16213e", transformOrigin: "top center", animation: `armSwing ${0.4 + index * 0.08}s ease-in-out infinite alternate`, animationDelay: `${delay}s` }} />
        <div style={{ position: "absolute", top: 44, right: -5, width: 9, height: 22, borderRadius: 4, background: "#16213e", transformOrigin: "top center", animation: `armSwingR ${0.4 + index * 0.08}s ease-in-out infinite alternate`, animationDelay: `${delay}s` }} />
        {/* Legs */}
        <div style={{ position: "absolute", top: 72, left: 10, width: 9, height: 10, borderRadius: "0 0 4px 4px", background: "#0f3460" }} />
        <div style={{ position: "absolute", top: 72, right: 10, width: 9, height: 10, borderRadius: "0 0 4px 4px", background: "#0f3460" }} />
      </div>
    </motion.div>
  );
}

const EMOJIS = ["🎉", "🎊", "🥳", "🎈", "⭐", "✨"];

export function PartyMode() {
  const [partyStarted, setPartyStarted] = useState(false);
  const [confetti, setConfetti] = useState<{ id: number; emoji: string; x: number; delay: number }[]>([]);
  const discoRef = useRef<HTMLDivElement>(null);
  const confettiId = useRef(0);

  useEffect(() => {
    if (!partyStarted) return;
    const add = () => {
      const newConf = Array.from({ length: 6 }, () => ({
        id: confettiId.current++,
        emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
        x: Math.random() * 90 + 5,
        delay: Math.random() * 0.5,
      }));
      setConfetti((prev) => [...prev.slice(-40), ...newConf]);
    };
    const iv = setInterval(add, partyStarted ? 600 : 1200);
    add();
    return () => clearInterval(iv);
  }, [partyStarted]);

  useEffect(() => {
    if (!discoRef.current || !partyStarted) return;
    const lights = discoRef.current.querySelectorAll<HTMLElement>(".disco-light");
    const tweens: gsap.core.Tween[] = [];
    lights.forEach((light, i) => {
      tweens.push(gsap.to(light, {
        opacity: 0.6, duration: 0.3 + i * 0.1, yoyo: true, repeat: -1, ease: "none",
      }));
    });
    return () => tweens.forEach((t) => t.kill());
  }, [partyStarted]);

  const discoColors = ["#FF00FF", "#00FFFF", "#FF6600", "#00FF00", "#FF0066", "#6600FF"];

  return (
    <section
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-black py-16"
      data-testid="party-mode-section"
    >
      {/* Disco lights */}
      <div ref={discoRef} className="absolute inset-0 pointer-events-none">
        {discoColors.map((col, i) => (
          <div
            key={i}
            className="disco-light absolute rounded-full"
            style={{
              width: `${120 + i * 40}px`, height: `${120 + i * 40}px`,
              background: `radial-gradient(circle, ${col}20 0%, transparent 70%)`,
              top: `${[10, 60, 20, 70, 30, 80][i]}%`,
              left: `${[5, 85, 45, 15, 75, 50][i]}%`,
              transform: "translate(-50%, -50%)",
              opacity: partyStarted ? 0.4 : 0.1,
              transition: "opacity 0.5s",
            }}
          />
        ))}
      </div>

      {/* Floating confetti */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <AnimatePresence>
          {confetti.map((c) => (
            <motion.div
              key={c.id}
              initial={{ y: "110%", opacity: 1 }}
              animate={{ y: "-20%", opacity: 0 }}
              exit={{}}
              transition={{ duration: 3 + Math.random() * 2, delay: c.delay, ease: "linear" }}
              style={{ position: "absolute", left: `${c.x}%`, bottom: 0, fontSize: "1.5rem" }}
            >
              {c.emoji}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <motion.h2
        initial={{ opacity: 0, y: -20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        style={{ fontFamily: "'Playfair Display', serif" }}
        className="text-3xl md:text-5xl text-yellow-400 font-bold text-center mb-4 relative z-10"
      >
        The Crew is Here!
      </motion.h2>
      <p
        style={{ fontFamily: "'Inter', sans-serif" }}
        className="text-white/60 text-center mb-10 relative z-10"
      >
        The whole crew is celebrating you!
      </p>

      <div className="flex items-end justify-center gap-6 md:gap-10 relative z-10 mb-10 flex-wrap">
        {[0, 1, 2, 3].map((i) => <MiniRobot key={i} index={i} />)}
      </div>

      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => { setPartyStarted(true); playPartyHorn(); }}
        data-testid="start-party-btn"
        className="relative z-10 px-10 py-4 rounded-full font-semibold text-lg tracking-wide text-black"
        style={{
          background: partyStarted
            ? "linear-gradient(135deg, #ff69b4, #ffd700, #00bfff)"
            : "linear-gradient(135deg, #b8860b, #ffd700, #fffacd)",
          boxShadow: partyStarted
            ? "0 0 40px rgba(255,105,180,0.6), 0 0 80px rgba(212,175,55,0.3)"
            : "0 0 30px rgba(212,175,55,0.5)",
          fontFamily: "'Inter', sans-serif",
          transition: "background 0.5s, box-shadow 0.5s",
        }}
      >
        {partyStarted ? "Party is ON!" : "Start Party"}
      </motion.button>
    </section>
  );
}
