import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playFirework, playBirthdayFanfare } from "@/lib/sounds";

interface Props {
  onComplete: () => void;
}

function RobotAvatar({ dancing = false }: { dancing?: boolean }) {
  return (
    <div
      className="relative select-none"
      style={{
        animation: dancing ? "robotDance 0.5s ease-in-out infinite alternate" : "robotFloat 3s ease-in-out infinite",
        width: 100,
        height: 130,
      }}
    >
      {/* Head */}
      <div
        style={{
          position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)",
          width: 70, height: 60, borderRadius: 12,
          background: "linear-gradient(135deg, #1a1a2e, #16213e)",
          border: "2px solid rgba(212,175,55,0.6)",
          boxShadow: "0 0 20px rgba(212,175,55,0.3)",
        }}
      >
        {/* Eyes */}
        <div style={{ position: "absolute", top: 16, left: 12, width: 14, height: 10, borderRadius: 5, background: "#00BFFF", boxShadow: "0 0 8px #00BFFF" }} />
        <div style={{ position: "absolute", top: 16, right: 12, width: 14, height: 10, borderRadius: 5, background: "#00BFFF", boxShadow: "0 0 8px #00BFFF" }} />
        {/* Mouth */}
        <div style={{ position: "absolute", bottom: 12, left: "50%", transform: "translateX(-50%)", width: 30, height: 5, borderRadius: 3, background: "rgba(212,175,55,0.8)", boxShadow: "0 0 6px rgba(212,175,55,0.8)" }} />
        {/* Antenna */}
        <div style={{ position: "absolute", top: -18, left: "50%", transform: "translateX(-50%)", width: 3, height: 18, background: "rgba(212,175,55,0.7)" }}>
          <div style={{ position: "absolute", top: -5, left: -4, width: 10, height: 10, borderRadius: "50%", background: "#ffd700", boxShadow: "0 0 8px #ffd700" }} />
        </div>
      </div>
      {/* Body */}
      <div
        style={{
          position: "absolute", top: 68, left: "50%", transform: "translateX(-50%)",
          width: 80, height: 50, borderRadius: 10,
          background: "linear-gradient(135deg, #0f3460, #16213e)",
          border: "2px solid rgba(212,175,55,0.4)",
        }}
      >
        <div style={{ position: "absolute", top: 10, left: "50%", transform: "translateX(-50%)", width: 30, height: 6, borderRadius: 3, background: "rgba(212,175,55,0.5)" }} />
        <div style={{ position: "absolute", top: 24, left: "50%", transform: "translateX(-50%)", width: 20, height: 5, borderRadius: 3, background: "rgba(0,191,255,0.6)" }} />
      </div>
      {/* Arms */}
      <div style={{ position: "absolute", top: 72, left: -8, width: 14, height: 36, borderRadius: 7, background: "#16213e", border: "1px solid rgba(212,175,55,0.3)" }} />
      <div style={{ position: "absolute", top: 72, right: -8, width: 14, height: 36, borderRadius: 7, background: "#16213e", border: "1px solid rgba(212,175,55,0.3)" }} />
      {/* Legs */}
      <div style={{ position: "absolute", top: 118, left: 18, width: 14, height: 16, borderRadius: "0 0 6px 6px", background: "#0f3460" }} />
      <div style={{ position: "absolute", top: 118, right: 18, width: 14, height: 16, borderRadius: "0 0 6px 6px", background: "#0f3460" }} />
    </div>
  );
}

function useTypewriter(text: string, speed = 40, active = true) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!active) return;
    setDisplayed("");
    setDone(false);
    let i = 0;
    const iv = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) { clearInterval(iv); setDone(true); }
    }, speed);
    return () => clearInterval(iv);
  }, [text, speed, active]);
  return { displayed, done };
}

const DAYS_IN_MAY = 31;
const FIRST_DAY_OF_WEEK = 3; // May 2026 starts on Friday (0=Sun)

export function RobotIntro({ onComplete }: Props) {
  const [phase, setPhase] = useState<"intro" | "calendar" | "reaction" | "fireworks">("intro");
  const [reactionStep, setReactionStep] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const particlesRef = useRef<{ x: number; y: number; vx: number; vy: number; life: number; color: string }[]>([]);

  const introText = "Hey! What's today's date?";
  const reactions = [
    "Wait… 7 May?",
    "That's not just a date…",
    "It's a very special day.",
    "It's your birthday, Ahmad Shahzad! Happy Birthday! 🎉",
  ];
  const delays = [1600, 1600, 1400, 0];

  const { displayed: introDisplayed, done: introDone } = useTypewriter(introText, 45, phase === "intro");
  const { displayed: reactionDisplayed, done: reactionDone } = useTypewriter(
    reactions[reactionStep] ?? "",
    50,
    phase === "reaction"
  );

  useEffect(() => {
    if (phase === "intro" && introDone) {
      setTimeout(() => setPhase("calendar"), 800);
    }
  }, [introDone, phase]);

  useEffect(() => {
    if (phase !== "reaction") return;
    if (!reactionDone) return;
    const isLast = reactionStep >= reactions.length - 1;
    if (isLast) {
      setTimeout(() => { setPhase("fireworks"); }, 1200);
      return;
    }
    const delay = delays[reactionStep] ?? 1500;
    const t = setTimeout(() => setReactionStep((s) => s + 1), delay);
    return () => clearTimeout(t);
  }, [reactionDone, reactionStep, phase]);

  // Fireworks canvas
  useEffect(() => {
    if (phase !== "fireworks") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const COLORS_FW = ["#FFD700", "#FFA500", "#FF69B4", "#00BFFF", "#ADFF2F", "#FFFFFF"];
    const explode = (x: number, y: number) => {
      const col = COLORS_FW[Math.floor(Math.random() * COLORS_FW.length)];
      for (let i = 0; i < 80; i++) {
        const angle = (Math.PI * 2 * i) / 80;
        const speed = Math.random() * 4 + 1;
        particlesRef.current.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, color: col });
      }
    };
    const positions = [[0.2, 0.3], [0.5, 0.2], [0.8, 0.3], [0.35, 0.5], [0.65, 0.5]];
    positions.forEach(([px, py], i) => {
      setTimeout(() => {
        explode((canvas.width * px), (canvas.height * py));
        playFirework();
      }, i * 400);
    });
    setTimeout(() => playBirthdayFanfare(), 500);

    const draw = () => {
      ctx.fillStyle = "rgba(0,0,0,0.15)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.06; p.life -= 0.014;
        if (p.life <= 0) { particlesRef.current.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.5 * p.life, 0, Math.PI * 2);
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      rafRef.current = requestAnimationFrame(draw);
    };
    draw();

    const t = setTimeout(() => { onComplete(); }, 3500);
    return () => { cancelAnimationFrame(rafRef.current); clearTimeout(t); };
  }, [phase, onComplete]);

  const currentMsg = phase === "intro" ? introDisplayed : phase === "reaction" ? reactionDisplayed : reactions[reactions.length - 1];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-black overflow-hidden"
      data-testid="robot-intro"
    >
      {phase === "fireworks" && (
        <canvas ref={canvasRef} className="absolute inset-0" />
      )}

      <div className="relative z-10 flex flex-col items-center gap-6 px-4 w-full max-w-md">
        <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", bounce: 0.5 }}>
          <RobotAvatar dancing={phase === "fireworks"} />
        </motion.div>

        <AnimatePresence mode="wait">
          {(phase === "intro" || phase === "reaction" || phase === "fireworks") && (
            <motion.div
              key={phase === "reaction" ? `r${reactionStep}` : phase}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="relative rounded-2xl px-6 py-4 max-w-xs text-center"
              style={{
                background: "rgba(255,255,255,0.05)",
                backdropFilter: "blur(20px)",
                border: "1px solid rgba(212,175,55,0.4)",
                boxShadow: "0 0 30px rgba(212,175,55,0.1)",
              }}
            >
              <p
                style={{ fontFamily: "'Playfair Display', serif" }}
                className="text-white text-lg leading-relaxed min-h-[2rem]"
              >
                {currentMsg}
                <span className="inline-block w-0.5 h-5 bg-yellow-400 ml-1 animate-pulse" />
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {phase === "calendar" && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="rounded-2xl p-5 w-full"
            style={{
              background: "rgba(255,255,255,0.04)",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(212,175,55,0.3)",
            }}
          >
            <div className="text-center mb-4">
              <p style={{ fontFamily: "'Playfair Display', serif" }} className="text-yellow-400 text-xl font-bold">May 2026</p>
            </div>
            <div className="grid grid-cols-7 gap-1 mb-2">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                <div key={d} className="text-center text-yellow-600/60 text-xs font-medium py-1">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: FIRST_DAY_OF_WEEK }).map((_, i) => <div key={`e${i}`} />)}
              {Array.from({ length: DAYS_IN_MAY }).map((_, i) => {
                const day = i + 1;
                const isTarget = day === 7;
                return (
                  <button
                    key={day}
                    data-testid={`day-${day}`}
                    disabled={!isTarget}
                    onClick={() => {
                      if (isTarget) { setPhase("reaction"); }
                    }}
                    className="aspect-square flex items-center justify-center rounded-lg text-sm font-medium transition-all"
                    style={{
                      background: isTarget ? "linear-gradient(135deg, #b8860b, #ffd700)" : "transparent",
                      color: isTarget ? "#000" : "rgba(255,255,255,0.2)",
                      cursor: isTarget ? "pointer" : "default",
                      boxShadow: isTarget ? "0 0 16px rgba(212,175,55,0.6)" : "none",
                      fontFamily: "'Inter', sans-serif",
                      transform: "scale(1)",
                    }}
                    onMouseEnter={(e) => { if (isTarget) (e.currentTarget as HTMLButtonElement).style.transform = "scale(1.15)"; }}
                    onMouseLeave={(e) => { if (isTarget) (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)"; }}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
            <p className="mt-4 text-center text-yellow-600/50 text-xs" style={{ fontFamily: "'Inter', sans-serif" }}>
              Select the date above
            </p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
