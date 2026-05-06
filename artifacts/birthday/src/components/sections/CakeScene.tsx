import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as THREE from "three";
import { gsap } from "gsap";
import { playCakeCut, playChomp, playPartyHorn, playHappyBirthday } from "@/lib/sounds";
import { speak } from "@/lib/speak";

// ─── Robot overlay component for the party room ──────────────────────────
interface PartyRobotProps {
  position: "left" | "right" | "far-left" | "far-right";
  color: string;
  action: "idle" | "cutting" | "holding" | "feeding" | "eating" | "cheering";
  hasCakePiece?: boolean;
  delay?: number;
}

function PartyRobot({ position, color, action, hasCakePiece = false, delay = 0 }: PartyRobotProps) {
  const isLeft = position === "left" || position === "far-left";
  const isFar = position === "far-left" || position === "far-right";
  const scale = isFar ? 0.7 : 1;

  const posStyle: React.CSSProperties = {
    position: "absolute",
    bottom: isFar ? "8%" : "6%",
    ...(position === "far-left" && { left: "2%" }),
    ...(position === "left" && { left: "16%" }),
    ...(position === "right" && { right: "16%" }),
    ...(position === "far-right" && { right: "2%" }),
    transform: `scale(${scale}) scaleX(${isLeft ? 1 : -1})`,
    transformOrigin: "bottom center",
    zIndex: isFar ? 1 : 2,
    transition: "all 0.5s",
  };

  const armAnim: React.CSSProperties = {
    animation:
      action === "cutting" ? "armSwing 0.25s ease-in-out infinite alternate"
      : action === "feeding" ? "armRaise 0.6s ease-in-out forwards"
      : action === "cheering" ? "armSwing 0.4s ease-in-out infinite alternate"
      : "none",
    animationDelay: `${delay}s`,
    transformOrigin: "top center",
  };

  return (
    <motion.div
      style={posStyle}
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay + 0.2, type: "spring", bounce: 0.4 }}
    >
      <div
        style={{
          animation:
            action === "eating" ? "robotDance 0.35s ease-in-out infinite alternate"
            : action === "cheering" ? `robotDance ${0.4 + Math.random() * 0.2}s ease-in-out infinite alternate`
            : "robotFloat 3s ease-in-out infinite",
          animationDelay: `${delay}s`,
          position: "relative",
          width: 72,
          height: 95,
        }}
      >
        {/* Head */}
        <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 50, height: 42, borderRadius: 10, background: "linear-gradient(145deg,#1e1e38,#12122a)", border: `2px solid ${color}80`, boxShadow: `0 0 18px ${color}50` }}>
          <div style={{ position: "absolute", top: 10, left: 7, width: 11, height: action === "eating" ? 11 : 7, borderRadius: action === "eating" ? "50%" : 4, background: color, boxShadow: `0 0 8px ${color}`, transition: "all 0.12s" }} />
          <div style={{ position: "absolute", top: 10, right: 7, width: 11, height: action === "eating" ? 11 : 7, borderRadius: action === "eating" ? "50%" : 4, background: color, boxShadow: `0 0 8px ${color}`, transition: "all 0.12s" }} />
          <div style={{ position: "absolute", bottom: 7, left: "50%", transform: "translateX(-50%)", width: action === "eating" ? 24 : 18, height: action === "eating" ? 10 : 4, borderRadius: action === "eating" ? "0 0 8px 8px" : 2, background: action === "eating" ? "#080820" : `${color}90`, border: action === "eating" ? `1px solid ${color}60` : "none", transition: "all 0.12s" }} />
          <div style={{ position: "absolute", top: -14, left: "50%", transform: "translateX(-50%)", width: 2, height: 14, background: `${color}80` }}>
            <div style={{ position: "absolute", top: -5, left: -4, width: 9, height: 9, borderRadius: "50%", background: color, boxShadow: `0 0 10px ${color}` }} />
          </div>
        </div>
        {/* Body */}
        <div style={{ position: "absolute", top: 48, left: "50%", transform: "translateX(-50%)", width: 58, height: 36, borderRadius: 8, background: "linear-gradient(145deg,#0d3260,#091c42)", border: `1px solid ${color}40` }}>
          <div style={{ position: "absolute", top: 8, left: "50%", transform: "translateX(-50%)", width: 22, height: 4, borderRadius: 2, background: `${color}60` }} />
        </div>
        {/* Right arm (knife arm for cutter) */}
        <div style={{ position: "absolute", top: 50, right: -10, width: 10, height: 30, borderRadius: 5, background: "#16213e", border: `1px solid ${color}30`, ...armAnim }}>
          {action === "cutting" && (
            <div style={{ position: "absolute", bottom: -20, left: "50%", transform: "translateX(-50%) rotate(35deg)", width: 4, height: 22, background: "linear-gradient(180deg, #e8e8e8, #aaa)", boxShadow: "0 0 6px rgba(255,255,255,0.4)", borderRadius: "2px 2px 0 0" }} />
          )}
          {hasCakePiece && (
            <div style={{ position: "absolute", bottom: -16, left: "50%", transform: "translateX(-50%)", fontSize: "1.2rem", lineHeight: 1 }}>🎂</div>
          )}
        </div>
        {/* Left arm */}
        <div style={{ position: "absolute", top: 50, left: -10, width: 10, height: 30, borderRadius: 5, background: "#16213e", border: `1px solid ${color}30`, animation: action === "cheering" ? "armSwingR 0.5s ease-in-out infinite alternate" : "none", animationDelay: `${delay + 0.15}s`, transformOrigin: "top center" }} />
        {/* Legs */}
        <div style={{ position: "absolute", top: 84, left: 11, width: 10, height: 14, borderRadius: "0 0 5px 5px", background: "#0a1428" }} />
        <div style={{ position: "absolute", top: 84, right: 11, width: 10, height: 14, borderRadius: "0 0 5px 5px", background: "#0a1428" }} />
      </div>
    </motion.div>
  );
}

// ─── CakeScene ────────────────────────────────────────────────────────────
type ScenePhase = "intact" | "cutting" | "sliced" | "feeding" | "eating" | "celebration";

export function CakeScene() {
  const mountRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const tiersRef = useRef<THREE.Mesh[]>([]);
  const cakePiecesRef = useRef<THREE.Mesh[]>([]);
  const discoRef = useRef<THREE.Mesh | null>(null);
  const discoLightsRef = useRef<THREE.PointLight[]>([]);
  const rafRef = useRef<number>(0);
  const angleRef = useRef(0);
  const discoAngleRef = useRef(0);

  const [phase, setPhase] = useState<ScenePhase>("intact");
  const [robotActions, setRobotActions] = useState<("idle"|"cutting"|"holding"|"feeding"|"eating"|"cheering")[]>(["idle","idle","idle","idle"]);
  const [holderIdx, setHolderIdx] = useState<number[]>([]);
  const confParticles = useRef<{ x: number; y: number; vx: number; vy: number; color: string; r: number; life: number }[]>([]);
  const canvasConfRef = useRef<HTMLCanvasElement>(null);

  const robotColors = ["#FFD700", "#00BFFF", "#FF69B4", "#ADFF2F"];
  const robotPositions: ("far-left"|"left"|"right"|"far-right")[] = ["far-left","left","right","far-right"];

  // ── Build Three.js scene ────────────────────────────────────────────────
  useEffect(() => {
    if (!mountRef.current) return;
    const W = mountRef.current.clientWidth || 700;
    const H = mountRef.current.clientHeight || 480;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020010);
    scene.fog = new THREE.FogExp2(0x020010, 0.06);

    const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 100);
    camera.position.set(0, 2.5, 8);
    camera.lookAt(0, 0.5, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // ── Room ──
    // Floor — dark marble
    const floorGeo = new THREE.PlaneGeometry(22, 18);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x0a0a1a, roughness: 0.15, metalness: 0.7 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Back wall
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x06041a, roughness: 0.8 });
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(22, 12), wallMat);
    backWall.position.set(0, 4, -8);
    scene.add(backWall);
    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(18, 12), wallMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-11, 4, -1);
    scene.add(leftWall);
    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(18, 12), wallMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(11, 4, -1);
    scene.add(rightWall);

    // Ceiling with string lights
    const ceilingMat = new THREE.MeshStandardMaterial({ color: 0x04021a, roughness: 1 });
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(22, 18), ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 7;
    scene.add(ceiling);

    // String lights along ceiling
    const lightColors = [0xFFD700, 0xFF69B4, 0x00BFFF, 0xFF4500, 0xADFF2F];
    for (let xi = -5; xi <= 5; xi += 2) {
      for (let zi = -7; zi <= 0; zi += 3) {
        const bulbGeo = new THREE.SphereGeometry(0.08, 8, 8);
        const col = lightColors[Math.floor(Math.random() * lightColors.length)];
        const bulbMat = new THREE.MeshBasicMaterial({ color: col });
        const bulb = new THREE.Mesh(bulbGeo, bulbMat);
        bulb.position.set(xi + (Math.random()-0.5)*0.5, 6.5, zi);
        scene.add(bulb);
        const bl = new THREE.PointLight(col, 0.3, 3);
        bl.position.copy(bulb.position);
        scene.add(bl);
      }
    }

    // Disco ball
    const discoGeo = new THREE.SphereGeometry(0.7, 24, 24);
    const discoMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 1, roughness: 0.05, emissive: 0x333333 });
    const discoBall = new THREE.Mesh(discoGeo, discoMat);
    discoBall.position.set(0, 5.5, -2);
    scene.add(discoBall);
    discoRef.current = discoBall;

    // Disco lights (colored spots that orbit)
    const discoCols = [0xFF0000, 0x00FF00, 0x0000FF, 0xFF00FF, 0x00FFFF, 0xFFFF00];
    discoCols.forEach((col, i) => {
      const dl = new THREE.PointLight(col, 1.5, 12);
      dl.position.set(Math.cos((i / discoCols.length) * Math.PI * 2) * 4, 3, Math.sin((i / discoCols.length) * Math.PI * 2) * 4 - 2);
      scene.add(dl);
      discoLightsRef.current.push(dl);
    });

    // Ambient + key lighting
    scene.add(new THREE.AmbientLight(0xfff0d0, 0.25));
    const keyLight = new THREE.DirectionalLight(0xffd700, 0.8);
    keyLight.position.set(2, 6, 4);
    keyLight.castShadow = true;
    scene.add(keyLight);
    const fillLight = new THREE.PointLight(0x4466ff, 0.5, 16);
    fillLight.position.set(-3, 2, 2);
    scene.add(fillLight);

    // Table pedestal
    const tableGeo = new THREE.CylinderGeometry(1.8, 1.8, 0.2, 32);
    const tableMat = new THREE.MeshStandardMaterial({ color: 0x1a0d00, roughness: 0.3, metalness: 0.6 });
    const table = new THREE.Mesh(tableGeo, tableMat);
    table.position.set(0, -1.9, 0);
    table.castShadow = true;
    scene.add(table);
    const rimTable = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.06, 12, 80), new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.9, roughness: 0.1, emissive: 0xffd700, emissiveIntensity: 0.3 }));
    rimTable.rotation.x = Math.PI / 2;
    rimTable.position.set(0, -1.8, 0);
    scene.add(rimTable);

    // Cake tiers
    const tiers: THREE.Mesh[] = [];
    const tierDefs: [number, number, number, number][] = [
      [1.5, 0.85, -1.55, 0x3d1a00],
      [1.1, 0.75,  -0.68, 0xf5e8d0],
      [0.75, 0.65,  0.02, 0xfffaf0],
    ];
    tierDefs.forEach(([r, h, y, col]) => {
      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r, h, 64),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })
      );
      mesh.position.set(0, y, 0);
      mesh.castShadow = true;
      scene.add(mesh);
      tiers.push(mesh);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.055, 12, 80), new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.95, roughness: 0.05, emissive: 0xffd700, emissiveIntensity: 0.4 }));
      rim.rotation.x = Math.PI / 2;
      rim.position.set(0, y + h / 2, 0);
      scene.add(rim);
    });
    tiersRef.current = tiers;

    // Candles
    [[0,0],[0.4,0.4],[-0.4,0.4],[0.4,-0.4],[-0.4,-0.4]].forEach(([cx, cz]) => {
      const topY = 0.02 + 0.325 + 0.28;
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.4, 12), new THREE.MeshStandardMaterial({ color: 0xfff8dc }));
      candle.position.set(cx, topY, cz);
      scene.add(candle);
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff7700 }));
      flame.position.set(cx, topY + 0.25, cz);
      scene.add(flame);
      const fl = new THREE.PointLight(0xff8800, 1.2, 2);
      fl.position.set(cx, topY + 0.3, cz);
      scene.add(fl);
      gsap.to(flame.scale, { y: 1.4, x: 0.8, z: 0.8, duration: 0.35, yoyo: true, repeat: -1, ease: "sine.inOut" });
      gsap.to(fl, { intensity: 0.3, duration: 0.3, yoyo: true, repeat: -1 });
    });

    // Cake wedge pieces (hidden initially)
    const sliceMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const sliceMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.1, 0.75, 32, 1, false, angle, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: 0x7a3010, roughness: 0.5 })
      );
      sliceMesh.position.set(0, -0.68, 0);
      sliceMesh.visible = false;
      scene.add(sliceMesh);
      sliceMeshes.push(sliceMesh);
    }
    cakePiecesRef.current = sliceMeshes;

    // Banner ribbons on walls
    const bannerColors = [0xFFD700, 0xFF69B4, 0x00BFFF];
    for (let i = 0; i < 6; i++) {
      const bGeo = new THREE.PlaneGeometry(0.8, 0.5);
      const bMat = new THREE.MeshBasicMaterial({ color: bannerColors[i % bannerColors.length], side: THREE.DoubleSide, transparent: true, opacity: 0.7 });
      const banner = new THREE.Mesh(bGeo, bMat);
      banner.position.set(-5 + i * 2, 4.5 + Math.sin(i) * 0.3, -7.5);
      banner.rotation.z = Math.sin(i) * 0.2;
      scene.add(banner);
    }

    // Render loop
    const loop = () => {
      angleRef.current += 0.003;
      discoAngleRef.current += 0.02;

      // Slow camera orbit
      camera.position.x = Math.sin(angleRef.current) * 8;
      camera.position.z = Math.cos(angleRef.current) * 8;
      camera.lookAt(0, 0.3, 0);

      // Spin disco ball
      if (discoRef.current) discoRef.current.rotation.y += 0.01;

      // Orbit disco lights
      discoLightsRef.current.forEach((dl, i) => {
        const a = discoAngleRef.current + (i / discoLightsRef.current.length) * Math.PI * 2;
        dl.position.x = Math.cos(a) * 5;
        dl.position.z = Math.sin(a) * 5 - 2;
        dl.position.y = 2 + Math.sin(discoAngleRef.current * 0.7 + i) * 1.5;
        dl.intensity = 0.8 + Math.sin(discoAngleRef.current * 2 + i) * 0.6;
      });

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

  // ── Confetti burst helper ──────────────────────────────────────────────
  const burstConfetti = useCallback(() => {
    const canvas = canvasConfRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const COLS = ["#FFD700","#FF69B4","#00BFFF","#ADFF2F","#FF4500","#FFFFFF","#9B59B6"];
    for (let i = 0; i < 200; i++) {
      confParticles.current.push({
        x: Math.random() * canvas.width, y: -20,
        vx: (Math.random()-0.5)*7, vy: Math.random()*6+2,
        color: COLS[Math.floor(Math.random()*COLS.length)],
        r: Math.random()*8+3, life: 1,
      });
    }
    let rafC: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = confParticles.current.length-1; i >= 0; i--) {
        const p = confParticles.current[i];
        p.x+=p.vx; p.y+=p.vy; p.vy+=0.06; p.life-=0.007;
        if (p.life<=0){ confParticles.current.splice(i,1); continue; }
        ctx.globalAlpha=p.life;
        ctx.fillStyle=p.color;
        ctx.fillRect(p.x-p.r/2, p.y-p.r/2, p.r, p.r*1.4);
        ctx.globalAlpha=1;
      }
      if (confParticles.current.length>0) rafC=requestAnimationFrame(draw);
    };
    draw();
  }, []);

  // ── Handle Cut button ──────────────────────────────────────────────────
  const handleCut = useCallback(() => {
    setPhase("cutting");
    setRobotActions(["cutting","idle","idle","idle"]);
    speak("Let me cut this cake for you, Ahmad!", { rate: 1, pitch: 1.2 });

    setTimeout(() => {
      playCakeCut();
      // Explode tiers
      tiersRef.current.forEach((tier, i) => {
        gsap.to(tier.position, {
          x: [-1.8, 0.6, -0.4][i], y: tier.position.y + [0.7, 1.1, 1.6][i],
          z: [0.5, -0.3, 0.2][i], duration: 1.0, ease: "back.out(1.4)"
        });
      });
      // Show slices
      cakePiecesRef.current.forEach((s, i) => {
        s.visible = true;
        const a = (i / 4) * Math.PI * 2;
        gsap.to(s.position, { x: Math.cos(a)*2.5, z: Math.sin(a)*2.5, duration: 0.9, ease: "back.out(1.5)" });
      });
      burstConfetti();
      playPartyHorn();
      setPhase("sliced");
      setRobotActions(["holding","idle","idle","idle"]);
      setHolderIdx([0]);

      // Feeding sequence
      setTimeout(() => {
        speak("Here, have some cake! Pass it around!", { rate: 0.9, pitch: 1.1 });
        setPhase("feeding");
        setRobotActions(["holding","eating","idle","idle"]);
        playChomp();
        setTimeout(() => {
          setRobotActions(["holding","holding","eating","idle"]);
          playChomp();
          setHolderIdx([0,1]);
          setTimeout(() => {
            setRobotActions(["holding","holding","holding","eating"]);
            playChomp();
            setHolderIdx([0,1,2]);
            setTimeout(() => {
              playChomp();
              speak("Happy Birthday Ahmad! Enjoy your cake! You are amazing!", { rate: 0.85, pitch: 1.15 });
              playHappyBirthday(0.3);
              setRobotActions(["cheering","cheering","cheering","cheering"]);
              setPhase("celebration");
              burstConfetti();
              setTimeout(burstConfetti, 1200);
            }, 1400);
          }, 1400);
        }, 1400);
      }, 1500);
    }, 1200);
  }, [burstConfetti]);

  return (
    <section
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden"
      data-testid="cake-scene-section"
      style={{ background: "linear-gradient(180deg, #000 0%, #020010 40%, #040028 100%)" }}
    >
      <canvas ref={canvasConfRef} className="absolute inset-0 pointer-events-none z-20" />

      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="relative z-10 text-center mb-4 mt-8"
      >
        <h2
          style={{ fontFamily: "'Playfair Display', serif" }}
          className="text-3xl md:text-5xl font-bold text-yellow-400"
        >
          {phase === "celebration" ? "Let the Party Continue!" : "The Birthday Party"}
        </h2>
        <p className="text-yellow-600/50 text-sm tracking-widest mt-2" style={{ fontFamily: "'Inter', sans-serif" }}>
          {phase === "intact" ? "YOUR ROBOTS ARE READY" : phase === "cutting" ? "CUTTING THE CAKE..." : phase === "celebration" ? "🎉 HAPPY BIRTHDAY AHMAD! 🎉" : "THE FEAST IS ON"}
        </p>
      </motion.div>

      {/* 3D Party Room */}
      <div className="relative z-10 w-full" style={{ maxWidth: 780 }}>
        <div
          ref={mountRef}
          className="rounded-2xl overflow-hidden mx-4"
          style={{
            width: "calc(100% - 2rem)", aspectRatio: "16/9",
            border: "1px solid rgba(212,175,55,0.3)",
            boxShadow: "0 0 80px rgba(212,175,55,0.12), 0 0 160px rgba(100,0,200,0.1)",
            position: "relative",
          }}
        />

        {/* Robot overlay on top of 3D scene */}
        <div className="absolute inset-0 mx-4 rounded-2xl overflow-hidden pointer-events-none"
          style={{ border: "none" }}>
          {robotPositions.map((pos, i) => (
            <PartyRobot
              key={i}
              position={pos}
              color={robotColors[i]}
              action={robotActions[i]}
              hasCakePiece={holderIdx.includes(i)}
              delay={i * 0.15}
            />
          ))}
        </div>
      </div>

      {/* Control area */}
      <div className="relative z-10 mt-6 text-center px-4 pb-10 space-y-4">
        <AnimatePresence mode="wait">
          {phase === "intact" && (
            <motion.button
              key="cut-btn"
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ delay: 0.5 }}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.96 }}
              onClick={handleCut}
              data-testid="cut-cake-btn"
              className="px-12 py-5 rounded-full text-black font-bold text-xl tracking-wide"
              style={{
                background: "linear-gradient(135deg, #8b6000, #ffd700, #fffacd, #ffd700)",
                boxShadow: "0 0 40px rgba(212,175,55,0.6), 0 0 80px rgba(212,175,55,0.2)",
                fontFamily: "'Playfair Display', serif",
                backgroundSize: "200% auto",
                animation: "shimmer 2s linear infinite",
              }}
            >
              ✂️ Cut the Cake
            </motion.button>
          )}

          {phase === "cutting" && (
            <motion.p key="cutting-msg" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontFamily: "'Playfair Display', serif" }} className="text-2xl text-yellow-300 italic">
              Slicing… 🔪
            </motion.p>
          )}

          {(phase === "sliced" || phase === "feeding") && (
            <motion.p key="feed-msg" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
              style={{ fontFamily: "'Playfair Display', serif" }} className="text-2xl text-yellow-300 italic">
              The robots are sharing the cake! 🎂
            </motion.p>
          )}

          {phase === "celebration" && (
            <motion.div key="celeb-msg" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="space-y-2">
              <p style={{ fontFamily: "'Playfair Display', serif" }}
                className="text-3xl md:text-4xl text-yellow-300 italic font-bold">
                Happy Birthday, Ahmad! 🎉
              </p>
              <p style={{ fontFamily: "'Inter', sans-serif" }} className="text-yellow-500/70 tracking-widest text-sm">
                FROM ALL YOUR ROBOT FRIENDS
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
