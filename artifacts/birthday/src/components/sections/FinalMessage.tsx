import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

export function FinalMessage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: { x: number; y: number; vx: number; vy: number; life: number; r: number }[] = [];
    const spawn = () => {
      for (let i = 0; i < 3; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: canvas.height + 10,
          vx: (Math.random() - 0.5) * 0.8,
          vy: -(Math.random() * 1.5 + 0.5),
          life: 1,
          r: Math.random() * 2 + 0.5,
        });
      }
    };

    let raf: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      spawn();
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.004;
        if (p.life <= 0 || p.y < -10) { particles.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212,175,55,${p.life * 0.6})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    draw();

    const onResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section
      className="relative min-h-screen flex flex-col items-center justify-center bg-black overflow-hidden"
      data-testid="final-message-section"
    >
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(212,175,55,0.07) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 text-center px-6 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <h2
            style={{ fontFamily: "'Playfair Display', serif" }}
            className="text-4xl md:text-7xl font-bold text-white leading-tight mb-8"
          >
            Happy Birthday
            <br />
            <span
              style={{
                background: "linear-gradient(90deg, #b8860b, #ffd700, #fffacd)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              once again, Ahmad.
            </span>
          </h2>

          <div className="flex items-center justify-center gap-4 mb-8">
            <div className="h-px w-24 bg-gradient-to-r from-transparent to-yellow-600" />
            <div className="w-2 h-2 rounded-full bg-yellow-500" />
            <div className="h-px w-24 bg-gradient-to-l from-transparent to-yellow-600" />
          </div>

          <p
            style={{ fontFamily: "'Inter', sans-serif" }}
            className="text-yellow-400 text-xl md:text-2xl font-light tracking-widest"
          >
            — Your brother, Samiullah
          </p>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.8, duration: 1.5 }}
          style={{ fontFamily: "'Playfair Display', serif" }}
          className="mt-16 text-white/30 text-sm italic tracking-wider"
        >
          May every year bring you more joy than the last.
        </motion.p>
      </div>
    </section>
  );
}
