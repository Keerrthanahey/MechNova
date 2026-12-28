"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function PageCursor() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === "/") return;
    const page = document.querySelector<HTMLElement>(".mn-page");
    if (!page) return;
    const fine = window.matchMedia("(pointer:fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
    if (!fine || reduced) return;

    const dot = document.querySelector<HTMLElement>(".mn-page-cursor-dot");
    const ring = document.querySelector<HTMLElement>(".mn-page-cursor-ring");
    const hint = document.querySelector<HTMLElement>(".mn-page-cursor-hint");
    const progress = document.querySelector<HTMLElement>(".mn-page-scroll-progress");
    if (!dot || !ring) return;

    let x=-100,y=-100,rx=-100,ry=-100,raf=0;
    let activeMagnet:HTMLElement|null=null;
    const magnets=page.querySelectorAll<HTMLElement>(".mn-page-primary,.mn-page-secondary,.mn-page-nav-cta,.mn-registration-submit,.mn-contact-submit button,.mn-page-nav a,.mn-page-track-grid article,.mn-event-rounds article,.mn-event-tool-grid article,.mn-contact-coordinator-grid article,.mn-contact-route-grid a");
    const render=()=>{
      rx+=(x-rx)*.16; ry+=(y-ry)*.16;
      dot.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
      ring.style.transform=`translate3d(${rx}px,${ry}px,0) translate(-50%,-50%)`;
      if(Math.abs(x-rx)+Math.abs(y-ry)>.35) raf=requestAnimationFrame(render); else raf=0;
    };
    const move=(event:PointerEvent)=>{
      x=event.clientX;y=event.clientY;
      dot.style.opacity="1";ring.style.opacity="1";
      if(!raf)raf=requestAnimationFrame(render);
      const target=(event.target as HTMLElement).closest<HTMLElement>("a,button,[role='button'],.mn-page-track-grid article,.mn-event-rounds article,.mn-event-tool-grid article");
      ring.classList.toggle("is-hover",Boolean(target));
      if(target && magnets.length){
        if(activeMagnet && activeMagnet!==target){
          activeMagnet.style.removeProperty("--magnet-x");
          activeMagnet.style.removeProperty("--magnet-y");
        }
        activeMagnet=target.matches(".mn-page-primary,.mn-page-secondary,.mn-page-nav-cta,.mn-registration-submit,.mn-contact-submit button,.mn-page-nav a")?target:null;
        if(activeMagnet){
          const rect=activeMagnet.getBoundingClientRect();
          activeMagnet.style.setProperty("--magnet-x",`${(x-(rect.left+rect.width/2))*.08}px`);
          activeMagnet.style.setProperty("--magnet-y",`${(y-(rect.top+rect.height/2))*.08}px`);
        }
      } else if(activeMagnet){
        activeMagnet.style.removeProperty("--magnet-x");
        activeMagnet.style.removeProperty("--magnet-y");
        activeMagnet=null;
      }
      if(hint)hint.style.opacity=target?"0":"0.55";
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

  if(pathname==="/") return null;
  return <>
    <span className="mn-page-cursor-dot" aria-hidden="true"/>
    <span className="mn-page-cursor-ring" aria-hidden="true"/>
    <span className="mn-page-cursor-hint" aria-hidden="true">MOVE TO EXPLORE</span>
    <span className="mn-page-scroll-progress" aria-hidden="true"/>
  </>;
}
