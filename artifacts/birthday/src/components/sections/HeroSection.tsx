import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

export function HeroSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const stars: { x: number; y: number; r: number; vx: number; vy: number; baseX: number; baseY: number }[] = [];
    for (let i = 0; i < 180; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      stars.push({ x, y, r: Math.random() * 1.8 + 0.2, vx: 0, vy: 0, baseX: x, baseY: y });
    }

    let raf: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      stars.forEach((s) => {
        const dx = (mx / canvas.width - 0.5) * 30;
        const dy = (my / canvas.height - 0.5) * 30;
        s.x += (s.baseX - dx - s.x) * 0.03;
        s.y += (s.baseY - dy - s.y) * 0.03;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212, 175, 55, ${0.4 + Math.random() * 0.3})`;
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();

    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    const onResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-black"
      data-testid="hero-section"
    >
      <canvas ref={canvasRef} className="absolute inset-0" />

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(212,175,55,0.10) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 text-center px-6 space-y-6">
        <motion.h1
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          style={{ fontFamily: "'Playfair Display', serif" }}
          className="text-5xl md:text-8xl font-black text-white leading-none tracking-tight"
        >
          Happy Birthday
        </motion.h1>

        <motion.h2
          initial={{ opacity: 0, y: 80 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          style={{
            fontFamily: "'Playfair Display', serif",
            background: "linear-gradient(90deg, #b8860b, #ffd700, #fffacd, #ffd700, #b8860b)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundSize: "200% auto",
            animation: "shimmer 3s linear infinite",
          }}
          className="text-4xl md:text-7xl font-black leading-none"
        >
          Ahmad Shahzad
        </motion.h2>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
          className="pt-4"
        >
          <p
            style={{ fontFamily: "'Inter', sans-serif" }}
            className="text-yellow-500/80 text-lg md:text-2xl font-light tracking-[0.2em]"
          >
            From your brother,{" "}
            <span className="text-yellow-400 font-medium">Muhammad Samiullah</span>
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 0.8 }}
          className="pt-6"
        >
          <div className="flex items-center justify-center gap-2">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-yellow-600" />
            <span className="text-yellow-600/60 text-xs tracking-widest">SCROLL TO EXPERIENCE</span>
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-yellow-600" />
          </div>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="mt-3 text-yellow-600/60 text-xl"
          >
            ↓
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
