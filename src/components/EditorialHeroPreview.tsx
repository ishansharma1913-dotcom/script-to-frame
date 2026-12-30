"use client";

import { useEffect, useRef } from "react";
import { animate, stagger } from "animejs";
import { Play, Film, Wand2, Layers } from "lucide-react";

const WAVE_BARS = [
  18, 34, 52, 28, 66, 80, 44, 60, 92, 48, 32, 74, 88, 56, 40, 68, 95, 58, 36,
  72, 62, 42, 82, 50, 26, 64, 78, 46, 30, 54, 40, 22,
];

const TIMELINE_CLIPS = [
  { label: "01 · Hook", width: "w-[24%]", tone: "from-[#8b5cf6]/45 to-[#6366f1]/30" },
  { label: "02 · Story Beat", width: "w-[30%]", tone: "from-[#e2d6c1]/25 to-[#8b5cf6]/25" },
  { label: "03 · Kinetic Type", width: "w-[26%]", tone: "from-[#6366f1]/40 to-[#a855f7]/30" },
  { label: "04 · Finale", width: "w-[18%]", tone: "from-[#a78bfa]/35 to-[#e2d6c1]/20" },
];

export function EditorialHeroPreview() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const playheadAnim = animate(root.querySelectorAll(".hero-playhead"), {
      x: [0, 640],
      duration: 6200,
      ease: "inOutSine",
      loop: true,
      alternate: true,
    });

    const waveAnim = animate(root.querySelectorAll(".wave-bar"), {
      scaleY: [0.4, 1.15],
      duration: 950,
      delay: stagger(45, { from: "center" }),
      ease: "inOutQuad",
      loop: true,
      alternate: true,
    });

    const clipAnim = animate(root.querySelectorAll(".timeline-clip"), {
      opacity: [0, 1],
      y: [12, 0],
      duration: 850,
      delay: stagger(110),
      ease: "outExpo",
    });

    const orbAnim = animate(root.querySelectorAll(".preview-orb"), {
      scale: [0.92, 1.12],
      opacity: [0.45, 0.85],
      duration: 3800,
      ease: "inOutSine",
      loop: true,
      alternate: true,
    });

    return () => {
      playheadAnim.pause();
      waveAnim.pause();
      clipAnim.pause();
      orbAnim.pause();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="editorial-card relative mx-auto mt-14 max-w-4xl overflow-hidden rounded-[28px] p-4 sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between border-b border-[#f4eee3]/8 pb-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#e2d6c1]/30" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#e2d6c1]/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#8b5cf6]/80" />
          <span className="ml-3 font-mono text-[11px] tracking-[0.18em] text-[#a89f91] uppercase">
            reel-draft-04.atelier
          </span>
        </div>
        <div className="flex items-center gap-3 font-mono text-[11px] text-[#a89f91]">
          <span className="hidden sm:inline">1280×720 · 30fps</span>
          <span className="rounded-full border border-[#a78bfa]/35 bg-[#8b5cf6]/15 px-2.5 py-0.5 text-[#c4b5fd]">
            Local Render
          </span>
        </div>
      </div>

      {/* Main cinematic stage */}
      <div className="relative overflow-hidden rounded-2xl border border-[#f4eee3]/10 bg-gradient-to-br from-[#17131d] via-[#12100d] to-[#1e1633] px-6 py-12 sm:px-12 sm:py-16">
        <div className="preview-orb pointer-events-none absolute -top-20 right-10 h-60 w-60 rounded-full bg-[#8b5cf6]/30 blur-[80px]" />
        <div className="preview-orb pointer-events-none absolute -bottom-24 left-12 h-52 w-52 rounded-full bg-[#6366f1]/25 blur-[70px]" />
        <div className="film-grain absolute inset-0 opacity-60" />

        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#e2d6c1]/20 bg-[#181613]/70 px-3.5 py-1 text-[11px] tracking-[0.18em] text-[#e2d6c1] uppercase">
            <Film className="h-3.5 w-3.5 text-[#a78bfa]" />
            Scene 02 · Kinetic Subtitle Track
          </div>
          <p className="font-editorial text-4xl leading-[1.06] tracking-tight text-[#f4eee3] sm:text-5xl md:text-6xl">
            Every sentence becomes{" "}
            <span className="italic text-[#c4b5fd]">cinema</span>.
          </p>
          <p className="mt-4 max-w-lg text-sm text-[#b6aa99]">
            Script parsed into timed scenes, editorial typography, transitions,
            and downloadable WebM video—right inside your browser.
          </p>
          <div className="mt-7 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#f4eee3]/20 bg-[#f4eee3]/10 text-[#f4eee3] backdrop-blur-md">
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            </span>
            <div className="flex h-8 items-center gap-[3px]">
              {WAVE_BARS.slice(0, 20).map((height, i) => (
                <span
                  key={i}
                  className="wave-bar block w-[3px] origin-center rounded-full bg-gradient-to-t from-[#6366f1] via-[#8b5cf6] to-[#e2d6c1]"
                  style={{ height: `${Math.max(8, Math.round(height * 0.34))}px` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Editorial timeline strip */}
      <div className="relative mt-4 overflow-hidden rounded-xl border border-[#f4eee3]/8 bg-[#12100e] p-3">
        <div className="hero-playhead pointer-events-none absolute top-0 bottom-0 left-3 z-20 w-[2px] bg-[#c4b5fd] shadow-[0_0_16px_rgba(167,139,250,0.95)]">
          <span className="absolute -top-0.5 -left-[4px] h-2.5 w-2.5 rounded-full bg-[#e2d6c1]" />
        </div>

        <div className="mb-2 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-[#a89f91]">
          <span className="flex items-center gap-1.5">
            <Layers className="h-3 w-3 text-[#a78bfa]" />
            Video Track
          </span>
          <span className="flex items-center gap-1.5">
            <Wand2 className="h-3 w-3 text-[#e2d6c1]" />
            Auto-Transitions · 00:00 — 00:34
          </span>
        </div>

        <div className="flex gap-2">
          {TIMELINE_CLIPS.map((clip) => (
            <div
              key={clip.label}
              className={`timeline-clip ${clip.width} rounded-lg border border-[#f4eee3]/12 bg-gradient-to-r ${clip.tone} px-3 py-2.5`}
            >
              <span className="block truncate font-mono text-[10px] text-[#f4eee3]/90">
                {clip.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
