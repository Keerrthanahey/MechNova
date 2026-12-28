"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function PageCursor() {
  const pathname = usePathname();

  useEffect(() => {
    const page = document.querySelector<HTMLElement>(".mn-page, .mn27");
    if (!page) return;
    const fine = window.matchMedia("(pointer:fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
    if (!fine || reduced) return;

    const dot = document.querySelector<HTMLElement>(".mn-page-cursor-dot");
    const ring = document.querySelector<HTMLElement>(".mn-page-cursor-ring");
    const progress = document.querySelector<HTMLElement>(".mn-page-scroll-progress");
    if (!dot || !ring) return;

    let x=-100,y=-100,rx=-100,ry=-100,raf=0;
    let activeMagnet:HTMLElement|null=null;
    const magnetSelector=".mn-page-primary,.mn-page-secondary,.mn-page-nav-cta,.mn-registration-submit,.mn-contact-submit button,.mn-page-nav a,.mn27-register,.mn27-btn,.mn27-navlinks a,.mn27-menu,.mn27-mobile a,.mn27-track";
    const render=()=>{
      rx+=(x-rx)*.2; ry+=(y-ry)*.2;
      dot.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
      ring.style.transform=`translate3d(${rx}px,${ry}px,0) translate(-50%,-50%)`;
      if(Math.abs(x-rx)+Math.abs(y-ry)>.45) raf=requestAnimationFrame(render); else raf=0;
    };
    const move=(event:PointerEvent)=>{
      x=event.clientX;y=event.clientY;
      dot.style.opacity="1";ring.style.opacity="1";
      if(!raf)raf=requestAnimationFrame(render);
      const target=(event.target as HTMLElement).closest<HTMLElement>("a,button,[role='button'],summary");
      ring.classList.toggle("is-hover",Boolean(target));
      const next=target?.matches(magnetSelector)?target:null;
      if(activeMagnet && activeMagnet!==next){
        activeMagnet.style.removeProperty("--magnet-x");
        activeMagnet.style.removeProperty("--magnet-y");
      }
      activeMagnet=next;
      if(activeMagnet){
        const rect=activeMagnet.getBoundingClientRect();
        activeMagnet.style.setProperty("--magnet-x",`${(x-(rect.left+rect.width/2))*.035}px`);
        activeMagnet.style.setProperty("--magnet-y",`${(y-(rect.top+rect.height/2))*.035}px`);
      }
    };
    const down=()=>ring.classList.add("is-press");
    const up=()=>ring.classList.remove("is-press");
    const leave=()=>{
      dot.style.opacity="0";ring.style.opacity="0";
      if(activeMagnet){
        activeMagnet.style.removeProperty("--magnet-x");
        activeMagnet.style.removeProperty("--magnet-y");
        activeMagnet=null;
      }
    };
    const scroll=()=>{
      const max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
      if(progress)progress.style.transform=`scaleX(${Math.min(1,Math.max(0,window.scrollY/max))})`;
    };
    window.addEventListener("pointermove",move,{passive:true});
    window.addEventListener("pointerdown",down);
    window.addEventListener("pointerup",up);
    window.addEventListener("pointerleave",leave);
    window.addEventListener("scroll",scroll,{passive:true});
    scroll();
    return ()=>{
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove",move);
      window.removeEventListener("pointerdown",down);
      window.removeEventListener("pointerup",up);
      window.removeEventListener("pointerleave",leave);
      window.removeEventListener("scroll",scroll);
      if(activeMagnet){
        activeMagnet.style.removeProperty("--magnet-x");
        activeMagnet.style.removeProperty("--magnet-y");
      }
    };
  },[pathname]);

  return <>
    <span className="mn-page-cursor-dot" aria-hidden="true"/>
    <span className="mn-page-cursor-ring" aria-hidden="true"/>
    <span className="mn-page-scroll-progress" aria-hidden="true"/>
  </>;
}
