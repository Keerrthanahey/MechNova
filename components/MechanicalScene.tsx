"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls, Sparkles } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";

function Rotor() {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (group.current) group.current.rotation.z += delta * 0.12;
    if (inner.current) inner.current.rotation.z -= delta * 0.2;
  });
  return (
    <group ref={group} rotation={[0.45, -0.35, 0]}>
      <mesh>
        <torusGeometry args={[2.05, 0.13, 18, 120]} />
        <meshStandardMaterial color="#75e5dc" metalness={0.8} roughness={0.22} />
      </mesh>
      <mesh>
        <torusGeometry args={[1.52, 0.055, 12, 100]} />
        <meshStandardMaterial color="#d5e4df" metalness={0.85} roughness={0.25} />
      </mesh>
      {Array.from({ length: 16 }).map((_, i) => (
        <group key={i} rotation={[0, 0, (i / 16) * Math.PI * 2]}>
          <mesh position={[2.12, 0, 0]}>
            <boxGeometry args={[0.28, 0.34, 0.32]} />
            <meshStandardMaterial color="#ff754f" metalness={0.65} roughness={0.3} />
          </mesh>
          <mesh position={[0.78, 0, 0]}>
            <boxGeometry args={[1.38, 0.095, 0.13]} />
            <meshStandardMaterial color="#a8bbb7" metalness={0.85} roughness={0.24} />
          </mesh>
        </group>
      ))}
      <group ref={inner}>
        <mesh>
          <cylinderGeometry args={[0.58, 0.58, 0.42, 48]} />
          <meshStandardMaterial color="#75e5dc" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.25]}>
          <torusGeometry args={[0.36, 0.07, 12, 48]} />
          <meshStandardMaterial color="#e6f1ec" metalness={0.9} roughness={0.2} />
        </mesh>
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={i} position={[Math.cos(i * Math.PI / 4) * 0.44, Math.sin(i * Math.PI / 4) * 0.44, 0.24]}>
            <sphereGeometry args={[0.055, 16, 16]} />
            <meshStandardMaterial color="#ff754f" metalness={0.6} roughness={0.25} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function MechanicalScene() {
  return (
    <div className="mechanical-scene" aria-label="Interactive 3D mechanical rotor illustration">
      <Canvas camera={{ position: [0, 0, 7.3], fov: 38 }} dpr={[1, 1.6]} gl={{ alpha: true, antialias: true }}>
        <ambientLight intensity={1.1} />
        <directionalLight position={[4, 5, 6]} intensity={2.1} color="#d9fff8" />
        <pointLight position={[-4, -2, 2]} intensity={2} color="#ff754f" />
        <Float speed={1.1} rotationIntensity={0.12} floatIntensity={0.18}>
          <Rotor />
        </Float>
        <Sparkles count={48} scale={6} size={1.5} speed={0.25} color="#75e5dc" />
        <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={Math.PI / 3} maxPolarAngle={Math.PI / 1.7} autoRotate autoRotateSpeed={0.35} />
      </Canvas>
      <span className="scene-label">MECHANISM / 001</span>
      <span className="scene-crosshair">✳</span>
    </div>
  );
}
