"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Ambient "claims network" field.
 *
 * A canvas-drawn drift of connected nodes, used behind the homepage hero. It is
 * deliberately lightweight rather than WebGL: no three.js/R3F bundle, no shader
 * compilation, no context-loss handling, and it works on low-power phones.
 *
 * Behaviour guarantees:
 *  - renders nothing but a static gradient when reduced motion is requested
 *  - device pixel ratio capped at 1.5
 *  - animation pauses when the tab is hidden or the canvas leaves the viewport
 *  - all listeners, observers and the animation frame are torn down on unmount
 *  - purely decorative: aria-hidden, pointer-events: none
 */
export function AmbientField({ className }: { className?: string }) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const frameRef = React.useRef<number | null>(null);
  const pausedRef = React.useRef(false);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduced =
      document.documentElement.dataset.motion === "reduced" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let visible = true;

    const readPalette = () => {
      const styles = getComputedStyle(document.documentElement);
      return {
        node: styles.getPropertyValue("--c-brand-blue").trim() || "#1d4f98",
        link: styles.getPropertyValue("--c-brand-orange").trim() || "#f9ae27",
      };
    };
    let palette = readPalette();

    const isNarrow = window.matchMedia("(max-width: 767px)").matches;
    const nodeCount = isNarrow ? 14 : 26;
    const linkDistance = isNarrow ? 130 : 190;

    type Node = { x: number; y: number; vx: number; vy: number; r: number };
    const nodes: Node[] = [];

    const seed = () => {
      nodes.length = 0;
      for (let i = 0; i < nodeCount; i += 1) {
        nodes.push({
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() - 0.5) * 0.00035,
          vy: (Math.random() - 0.5) * 0.00035,
          r: 1 + Math.random() * 1.8,
        });
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const withAlpha = (hex: string, alpha: number) => {
      const value = hex.replace("#", "");
      const full = value.length === 3 ? value.split("").map((c) => c + c).join("") : value;
      const r = parseInt(full.slice(0, 2), 16);
      const g = parseInt(full.slice(2, 4), 16);
      const b = parseInt(full.slice(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);

      for (const node of nodes) {
        node.x += node.vx;
        node.y += node.vy;
        if (node.x < -0.05) node.x = 1.05;
        if (node.x > 1.05) node.x = -0.05;
        if (node.y < -0.05) node.y = 1.05;
        if (node.y > 1.05) node.y = -0.05;
      }

      // links
      for (let i = 0; i < nodes.length; i += 1) {
        for (let j = i + 1; j < nodes.length; j += 1) {
          const ax = nodes[i].x * width;
          const ay = nodes[i].y * height;
          const bx = nodes[j].x * width;
          const by = nodes[j].y * height;
          const dx = ax - bx;
          const dy = ay - by;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance > linkDistance) continue;
          const strength = 1 - distance / linkDistance;
          context.strokeStyle = withAlpha(palette.link, 0.14 * strength);
          context.lineWidth = 1;
          context.beginPath();
          context.moveTo(ax, ay);
          context.lineTo(bx, by);
          context.stroke();
        }
      }

      // nodes
      for (const node of nodes) {
        context.beginPath();
        context.arc(node.x * width, node.y * height, node.r, 0, Math.PI * 2);
        context.fillStyle = withAlpha(palette.node, 0.5);
        context.fill();
      }
    };

    const loop = () => {
      if (!pausedRef.current) draw();
      frameRef.current = requestAnimationFrame(loop);
    };

    const start = () => {
      if (frameRef.current === null) frameRef.current = requestAnimationFrame(loop);
    };
    const stop = () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };

    seed();
    resize();
    draw();
    start();

    const onVisibility = () => {
      pausedRef.current = document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onResize = () => {
      resize();
      draw();
    };
    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(canvas);
    window.addEventListener("resize", onResize, { passive: true });

    const intersection =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            pausedRef.current = !visible || document.hidden;
          })
        : null;
    intersection?.observe(canvas);

    // Re-read palette when the theme changes so the field matches dark mode.
    const themeObserver = new MutationObserver(() => {
      palette = readPalette();
      draw();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const motionObserver = new MutationObserver(() => {
      if (document.documentElement.dataset.motion === "reduced") {
        stop();
        context.clearRect(0, 0, width, height);
      } else {
        start();
      }
    });
    motionObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
      resizeObserver?.disconnect();
      intersection?.disconnect();
      themeObserver.disconnect();
      motionObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      role="presentation"
      className={cn("pointer-events-none absolute inset-0 h-full w-full opacity-70", className)}
    />
  );
}
