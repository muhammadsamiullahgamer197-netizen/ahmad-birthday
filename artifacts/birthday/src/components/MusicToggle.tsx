import { useState } from "react";
import { motion } from "framer-motion";
import { startAmbientMusic, stopAmbientMusic } from "@/lib/sounds";

export function MusicToggle() {
  const [isPlaying, setIsPlaying] = useState(false);

  const toggle = () => {
    if (isPlaying) {
      stopAmbientMusic();
      setIsPlaying(false);
    } else {
      startAmbientMusic();
      setIsPlaying(true);
    }
  };

  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1 }}
      onClick={toggle}
      data-testid="music-toggle-btn"
      className="fixed bottom-8 right-8 z-50 rounded-full px-4 py-3 flex items-center gap-2 text-sm font-medium transition-colors"
      style={{
        background: "rgba(255,255,255,0.05)",
        backdropFilter: "blur(12px)",
        border: isPlaying ? "1px solid rgba(212,175,55,0.7)" : "1px solid rgba(212,175,55,0.25)",
        boxShadow: isPlaying ? "0 0 20px rgba(212,175,55,0.4)" : "0 0 6px rgba(0,0,0,0.4)",
        color: isPlaying ? "#ffd700" : "rgba(212,175,55,0.5)",
        fontFamily: "'Inter', sans-serif",
        transition: "border 0.3s, box-shadow 0.3s, color 0.3s",
      }}
      title={isPlaying ? "Stop music" : "Play ambient music"}
    >
      {isPlaying ? (
        <>
          <div className="flex gap-0.5 h-4 items-end">
            {[0.5, 1, 0.7, 0.9, 0.6].map((h, i) => (
              <motion.div
                key={i}
                animate={{ scaleY: [h, 1, h * 0.6, 1, h] }}
                transition={{ repeat: Infinity, duration: 0.6 + i * 0.1, ease: "easeInOut" }}
                className="w-0.5 rounded-t-sm origin-bottom"
                style={{ height: 16, background: "#ffd700" }}
              />
            ))}
          </div>
          <span>Music On</span>
        </>
      ) : (
        <>
          <span style={{ fontSize: "1rem" }}>♪</span>
          <span>Music Off</span>
        </>
      )}
    </motion.button>
  );
}
