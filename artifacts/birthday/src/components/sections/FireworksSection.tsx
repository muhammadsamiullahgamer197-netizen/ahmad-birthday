import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { playRocketWhoosh, playFireworkBoom } from "@/lib/sounds";

interface Particle {
  x: number; y: number; vx: number; vy: number;
  life: number; color: string; r: number; trail: { x: number; y: number }[];
}
interface Rocket {
  x: number; y: number; vy: number; color: string; targetY: number;
  trail: { x: number; y: number }[];
}

const COLORS = [
  "#FFD700", "#FFA500", "#FF69B4", "#00BFFF", "#9B59B6",
  "#FFFFFF", "#FF4500", "#ADFF2F", "#00FFFF", "#FF1493",
];

function rndColor() { return COLORS[Math.floor(Math.random() * COLORS.length)]; }

export function FireworksSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [textVisible, setTextVisible] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);

    const particles: Particle[] = [];
    const rockets: Rocket[] = [];

    const explode = (x: number, y: number) => {
      playFireworkBoom();
      const color = rndColor();
      const count = 90 + Math.floor(Math.random() * 70);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = Math.random() * 5.5 + 1.5;
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          color: i % 6 === 0 ? "#FFFFFF" : color,
          r: Math.random() * 3.5 + 0.8,
          trail: [],
        });
      }
      // Gold ring burst
      const ring = rndColor();
      for (let i = 0; i < 40; i++) {
        const angle = (Math.PI * 2 * i) / 40;
        particles.push({ x, y, vx: Math.cos(angle) * 7, vy: Math.sin(angle) * 7, life: 0.7, color: ring, r: 1.5, trail: [] });
      }
    };

    const launchRocket = (forceX?: number) => {
      const x = forceX ?? canvas.width * (0.1 + Math.random() * 0.8);
      const targetY = canvas.height * (0.05 + Math.random() * 0.38);
      const speed = Math.random() * 6 + 10;
      playRocketWhoosh((canvas.height - targetY) / speed * 16);
      rockets.push({ x, y: canvas.height, vy: -speed, color: rndColor(), targetY, trail: [] });
    };

    let launched = 0;
    const fastInterval = setInterval(() => {
      if (launched < 20) { launchRocket(); launched++; }
    }, 480);
    const sparseInterval = setInterval(launchRocket, 2600);
    setTimeout(() => setTextVisible(true), 1400);

    let raf: number;
    const draw = () => {
      ctx.fillStyle = "rgba(0,0,0,0.16)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Rockets with trail
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 14) r.trail.shift();
        // Draw trail
        r.trail.forEach((pt, ti) => {
          const a = ti / r.trail.length;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2 * a, 0, Math.PI * 2);
          ctx.fillStyle = r.color;
          ctx.globalAlpha = a * 0.6;
          ctx.fill();
          ctx.globalAlpha = 1;
        });
        r.y += r.vy;
        r.vy += 0.18;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = "#fff";
        ctx.shadowBlur = 16;
        ctx.shadowColor = r.color;
        ctx.fill();
        ctx.shadowBlur = 0;
        if (r.y <= r.targetY || r.vy > -1) {
          explode(r.x, r.y);
          rockets.splice(i, 1);
        }
      }

      // Particles with trail
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 6) p.trail.shift();
        p.x += p.vx; p.y += p.vy;
        p.vy += 0.09; p.vx *= 0.985;
        p.life -= 0.013;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        // Glowing particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
      }
      raf = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(fastInterval);
      clearInterval(sparseInterval);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <section
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black"
      data-testid="fireworks-section"
    >
      <canvas ref={canvasRef} className="absolute inset-0" />
      <div className="relative z-10 text-center px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: textVisible ? 1 : 0, scale: textVisible ? 1 : 0.8 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <p
            style={{ fontFamily: "'Playfair Display', serif" }}
            className="text-3xl md:text-5xl text-yellow-300 tracking-wide italic drop-shadow-[0_0_30px_rgba(255,215,0,0.6)]"
          >
            For you, Ahmad
          </p>
          <p
            style={{ fontFamily: "'Inter', sans-serif" }}
            className="text-yellow-500/70 text-lg mt-3 tracking-[0.25em]"
          >
            EVERY COLOR IN THE SKY
          </p>
        </motion.div>
      </div>
    </section>
  );
}
