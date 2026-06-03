"use client";

import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  OrbitControls,
  ContactShadows,
  Float,
  Sparkles,
  Html,
  useGLTF,
} from "@react-three/drei";
import type { Group, Mesh } from "three";

/** Real model loaded from an uploaded .glb (made from Vishal's photos). */
function GlbModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const ref = useRef<Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.25;
  });
  return (
    <group ref={ref}>
      <primitive object={scene} scale={1.6} position={[0, -1.4, 0]} />
    </group>
  );
}

/** Stylized gold greeter shown until a real .glb is uploaded. */
function PlaceholderHuman() {
  const arm = useRef<Group>(null);
  const halo = useRef<Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    // friendly wave
    if (arm.current) arm.current.rotation.z = -0.9 + Math.sin(t * 3) * 0.35;
    if (halo.current) halo.current.rotation.z = t * 0.4;
  });

  const gold = {
    color: "#d4af37",
    metalness: 0.85,
    roughness: 0.25,
    emissive: "#1a1200",
    emissiveIntensity: 0.4,
  };

  return (
    <group position={[0, -0.2, 0]}>
      {/* glowing halo behind the figure */}
      <mesh ref={halo} position={[0, 1.1, -0.8]}>
        <torusGeometry args={[1.5, 0.03, 16, 100]} />
        <meshStandardMaterial
          color="#d4af37"
          emissive="#d4af37"
          emissiveIntensity={1.2}
          metalness={1}
          roughness={0.2}
        />
      </mesh>

      {/* head */}
      <mesh position={[0, 1.65, 0]} castShadow>
        <sphereGeometry args={[0.42, 64, 64]} />
        <meshStandardMaterial {...gold} />
      </mesh>

      {/* neck */}
      <mesh position={[0, 1.25, 0]}>
        <cylinderGeometry args={[0.13, 0.16, 0.25, 32]} />
        <meshStandardMaterial {...gold} />
      </mesh>

      {/* torso */}
      <mesh position={[0, 0.55, 0]} castShadow>
        <capsuleGeometry args={[0.45, 0.8, 16, 32]} />
        <meshStandardMaterial {...gold} />
      </mesh>

      {/* left arm resting */}
      <group position={[-0.5, 0.95, 0]} rotation={[0, 0, 0.25]}>
        <mesh position={[0, -0.45, 0]}>
          <capsuleGeometry args={[0.13, 0.75, 12, 24]} />
          <meshStandardMaterial {...gold} />
        </mesh>
      </group>

      {/* right arm waving (pivots at the shoulder) */}
      <group ref={arm} position={[0.5, 0.95, 0]}>
        <mesh position={[0, 0.45, 0]}>
          <capsuleGeometry args={[0.13, 0.75, 12, 24]} />
          <meshStandardMaterial {...gold} />
        </mesh>
        <mesh position={[0, 0.9, 0]}>
          <sphereGeometry args={[0.16, 32, 32]} />
          <meshStandardMaterial {...gold} />
        </mesh>
      </group>

      {/* legs */}
      <group position={[-0.22, -0.35, 0]}>
        <mesh position={[0, -0.45, 0]}>
          <capsuleGeometry args={[0.16, 0.85, 12, 24]} />
          <meshStandardMaterial {...gold} />
        </mesh>
      </group>
      <group position={[0.22, -0.35, 0]}>
        <mesh position={[0, -0.45, 0]}>
          <capsuleGeometry args={[0.16, 0.85, 12, 24]} />
          <meshStandardMaterial {...gold} />
        </mesh>
      </group>
    </group>
  );
}

function Loader() {
  return (
    <Html center>
      <div className="text-xs text-white/50">Loading…</div>
    </Html>
  );
}

export default function Avatar3D({ modelUrl }: { modelUrl?: string }) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 0.5, 6], fov: 38 }}
      gl={{ alpha: true, antialias: true }}
      style={{ background: "transparent" }}
    >
      {/* premium studio lighting (no external HDRI fetch needed) */}
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[4, 6, 5]}
        intensity={2}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[-5, 2, 2]} intensity={40} color="#6366f1" />
      <pointLight position={[5, -1, 3]} intensity={30} color="#f43f5e" />
      <pointLight position={[0, 4, 2]} intensity={20} color="#d4af37" />

      <Suspense fallback={<Loader />}>
        <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.6}>
          {modelUrl ? <GlbModel url={modelUrl} /> : <PlaceholderHuman />}
        </Float>
        <Sparkles
          count={60}
          scale={[6, 6, 6]}
          size={2}
          speed={0.4}
          color="#e9c767"
          opacity={0.6}
        />
      </Suspense>

      <ContactShadows
        position={[0, -1.9, 0]}
        opacity={0.5}
        scale={10}
        blur={2.6}
        far={4}
        color="#000000"
      />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.8}
        minPolarAngle={Math.PI / 2.6}
        maxPolarAngle={Math.PI / 1.9}
      />
    </Canvas>
  );
}
