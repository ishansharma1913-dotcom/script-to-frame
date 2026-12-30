"use client";

import { useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { animate, stagger } from "animejs";
import { ArrowRight, RotateCcw, Clapperboard, Sparkles } from "lucide-react";

const GRID_COLS = 9;
const GRID_ROWS = 9;
const TOTAL_CELLS = GRID_COLS * GRID_ROWS;
const CELLS = Array.from({ length: TOTAL_CELLS }, (_, i) => i);

const HEADLINE_WORDS = ["Script.", "Animate.", "Export."];

export function AnimeIntroStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const cleanupRef = useRef<Array<{ pause: () => void }>>([]);

  const runChoreography = useCallback(() => {
    const root = stageRef.current;
    if (!root) return;

    cleanupRef.current.forEach((a) => a.pause());
    cleanupRef.current = [];

    // 1. Signature anime.js center-outward grid stagger
    const gridAnim = animate(root.querySelectorAll(".intro-cell"), {
      scale: [
        { to: 0.15, ease: "outSine", duration: 500 },
        { to: 1.05, ease: "inOutQuad", duration: 900 },
        { to: 0.55, ease: "inOutSine", duration: 700 },
      ],
      rotate: { to: 180, ease: "inOutQuint", duration: 2100 },
      borderRadius: ["20%", "50%", "20%"],
      delay: stagger(65, { grid: [GRID_COLS, GRID_ROWS], from: "center" }),
      loop: true,
      alternate: true,
    });

    // 2. Rotating orbital SVG rings
    const ringOuter = animate(root.querySelectorAll(".orbit-ring-outer"), {
      rotate: 360,
      duration: 24000,
      ease: "linear",
      loop: true,
    });

    const ringInner = animate(root.querySelectorAll(".orbit-ring-inner"), {
      rotate: -360,
      duration: 16000,
      ease: "linear",
      loop: true,
    });

    // 3. Staggered pulsing timeline bars along bottom edge
    const tickBars = animate(root.querySelectorAll(".intro-tick"), {
      scaleY: [0.3, 1.35, 0.3],
      opacity: [0.35, 1, 0.35],
      duration: 1600,
      delay: stagger(55, { from: "center" }),
      ease: "inOutSine",
      loop: true,
    });

    // 4. Dramatic headline word reveal
    const wordAnim = animate(root.querySelectorAll(".intro-word"), {
      opacity: [0, 1],
      y: [46, 0],
      duration: 1100,
      delay: stagger(160, { start: 180 }),
      ease: "outExpo",
    });

    // 5. Subtitle & CTA entrance
    const metaAnim = animate(root.querySelectorAll(".intro-meta"), {
      opacity: [0, 1],
      y: [20, 0],
      duration: 950,
      delay: stagger(120, { start: 680 }),
      ease: "outExpo",
    });

    // 6. Floating violet glow beacons
    const glowAnim = animate(root.querySelectorAll(".intro-beacon"), {
      scale: [0.85, 1.25],
      opacity: [0.35, 0.8],
      duration: 3200,
      ease: "inOutSine",
      loop: true,
      alternate: true,
    });

    cleanupRef.current = [
      gridAnim,
      ringOuter,
      ringInner,
      tickBars,
      wordAnim,
      metaAnim,
      glowAnim,
    ];
  }, []);

  useEffect(() => {
    runChoreography();
    return () => {
      cleanupRef.current.forEach((a) => a.pause());
      cleanupRef.current = [];
    };
  }, [runChoreography]);

  // Interactive click ripple on the grid
  const handleCellRipple = (index: number) => {
    const root = stageRef.current;
    if (!root) return;
    animate(root.querySelectorAll(".intro-cell"), {
      scale: [
        { to: 0.25, ease: "outSine", duration: 240 },
        { to: 1.2, ease: "outBack", duration: 420 },
        { to: 0.75, ease: "inOutSine", duration: 380 },
      ],
      rotate: "+=90",
      delay: stagger(45, { grid: [GRID_COLS, GRID_ROWS], from: index }),
    });
  };

  return (
    <section
      ref={stageRef}
      className="relative flex min-h-[calc(100vh-84px)] w-full flex-col items-center justify-center overflow-hidden px-4 py-12 sm:px-6"
    >
      {/* Background architectural grid */}
      <div className="subtle-grid pointer-events-none absolute inset-0 opacity-80" />

      {/* Ambient violet/indigo glow beacons */}
      <div className="intro-beacon pointer-events-none absolute top-1/4 left-1/4 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#8b5cf6]/25 blur-[120px]" />
      <div className="intro-beacon pointer-events-none absolute right-1/4 bottom-1/4 h-[340px] w-[340px] translate-x-1/2 translate-y-1/2 rounded-full bg-[#6366f1]/22 blur-[110px]" />

      {/* Rotating SVG orbital rings behind centerpiece */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <svg
          className="orbit-ring-outer h-[520px] w-[520px] opacity-35 sm:h-[680px] sm:w-[680px]"
          viewBox="0 0 600 600"
          fill="none"
        >
          <circle
            cx="300"
            cy="300"
            r="270"
            stroke="url(#ringGrad1)"
            strokeWidth="1"
            strokeDasharray="6 10"
          />
          <circle cx="300" cy="30" r="4" fill="#a78bfa" />
          <circle cx="570" cy="300" r="3.5" fill="#e2d6c1" />
          <defs>
            <linearGradient id="ringGrad1" x1="0" y1="0" x2="600" y2="600">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="50%" stopColor="#e2d6c1" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <svg
          className="orbit-ring-inner h-[360px] w-[360px] opacity-40 sm:h-[460px] sm:w-[460px]"
          viewBox="0 0 400 400"
          fill="none"
        >
          <circle
            cx="200"
            cy="200"
            r="180"
            stroke="rgba(167,139,250,0.45)"
            strokeWidth="1"
            strokeDasharray="28 14"
          />
          <circle cx="20" cy="200" r="3" fill="#c4b5fd" />
        </svg>
      </div>

      {/* Center Stage Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
        {/* Left: Kinetic Typography & Enter Studio CTA */}
        <div className="flex max-w-xl flex-col items-center text-center lg:items-start lg:text-left">
          <div className="intro-meta mb-6 inline-flex items-center gap-2 rounded-full border border-[#e2d6c1]/20 bg-[#181512]/80 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-[#e2d6c1] backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-[#a78bfa]" />
            Frame Atelier · Free &amp; Unlimited
          </div>

          <h1 className="font-editorial flex flex-wrap justify-center gap-x-4 text-6xl leading-[0.94] tracking-[-0.025em] text-[#f4eee3] sm:text-7xl md:text-[92px] lg:justify-start">
            {HEADLINE_WORDS.map((word, i) => (
              <span
                key={word}
                className={
                  i === 1
                    ? "intro-word inline-block bg-gradient-to-r from-[#e2d6c1] via-[#c4b5fd] to-[#8b5cf6] bg-clip-text italic text-transparent"
                    : "intro-word inline-block"
                }
              >
                {word}
              </span>
            ))}
          </h1>

          <p className="intro-meta mt-6 max-w-md text-sm leading-relaxed text-[#b6aa99] sm:text-base">
            An editorial script-to-video workspace powered by{" "}
            <span className="text-[#e2d6c1]">Anime.js</span> and{" "}
            <span className="text-[#e2d6c1]">Motion</span>. Craft Shorts,
            Animated explainers, and Long-Form videos right in your browser—with
            zero credits or limits.
          </p>

          <div className="intro-meta mt-9 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
            <Link
              href="/studio"
              className="violet-glow group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#6366f1] px-8 py-4 text-sm font-semibold tracking-wide text-white transition-all duration-300 hover:brightness-110"
            >
              <Clapperboard className="h-4 w-4" />
              Enter Working Space
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            <button
              type="button"
              onClick={runChoreography}
              className="inline-flex items-center gap-2 rounded-full border border-[#f4eee3]/16 bg-[#181613]/85 px-5 py-4 text-xs font-medium uppercase tracking-[0.16em] text-[#e2d6c1] transition-colors hover:border-[#a78bfa]/50 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#a78bfa]" />
              Replay Intro
            </button>
          </div>
        </div>

        {/* Right: Signature Interactive Anime.js 9x9 Kinetic Grid */}
        <div className="intro-meta flex flex-col items-center">
          <div
            className="grid grid-cols-9 gap-2 rounded-[28px] border border-[#f4eee3]/12 bg-[#14120f]/75 p-5 shadow-[0_30px_90px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:gap-2.5 sm:p-7"
            title="Click any tile to trigger a ripple"
          >
            {CELLS.map((idx) => {
              const row = Math.floor(idx / GRID_COLS);
              const col = idx % GRID_COLS;
              const dist = Math.hypot(row - 4, col - 4);
              const isCenter = dist < 1.5;
              const isMid = dist >= 1.5 && dist < 3.2;

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleCellRipple(idx)}
                  aria-label={`Ripple tile ${idx + 1}`}
                  className={
                    isCenter
                      ? "intro-cell h-6 w-6 cursor-pointer rounded-md bg-gradient-to-br from-[#e2d6c1] via-[#c4b5fd] to-[#8b5cf6] shadow-[0_0_18px_rgba(167,139,250,0.7)] sm:h-8 sm:w-8"
                      : isMid
                        ? "intro-cell h-6 w-6 cursor-pointer rounded-md border border-[#a78bfa]/40 bg-gradient-to-br from-[#8b5cf6]/80 to-[#6366f1]/60 sm:h-8 sm:w-8"
                        : "intro-cell h-6 w-6 cursor-pointer rounded-md border border-[#f4eee3]/14 bg-[#221d2b]/85 sm:h-8 sm:w-8"
                  }
                />
              );
            })}
          </div>
          <span className="mt-4 font-mono text-[10px] uppercase tracking-[0.22em] text-[#8f8678]">
            Click any tile to ripple · Powered by Anime.js v5
          </span>
        </div>
      </div>

      {/* Bottom rhythmic timeline tick strip */}
      <div className="relative z-10 mt-14 flex h-10 items-center justify-center gap-1.5 sm:gap-2">
        {Array.from({ length: 28 }).map((_, i) => (
          <span
            key={i}
            className="intro-tick block h-6 w-[2px] origin-center rounded-full bg-gradient-to-t from-[#6366f1] via-[#8b5cf6] to-[#e2d6c1]"
          />
        ))}
      </div>
    </section>
  );
}
