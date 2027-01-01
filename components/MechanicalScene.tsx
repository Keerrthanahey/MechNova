"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

function CyberMechanicalCore() {
  const root = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const inner = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Group>(null);
  const ringB = useRef<THREE.Group>(null);
  const tunnel = useRef<THREE.Group>(null);
  const scroll = useRef(0);
  const eased = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const reduced = useRef(false);
  const shards = useMemo(() => Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const band = i % 4;
    return {
      angle: a,
      radius: 1.55 + band * 0.28,
      y: Math.sin(i * 1.31) * 0.8,
      size: 0.055 + (i % 3) * 0.025,
      phase: i * 0.47,
    };
  }), []);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced.current = motion.matches;
    const onMotion = (e: MediaQueryListEvent) => { reduced.current = e.matches; };
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scroll.current = THREE.MathUtils.clamp(window.scrollY / max, 0, 1);
    };
    const onPointer = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    onScroll();
    motion.addEventListener?.("change", onMotion);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      motion.removeEventListener?.("change", onMotion);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  useFrame((state, delta) => {
    if (!root.current || !core.current || !inner.current || !ringA.current || !ringB.current || !tunnel.current) return;
    eased.current = THREE.MathUtils.damp(eased.current, scroll.current, 2.2, delta);
    const p = eased.current;
    const { x, y } = pointer.current;
    const deconstruct = THREE.MathUtils.smoothstep(p, 0.2, 0.5) * (1 - THREE.MathUtils.smoothstep(p, 0.78, 0.96));
    const tunnelPhase = THREE.MathUtils.smoothstep(p, 0.48, 0.78);
    const reassemble = THREE.MathUtils.smoothstep(p, 0.78, 0.98);

    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, x * 0.16 + p * 0.8, 2.4, delta);
    root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, -0.12 + y * 0.12 + p * 0.2, 2.4, delta);
    root.current.position.y = THREE.MathUtils.damp(root.current.position.y, Math.sin(p * Math.PI * 2) * 0.16, 2, delta);

    const spin = reduced.current ? 0 : delta;
    ringA.current.rotation.set(0.6 + p * 0.7, 0.2, ringA.current.rotation.z + spin * (0.13 + p * 0.2));
    ringB.current.rotation.set(ringB.current.rotation.x + spin * 0.08, 0.8 + p * 0.4, ringB.current.rotation.z - spin * 0.11);
    core.current.rotation.y += spin * 0.12;
    inner.current.rotation.x -= spin * 0.15;

    const compactScale = 1 + deconstruct * 0.12;
    core.current.scale.setScalar(compactScale * (1 - deconstruct * 0.35 + reassemble * 0.35));
    inner.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 0.8) * (reduced.current ? 0 : 0.035));

    root.current.children.forEach((child, index) => {
      if (index < 5) return;
      const shard = shards[index - 5];
      if (!shard) return;
      const mesh = child as THREE.Mesh;
      const spread = deconstruct * (1 - reassemble);
      const radius = shard.radius + spread * (1.8 + (index % 3) * 0.35);
      const target = new THREE.Vector3(Math.cos(shard.angle + p * 0.5) * radius, shard.y + Math.sin(state.clock.elapsedTime * 0.35 + shard.phase) * 0.08, Math.sin(shard.angle + p * 0.5) * radius);
      mesh.position.lerp(target, 1 - Math.exp(-delta * 2.5));
      mesh.rotation.x += spin * 0.16;
      mesh.rotation.y -= spin * 0.12;
      mesh.scale.setScalar(1 + deconstruct * 0.2);
    });

    tunnel.current.visible = tunnelPhase > 0.02;
    tunnel.current.scale.setScalar(0.7 + tunnelPhase * 1.65);
    tunnel.current.rotation.z = p * 1.3;
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, x * 0.24, 2, delta);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, -y * 0.16 + tunnelPhase * 0.25, 2, delta);
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, 7.3 - tunnelPhase * 1.1 + reassemble * 0.45, 2, delta);
    state.camera.lookAt(0, 0, 0);
  });

  return <group ref={root}>
    <mesh ref={core}>
      <icosahedronGeometry args={[0.82, 2]} />
      <meshPhysicalMaterial color="#102c36" metalness={0.72} roughness={0.2} transmission={0.12} thickness={0.7} clearcoat={1} emissive="#00a9b8" emissiveIntensity={0.65} />
    </mesh>
    <mesh ref={inner}>
      <octahedronGeometry args={[0.58, 1]} />
      <meshBasicMaterial color="#c8b2ff" wireframe transparent opacity={0.72} />
    </mesh>
    <mesh>
      <icosahedronGeometry args={[1.02, 1]} />
      <meshBasicMaterial color="#a78bfa" wireframe transparent opacity={0.28} />
    </mesh>
    <group ref={ringA} rotation={[0.6, 0.3, 0.2]}>
      <mesh rotation={[Math.PI / 2, 0.25, 0]}>
        <torusGeometry args={[1.48, 0.018, 10, 140]} />
        <meshStandardMaterial color="#a78bfa" metalness={0.8} roughness={0.18} emissive="#7660c4" emissiveIntensity={0.75} />
      </mesh>
      <mesh position={[1.48, 0, 0]}>
        <octahedronGeometry args={[0.1, 0]} />
        <meshStandardMaterial color="#c8b2ff" emissive="#c8b2ff" emissiveIntensity={0.7} />
      </mesh>
    </group>
    <group ref={ringB} rotation={[1.2, 0.4, 0.8]}>
      <mesh rotation={[0.7, Math.PI / 2, 0.2]}>
        <torusGeometry args={[2.02, 0.012, 8, 140]} />
        <meshStandardMaterial color="#b7a0f5" metalness={0.8} roughness={0.2} emissive="#59428e" emissiveIntensity={0.55} />
      </mesh>
    </group>
    {shards.map((s, i) => <mesh key={i} position={[Math.cos(s.angle) * s.radius, s.y, Math.sin(s.angle) * s.radius]}>
      <octahedronGeometry args={[s.size, 0]} />
      <meshStandardMaterial color={i % 3 === 0 ? "#c8b2ff" : "#a78bfa"} metalness={0.7} roughness={0.2} emissive={i % 3 === 0 ? "#7660c4" : "#59428e"} emissiveIntensity={0.45} />
    </mesh>)}
    <group ref={tunnel} visible={false}>
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[0, 0, -i * 0.32]} rotation={[0, 0, (i % 2) * 0.12]}>
        <torusGeometry args={[2.8 + i * 0.08, 0.009, 4, 64]} />
        <meshBasicMaterial color={i % 2 ? "#a78bfa" : "#c8b2ff"} transparent opacity={0.16 + i * 0.012} />
      </mesh>)}
    </group>
  </group>;
}

function SceneContents() {
  return <>
    <ambientLight intensity={0.85} />
    <pointLight position={[3, 4, 5]} intensity={2.2} color="#a78bfa" />
    <pointLight position={[-4, -2, 2]} intensity={1.5} color="#c8b2ff" />
    <pointLight position={[2, 1, -3]} intensity={0.7} color="#7660c4" />
    <CyberMechanicalCore />
    <Sparkles count={42} scale={7} size={1.05} speed={0.1} color="#a78bfa" />
  </>;
}

export default function MechanicalScene() {
  const [liteMode, setLiteMode] = useState(false);
  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 760px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setLiteMode(mobile.matches || reduced.matches);
    update();
    mobile.addEventListener?.("change", update);
    reduced.addEventListener?.("change", update);
    return () => {
      mobile.removeEventListener?.("change", update);
      reduced.removeEventListener?.("change", update);
    };
  }, []);
  if (liteMode) return <div className="mn27-scene-layer mn27-scene-lite" aria-hidden="true"><div className="mn27-scene-lite-ring" /><div className="mn27-scene-lite-core">MN</div><div className="mn27-scene-lite-grid" /></div>;
  return <div className="mn27-scene-layer" aria-hidden="true"><Canvas camera={{ position: [0, 0, 7.3], fov: 38 }} dpr={[1, 1.2]} gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}><SceneContents /></Canvas></div>;
}
