"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles, OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

function EngineAssembly() {
  const root = useRef<THREE.Group>(null);
  const rotor = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const blades = useRef<THREE.Group[]>([]);
  const targetProgress = useRef(0);
  const easedProgress = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const bladeCount = 12;

  const bladeMaterials = useMemo(() => ({
    dark: new THREE.MeshStandardMaterial({ color: "#b99aff", metalness: 0.78, roughness: 0.24 }),
    light: new THREE.MeshStandardMaterial({ color: "#7544b8", metalness: 0.68, roughness: 0.3 }),
  }), []);

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetProgress.current = THREE.MathUtils.clamp(window.scrollY / max, 0, 1);
    };
    const onPointer = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      bladeMaterials.dark.dispose();
      bladeMaterials.light.dispose();
    };
  }, [bladeMaterials]);

  useFrame((state, delta) => {
    if (!root.current || !rotor.current) return;
    easedProgress.current = THREE.MathUtils.damp(easedProgress.current, targetProgress.current, 2.8, delta);
    const p = easedProgress.current;
    const explode = THREE.MathUtils.smoothstep(p, 0.25, 0.55) * (1 - THREE.MathUtils.smoothstep(p, 0.78, 0.92));
    const finish = THREE.MathUtils.smoothstep(p, 0.55, 0.85);
    const { x, y } = pointer.current;

    state.camera.position.lerp(new THREE.Vector3(
      0.15 + x * 0.28 + (p > 0.25 && p < 0.85 ? 0.25 : 0),
      0.12 - y * 0.2 + (p > 0.25 && p < 0.55 ? 0.35 : 0),
      7.2 - explode * 1.25 + finish * 0.55
    ), 1 - Math.exp(-delta * 2.2));
    state.camera.lookAt(0, 0, 0);

    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, -0.28 + x * 0.16, 3, delta);
    root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, 0.28 + y * 0.13, 3, delta);
    root.current.position.y = THREE.MathUtils.damp(root.current.position.y, Math.sin(p * Math.PI * 2) * 0.12, 3, delta);
    rotor.current.rotation.z += delta * (0.14 + p * 0.42);

    blades.current.forEach((blade, i) => {
      if (!blade) return;
      const angle = (i / bladeCount) * Math.PI * 2;
      const distance = 0.9 + explode * 0.82;
      blade.position.set(Math.cos(angle) * distance, Math.sin(angle) * distance, explode * (i % 2 ? 0.62 : -0.62));
      blade.rotation.z = angle;
      const material = (blade.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial;
      material.color.lerpColors(new THREE.Color("#b99aff"), new THREE.Color("#ffd84d"), finish);
    });

    if (ring.current) {
      const material = ring.current.material as THREE.MeshStandardMaterial;
      material.color.lerpColors(new THREE.Color("#8e65d2"), new THREE.Color("#d2a8ff"), finish);
      ring.current.rotation.z = -p * 0.8;
    }
  });

  return (
    <group ref={root}>
      <mesh ref={ring as any}>
        <torusGeometry args={[2.05, 0.12, 20, 120]} />
        <meshStandardMaterial color="#8e65d2" metalness={0.86} roughness={0.2} emissive="#38205e" emissiveIntensity={0.3} />
      </mesh>
      <mesh>
        <torusGeometry args={[1.55, 0.045, 12, 100]} />
        <meshStandardMaterial color="#e5d7ff" metalness={0.8} roughness={0.24} />
      </mesh>
      <group ref={rotor}>
        {Array.from({ length: bladeCount }).map((_, i) => (
          <group key={i} ref={(node) => { if (node) blades.current[i] = node; }}>
            <mesh position={[0.55, 0, 0]}>
              <boxGeometry args={[1.18, 0.12, 0.18]} />
              <meshStandardMaterial color="#b99aff" metalness={0.78} roughness={0.24} />
            </mesh>
            <mesh position={[1.05, 0, 0]}>
              <boxGeometry args={[0.2, 0.22, 0.24]} />
              <meshStandardMaterial color="#ffd84d" metalness={0.62} roughness={0.28} />
            </mesh>
          </group>
        ))}
      </group>
      <mesh>
        <cylinderGeometry args={[0.48, 0.58, 0.42, 48]} />
        <meshStandardMaterial color="#7544b8" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.26]}>
        <torusGeometry args={[0.34, 0.07, 12, 48]} />
        <meshStandardMaterial color="#f4eaff" metalness={0.88} roughness={0.18} />
      </mesh>
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} position={[Math.cos(i * Math.PI / 4) * 0.4, Math.sin(i * Math.PI / 4) * 0.4, 0.24]}>
          <sphereGeometry args={[0.052, 16, 16]} />
          <meshStandardMaterial color="#ffd84d" metalness={0.6} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

export default function MechanicalScene() {
  return (
    <div className="mechanical-scene" aria-label="Interactive 3D engineering rotor. Pointer movement changes the angle; scrolling separates and recombines its components.">
      <Canvas camera={{ position: [0, 0, 7.2], fov: 38 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}>
        <ambientLight intensity={1.45} />
        <directionalLight position={[4, 5, 6]} intensity={2.4} color="#fff4ff" />
        <pointLight position={[-4, -2, 2]} intensity={2.2} color="#ffd84d" />
        <pointLight position={[3, 1, -3]} intensity={1.2} color="#a875ff" />
        <Float speed={0.8} rotationIntensity={0.05} floatIntensity={0.1}><EngineAssembly /></Float>
        <Sparkles count={52} scale={6.2} size={1.5} speed={0.16} color="#d8c1ff" />
        <OrbitControls enablePan={false} enableZoom={false} enableRotate rotateSpeed={0.45} minPolarAngle={Math.PI / 3} maxPolarAngle={Math.PI / 1.7} />
      </Canvas>
      <span className="scene-label">MECHANISM / SCROLL TO DISASSEMBLE</span>
    </div>
  );
}
