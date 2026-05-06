import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

interface Particle {
  x: number; y: number; vx: number; vy: number;
  life: number; maxLife: number; color: string; r: number;
}
interface Rocket {
  x: number; y: number; vy: number; color: string; targetY: number;
}

const COLORS = [
  "#FFD700", "#FFA500", "#FF69B4", "#00BFFF", "#7B2FBE",
  "#FFFFFF", "#FF4500", "#ADFF2F", "#00FFFF", "#FF1493",
];

function randomColor() {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
}

export function FireworksSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [textVisible, setTextVisible] = useState(false);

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

    const particles: Particle[] = [];
    const rockets: Rocket[] = [];

    const explode = (x: number, y: number) => {
      const color = randomColor();
      const count = 80 + Math.floor(Math.random() * 60);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
        const speed = Math.random() * 5 + 1.5;
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1, maxLife: 1,
          color: i % 5 === 0 ? "#FFFFFF" : color,
          r: Math.random() * 3 + 1,
        });
      }
    };

    const launchRocket = () => {
      rockets.push({
        x: canvas.width * (0.2 + Math.random() * 0.6),
        y: canvas.height,
        vy: -(Math.random() * 8 + 10),
        color: randomColor(),
        targetY: canvas.height * (0.1 + Math.random() * 0.4),
      });
    };

    let launched = 0;
    let raf: number;
    let elapsed = 0;

    const launchInterval = setInterval(() => {
      if (launched < 20) { launchRocket(); launched++; }
    }, 600);

    const sparseInterval = setInterval(() => {
      launchRocket();
    }, 2500);

    setTimeout(() => setTextVisible(true), 1500);

    const draw = () => {
      elapsed++;
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;
        r.vy *= 0.98;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.shadowBlur = 12;
        ctx.shadowColor = r.color;
        ctx.fill();
        ctx.shadowBlur = 0;
        if (r.y <= r.targetY || r.vy > -1) {
          explode(r.x, r.y);
          rockets.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.vx *= 0.99;
        p.life -= 0.012;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 6;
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
      clearInterval(launchInterval);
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
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: textVisible ? 1 : 0 }}
          transition={{ duration: 1.5 }}
          style={{ fontFamily: "'Playfair Display', serif" }}
          className="text-2xl md:text-4xl text-yellow-300 tracking-wide italic"
        >
          For you, Ahmad — every color in the sky
        </motion.p>
      </div>
    </section>
  );
}
