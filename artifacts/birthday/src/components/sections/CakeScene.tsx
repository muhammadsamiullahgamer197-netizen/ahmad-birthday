import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as THREE from "three";
import { gsap } from "gsap";

export function CakeScene() {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const tiersRef = useRef<THREE.Mesh[]>([]);
  const rafRef = useRef<number>(0);
  const [cut, setCut] = useState(false);
  const [wish, setWish] = useState(false);
  const canvasConfRef = useRef<HTMLCanvasElement>(null);
  const confParticles = useRef<{ x: number; y: number; vx: number; vy: number; color: string; r: number; life: number }[]>([]);

  useEffect(() => {
    if (!mountRef.current) return;

    const W = mountRef.current.clientWidth || 600;
    const H = mountRef.current.clientHeight || 500;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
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

    // Lighting
    const ambient = new THREE.AmbientLight(0xfff8e1, 0.6);
    scene.add(ambient);
    const dir = new THREE.DirectionalLight(0xffd700, 1.2);
    dir.position.set(3, 8, 5);
    scene.add(dir);
    const fillLight = new THREE.PointLight(0x4444ff, 0.3, 20);
    fillLight.position.set(-4, 2, 2);
    scene.add(fillLight);

    const tiers: THREE.Mesh[] = [];

    // Tier definitions [radius, height, y, color]
    const tierDefs: [number, number, number, number][] = [
      [2.2, 0.9, -0.8, 0x3d1a00],
      [1.6, 0.8, 0.2, 0xf5f5dc],
      [1.1, 0.7, 1.1, 0xffffff],
    ];

    tierDefs.forEach(([r, h, y, col]) => {
      const geo = new THREE.CylinderGeometry(r, r, h, 64);
      const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.4, metalness: 0.05 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(0, y, 0);
      scene.add(mesh);
      tiers.push(mesh);

      // Gold rim
      const rimGeo = new THREE.TorusGeometry(r, 0.06, 16, 100);
      const rimMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.9, roughness: 0.1, emissive: 0xffd700, emissiveIntensity: 0.3 });
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.position.set(0, y + h / 2, 0);
      rim.rotation.x = Math.PI / 2;
      scene.add(rim);
    });
    tiersRef.current = tiers;

    // Candles
    const candlePositions = [
      [0, 0], [0.5, 0.5], [-0.5, 0.5], [0.5, -0.5], [-0.5, -0.5],
    ];
    candlePositions.forEach(([cx, cz]) => {
      const cGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.5, 16);
      const cMat = new THREE.MeshStandardMaterial({ color: 0xfff8dc });
      const candle = new THREE.Mesh(cGeo, cMat);
      const topY = 1.1 + 0.35 + 0.25;
      candle.position.set(cx, topY, cz as number);
      scene.add(candle);

      // Flame (small orange sphere)
      const fGeo = new THREE.SphereGeometry(0.07, 8, 8);
      const fMat = new THREE.MeshBasicMaterial({ color: 0xff6600 });
      const flame = new THREE.Mesh(fGeo, fMat);
      flame.position.set(cx, topY + 0.32, cz as number);
      scene.add(flame);

      const flameLight = new THREE.PointLight(0xff8800, 0.8, 1.5);
      flameLight.position.set(cx, topY + 0.35, cz as number);
      scene.add(flameLight);

      // Animate flame
      gsap.to(flame.scale, { y: 1.3, x: 0.85, z: 0.85, duration: 0.4, yoyo: true, repeat: -1, ease: "sine.inOut" });
      gsap.to(flameLight, { intensity: 0.3, duration: 0.35, yoyo: true, repeat: -1 });
    });

    let angle = 0;
    const animate = () => {
      angle += 0.004;
      if (camera) {
        camera.position.x = Math.sin(angle) * 7;
        camera.position.z = Math.cos(angle) * 7;
        camera.lookAt(0, 0.3, 0);
      }
      renderer.render(scene, camera);
      rafRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafRef.current);
      renderer.dispose();
      if (mountRef.current && renderer.domElement.parentNode === mountRef.current) {
        mountRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Confetti canvas
  useEffect(() => {
    if (!cut) return;
    const canvas = canvasConfRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const COLS = ["#FFD700", "#FF69B4", "#00BFFF", "#ADFF2F", "#FF4500", "#FFFFFF"];
    for (let i = 0; i < 120; i++) {
      confParticles.current.push({
        x: Math.random() * canvas.width, y: -10,
        vx: (Math.random() - 0.5) * 5, vy: Math.random() * 4 + 2,
        color: COLS[Math.floor(Math.random() * COLS.length)],
        r: Math.random() * 6 + 2, life: 1,
      });
    }

    let rafC: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = confParticles.current.length - 1; i >= 0; i--) {
        const p = confParticles.current[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.05;
        p.life -= 0.006;
        if (p.life <= 0) { confParticles.current.splice(i, 1); continue; }
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r);
        ctx.globalAlpha = 1;
      }
      if (confParticles.current.length > 0) rafC = requestAnimationFrame(draw);
    };
    draw();

    // Split tiers
    tiersRef.current.forEach((tier, i) => {
      gsap.to(tier.position, { x: (i % 2 === 0 ? -1 : 1) * 0.8, y: tier.position.y + 0.4 * (i + 1), duration: 1.2, ease: "back.out(1.5)" });
    });
    setWish(true);

    return () => cancelAnimationFrame(rafC);
  }, [cut]);

  return (
    <section
      className="relative min-h-screen flex flex-col items-center justify-center bg-black overflow-hidden py-16"
      data-testid="cake-scene-section"
    >
      <canvas ref={canvasConfRef} className="absolute inset-0 pointer-events-none z-20" />

      <motion.h2
        initial={{ opacity: 0, y: -20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        style={{ fontFamily: "'Playfair Display', serif" }}
        className="text-3xl md:text-5xl text-yellow-400 font-bold text-center mb-8 relative z-10"
      >
        Your Cake Awaits
      </motion.h2>

      <div
        ref={mountRef}
        className="relative z-10 rounded-2xl overflow-hidden"
        style={{
          width: "min(600px, 95vw)", height: "min(500px, 60vw)",
          border: "1px solid rgba(212,175,55,0.3)",
          boxShadow: "0 0 60px rgba(212,175,55,0.15)",
        }}
      />

      <div className="relative z-10 mt-8 text-center space-y-4">
        <AnimatePresence>
          {wish && (
            <motion.p
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{ fontFamily: "'Playfair Display', serif" }}
              className="text-2xl md:text-3xl text-yellow-300 italic"
            >
              Make a wish, Ahmad! 🎂
            </motion.p>
          )}
        </AnimatePresence>

        {!cut && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setCut(true)}
            data-testid="cut-cake-btn"
            className="px-10 py-4 rounded-full text-black font-semibold text-lg tracking-wide"
            style={{
              background: "linear-gradient(135deg, #b8860b, #ffd700, #fffacd)",
              boxShadow: "0 0 30px rgba(212,175,55,0.5)",
              fontFamily: "'Inter', sans-serif",
            }}
          >
            Cut the Cake
          </motion.button>
        )}
      </div>
    </section>
  );
}
