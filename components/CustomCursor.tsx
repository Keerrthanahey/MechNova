"use client";

import { useEffect, useRef } from "react";

type Point = { x: number; y: number };

export default function CustomCursor() {
  const innerRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduced.matches) return;

    let frame = 0;
    let visible = false;
    let dragging = false;
    const pointer: Point = { x: -100, y: -100 };
    const ring: Point = { x: -100, y: -100 };
    let magnetX = 0;
    let magnetY = 0;
    const body = document.body;
    const setState = (value: string) => { body.dataset.cursorState = value; };

    const move = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      visible = true;
      body.classList.add("cursor-ready");
      const target = event.target instanceof Element ? event.target : null;
      const interactive = target?.closest("a,button,[role='button'],summary") ?? null;
      if (interactive) {
        const rect = interactive.getBoundingClientRect();
        magnetX = Math.max(-5, Math.min(5, (rect.left + rect.width / 2 - event.clientX) * 0.07));
        magnetY = Math.max(-5, Math.min(5, (rect.top + rect.height / 2 - event.clientY) * 0.07));
      } else { magnetX = 0; magnetY = 0; }
      const card = target?.closest(".track-card,.registration-note,.event-panel,.round") ?? null;
      const editable = target?.closest("input,textarea,select,[contenteditable='true']") ?? null;
      if (dragging) setState("grabbing");
      else if (editable || window.getSelection()?.toString()) setState("text");
      else if (interactive) setState("interactive");
      else if (card) setState("card");
      else setState("default");
      const accent = card ? getComputedStyle(card).getPropertyValue("--cursor-accent").trim() : "";
      body.style.setProperty("--cursor-accent-active", accent || "var(--cyan)");
    };
    const leave = () => { visible = false; body.classList.remove("cursor-ready"); };
    const down = () => { dragging = true; setState("grabbing"); body.classList.add("cursor-click"); };
    const up = () => { dragging = false; body.classList.remove("cursor-click"); };
    const selection = () => { if (window.getSelection()?.toString()) setState("text"); };
    const dragStart = () => { dragging = true; setState("grabbing"); };
    const dragEnd = () => { dragging = false; setState("default"); };

    const animate = () => {
      const inner = innerRef.current;
      const outer = ringRef.current;
      if (inner && outer) {
        ring.x += (pointer.x + magnetX - ring.x) * 0.22;
        ring.y += (pointer.y + magnetY - ring.y) * 0.22;
        inner.style.transform = `translate3d(${pointer.x}px,${pointer.y}px,0) translate(-50%,-50%)`;
        outer.style.transform = `translate3d(${ring.x}px,${ring.y}px,0) translate(-50%,-50%)`;
        inner.style.opacity = visible ? "1" : "0";
        outer.style.opacity = visible ? "1" : "0";
      }
      frame = window.requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerleave", leave);
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    window.addEventListener("pointercancel", up, { passive: true });
    window.addEventListener("selectionchange", selection);
    window.addEventListener("dragstart", dragStart);
    window.addEventListener("dragend", dragEnd);
    frame = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("selectionchange", selection);
      window.removeEventListener("dragstart", dragStart);
      window.removeEventListener("dragend", dragEnd);
      body.classList.remove("cursor-ready", "cursor-click");
      delete body.dataset.cursorState;
      body.style.removeProperty("--cursor-accent-active");
    };
  }, []);

  return <div className="custom-cursor" aria-hidden="true">
    <div className="cursor-glow" ref={innerRef}><span /></div>
    <div className="cursor-ring" ref={ringRef}><span className="cursor-ripple" /></div>
  </div>;
}
