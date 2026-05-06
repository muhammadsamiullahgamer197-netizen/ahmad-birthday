import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const TARGET = new Date("2026-05-07T00:00:00");

function getTimeLeft() {
  const diff = TARGET.getTime() - Date.now();
  if (diff <= 0) return null;
  const total = Math.max(0, diff);
  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  const hours = Math.floor((total % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((total % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((total % (1000 * 60)) / 1000);
  return { days, hours, minutes, seconds };
}

interface Props {
  onUnlocked: () => void;
}

function TimeUnit({ value, label }: { value: number; label: string }) {
  const str = String(value).padStart(2, "0");
  return (
    <div className="flex flex-col items-center">
      <div
        className="relative"
        style={{
          background: "rgba(255,255,255,0.04)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(212,175,55,0.35)",
          borderRadius: 16,
          padding: "20px 28px",
          minWidth: 90,
          boxShadow: "0 0 40px rgba(212,175,55,0.1), inset 0 1px 0 rgba(255,255,255,0.05)",
        }}
      >
        {/* Reflection line */}
        <div style={{ position: "absolute", top: 0, left: "10%", right: "10%", height: 1, background: "linear-gradient(90deg, transparent, rgba(212,175,55,0.4), transparent)", borderRadius: 1 }} />

        <AnimatePresence mode="popLayout">
          <motion.span
            key={str}
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "clamp(2rem, 6vw, 3.5rem)",
              fontWeight: 900,
              background: "linear-gradient(180deg, #fffacd 0%, #ffd700 50%, #b8860b 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              display: "block",
              lineHeight: 1,
              letterSpacing: "-0.02em",
            }}
          >
            {str}
          </motion.span>
        </AnimatePresence>
      </div>
      <span
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: "0.65rem",
          letterSpacing: "0.25em",
          color: "rgba(212,175,55,0.5)",
          marginTop: 10,
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
    </div>
  );
}

export function CountdownGate({ onUnlocked }: Props) {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft());
  const [unlocking, setUnlocking] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSecretClick = () => {
    clickCountRef.current += 1;
    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    if (clickCountRef.current >= 5) {
      clickCountRef.current = 0;
      setUnlocking(true);
      setTimeout(onUnlocked, 2400);
    } else {
      clickTimerRef.current = setTimeout(() => {
        clickCountRef.current = 0;
      }, 2000);
    }
  };

  useEffect(() => {
    if (!timeLeft) {
      onUnlocked();
      return;
    }
    const iv = setInterval(() => {
      const t = getTimeLeft();
      setTimeLeft(t);
      if (!t) {
        clearInterval(iv);
        setUnlocking(true);
        setTimeout(onUnlocked, 2400);
      }
    }, 1000);
    return () => clearInterval(iv);
  }, []);

  // Particle star field
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const stars: { x: number; y: number; r: number; speed: number; phase: number }[] = [];
    for (let i = 0; i < 220; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.6 + 0.3,
        speed: Math.random() * 0.004 + 0.002,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Shooting stars
    const shooters: { x: number; y: number; vx: number; vy: number; life: number; len: number }[] = [];
    const spawnShooter = () => {
      shooters.push({
        x: Math.random() * canvas.width * 0.7,
        y: Math.random() * canvas.height * 0.5,
        vx: 4 + Math.random() * 3,
        vy: 1.5 + Math.random() * 2,
        life: 1,
        len: 60 + Math.random() * 80,
      });
    };
    const shooterInterval = setInterval(spawnShooter, 3500);

    let t = 0;
    let raf: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      t += 0.016;

      // Stars
      stars.forEach((s) => {
        const opacity = 0.2 + 0.6 * Math.abs(Math.sin(t * s.speed * 60 + s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212,175,55,${opacity})`;
        ctx.shadowBlur = 4;
        ctx.shadowColor = "rgba(212,175,55,0.5)";
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Shooting stars
      for (let i = shooters.length - 1; i >= 0; i--) {
        const s = shooters[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.018;
        if (s.life <= 0) { shooters.splice(i, 1); continue; }
        const grad = ctx.createLinearGradient(s.x - s.vx * s.len / s.vx, s.y - s.vy * s.len / s.vx, s.x, s.y);
        grad.addColorStop(0, "transparent");
        grad.addColorStop(1, `rgba(255,240,180,${s.life})`);
        ctx.beginPath();
        ctx.moveTo(s.x - s.vx * 12, s.y - s.vy * 12);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      raf = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(shooterInterval);
      window.removeEventListener("resize", resize);
    };
  }, []);

  if (!timeLeft && !unlocking) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        animate={unlocking ? { opacity: 0, scale: 1.04 } : { opacity: 1 }}
        transition={{ duration: 1.2, ease: "easeInOut" }}
        className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden"
        style={{ background: "#000005" }}
        data-testid="countdown-gate"
      >
        <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

        {/* Radial glow center */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(212,175,55,0.06) 0%, transparent 65%)" }} />

        <div className="relative z-10 flex flex-col items-center gap-10 px-6 text-center">
          {/* Lock icon */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, type: "spring", bounce: 0.5 }}
            className="relative"
          >
            <div
              style={{
                width: 72, height: 72, borderRadius: 20,
                background: "rgba(212,175,55,0.08)",
                border: "2px solid rgba(212,175,55,0.4)",
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 0 40px rgba(212,175,55,0.2), 0 0 80px rgba(212,175,55,0.07)",
                fontSize: "2rem",
              }}
            >
              🔒
            </div>
            <motion.div
              animate={{ opacity: [0.3, 0.8, 0.3] }}
              transition={{ duration: 2.5, repeat: Infinity }}
              className="absolute inset-0 rounded-2xl"
              style={{ boxShadow: "0 0 60px rgba(212,175,55,0.4)", borderRadius: 20 }}
            />
          </motion.div>

          {/* Title */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="space-y-3"
          >
            <p
              style={{ fontFamily: "'Playfair Display', serif", letterSpacing: "0.15em" }}
              className="text-yellow-600/60 text-sm tracking-[0.3em] uppercase"
            >
              Something special is coming
            </p>
            <h1
              style={{
                fontFamily: "'Playfair Display', serif",
                background: "linear-gradient(180deg, #fffacd 0%, #ffd700 50%, #9a6e00 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontSize: "clamp(1.8rem, 5vw, 3rem)",
                lineHeight: 1.2,
              }}
              className="font-black"
            >
              A Gift for Ahmad Shahzad
            </h1>
            <p
              style={{ fontFamily: "'Inter', sans-serif" }}
              className="text-white/30 text-sm tracking-wider"
            >
              This experience unlocks on{" "}
              <span className="text-yellow-500/70">May 7, 2026 at midnight</span>
            </p>
          </motion.div>

          {/* Countdown */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="flex items-end gap-4 md:gap-6"
          >
            <TimeUnit value={timeLeft?.days ?? 0} label="Days" />
            <div
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: "clamp(2rem, 5vw, 3rem)",
                color: "rgba(212,175,55,0.5)",
                paddingBottom: "28px",
                lineHeight: 1,
              }}
            >
              :
            </div>
            <TimeUnit value={timeLeft?.hours ?? 0} label="Hours" />
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2rem, 5vw, 3rem)", color: "rgba(212,175,55,0.5)", paddingBottom: "28px", lineHeight: 1 }}>:</div>
            <TimeUnit value={timeLeft?.minutes ?? 0} label="Minutes" />
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2rem, 5vw, 3rem)", color: "rgba(212,175,55,0.5)", paddingBottom: "28px", lineHeight: 1 }}>:</div>
            <TimeUnit value={timeLeft?.seconds ?? 0} label="Seconds" />
          </motion.div>

          {/* Divider */}
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ delay: 1, duration: 0.8 }}
            className="flex items-center gap-4 w-full max-w-sm"
          >
            <div className="h-px flex-1" style={{ background: "linear-gradient(90deg, transparent, rgba(212,175,55,0.4))" }} />
            <div className="w-1.5 h-1.5 rounded-full bg-yellow-600/50" />
            <div className="h-px flex-1" style={{ background: "linear-gradient(270deg, transparent, rgba(212,175,55,0.4))" }} />
          </motion.div>

          {/* From label */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1 }}
            style={{ fontFamily: "'Inter', sans-serif" }}
            className="text-yellow-600/40 text-xs tracking-[0.3em] uppercase"
          >
            With love — Muhammad Samiullah
          </motion.p>

          {unlocking && (
            <motion.p
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{ fontFamily: "'Playfair Display', serif" }}
              className="text-yellow-300 text-2xl italic"
            >
              It's time… 🎉
            </motion.p>
          )}
        </div>

        {/* Secret invisible unlock button — bottom-left corner, 5 rapid clicks */}
        <button
          onClick={handleSecretClick}
          aria-hidden="true"
          tabIndex={-1}
          style={{
            position: "fixed",
            bottom: 0,
            left: 0,
            width: 48,
            height: 48,
            background: "transparent",
            border: "none",
            outline: "none",
            cursor: "default",
            zIndex: 200,
          }}
        />
      </motion.div>
    </AnimatePresence>
  );
}
