"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function PageCursor() {
  const pathname = usePathname();

  useEffect(() => {
    const page = document.querySelector<HTMLElement>(".mn-page, .mn27, .mn-board-shell, .mn-judge-shell, .mn-att");
    if (!page) return;
    const fine = window.matchMedia("(pointer:fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
    const dot = document.querySelector<HTMLElement>(".mn-page-cursor-dot");
    const ring = document.querySelector<HTMLElement>(".mn-page-cursor-ring");
    const progress = document.querySelector<HTMLElement>(".mn-page-scroll-progress");
    const nav = document.querySelector<HTMLElement>(".mn27-nav,.mn-page-nav,.mn-board-header,.mn-judge-header");

    const updateScroll = () => {
      const y = window.scrollY;
      nav?.classList.toggle("is-scrolled", y > 24);
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progress) progress.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max))})`;
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });

    let raf = 0;
    let x = -100, y = -100, rx = -100, ry = -100;
    let activeMagnet: HTMLElement | null = null;
    let activeTilt: HTMLElement | null = null;
    const magnets = ".mn-page-primary,.mn-page-secondary,.mn-page-nav-cta,.mn-registration-submit,.mn-contact-submit button,.mn-page-nav a,.mn27-register,.mn27-btn,.mn27-navlinks a,.mn27-menu,.mn27-mobile a";
    const tilts = ".mn27-track,.mn27-stage,.mn-page-track-grid article,.mn-event-rounds article,.mn-event-tool-grid article,.mn-board-card,.mn-board-final-grid article,.mn-att-card";

    const render = () => {
      rx += (x-rx)*.2; ry += (y-ry)*.2;
      if(dot) dot.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
      if(ring) ring.style.transform = `translate3d(${rx}px,${ry}px,0) translate(-50%,-50%)`;
      if(Math.abs(x-rx)+Math.abs(y-ry)>.45) raf=requestAnimationFrame(render); else raf=0;
    };
    const move = (event: PointerEvent) => {
      x=event.clientX; y=event.clientY;
      if(dot) dot.style.opacity="1";
      if(ring) ring.style.opacity="1";
      if(!raf) raf=requestAnimationFrame(render);
      const target=(event.target as HTMLElement).closest<HTMLElement>("a,button,[role='button'],summary");
      ring?.classList.toggle("is-hover",Boolean(target));
      const next=target?.matches(magnets)?target:null;
      if(activeMagnet && activeMagnet!==next){
        activeMagnet.style.removeProperty("--magnet-x");
        activeMagnet.style.removeProperty("--magnet-y");
      }
      activeMagnet=next;
      if(activeMagnet){
        const rect=activeMagnet.getBoundingClientRect();
        activeMagnet.style.setProperty("--magnet-x",`${(x-(rect.left+rect.width/2))*.025}px`);
        activeMagnet.style.setProperty("--magnet-y",`${(y-(rect.top+rect.height/2))*.025}px`);
      }
      const tilt=(event.target as HTMLElement).closest<HTMLElement>(tilts);
      if(activeTilt && activeTilt!==tilt) activeTilt.style.transform="";
      activeTilt=tilt;
      if(activeTilt && fine && !reduced){
        const rect=activeTilt.getBoundingClientRect();
        const px=(x-rect.left)/rect.width;
        const py=(y-rect.top)/rect.height;
        const rx=(.5-py)*3.2;
        const ry=(px-.5)*3.2;
        activeTilt.style.transform=`perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
      }
    };
    const leave=()=>{
      if(dot)dot.style.opacity="0";
      if(ring)ring.style.opacity="0";
      if(activeMagnet){
        activeMagnet.style.removeProperty("--magnet-x");
        activeMagnet.style.removeProperty("--magnet-y");
        activeMagnet=null;
      }
      if(activeTilt){activeTilt.style.transform="";activeTilt=null;}
    };
    const down=()=>ring?.classList.add("is-press");
    const up=()=>ring?.classList.remove("is-press");

    if(fine && !reduced && dot && ring){
      window.addEventListener("pointermove",move,{passive:true});
      window.addEventListener("pointerdown",down);
      window.addEventListener("pointerup",up);
      window.addEventListener("pointerleave",leave);
    }
    return ()=>{
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll",updateScroll);
      window.removeEventListener("pointermove",move);
      window.removeEventListener("pointerdown",down);
      window.removeEventListener("pointerup",up);
      window.removeEventListener("pointerleave",leave);
      if(activeMagnet){
        activeMagnet.style.removeProperty("--magnet-x");
        activeMagnet.style.removeProperty("--magnet-y");
      }
      if(activeTilt)activeTilt.style.transform="";
    };
  },[pathname]);

  return <>
    <span className="mn-page-cursor-dot" aria-hidden="true"/>
    <span className="mn-page-cursor-ring" aria-hidden="true"/>
    <span className="mn-page-scroll-progress" aria-hidden="true"/>
  </>;
}
