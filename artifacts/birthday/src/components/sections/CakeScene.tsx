import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as THREE from "three";
import { gsap } from "gsap";
import { playCakeCut, playChomp, playPartyHorn } from "@/lib/sounds";

interface CakeSlice {
  id: number;
  x: number;
  eaten: boolean;
  scale: number;
}

function RobotEater({
  index,
  slice,
  onChomp,
}: {
  index: number;
  slice: CakeSlice | null;
  onChomp: (id: number) => void;
}) {
  const colors = ["#FFD700", "#00BFFF", "#FF69B4", "#ADFF2F"];
  const ec = colors[index % colors.length];
  const [mouthOpen, setMouthOpen] = useState(false);
  const [eating, setEating] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!slice || eating || done) return;
    setEating(true);
    let chomps = 0;
    const doChomp = () => {
      setMouthOpen(true);
      playChomp();
      setTimeout(() => {
        setMouthOpen(false);
        chomps++;
        if (chomps < 4) {
          setTimeout(doChomp, 350);
        } else {
          setDone(true);
          setEating(false);
          onChomp(slice.id);
        }
      }, 180);
    };
    setTimeout(doChomp, 300 + index * 200);
  }, [slice, eating, done, index, onChomp]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 60, scale: 0.5 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: index * 0.2 + 0.3, type: "spring", bounce: 0.5 }}
      className="flex flex-col items-center"
      style={{ animation: eating ? `robotDance 0.3s ease-in-out infinite alternate` : undefined }}
    >
      {/* Robot head */}
      <div
        style={{
          position: "relative",
          width: 56,
          height: 44,
          borderRadius: 10,
          background: "linear-gradient(135deg, #1a1a2e, #16213e)",
          border: `2px solid ${ec}60`,
          boxShadow: `0 0 14px ${ec}40`,
        }}
      >
        {/* Eyes */}
        <div style={{ position: "absolute", top: 10, left: 8, width: 10, height: mouthOpen ? 10 : 7, borderRadius: mouthOpen ? "50%" : 4, background: ec, boxShadow: `0 0 6px ${ec}`, transition: "all 0.1s" }} />
        <div style={{ position: "absolute", top: 10, right: 8, width: 10, height: mouthOpen ? 10 : 7, borderRadius: mouthOpen ? "50%" : 4, background: ec, boxShadow: `0 0 6px ${ec}`, transition: "all 0.1s" }} />
        {/* Mouth */}
        <div
          style={{
            position: "absolute", bottom: 8, left: "50%", transform: "translateX(-50%)",
            width: mouthOpen ? 28 : 20, height: mouthOpen ? 12 : 4,
            borderRadius: mouthOpen ? "0 0 10px 10px" : 3,
            background: mouthOpen ? "#111" : `${ec}80`,
            border: mouthOpen ? `1px solid ${ec}60` : "none",
            transition: "all 0.1s",
            overflow: "hidden",
          }}
        >
          {mouthOpen && (
            <div style={{ position: "absolute", bottom: 2, left: "50%", transform: "translateX(-50%)", width: 18, height: 3, borderRadius: 2, background: ec, opacity: 0.7 }} />
          )}
        </div>
        {/* Antenna */}
        <div style={{ position: "absolute", top: -14, left: "50%", transform: "translateX(-50%)", width: 2, height: 14, background: `${ec}80` }}>
          <div style={{ position: "absolute", top: -5, left: -4, width: 9, height: 9, borderRadius: "50%", background: ec, boxShadow: `0 0 8px ${ec}` }} />
        </div>
      </div>

      {/* Body */}
      <div style={{ width: 62, height: 38, borderRadius: 8, background: "linear-gradient(135deg, #0f3460, #16213e)", border: `1px solid ${ec}30`, marginTop: 2, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 24, height: 4, borderRadius: 2, background: `${ec}60` }} />
      </div>

      {/* Knife in hand when not done */}
      {!done && index === 0 && (
        <motion.div
          animate={{ rotate: eating ? [0, -20, 0] : 0 }}
          transition={{ repeat: eating ? Infinity : 0, duration: 0.3 }}
          style={{
            marginTop: 4, width: 4, height: 30, borderRadius: "2px 2px 0 0",
            background: "linear-gradient(180deg, #ccc, #888)",
            boxShadow: "0 0 6px rgba(200,200,200,0.5)",
            transformOrigin: "top center",
          }}
        />
      )}

      {done && <div className="text-lg mt-1" style={{ lineHeight: 1 }}>😋</div>}
    </motion.div>
  );
}

export function CakeScene() {
  const mountRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const tiersRef = useRef<THREE.Mesh[]>([]);
  const cakePiecesRef = useRef<THREE.Mesh[]>([]);
  const rafRef = useRef<number>(0);
  const angleRef = useRef(0);

  const [phase, setPhase] = useState<"intact" | "cutting" | "sliced" | "eating" | "done">("intact");
  const [slices, setSlices] = useState<CakeSlice[]>([]);
  const [chomped, setChomped] = useState<number[]>([]);
  const canvasConfRef = useRef<HTMLCanvasElement>(null);
  const confParticles = useRef<{
    x: number; y: number; vx: number; vy: number; color: string; r: number; life: number;
  }[]>([]);

  // Build Three.js scene once
  useEffect(() => {
    if (!mountRef.current) return;
    const W = mountRef.current.clientWidth || 600;
    const H = mountRef.current.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);

    const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 100);
    camera.position.set(0, 2, 7);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    scene.add(new THREE.AmbientLight(0xfff8e1, 0.7));
    const dir = new THREE.DirectionalLight(0xffd700, 1.2);
    dir.position.set(3, 8, 5);
    scene.add(dir);
    const fillLight = new THREE.PointLight(0x4444ff, 0.3, 20);
    fillLight.position.set(-4, 2, 2);
    scene.add(fillLight);

    const tiers: THREE.Mesh[] = [];
    const tierDefs: [number, number, number, number][] = [
      [2.2, 0.9, -0.8, 0x3d1a00],
      [1.6, 0.8,  0.2, 0xf5f5dc],
      [1.1, 0.7,  1.1, 0xffffff],
    ];
    tierDefs.forEach(([r, h, y, col]) => {
      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r, h, 64),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })
      );
      mesh.position.set(0, y, 0);
      scene.add(mesh);
      tiers.push(mesh);

      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.06, 16, 100),
        new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.9, roughness: 0.1, emissive: 0xffd700, emissiveIntensity: 0.3 })
      );
      rim.position.set(0, y + h / 2, 0);
      rim.rotation.x = Math.PI / 2;
      scene.add(rim);
    });
    tiersRef.current = tiers;

    // Candles
    [[0,0],[0.5,0.5],[-0.5,0.5],[0.5,-0.5],[-0.5,-0.5]].forEach(([cx, cz]) => {
      const topY = 1.1 + 0.35 + 0.25;
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 16), new THREE.MeshStandardMaterial({ color: 0xfff8dc }));
      candle.position.set(cx, topY, cz);
      scene.add(candle);
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff6600 }));
      flame.position.set(cx, topY + 0.32, cz);
      scene.add(flame);
      const fl = new THREE.PointLight(0xff8800, 0.8, 1.5);
      fl.position.set(cx, topY + 0.35, cz);
      scene.add(fl);
      gsap.to(flame.scale, { y: 1.3, x: 0.85, z: 0.85, duration: 0.4, yoyo: true, repeat: -1, ease: "sine.inOut" });
      gsap.to(fl, { intensity: 0.3, duration: 0.35, yoyo: true, repeat: -1 });
    });

    // 4 cake slice pieces (hidden initially)
    const sliceMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const sliceMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(1.6, 1.6, 0.8, 64, 1, false, angle, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.5 })
      );
      sliceMesh.position.set(0, -0.8, 0);
      sliceMesh.visible = false;
      scene.add(sliceMesh);
      sliceMeshes.push(sliceMesh);
    }
    cakePiecesRef.current = sliceMeshes;

    const loop = () => {
      angleRef.current += 0.004;
      camera.position.x = Math.sin(angleRef.current) * 7;
      camera.position.z = Math.cos(angleRef.current) * 7;
      camera.lookAt(0, 0.3, 0);
      renderer.render(scene, camera);
      rafRef.current = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(rafRef.current);
      renderer.dispose();
      if (mountRef.current && renderer.domElement.parentNode === mountRef.current) {
        mountRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Handle cutting phase
  useEffect(() => {
    if (phase !== "cutting") return;

    playCakeCut();

    // Slow camera & explode tiers
    const tiers = tiersRef.current;
    tiers.forEach((tier, i) => {
      const directions = [[-1.2, 0.6], [1.2, 0.4], [-0.6, 1.2]];
      gsap.to(tier.position, {
        x: directions[i][0], y: tier.position.y + directions[i][1] + i * 0.3,
        duration: 1.0, ease: "back.out(1.4)",
      });
    });

    // Show slices
    setTimeout(() => {
      cakePiecesRef.current.forEach((s, i) => {
        s.visible = true;
        const angle = (i / 4) * Math.PI * 2;
        const tx = Math.cos(angle) * 2.2;
        const tz = Math.sin(angle) * 2.2;
        gsap.from(s.position, { x: 0, z: 0, duration: 0.8, ease: "back.out(1.5)" });
        gsap.to(s.position, { x: tx, z: tz, duration: 0.8, ease: "back.out(1.5)" });
      });

      // Confetti
      const canvas = canvasConfRef.current;
      const ctx = canvas?.getContext("2d");
      if (canvas && ctx) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        const COLS = ["#FFD700", "#FF69B4", "#00BFFF", "#ADFF2F", "#FF4500", "#FFFFFF"];
        for (let i = 0; i < 150; i++) {
          confParticles.current.push({
            x: Math.random() * canvas.width, y: -10,
            vx: (Math.random() - 0.5) * 6, vy: Math.random() * 5 + 2,
            color: COLS[Math.floor(Math.random() * COLS.length)],
            r: Math.random() * 7 + 2, life: 1,
          });
        }
        let rafC: number;
        const draw = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          for (let i = confParticles.current.length - 1; i >= 0; i--) {
            const p = confParticles.current[i];
            p.x += p.vx; p.y += p.vy; p.vy += 0.06;
            p.life -= 0.007;
            if (p.life <= 0) { confParticles.current.splice(i, 1); continue; }
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r);
            ctx.globalAlpha = 1;
          }
          if (confParticles.current.length > 0) rafC = requestAnimationFrame(draw);
        };
        draw();
      }

      playPartyHorn();

      const newSlices: CakeSlice[] = [0, 1, 2, 3].map((id) => ({
        id, x: [15, 35, 60, 80][id], eaten: false, scale: 1,
      }));
      setSlices(newSlices);
      setPhase("sliced");
    }, 900);
  }, [phase]);

  // Shrink eaten slices in Three.js
  useEffect(() => {
    chomped.forEach((id) => {
      const mesh = cakePiecesRef.current[id];
      if (mesh) {
        gsap.to(mesh.scale, { x: 0, y: 0, z: 0, duration: 0.5, ease: "back.in(1.5)" });
      }
    });
    if (chomped.length === 4) {
      setTimeout(() => setPhase("done"), 800);
    }
  }, [chomped]);

  const handleCut = () => {
    setPhase("cutting");
  };

  const handleChomp = (id: number) => {
    setChomped((prev) => [...prev, id]);
    setSlices((prev) => prev.map((s) => (s.id === id ? { ...s, eaten: true } : s)));
  };

  return (
    <section
      className="relative min-h-screen flex flex-col items-center justify-center bg-black overflow-hidden py-12"
      data-testid="cake-scene-section"
    >
      <canvas ref={canvasConfRef} className="absolute inset-0 pointer-events-none z-20" />

      <motion.h2
        initial={{ opacity: 0, y: -20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        style={{ fontFamily: "'Playfair Display', serif" }}
        className="text-3xl md:text-5xl text-yellow-400 font-bold text-center mb-6 relative z-10"
      >
        {phase === "done" ? "Bon Appétit! 😋" : "Your Cake Awaits"}
      </motion.h2>

      {/* 3D Canvas */}
      <div
        ref={mountRef}
        className="relative z-10 rounded-2xl overflow-hidden"
        style={{
          width: "min(600px, 95vw)", height: "min(420px, 55vw)",
          border: "1px solid rgba(212,175,55,0.3)",
          boxShadow: "0 0 60px rgba(212,175,55,0.15)",
        }}
      />

      {/* Cake slices visual overlay */}
      <AnimatePresence>
        {(phase === "sliced" || phase === "eating" || phase === "done") && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative z-10 flex items-end justify-center gap-4 mt-6 h-20"
          >
            {slices.map((s) => (
              <motion.div
                key={s.id}
                animate={s.eaten ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="rounded-lg flex items-center justify-center text-2xl"
                style={{
                  width: 44, height: 56,
                  background: "linear-gradient(180deg, #fffacd 0%, #8b4513 60%, #3d1a00 100%)",
                  border: "2px solid rgba(212,175,55,0.6)",
                  boxShadow: s.eaten ? "none" : "0 0 12px rgba(212,175,55,0.4)",
                }}
              >
                🎂
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Robots eating area */}
      <AnimatePresence>
        {(phase === "sliced" || phase === "eating" || phase === "done") && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="relative z-10 mt-6 flex items-end justify-center gap-6 md:gap-10"
          >
            {[0, 1, 2, 3].map((i) => (
              <RobotEater
                key={i}
                index={i}
                slice={slices[i] ?? null}
                onChomp={handleChomp}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Status messages */}
      <div className="relative z-10 mt-6 text-center space-y-3">
        <AnimatePresence mode="wait">
          {phase === "intact" && (
            <motion.button
              key="cut-btn"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ delay: 0.5 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleCut}
              data-testid="cut-cake-btn"
              className="px-10 py-4 rounded-full text-black font-semibold text-lg tracking-wide"
              style={{
                background: "linear-gradient(135deg, #b8860b, #ffd700, #fffacd)",
                boxShadow: "0 0 30px rgba(212,175,55,0.5)",
                fontFamily: "'Inter', sans-serif",
              }}
            >
              ✂️ Cut the Cake
            </motion.button>
          )}

          {phase === "cutting" && (
            <motion.p
              key="cutting-msg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{ fontFamily: "'Playfair Display', serif" }}
              className="text-xl text-yellow-300 italic"
            >
              Cutting… 🔪
            </motion.p>
          )}

          {phase === "sliced" && (
            <motion.p
              key="sliced-msg"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{ fontFamily: "'Playfair Display', serif" }}
              className="text-2xl md:text-3xl text-yellow-300 italic"
            >
              Make a wish, Ahmad! The robots are hungry! 🎂
            </motion.p>
          )}

          {phase === "done" && (
            <motion.p
              key="done-msg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ fontFamily: "'Playfair Display', serif" }}
              className="text-2xl md:text-3xl text-yellow-300 italic"
            >
              That was delicious! Happy Birthday Ahmad! 🎉
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
