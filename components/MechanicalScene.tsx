"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Grid, Sparkles } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

// Procedural rotor assembly keeps the landing scene self-contained. Replace this group with a useGLTF("/models/mechnova-core.glb") asset when the final approved model is ready.
function EngineAssembly() {
  const root = useRef<THREE.Group>(null);
  const rotor = useRef<THREE.Group>(null);
  const blades = useRef<THREE.Group[]>([]);
  const progress = useRef(0);
  const eased = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const bladeCount = 12;
  const reducedMotion = useRef(false);

  const bladeGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0.34, -0.10);
    shape.bezierCurveTo(0.72, -0.23, 1.28, -0.16, 1.72, 0.08);
    shape.bezierCurveTo(1.30, 0.25, 0.78, 0.25, 0.34, 0.13);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.13, bevelEnabled: true, bevelSegments: 2, steps: 1,
      bevelSize: 0.035, bevelThickness: 0.025
    });
  }, []);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotion.current = motion.matches;
    const onMotion = (event: MediaQueryListEvent) => { reducedMotion.current = event.matches; };
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progress.current = THREE.MathUtils.clamp(window.scrollY / max, 0, 1);
    };
    const onPointer = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    onScroll();
    motion.addEventListener?.("change", onMotion);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      motion.removeEventListener?.("change", onMotion);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      bladeGeometry.dispose();
    };
  }, [bladeGeometry]);

  useFrame((state, delta) => {
    if (!root.current || !rotor.current) return;
    eased.current = THREE.MathUtils.damp(eased.current, progress.current, 2.8, delta);
    const p = eased.current;
    const explode = THREE.MathUtils.smoothstep(p, 0.20, 0.48) * (1 - THREE.MathUtils.smoothstep(p, 0.79, 0.91));
    const reassembly = THREE.MathUtils.smoothstep(p, 0.82, 0.98);
    const tunnel = THREE.MathUtils.smoothstep(p, 0.50, 0.67) * (1 - THREE.MathUtils.smoothstep(p, 0.75, 0.84));
    const { x, y } = pointer.current;

    const orbit = p < 0.2 ? 0.22 : 0.22 + tunnel * 0.65;
    const cameraZ = 7.4 - explode * 0.9 - tunnel * 2.0 + reassembly * 1.9;
    state.camera.position.lerp(new THREE.Vector3(
      Math.sin(p * Math.PI * 2) * orbit + x * 0.22,
      0.12 - y * 0.16 + tunnel * 0.12,
      cameraZ
    ), 1 - Math.exp(-delta * 2.2));
    state.camera.lookAt(0, 0, 0);

    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, -0.25 + x * 0.13 + p * 0.38, 2.6, delta);
    root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, 0.24 + y * 0.10, 2.6, delta);
    root.current.position.y = THREE.MathUtils.damp(root.current.position.y, Math.sin(p * Math.PI * 2) * 0.10, 2.8, delta);
    if (!reducedMotion.current) rotor.current.rotation.z += delta * (0.12 + p * 0.34);

    blades.current.forEach((blade, index) => {
      if (!blade) return;
      const angle = (index / bladeCount) * Math.PI * 2;
      const spread = explode * 0.9;
      blade.position.set(Math.cos(angle) * spread, Math.sin(angle) * spread, explode * (index % 2 ? 0.66 : -0.66));
      blade.rotation.z = angle;
      blade.scale.setScalar(1 - reassembly * 0.02);
    });

    root.current.scale.setScalar(1 + tunnel * 0.08);
  });

  return (
    <group ref={root}>
      <mesh>
        <torusGeometry args={[2.05, 0.105, 18, 120]} />
        <meshStandardMaterial color="#00F0FF" metalness={0.86} roughness={0.2} emissive="#06343A" emissiveIntensity={0.45} />
      </mesh>
      <mesh>
        <torusGeometry args={[1.78, 0.045, 14, 120]} />
        <meshStandardMaterial color="#8EA8B0" metalness={0.86} roughness={0.24} />
      </mesh>
      <mesh>
        <torusGeometry args={[1.48, 0.032, 12, 100]} />
        <meshStandardMaterial color="#47616B" metalness={0.82} roughness={0.28} />
      </mesh>
      {Array.from({ length: 12 }).map((_, index) => (
        <mesh key={index} position={[Math.cos(index * Math.PI / 6) * 1.92, Math.sin(index * Math.PI / 6) * 1.92, 0]}>
          <cylinderGeometry args={[0.043, 0.043, 0.07, 12]} />
          <meshStandardMaterial color="#D9FBFF" metalness={0.72} roughness={0.3} />
        </mesh>
      ))}
      <group ref={rotor}>
        {Array.from({ length: bladeCount }).map((_, index) => (
          <group key={index} ref={(node) => { if (node) blades.current[index] = node; }}>
            <mesh geometry={bladeGeometry}>
              <meshStandardMaterial color="#00F0FF" metalness={0.82} roughness={0.22} />
            </mesh>
          </group>
        ))}
      </group>
      <mesh>
        <cylinderGeometry args={[0.48, 0.58, 0.42, 48]} />
        <meshStandardMaterial color="#102A35" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.26]}>
        <torusGeometry args={[0.34, 0.07, 12, 48]} />
        <meshStandardMaterial color="#D9F8FF" metalness={0.88} roughness={0.18} />
      </mesh>
      {Array.from({ length: 8 }).map((_, index) => (
        <mesh key={index} position={[Math.cos(index * Math.PI / 4) * 0.4, Math.sin(index * Math.PI / 4) * 0.4, 0.24]}>
          <sphereGeometry args={[0.052, 16, 16]} />
          <meshStandardMaterial color="#00F0FF" metalness={0.6} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

function SceneContents() {
  return (
    <>
      <ambientLight intensity={1.15} />
      <directionalLight position={[4, 5, 6]} intensity={2.1} color="#D9F8FF" />
      <pointLight position={[-4, -2, 2]} intensity={1.8} color="#00F0FF" />
      <pointLight position={[3, 1, -3]} intensity={0.8} color="#FF0055" />
      <Grid position={[0, -2.55, 0]} rotation={[-Math.PI / 2, 0, 0]} args={[24, 24]} cellSize={0.5} cellThickness={0.45} cellColor="#12424A" sectionSize={2} sectionThickness={0.9} sectionColor="#00A9B8" fadeDistance={18} fadeStrength={1.3} infiniteGrid />
      <Float speed={0.55} rotationIntensity={0.035} floatIntensity={0.08}><EngineAssembly /></Float>
      <Sparkles count={34} scale={7} size={1.05} speed={0.06} color="#8CF8FF" />
    </>
  );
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

  if (liteMode) {
    return (
      <div className="mn27-scene-layer mn27-scene-lite" aria-hidden="true">
        <div className="mn27-scene-lite-ring" />
        <div className="mn27-scene-lite-core">MN</div>
        <div className="mn27-scene-lite-grid" />
      </div>
    );
  }

  return (
    <div className="mn27-scene-layer" aria-label="Scroll-linked 3D mechanical rotor: it separates into components, moves through a technical grid and reforms into a portal.">
      <Canvas camera={{ position: [0, 0, 7.4], fov: 38 }} dpr={[1, 1.2]} gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}>
        <SceneContents />
      </Canvas>
    </div>
  );
}
