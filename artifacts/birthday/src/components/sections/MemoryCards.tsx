import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

const MEMORIES = [
  { text: "You're not just a friend, you're family", emoji: "❤️" },
  { text: "Thanks for every crazy memory we shared", emoji: "😂" },
  { text: "Still can't believe we survived those days together", emoji: "🙌" },
  { text: "Legend since day one — never change", emoji: "🔥" },
  { text: "Brothers by choice, always", emoji: "🤝" },
  { text: "Here's to a hundred more birthdays together", emoji: "🥂" },
];

function MemoryCard({ text, emoji, index }: { text: string; emoji: string; index: number }) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [hovered, setHovered] = useState(false);

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rotateX: -y * 18, rotateY: x * 18 });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      animate={{ y: hovered ? 0 : [0, -8, 0] }}
      onMouseMove={onMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setTilt({ rotateX: 0, rotateY: 0 });
      }}
      style={{
        transform: `perspective(800px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
        transition: hovered ? "transform 0.1s" : "transform 0.5s ease",
      }}
      className="relative rounded-2xl p-6 cursor-default"
      data-testid={`memory-card-${index}`}
    >
      <div
        className="absolute inset-0 rounded-2xl"
        style={{
          background: "rgba(255,255,255,0.04)",
          backdropFilter: "blur(20px)",
          border: hovered
            ? "1px solid rgba(212,175,55,0.6)"
            : "1px solid rgba(212,175,55,0.15)",
          boxShadow: hovered
            ? "0 0 30px rgba(212,175,55,0.25), inset 0 0 30px rgba(212,175,55,0.05)"
            : "0 4px 30px rgba(0,0,0,0.3)",
          transition: "border 0.3s, box-shadow 0.3s",
        }}
      />
      <div className="relative z-10">
        <span className="text-3xl block mb-3">{emoji}</span>
        <p
          style={{ fontFamily: "'Playfair Display', serif" }}
          className="text-white/90 text-lg leading-relaxed italic"
        >
          "{text}"
        </p>
      </div>
    </motion.div>
  );
}

export function MemoryCards() {
  return (
    <section
      className="relative min-h-screen py-24 px-6 flex flex-col items-center justify-center bg-black"
      data-testid="memory-cards-section"
      style={{
        background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(30,20,5,1) 0%, #000 70%)",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="text-center mb-16"
      >
        <h2
          style={{ fontFamily: "'Playfair Display', serif" }}
          className="text-4xl md:text-6xl font-bold text-yellow-400 mb-4"
        >
          Words from the heart
        </h2>
        <div className="flex items-center justify-center gap-3">
          <div className="h-px w-20 bg-gradient-to-r from-transparent to-yellow-600" />
          <div className="w-2 h-2 rounded-full bg-yellow-500" />
          <div className="h-px w-20 bg-gradient-to-l from-transparent to-yellow-600" />
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl w-full">
        {MEMORIES.map((m, i) => (
          <MemoryCard key={i} text={m.text} emoji={m.emoji} index={i} />
        ))}
      </div>
    </section>
  );
}
