"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

function VioletAssembly() {
  const root = useRef<THREE.Group>(null);
  const orbitA = useRef<THREE.Group>(null);
  const orbitB = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const progress = useRef(0);
  const eased = useRef(0);
  const pointer = useRef({x:0,y:0});
  const reduced = useRef(false);
  const shards = useMemo(() => Array.from({length:18},(_,i)=>({
    angle:(i/18)*Math.PI*2,
    radius:2.1+(i%3)*.34,
    size:.045+(i%4)*.018,
    height:Math.sin(i*1.7)*.62
  })),[]);

  useEffect(()=>{
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced.current=motion.matches;
    const onMotion=(e:MediaQueryListEvent)=>{reduced.current=e.matches;};
    const onScroll=()=>{
      const max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
      progress.current=THREE.MathUtils.clamp(window.scrollY/max,0,1);
    };
    const onPointer=(e:PointerEvent)=>{
      pointer.current.x=(e.clientX/window.innerWidth)*2-1;
      pointer.current.y=(e.clientY/window.innerHeight)*2-1;
    };
    onScroll();
    motion.addEventListener?.("change",onMotion);
    window.addEventListener("scroll",onScroll,{passive:true});
    window.addEventListener("pointermove",onPointer,{passive:true});
    return ()=>{
      motion.removeEventListener?.("change",onMotion);
      window.removeEventListener("scroll",onScroll);
      window.removeEventListener("pointermove",onPointer);
    };
  },[]);

  useFrame((state,delta)=>{
    if(!root.current||!orbitA.current||!orbitB.current||!core.current)return;
    eased.current=THREE.MathUtils.damp(eased.current,progress.current,2.1,delta);
    const p=eased.current;
    const {x,y}=pointer.current;
    root.current.rotation.y=THREE.MathUtils.damp(root.current.rotation.y,x*.18+p*.72,2.2,delta);
    root.current.rotation.x=THREE.MathUtils.damp(root.current.rotation.x,-.12+y*.12+p*.18,2.2,delta);
    root.current.position.y=THREE.MathUtils.damp(root.current.position.y,Math.sin(p*Math.PI*2)*.18,2,delta);
    orbitA.current.rotation.z+=delta*(reduced.current?0:.10+p*.22);
    orbitB.current.rotation.x+=delta*(reduced.current?0:.08+p*.14);
    core.current.rotation.y+=delta*(reduced.current?0:.12);
    core.current.rotation.x+=delta*(reduced.current?0:.07);
    const pulse=1+Math.sin(state.clock.elapsedTime*.7)*.035;
    core.current.scale.setScalar(pulse);
    state.camera.position.x=THREE.MathUtils.damp(state.camera.position.x,x*.28,2,delta);
    state.camera.position.y=THREE.MathUtils.damp(state.camera.position.y,-y*.2,2,delta);
    state.camera.lookAt(0,0,0);
  });

  return <group ref={root}>
    <mesh ref={core}>
      <icosahedronGeometry args={[.82,2]}/>
      <meshPhysicalMaterial color="#9b72ed" metalness={0.42} roughness={0.16} transmission={0.18} thickness={0.8} clearcoat={1} clearcoatRoughness={0.12} emissive="#32165e" emissiveIntensity={0.38}/>
    </mesh>
    <mesh>
      <icosahedronGeometry args={[.98,1]}/>
      <meshBasicMaterial color="#d9c7ff" wireframe transparent opacity={.2}/>
    </mesh>
    <group ref={orbitA} rotation={[.6,.3,.2]}>
      <mesh rotation={[Math.PI/2,.25,0]}>
        <torusGeometry args={[1.52,.025,12,140]}/>
        <meshStandardMaterial color="#c5a8ff" metalness={0.75} roughness={0.22} emissive="#633e9c" emissiveIntensity={0.45}/>
      </mesh>
      <mesh position={[1.52,0,0]}>
        <sphereGeometry args={[.105,24,24]}/>
        <meshStandardMaterial color="#e4d6ff" metalness={0.45} roughness={0.15} emissive="#a98aff" emissiveIntensity={0.5}/>
      </mesh>
    </group>
    <group ref={orbitB} rotation={[1.2,.4,.8]}>
      <mesh rotation={[.7,Math.PI/2,.2]}>
        <torusGeometry args={[2.05,.018,10,140]}/>
        <meshStandardMaterial color="#8d6bd0" metalness={0.7} roughness={0.28} emissive="#4d2b86" emissiveIntensity={0.35}/>
      </mesh>
      <mesh position={[0,2.05,0]}>
        <octahedronGeometry args={[.13,0]}/>
        <meshStandardMaterial color="#d9c7ff" metalness={0.5} roughness={0.2}/>
      </mesh>
    </group>
    {shards.map((s,i)=><mesh key={i} position={[Math.cos(s.angle)*s.radius,s.height,Math.sin(s.angle)*s.radius]}>
      <octahedronGeometry args={[s.size,0]}/>
      <meshStandardMaterial color={i%2?"#a98aff":"#e2d5ff"} metalness={0.55} roughness={0.2} emissive="#53327f" emissiveIntensity={0.22}/>
    </mesh>)}
  </group>;
}

function SceneContents(){
  return <>
    <ambientLight intensity={1.15}/>
    <pointLight position={[3,4,5]} intensity={2.1} color="#d9c7ff"/>
    <pointLight position={[-4,-2,2]} intensity={1.6} color="#9566ec"/>
    <pointLight position={[2,1,-3]} intensity={.8} color="#6241a2"/>
    <Float speed={.55} rotationIntensity={.035} floatIntensity={.08}><VioletAssembly/></Float>
    <Sparkles count={54} scale={7} size={1.15} speed={.12} color="#c5a8ff"/>
  </>;
}

export default function MechanicalScene(){
  const [liteMode,setLiteMode]=useState(false);
  useEffect(()=>{
    const mobile=window.matchMedia("(max-width: 760px)");
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    const update=()=>setLiteMode(mobile.matches||reduced.matches);
    update();
    mobile.addEventListener?.("change",update);
    reduced.addEventListener?.("change",update);
    return ()=>{
      mobile.removeEventListener?.("change",update);
      reduced.removeEventListener?.("change",update);
    };
  },[]);
  if(liteMode)return <div className="mn27-scene-layer mn27-scene-lite" aria-hidden="true"><div className="mn27-scene-lite-ring"/><div className="mn27-scene-lite-core">MN</div><div className="mn27-scene-lite-grid"/></div>;
  return <div className="mn27-scene-layer" aria-hidden="true"><Canvas camera={{position:[0,0,7.4],fov:38}} dpr={[1,1.2]} gl={{alpha:true,antialias:false,powerPreference:"low-power"}}><SceneContents/></Canvas></div>;
}
