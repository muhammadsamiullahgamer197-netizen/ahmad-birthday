import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playFireworkBoom, playHappyBirthday } from "@/lib/sounds";
import { speak, initVoices } from "@/lib/speak";

interface Props {
  onComplete: () => void;
}

function RobotAvatar({
  dancing = false,
  mouthOpen = false,
  eyeColor = "#00BFFF",
  size = 100,
}: {
  dancing?: boolean;
  mouthOpen?: boolean;
  eyeColor?: string;
  size?: number;
}) {
  const scale = size / 100;
  return (
    <div
      className="relative select-none"
      style={{
        animation: dancing
          ? "robotDance 0.45s ease-in-out infinite alternate"
          : "robotFloat 3s ease-in-out infinite",
        width: size,
        height: size * 1.3,
        transform: `scale(${scale})`,
        transformOrigin: "bottom center",
      }}
    >
      {/* Head */}
      <div
        style={{
          position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)",
          width: 70, height: 60, borderRadius: 14,
          background: "linear-gradient(145deg, #1e1e38, #12122a)",
          border: `2px solid ${eyeColor}80`,
          boxShadow: `0 0 24px ${eyeColor}50, inset 0 1px 0 rgba(255,255,255,0.05)`,
        }}
      >
        <div style={{ position: "absolute", top: 14, left: 10, width: 16, height: mouthOpen ? 14 : 9, borderRadius: mouthOpen ? "50%" : 5, background: eyeColor, boxShadow: `0 0 10px ${eyeColor}, 0 0 20px ${eyeColor}60`, transition: "all 0.12s" }} />
        <div style={{ position: "absolute", top: 14, right: 10, width: 16, height: mouthOpen ? 14 : 9, borderRadius: mouthOpen ? "50%" : 5, background: eyeColor, boxShadow: `0 0 10px ${eyeColor}, 0 0 20px ${eyeColor}60`, transition: "all 0.12s" }} />
        <div
          style={{
            position: "absolute", bottom: 10, left: "50%", transform: "translateX(-50%)",
            width: mouthOpen ? 34 : 24, height: mouthOpen ? 14 : 5,
            borderRadius: mouthOpen ? "0 0 12px 12px" : 3,
            background: mouthOpen ? "#080820" : `${eyeColor}90`,
            border: mouthOpen ? `1px solid ${eyeColor}60` : "none",
            boxShadow: mouthOpen ? `0 0 8px ${eyeColor}40` : `0 0 6px ${eyeColor}80`,
            transition: "all 0.12s",
            overflow: "hidden",
          }}
        >
          {mouthOpen && <div style={{ position: "absolute", bottom: 3, left: "50%", transform: "translateX(-50%)", width: 20, height: 3, borderRadius: 2, background: eyeColor, opacity: 0.6 }} />}
        </div>
        <div style={{ position: "absolute", top: -20, left: "50%", transform: "translateX(-50%)", width: 3, height: 20, background: `linear-gradient(180deg, ${eyeColor}, transparent)` }}>
          <div style={{ position: "absolute", top: -7, left: -5, width: 12, height: 12, borderRadius: "50%", background: eyeColor, boxShadow: `0 0 12px ${eyeColor}, 0 0 24px ${eyeColor}60`, animation: "pulse 1.5s ease-in-out infinite" }} />
        </div>
      </div>
      {/* Body */}
      <div
        style={{
          position: "absolute", top: 68, left: "50%", transform: "translateX(-50%)",
          width: 80, height: 52, borderRadius: 12,
          background: "linear-gradient(145deg, #0d3260, #091c42)",
          border: `2px solid ${eyeColor}40`,
          boxShadow: `0 0 16px ${eyeColor}20, inset 0 1px 0 rgba(255,255,255,0.04)`,
        }}
      >
        <div style={{ position: "absolute", top: 10, left: "50%", transform: "translateX(-50%)", width: 32, height: 6, borderRadius: 3, background: `${eyeColor}60`, boxShadow: `0 0 8px ${eyeColor}40` }} />
        <div style={{ position: "absolute", top: 24, left: "50%", transform: "translateX(-50%)", width: 20, height: 5, borderRadius: 3, background: "rgba(0,191,255,0.5)", boxShadow: "0 0 6px rgba(0,191,255,0.4)" }} />
      </div>
      {/* Arms */}
      <div style={{ position: "absolute", top: 72, left: -10, width: 14, height: 38, borderRadius: 7, background: "linear-gradient(180deg, #16213e, #0d1a30)", border: `1px solid ${eyeColor}30` }} />
      <div style={{ position: "absolute", top: 72, right: -10, width: 14, height: 38, borderRadius: 7, background: "linear-gradient(180deg, #16213e, #0d1a30)", border: `1px solid ${eyeColor}30` }} />
      {/* Legs */}
      <div style={{ position: "absolute", top: 120, left: 16, width: 14, height: 18, borderRadius: "0 0 7px 7px", background: "#0a1428", border: `1px solid ${eyeColor}20` }} />
      <div style={{ position: "absolute", top: 120, right: 16, width: 14, height: 18, borderRadius: "0 0 7px 7px", background: "#0a1428", border: `1px solid ${eyeColor}20` }} />
    </div>
  );
}

const DAYS_IN_MAY = 31;
const FIRST_DAY_OF_WEEK = 3;

const INTRO_LINES = [
  { text: "Hey! What's today's date?", pause: 0 },
];

const REACTION_LINES = [
  { text: "Wait… 7 May?", pause: 1800 },
  { text: "That's not just a date…", pause: 1800 },
  { text: "It's a very special day.", pause: 1500 },
  { text: "It's your birthday, Ahmad Shahzad! Happy Birthday!", pause: 0 },
];

export function RobotIntro({ onComplete }: Props) {
  const [phase, setPhase] = useState<"intro" | "calendar" | "reaction" | "fireworks">("intro");
  const [reactionStep, setReactionStep] = useState(0);
  const [mouthOpen, setMouthOpen] = useState(false);
  const [displayedText, setDisplayedText] = useState("");
  const [calendarCountdown, setCalendarCountdown] = useState(3);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const particlesRef = useRef<{ x: number; y: number; vx: number; vy: number; life: number; color: string }[]>([]);

  useEffect(() => {
    initVoices().then(() => {});
    return () => { window.speechSynthesis.cancel(); };
  }, []);

  const speakLine = useCallback((text: string, onDone?: () => void) => {
    setDisplayedText("");
    let i = 0;
    const iv = setInterval(() => {
      i++;
      setDisplayedText(text.slice(0, i));
      if (i >= text.length) clearInterval(iv);
    }, 38);

    const mouthInterval = setInterval(() => {
      setMouthOpen((prev) => !prev);
    }, 160);

    speak(text, {
      rate: 0.88,
      pitch: 1.15,
      onEnd: () => {
        clearInterval(mouthInterval);
        setMouthOpen(false);
        if (onDone) setTimeout(onDone, 300);
      },
    });

    return () => {
      clearInterval(iv);
      clearInterval(mouthInterval);
    };
  }, []);

  // Phase: intro
  useEffect(() => {
    if (phase !== "intro") return;
    const t = setTimeout(() => {
      speakLine(INTRO_LINES[0].text, () => {
        setTimeout(() => setPhase("calendar"), 500);
      });
    }, 800);
    return () => clearTimeout(t);
  }, [phase, speakLine]);

  // Phase: calendar — auto-advance to reaction after 3s countdown
  useEffect(() => {
    if (phase !== "calendar") return;
    setCalendarCountdown(3);
    const tick = setInterval(() => {
      setCalendarCountdown((c) => {
        if (c <= 1) {
          clearInterval(tick);
          setReactionStep(0);
          setPhase("reaction");
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(tick);
  }, [phase]);

  // Phase: reaction steps
  useEffect(() => {
    if (phase !== "reaction") return;
    const line = REACTION_LINES[reactionStep];
    if (!line) return;

    speakLine(line.text, () => {
      if (reactionStep >= REACTION_LINES.length - 1) {
        setTimeout(() => setPhase("fireworks"), 800);
      } else {
        setTimeout(() => setReactionStep((s) => s + 1), line.pause);
      }
    });
  }, [phase, reactionStep, speakLine]);

  // Phase: fireworks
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
        const speed = Math.random() * 4 + 1.5;
        particlesRef.current.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, color: col });
      }
      playFireworkBoom();
    };

    const positions = [[0.15, 0.25], [0.5, 0.15], [0.85, 0.25], [0.3, 0.45], [0.7, 0.4]];
    positions.forEach(([px, py], i) => {
      setTimeout(() => explode(canvas.width * px, canvas.height * py), i * 450);
    });

    setTimeout(() => playHappyBirthday(0.4), 300);

    const draw = () => {
      ctx.fillStyle = "rgba(0,0,0,0.14)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.06; p.life -= 0.013;
        if (p.life <= 0) { particlesRef.current.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.5 * p.life, 0, Math.PI * 2);
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 4;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
      }
      rafRef.current = requestAnimationFrame(draw);
    };
    draw();

    const t = setTimeout(() => onComplete(), 5000);
    return () => { cancelAnimationFrame(rafRef.current); clearTimeout(t); };
  }, [phase, onComplete]);

  const currentText =
    phase === "intro" || phase === "calendar" ? displayedText
    : phase === "reaction" ? displayedText
    : REACTION_LINES[REACTION_LINES.length - 1].text;

  const isMobile = window.innerWidth < 640;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-black overflow-hidden"
      data-testid="robot-intro"
      style={{
        background: "radial-gradient(ellipse 80% 70% at 50% 60%, rgba(8,8,32,1) 0%, #000 100%)",
      }}
    >
      {phase === "fireworks" && <canvas ref={canvasRef} className="absolute inset-0" />}

      {/* Star field — fewer on mobile */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: isMobile ? 25 : 60 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-yellow-400"
            style={{
              width: Math.random() * 2 + 0.5,
              height: Math.random() * 2 + 0.5,
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.5 + 0.1,
              animation: `pulse ${Math.random() * 3 + 2}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 3}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex flex-col items-center gap-5 px-4 w-full max-w-md">
        {/* Robot */}
        <motion.div
          initial={{ scale: 0, opacity: 0, y: 40 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: "spring", bounce: 0.55, duration: 0.8 }}
        >
          <RobotAvatar
            dancing={phase === "fireworks"}
            mouthOpen={mouthOpen}
            eyeColor={phase === "fireworks" ? "#FFD700" : "#00BFFF"}
            size={isMobile ? 80 : 100}
          />
        </motion.div>

        {/* Speech bubble */}
        <AnimatePresence mode="wait">
          {currentText && (
            <motion.div
              key={phase === "reaction" ? `r${reactionStep}` : phase}
              initial={{ opacity: 0, y: 12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
              className="relative rounded-2xl px-5 py-4 max-w-xs w-full text-center"
              style={{
                background: "rgba(255,255,255,0.04)",
                backdropFilter: "blur(24px)",
                border: "1px solid rgba(212,175,55,0.5)",
                boxShadow: "0 0 40px rgba(212,175,55,0.12), inset 0 1px 0 rgba(255,255,255,0.05)",
              }}
            >
              <div style={{ position: "absolute", top: -10, left: "50%", transform: "translateX(-50%)", width: 0, height: 0, borderLeft: "10px solid transparent", borderRight: "10px solid transparent", borderBottom: "10px solid rgba(212,175,55,0.4)" }} />
              <p
                style={{ fontFamily: "'Playfair Display', serif", fontSize: isMobile ? "1rem" : "1.125rem" }}
                className="text-white leading-relaxed min-h-[1.6rem]"
              >
                {currentText}
                {phase !== "fireworks" && <span className="inline-block w-0.5 h-5 bg-yellow-400 ml-1 align-middle animate-pulse" />}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Calendar */}
        {phase === "calendar" && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl p-4 w-full"
            style={{
              background: "rgba(255,255,255,0.04)",
              backdropFilter: "blur(24px)",
              border: "1px solid rgba(212,175,55,0.3)",
              boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
            }}
          >
            <div className="text-center mb-3">
              <p style={{ fontFamily: "'Playfair Display', serif" }} className="text-yellow-400 text-lg font-bold tracking-widest">
                MAY 2026
              </p>
            </div>
            <div className="grid grid-cols-7 gap-1 mb-1">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                <div key={d} className="text-center text-yellow-600/50 text-xs font-semibold py-1">{d}</div>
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
                    onClick={() => {
                      if (isTarget) { setReactionStep(0); setPhase("reaction"); }
                    }}
                    className="aspect-square flex items-center justify-center rounded-xl text-sm font-semibold transition-all duration-200"
                    style={{
                      background: isTarget
                        ? "linear-gradient(135deg, #b8860b, #ffd700, #ffe84d)"
                        : "transparent",
                      color: isTarget ? "#000" : "rgba(255,255,255,0.18)",
                      cursor: isTarget ? "pointer" : "default",
                      boxShadow: isTarget ? "0 0 20px rgba(212,175,55,0.7), 0 0 40px rgba(212,175,55,0.3)" : "none",
                      fontFamily: "'Inter', sans-serif",
                      fontSize: isTarget ? "0.95rem" : "0.75rem",
                      animation: isTarget ? "pulse 1.5s ease-in-out infinite" : "none",
                    }}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
            {/* Auto-advance hint */}
            <p className="mt-3 text-center text-yellow-400/60 text-xs tracking-widest" style={{ fontFamily: "'Inter', sans-serif" }}>
              TAP <span className="text-yellow-400 font-bold">7</span> OR WAIT {calendarCountdown}s…
            </p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
