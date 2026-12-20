"use client";

import React, {
  Component,
  ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { motion } from "framer-motion";

interface HeroFoodConfig {
  id: string;
  src: string;
  label: string;
  position: [number, number, number];
  scale: number;
  floatSpeed: number;
  rotationIntensity: number;
  glowColor: string;
}

const HERO_FOODS: HeroFoodConfig[] = [
  {
    id: "pizza",
    src: "/images/hero/pizza.jpg",
    label: "Cheese Burst",
    position: [-1.75, 0.95, 0.4],
    scale: 1.85,
    floatSpeed: 2.0,
    rotationIntensity: 0.45,
    glowColor: "#FF5200",
  },
  {
    id: "burger",
    src: "/images/hero/burger.jpg",
    label: "Smash Burger",
    position: [0.05, 0.12, 1.05],
    scale: 2.25,
    floatSpeed: 1.6,
    rotationIntensity: 0.35,
    glowColor: "#FFB800",
  },
  {
    id: "sushi",
    src: "/images/hero/sushi.jpg",
    label: "Omakase",
    position: [1.78, 1.0, 0.2],
    scale: 1.85,
    floatSpeed: 2.2,
    rotationIntensity: 0.4,
    glowColor: "#10B981",
  },
  {
    id: "fries",
    src: "/images/hero/fries.jpg",
    label: "Peri-Peri Fries",
    position: [-1.55, -1.05, 0.15],
    scale: 1.75,
    floatSpeed: 1.9,
    rotationIntensity: 0.45,
    glowColor: "#FF6B2B",
  },
  {
    id: "drink",
    src: "/images/hero/drink.jpg",
    label: "Cold Coffee",
    position: [1.62, -0.95, 0.35],
    scale: 1.75,
    floatSpeed: 1.7,
    rotationIntensity: 0.3,
    glowColor: "#F59E0B",
  },
];

/**
 * Flood-fills contiguous pure-black studio edges into smooth alpha transparency
 * so dark shadows inside the cup/burger stay solid while edges blend cleanly.
 */
function createCutoutTexture(img: HTMLImageElement): THREE.Texture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.Texture(img);

  const scale = Math.min(size / img.width, size / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  const ox = (size - w) / 2;
  const oy = (size - h) / 2;

  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(img, ox, oy, w, h);

  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  const visited = new Uint8Array(size * size);
  const queue = new Int32Array(size * size);
  let head = 0;
  let tail = 0;

  const isBg = (idx: number) => {
    const o = idx * 4;
    const maxVal = Math.max(data[o], data[o + 1], data[o + 2]);
    return maxVal <= 22;
  };

  const pushIfBg = (x: number, y: number) => {
    const idx = y * size + x;
    if (visited[idx]) return;
    if (isBg(idx)) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < size; x++) {
    pushIfBg(x, 0);
    pushIfBg(x, size - 1);
  }
  for (let y = 0; y < size; y++) {
    pushIfBg(0, y);
    pushIfBg(size - 1, y);
  }

  while (head < tail) {
    const curr = queue[head++];
    const cx = curr % size;
    const cy = (curr / size) | 0;
    data[curr * 4 + 3] = 0;

    if (cx > 0) pushIfBg(cx - 1, cy);
    if (cx < size - 1) pushIfBg(cx + 1, cy);
    if (cy > 0) pushIfBg(cx, cy - 1);
    if (cy < size - 1) pushIfBg(cx, cy + 1);
  }

  // Soft 1-pass edge feathering for crisp anti-aliased silhouettes
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const idx = y * size + x;
      if (visited[idx]) continue;
      const hasTransparentNeighbor =
        visited[idx - 1] ||
        visited[idx + 1] ||
        visited[idx - size] ||
        visited[idx + size];
      if (hasTransparentNeighbor) {
        const o = idx * 4;
        const maxVal = Math.max(data[o], data[o + 1], data[o + 2]);
        data[o + 3] = Math.min(255, Math.max(60, maxVal * 4));
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createGlowTexture(hexColor: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      8,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, `${hexColor}66`);
    grad.addColorStop(0.5, `${hexColor}20`);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function FloatingFoodItem({ config }: { config: HeroFoodConfig }) {
  const [foodTex, setFoodTex] = useState<THREE.Texture | null>(null);
  const glowTex = useMemo(() => createGlowTexture(config.glowColor), [config.glowColor]);
  const meshRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!active) return;
      setFoodTex(createCutoutTexture(img));
    };
    img.src = config.src;
    return () => {
      active = false;
    };
  }, [config.src]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();
    meshRef.current.rotation.z = Math.sin(t * 0.6 + config.position[0]) * 0.08;
    meshRef.current.rotation.y = Math.sin(t * 0.45 + config.position[1]) * 0.22;
  });

  return (
    <Float
      speed={config.floatSpeed}
      rotationIntensity={config.rotationIntensity}
      floatIntensity={0.65}
      position={config.position}
    >
      <group>
        <mesh position={[0, 0, -0.25]}>
          <planeGeometry args={[config.scale * 1.45, config.scale * 1.45]} />
          <meshBasicMaterial
            map={glowTex}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {foodTex && (
          <mesh ref={meshRef}>
            <planeGeometry args={[config.scale, config.scale]} />
            <meshBasicMaterial
              map={foodTex}
              transparent
              alphaTest={0.03}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
      </group>
    </Float>
  );
}

function HeroSceneRig() {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const ringTwoRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      const targetX = state.pointer.x * 0.22;
      const targetY = state.pointer.y * 0.16;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetX,
        0.05
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -targetY,
        0.05
      );
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.14;
      ringRef.current.rotation.x = Math.PI / 2.7 + Math.sin(t * 0.35) * 0.12;
    }
    if (ringTwoRef.current) {
      ringTwoRef.current.rotation.z = -t * 0.1;
      ringTwoRef.current.rotation.y = t * 0.08;
    }
  });

  return (
    <group ref={groupRef}>
      <ambientLight intensity={0.9} />
      <pointLight position={[3, 3, 4]} intensity={2.2} color="#FF7A00" />
      <pointLight position={[-3, -2, 3]} intensity={1.6} color="#FFB800" />

      {/* 3D Orbital Glass Rings */}
      <mesh ref={ringRef} position={[0, 0, -0.5]}>
        <torusGeometry args={[2.15, 0.022, 16, 120]} />
        <meshStandardMaterial
          color="#FF5200"
          emissive="#FF5200"
          emissiveIntensity={1.2}
          roughness={0.2}
          metalness={0.8}
          transparent
          opacity={0.55}
        />
      </mesh>
      <mesh ref={ringTwoRef} position={[0, 0, -0.9]} rotation={[0.9, 0.4, 0]}>
        <torusGeometry args={[2.65, 0.015, 16, 120]} />
        <meshStandardMaterial
          color="#FFB800"
          emissive="#FFB800"
          emissiveIntensity={0.9}
          transparent
          opacity={0.35}
        />
      </mesh>

      {/* Floating Photorealistic Food Items */}
      {HERO_FOODS.map((food) => (
        <FloatingFoodItem key={food.id} config={food} />
      ))}

      {/* Ambient Spice / Golden Ember Particles */}
      <Sparkles
        count={65}
        scale={[6.5, 4.5, 3]}
        size={2.6}
        speed={0.45}
        color="#FFB800"
        opacity={0.75}
      />
      <Sparkles
        count={40}
        scale={[5.5, 4, 2.5]}
        size={3.2}
        speed={0.35}
        color="#FF5200"
        opacity={0.65}
      />
    </group>
  );
}

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch() {
    // Gracefully show CSS 3D fallback when WebGL context fails
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function CSS3DFallbackStage() {
  const positions = [
    "left-[6%] top-[6%] w-32 sm:w-40",
    "left-[32%] top-[24%] w-40 sm:w-52 z-20",
    "right-[6%] top-[8%] w-32 sm:w-40",
    "left-[10%] bottom-[8%] w-32 sm:w-36",
    "right-[10%] bottom-[10%] w-32 sm:w-36",
  ];
  return (
    <div className="relative h-full w-full">
      {HERO_FOODS.map((food, idx) => (
        <motion.div
          key={food.id}
          animate={{ y: [0, -12, 0], rotate: [0, idx % 2 === 0 ? 3 : -3, 0] }}
          transition={{
            duration: 4 + idx * 0.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className={`absolute ${positions[idx]} aspect-square overflow-hidden rounded-3xl border border-white/10 bg-black/50 shadow-[0_20px_50px_rgba(255,82,0,0.2)]`}
        >
          <img
            src={food.src}
            alt={food.label}
            className="h-full w-full object-cover"
          />
        </motion.div>
      ))}
    </div>
  );
}

const emptySubscribe = () => () => {};
let cachedWebGLSupport: boolean | null = null;

function getWebGLSnapshot(): boolean | null {
  if (typeof document === "undefined") return null;
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    cachedWebGLSupport = Boolean(gl);
  } catch {
    cachedWebGLSupport = false;
  }
  return cachedWebGLSupport;
}

export function ThreeDHero() {
  const webglReady = useSyncExternalStore(
    emptySubscribe,
    getWebGLSnapshot,
    () => null
  );

  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_50%_45%,rgba(255,82,0,0.22),rgba(17,17,24,0.85)_65%,rgba(7,7,10,0.98))] shadow-[0_30px_100px_rgba(0,0,0,0.75)] sm:h-[520px]">
      {/* Animated Ambient Gradient Orbs */}
      <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-[#FF5200]/25 blur-[90px] animate-pulse-glow" />
      <div className="pointer-events-none absolute -bottom-16 -right-12 h-64 w-64 rounded-full bg-[#FFB800]/20 blur-[90px] animate-pulse-glow" />

      {webglReady === null ? (
        <CSS3DFallbackStage />
      ) : webglReady ? (
        <WebGLErrorBoundary fallback={<CSS3DFallbackStage />}>
          <Canvas
            camera={{ position: [0, 0, 5.5], fov: 46 }}
            dpr={[1, 2]}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          >
            <HeroSceneRig />
          </Canvas>
        </WebGLErrorBoundary>
      ) : (
        <CSS3DFallbackStage />
      )}

      {/* Floating Glass Status Badges */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-3 py-1.5 text-xs font-medium text-zinc-200 backdrop-blur-md"
      >
        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
        Interactive 3D Stage · Move cursor to tilt
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55 }}
        className="pointer-events-none absolute bottom-4 right-4 rounded-2xl border border-white/12 bg-black/65 px-3.5 py-2 text-right backdrop-blur-md"
      >
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FFB800]">
          CraveLoop Live
        </p>
        <p className="text-xs text-zinc-300">
          5 floating dishes · 18 reels ready
        </p>
      </motion.div>
    </div>
  );
}
