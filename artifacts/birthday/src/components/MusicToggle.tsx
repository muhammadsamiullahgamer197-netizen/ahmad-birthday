import { useState } from "react";
import { Music, VolumeX } from "lucide-react";
import { motion } from "framer-motion";

export function MusicToggle() {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1 }}
      onClick={() => setIsPlaying(!isPlaying)}
      className="fixed bottom-8 right-8 z-50 glassmorphism rounded-full p-4 flex items-center justify-center text-primary hover:bg-primary/10 transition-colors"
      title={isPlaying ? "Music On" : "Music Off"}
    >
      {isPlaying ? (
        <div className="flex items-center gap-2">
          <Music className="w-5 h-5" />
          <div className="flex gap-1 h-3 items-end">
            <motion.div animate={{ height: ["30%", "100%", "40%"] }} transition={{ repeat: Infinity, duration: 0.8 }} className="w-1 bg-primary rounded-t-sm" />
            <motion.div animate={{ height: ["60%", "30%", "100%"] }} transition={{ repeat: Infinity, duration: 0.9 }} className="w-1 bg-primary rounded-t-sm" />
            <motion.div animate={{ height: ["100%", "50%", "80%"] }} transition={{ repeat: Infinity, duration: 0.7 }} className="w-1 bg-primary rounded-t-sm" />
          </div>
        </div>
      ) : (
        <VolumeX className="w-5 h-5 text-muted-foreground" />
      )}
    </motion.button>
  );
}
