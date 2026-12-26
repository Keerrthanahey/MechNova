"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls, Sparkles } from "@react-three/drei";
import { useEffect, useRef } from "react";
import * as THREE from "three";

function Rotor() {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const scroll = useRef(0);

  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scroll.current = max > 0 ? window.scrollY / max : 0;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useFrame((state, delta) => {
    if (!group.current) return;
    const { x, y } = pointer.current;
    const progress = scroll.current;
    group.current.rotation.z += delta * (0.12 + progress * 0.55);
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, -0.35 + x * 0.22, 4, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, 0.45 + y * 0.16, 4, delta);
    group.current.position.y = THREE.MathUtils.damp(group.current.position.y, Math.sin(progress * Math.PI * 2) * 0.12, 3, delta);
    if (inner.current) inner.current.rotation.z -= delta * (0.2 + progress * 0.8);
  });

  return (
    <group ref={group} rotation={[0.45, -0.35, 0]}>
      <mesh><torusGeometry args={[2.05, 0.13, 18, 120]} /><meshStandardMaterial color="#75e5dc" metalness={0.8} roughness={0.22} /></mesh>
      <mesh><torusGeometry args={[1.52, 0.055, 12, 100]} /><meshStandardMaterial color="#d5e4df" metalness={0.85} roughness={0.25} /></mesh>
      {Array.from({ length: 16 }).map((_, i) => (
        <group key={i} rotation={[0, 0, (i / 16) * Math.PI * 2]}>
          <mesh position={[2.12, 0, 0]}><boxGeometry args={[0.28, 0.34, 0.32]} /><meshStandardMaterial color="#ff754f" metalness={0.65} roughness={0.3} /></mesh>
          <mesh position={[0.78, 0, 0]}><boxGeometry args={[1.38, 0.095, 0.13]} /><meshStandardMaterial color="#a8bbb7" metalness={0.85} roughness={0.24} /></mesh>
        </group>
      ))}
      <group ref={inner}>
        <mesh><cylinderGeometry args={[0.58, 0.58, 0.42, 48]} /><meshStandardMaterial color="#75e5dc" metalness={0.9} roughness={0.2} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.25]}><torusGeometry args={[0.36, 0.07, 12, 48]} /><meshStandardMaterial color="#e6f1ec" metalness={0.9} roughness={0.2} /></mesh>
        {Array.from({ length: 8 }).map((_, i) => <mesh key={i} position={[Math.cos(i * Math.PI / 4) * 0.44, Math.sin(i * Math.PI / 4) * 0.44, 0.24]}><sphereGeometry args={[0.055, 16, 16]} /><meshStandardMaterial color="#ff754f" metalness={0.6} roughness={0.25} /></mesh>)}
      </group>
    </group>
  );
}

export default function MechanicalScene() {
  return (
    <div className="mechanical-scene" aria-label="Interactive 3D mechanical rotor. Move the pointer, drag to rotate, and scroll to change its motion.">
      <Canvas camera={{ position: [0, 0, 7.3], fov: 38 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
        <ambientLight intensity={1.1} />
        <directionalLight position={[4, 5, 6]} intensity={2.1} color="#d9fff8" />
        <pointLight position={[-4, -2, 2]} intensity={2} color="#ff754f" />
        <Float speed={1.1} rotationIntensity={0.12} floatIntensity={0.18}><Rotor /></Float>
        <Sparkles count={32} scale={6} size={1.3} speed={0.2} color="#75e5dc" />
        <OrbitControls enablePan={false} enableZoom={false} enableRotate rotateSpeed={0.55} minPolarAngle={Math.PI / 3} maxPolarAngle={Math.PI / 1.7} />
      </Canvas>
      <span className="scene-label">INTERACTIVE MECHANISM / 001</span>
    </div>
  );
}
