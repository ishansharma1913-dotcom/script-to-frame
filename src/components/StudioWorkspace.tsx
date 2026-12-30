"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import {
  Play,
  Pause,
  RotateCcw,
  Download,
  Wand2,
  Volume2,
  VolumeX,
  Sparkles,
  CheckCircle2,
  Film,
  Loader2,
  Trash2,
  Plus,
} from "lucide-react";
import {
  FORMAT_PRESETS,
  SAMPLE_SCRIPTS,
  STYLE_PRESETS,
  type SceneItem,
  type VideoFormat,
  type VisualStyle,
  formatTimecode,
  parseScriptToScenes,
  saveRenderRecord,
} from "@/lib/studio";
import { cn } from "@/lib/utils";

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawFrameToCanvas(
  canvas: HTMLCanvasElement,
  scene: SceneItem,
  sceneIndex: number,
  totalScenes: number,
  sceneProgress: number,
  totalProgress: number,
  title: string,
  style: VisualStyle
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const isVertical = h > w;
  const palette = STYLE_PRESETS[style];

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, sceneIndex % 2 === 0 ? palette.bgFrom : palette.bgTo);
  grad.addColorStop(1, sceneIndex % 2 === 0 ? palette.bgTo : palette.bgFrom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Cinematic drifting radial glows
  const t = sceneProgress * Math.PI;
  const orb1X = w * (0.28 + Math.sin(t * 0.9 + sceneIndex) * 0.14);
  const orb1Y = h * (0.3 + Math.cos(t * 0.7 + sceneIndex) * 0.1);
  const r1 = Math.max(w, h) * 0.42;
  const rad1 = ctx.createRadialGradient(orb1X, orb1Y, 0, orb1X, orb1Y, r1);
  rad1.addColorStop(0, `${palette.accent}55`);
  rad1.addColorStop(0.55, `${palette.accent}18`);
  rad1.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rad1;
  ctx.fillRect(0, 0, w, h);

  const orb2X = w * (0.76 - Math.cos(t * 0.8 + sceneIndex) * 0.12);
  const orb2Y = h * (0.74 - Math.sin(t * 0.6 + sceneIndex) * 0.08);
  const r2 = Math.max(w, h) * 0.34;
  const rad2 = ctx.createRadialGradient(orb2X, orb2Y, 0, orb2X, orb2Y, r2);
  rad2.addColorStop(0, `${palette.secondary}38`);
  rad2.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rad2;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural grid lines
  ctx.strokeStyle = "rgba(244, 238, 227, 0.045)";
  ctx.lineWidth = 1;
  const step = isVertical ? 90 : 110;
  for (let x = step; x < w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = step; y < h; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Smooth fade/slide entrance & exit
  const enter = Math.min(1, sceneProgress / 0.18);
  const exit = Math.min(1, (1 - sceneProgress) / 0.14);
  const easedAlpha = Math.max(0, Math.min(1, enter * exit));
  const slideOffset = (1 - Math.pow(1 - enter, 3)) * 28 - 28;

  // Frame border vignette
  const pad = isVertical ? 48 : 56;
  ctx.strokeStyle = "rgba(244, 238, 227, 0.14)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  // Top metadata header
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.font = `500 ${isVertical ? 20 : 16}px "JetBrains Mono", monospace`;
  ctx.fillStyle = palette.muted;
  ctx.textAlign = "left";
  ctx.fillText(
    `SCENE ${String(sceneIndex + 1).padStart(2, "0")} / ${String(
      totalScenes
    ).padStart(2, "0")}`,
    pad + 26,
    pad + 44
  );
  ctx.textAlign = "right";
  ctx.fillText(title.toUpperCase().slice(0, 26), w - pad - 26, pad + 44);
  ctx.restore();

  // Accent divider rule
  ctx.save();
  ctx.globalAlpha = easedAlpha;
  const lineW = (isVertical ? 140 : 180) * enter;
  ctx.fillStyle = palette.accent;
  ctx.fillRect(w / 2 - lineW / 2, h * (isVertical ? 0.36 : 0.34), lineW, 3);
  ctx.restore();

  // Main editorial caption
  ctx.save();
  ctx.globalAlpha = easedAlpha;
  const fontSize = isVertical ? 54 : 58;
  ctx.font = `400 ${fontSize}px "Instrument Serif", Georgia, serif`;
  ctx.fillStyle = palette.text;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const maxTextWidth = w - pad * 2 - (isVertical ? 60 : 150);
  const lines = wrapText(ctx, scene.caption, maxTextWidth);
  const lineHeight = fontSize * 1.2;
  const startY = h * 0.5 - ((lines.length - 1) * lineHeight) / 2 - slideOffset;
  lines.forEach((line, idx) => {
    ctx.fillText(line, w / 2, startY + idx * lineHeight);
  });
  ctx.restore();

  // Subtitle pill
  ctx.save();
  ctx.globalAlpha = easedAlpha * 0.9;
  const badgeText = `${scene.transition.toUpperCase()} · ${scene.durationSec.toFixed(1)}S`;
  ctx.font = `500 ${isVertical ? 18 : 14}px "JetBrains Mono", monospace`;
  ctx.fillStyle = palette.secondary;
  ctx.textAlign = "center";
  ctx.fillText(badgeText, w / 2, h - pad - 72);
  ctx.restore();

  // Bottom progress track
  const barX = pad + 26;
  const barW = w - (pad + 26) * 2;
  const barY = h - pad - 34;
  ctx.fillStyle = "rgba(244, 238, 227, 0.14)";
  ctx.fillRect(barX, barY, barW, 4);
  const progGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
  progGrad.addColorStop(0, "#8b5cf6");
  progGrad.addColorStop(1, "#e2d6c1");
  ctx.fillStyle = progGrad;
  ctx.fillRect(barX, barY, barW * Math.max(0, Math.min(1, totalProgress)), 4);
}

export function StudioWorkspace() {
  const searchParams = useSearchParams();
  const initialFormatParam = searchParams.get("format");
  const initialFormat: VideoFormat =
    initialFormatParam === "short" ||
    initialFormatParam === "animated" ||
    initialFormatParam === "long"
      ? initialFormatParam
      : "animated";

  const [format, setFormat] = useState<VideoFormat>(initialFormat);
  const [style, setStyle] = useState<VisualStyle>("editorial");
  const [title, setTitle] = useState(SAMPLE_SCRIPTS[initialFormat].title);
  const [script, setScript] = useState(SAMPLE_SCRIPTS[initialFormat].script);
  const [scenes, setScenes] = useState<SceneItem[]>(() =>
    parseScriptToScenes(
      SAMPLE_SCRIPTS[initialFormat].script,
      "editorial",
      initialFormat
    )
  );
  const [voiceover, setVoiceover] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number | null>(null);
  const spokenSceneRef = useRef<number>(-1);

  const totalDuration = useMemo(
    () => scenes.reduce((acc, s) => acc + s.durationSec, 0),
    [scenes]
  );

  const activeSceneInfo = useMemo(() => {
    let elapsed = 0;
    for (let i = 0; i < scenes.length; i++) {
      const s = scenes[i];
      if (currentTime <= elapsed + s.durationSec || i === scenes.length - 1) {
        return {
          scene: s,
          index: i,
          sceneProgress: Math.max(
            0,
            Math.min(1, (currentTime - elapsed) / s.durationSec)
          ),
        };
      }
      elapsed += s.durationSec;
    }
    return { scene: scenes[0], index: 0, sceneProgress: 0 };
  }, [currentTime, scenes]);

  const preset = FORMAT_PRESETS[format];

  // Draw current frame whenever state updates
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !activeSceneInfo.scene) return;
    canvas.width = preset.width;
    canvas.height = preset.height;
    drawFrameToCanvas(
      canvas,
      activeSceneInfo.scene,
      activeSceneInfo.index,
      scenes.length,
      activeSceneInfo.sceneProgress,
      totalDuration > 0 ? currentTime / totalDuration : 0,
      title,
      style
    );
  }, [
    activeSceneInfo,
    currentTime,
    preset.height,
    preset.width,
    scenes.length,
    style,
    title,
    totalDuration,
  ]);

  // Optional browser voiceover preview
  useEffect(() => {
    if (
      !voiceover ||
      !isPlaying ||
      typeof window === "undefined" ||
      !("speechSynthesis" in window)
    ) {
      return;
    }
    if (spokenSceneRef.current !== activeSceneInfo.index) {
      spokenSceneRef.current = activeSceneInfo.index;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(
        activeSceneInfo.scene.narration
      );
      utterance.rate = 0.96;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  }, [activeSceneInfo, isPlaying, voiceover]);

  // Stop speech when paused
  useEffect(() => {
    if (!isPlaying && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      spokenSceneRef.current = -1;
    }
  }, [isPlaying]);

  // Playback loop
  useEffect(() => {
    if (!isPlaying || isExporting) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastTickRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastTickRef.current === null) {
        lastTickRef.current = now;
      }
      const delta = (now - lastTickRef.current) / 1000;
      lastTickRef.current = now;

      setCurrentTime((prev) => {
        const next = prev + delta;
        if (next >= totalDuration) {
          setIsPlaying(false);
          return totalDuration;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isExporting, isPlaying, totalDuration]);

  const handleFormatChange = (nextFormat: VideoFormat) => {
    setFormat(nextFormat);
    setIsPlaying(false);
    setCurrentTime(0);
    setTitle(SAMPLE_SCRIPTS[nextFormat].title);
    setScript(SAMPLE_SCRIPTS[nextFormat].script);
    setScenes(
      parseScriptToScenes(
        SAMPLE_SCRIPTS[nextFormat].script,
        style,
        nextFormat
      )
    );
    setDownloadUrl(null);
    setExportMessage(null);
  };

  const handleGenerateScenes = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDownloadUrl(null);
    setExportMessage(null);
    setScenes(parseScriptToScenes(script, style, format));
  };

  const handleAddScene = () => {
    const palette = STYLE_PRESETS[style];
    setScenes((prev) => [
      ...prev,
      {
        id: `scene-custom-${Date.now()}`,
        index: prev.length + 1,
        title: `Scene ${prev.length + 1}`,
        narration: "Add your next story beat here.",
        caption: "Add your next story beat here.",
        durationSec: 4.0,
        transition: "fade",
        accent: palette.accent,
        bgTone: palette.bgFrom,
        motionPreset: "drift",
      },
    ]);
  };

  const handleRemoveScene = (id: string) => {
    setScenes((prev) =>
      prev.length <= 1
        ? prev
        : prev.filter((s) => s.id !== id).map((s, idx) => ({ ...s, index: idx + 1 }))
    );
  };

  const handleUpdateSceneCaption = (id: string, text: string) => {
    setScenes((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, caption: text, narration: text } : s
      )
    );
  };

  const handleJumpToScene = (idx: number) => {
    let time = 0;
    for (let i = 0; i < idx; i++) time += scenes[i].durationSec;
    setCurrentTime(time);
    spokenSceneRef.current = -1;
  };

  const handleExportWebM = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas || isExporting) return;

    if (typeof MediaRecorder === "undefined" || !canvas.captureStream) {
      setExportMessage(
        "Your browser does not support MediaRecorder WebM export. Try Chrome, Edge, or Firefox."
      );
      return;
    }

    setIsPlaying(false);
    setIsExporting(true);
    setExportProgress(0);
    setExportMessage("Recording frames locally in your browser...");
    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
      setDownloadUrl(null);
    }

    try {
      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm";
      const recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 3_500_000,
      });

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) chunks.push(event.data);
      };

      const stopped = new Promise<void>((resolve) => {
        recorder.onstop = () => resolve();
      });

      recorder.start();

      // Render cleanly at ~30fps in real time for accurate MediaRecorder timestamps
      const startTime = performance.now();
      const durationMs = totalDuration * 1000;

      await new Promise<void>((resolve) => {
        const renderStep = () => {
          const elapsedMs = performance.now() - startTime;
          const tSec = Math.min(totalDuration, elapsedMs / 1000);

          let acc = 0;
          let activeIdx = scenes.length - 1;
          let activeProgress = 1;
          for (let i = 0; i < scenes.length; i++) {
            const s = scenes[i];
            if (tSec <= acc + s.durationSec || i === scenes.length - 1) {
              activeIdx = i;
              activeProgress = Math.max(
                0,
                Math.min(1, (tSec - acc) / s.durationSec)
              );
              break;
            }
            acc += s.durationSec;
          }

          drawFrameToCanvas(
            canvas,
            scenes[activeIdx],
            activeIdx,
            scenes.length,
            activeProgress,
            totalDuration > 0 ? tSec / totalDuration : 0,
            title,
            style
          );

          setCurrentTime(tSec);
          setExportProgress(Math.min(100, Math.round((elapsedMs / durationMs) * 100)));

          if (elapsedMs < durationMs) {
            requestAnimationFrame(renderStep);
          } else {
            resolve();
          }
        };
        requestAnimationFrame(renderStep);
      });

      recorder.stop();
      await stopped;

      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
      setExportProgress(100);
      setExportMessage("Export complete! Your WebM video is ready to download.");

      saveRenderRecord({
        id: `render-${Date.now()}`,
        title: title || "Untitled Film",
        format,
        style,
        durationSec: Number(totalDuration.toFixed(1)),
        scenesCount: scenes.length,
        createdAt: new Date().toISOString(),
        resolution: `${preset.width}×${preset.height}`,
        engine: "Browser Canvas + WebM",
      });
    } catch {
      setExportMessage("Something went wrong while exporting. Please try again.");
    } finally {
      setIsExporting(false);
    }
  }, [
    downloadUrl,
    format,
    isExporting,
    preset.height,
    preset.width,
    scenes,
    style,
    title,
    totalDuration,
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 pb-20 sm:px-6">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#f4eee3]/10 pb-6 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#a78bfa]">
            Studio Workspace
          </p>
          <h1 className="font-editorial mt-1.5 text-4xl tracking-tight text-[#f4eee3] sm:text-5xl">
            Script-to-Video Atelier
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(FORMAT_PRESETS) as VideoFormat[]).map((key) => {
            const active = format === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleFormatChange(key)}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-medium transition-all",
                  active
                    ? "border-[#a78bfa]/60 bg-gradient-to-r from-[#8b5cf6]/30 to-[#6366f1]/30 text-[#f4eee3]"
                    : "border-[#f4eee3]/12 bg-[#181613] text-[#a89f91] hover:border-[#f4eee3]/25 hover:text-[#f4eee3]"
                )}
              >
                {FORMAT_PRESETS[key].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Script & Style Controls */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="editorial-card flex flex-col gap-5 rounded-3xl p-6 lg:col-span-5"
        >
          <div>
            <label className="mb-2 block font-mono text-[11px] uppercase tracking-[0.18em] text-[#a89f91]">
              Project Title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-[#f4eee3]/12 bg-[#11100e] px-4 py-2.5 text-sm text-[#f4eee3] outline-none transition-colors focus:border-[#8b5cf6]"
              placeholder="Enter video title..."
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#a89f91]">
                Script (One Scene Per Line)
              </label>
              <span className="font-mono text-[10px] text-[#e2d6c1]">
                {scenes.length} scenes · {formatTimecode(totalDuration)}
              </span>
            </div>
            <textarea
              value={script}
              onChange={(e) => setScript(e.target.value)}
              rows={7}
              className="w-full resize-none rounded-2xl border border-[#f4eee3]/12 bg-[#11100e] p-4 text-sm leading-relaxed text-[#f4eee3] outline-none transition-colors focus:border-[#8b5cf6]"
              placeholder="Write your script here—each line becomes an animated scene..."
            />
            <button
              type="button"
              onClick={handleGenerateScenes}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#a78bfa]/40 bg-[#8b5cf6]/20 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#e9d5ff] transition-all hover:bg-[#8b5cf6]/30"
            >
              <Wand2 className="h-3.5 w-3.5" />
              Rebuild Scenes From Script
            </button>
          </div>

          {/* Style Picker */}
          <div>
            <label className="mb-2 block font-mono text-[11px] uppercase tracking-[0.18em] text-[#a89f91]">
              Visual Mood
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {(Object.keys(STYLE_PRESETS) as VisualStyle[]).map((key) => {
                const s = STYLE_PRESETS[key];
                const active = style === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStyle(key)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all",
                      active
                        ? "border-[#a78bfa] bg-[#211b2d]"
                        : "border-[#f4eee3]/10 bg-[#14120f] hover:border-[#f4eee3]/25"
                    )}
                  >
                    <span
                      className="h-6 w-6 shrink-0 rounded-full border border-white/15"
                      style={{
                        background: `linear-gradient(135deg, ${s.bgFrom}, ${s.accent})`,
                      }}
                    />
                    <span className="truncate text-xs font-medium text-[#f4eee3]">
                      {s.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Voiceover Toggle */}
          <button
            type="button"
            onClick={() => setVoiceover((v) => !v)}
            className="flex items-center justify-between rounded-xl border border-[#f4eee3]/10 bg-[#14120f] px-4 py-3 text-left transition-colors hover:border-[#f4eee3]/25"
          >
            <div className="flex items-center gap-2.5">
              {voiceover ? (
                <Volume2 className="h-4 w-4 text-[#a78bfa]" />
              ) : (
                <VolumeX className="h-4 w-4 text-[#a89f91]" />
              )}
              <div>
                <p className="text-xs font-medium text-[#f4eee3]">
                  Browser Voiceover Preview
                </p>
                <p className="text-[11px] text-[#a89f91]">
                  Free Web Speech API narration during playback
                </p>
              </div>
            </div>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase",
                voiceover
                  ? "bg-[#8b5cf6]/30 text-[#c4b5fd]"
                  : "bg-[#26221d] text-[#a89f91]"
              )}
            >
              {voiceover ? "On" : "Off"}
            </span>
          </button>

          <div className="rounded-xl border border-[#e2d6c1]/12 bg-[#161310] p-3.5 text-[11px] leading-relaxed text-[#b6aa99]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#e2d6c1]">
              <Sparkles className="h-3.5 w-3.5 text-[#a78bfa]" />
              100% Free Local Engine
            </span>
            <p className="mt-1">
              Renders directly on your device using Canvas + MediaRecorder. Zero
              credits, zero queues, no daily video limit.
            </p>
          </div>
        </motion.div>

        {/* Right: Live Preview Player & Export */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08 }}
          className="flex flex-col gap-5 lg:col-span-7"
        >
          <div className="editorial-card rounded-3xl p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#a89f91]">
                <Film className="h-3.5 w-3.5 text-[#a78bfa]" />
                {preset.ratioLabel} · {preset.width}×{preset.height}
              </div>
              <span className="font-mono text-xs text-[#e2d6c1]">
                {formatTimecode(currentTime)} / {formatTimecode(totalDuration)}
              </span>
            </div>

            <div className="flex items-center justify-center overflow-hidden rounded-2xl border border-[#f4eee3]/10 bg-[#0b0a09] p-2">
              <canvas
                ref={canvasRef}
                className={cn(
                  "rounded-xl shadow-2xl",
                  format === "short"
                    ? "max-h-[460px] w-auto"
                    : "aspect-video w-full"
                )}
              />
            </div>

            {/* Playback & Export Bar */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => {
                    if (currentTime >= totalDuration) setCurrentTime(0);
                    setIsPlaying((p) => !p);
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-[#f4eee3]/18 bg-[#f4eee3] px-5 py-2.5 text-xs font-semibold text-[#11100e] transition-transform hover:scale-[1.02] disabled:opacity-50"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5 fill-current" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" /> Preview
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => {
                    setIsPlaying(false);
                    setCurrentTime(0);
                  }}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#f4eee3]/15 bg-[#181613] text-[#e2d6c1] transition-colors hover:border-[#a78bfa]/50 disabled:opacity-50"
                  aria-label="Restart preview"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={isExporting}
                onClick={handleExportWebM}
                className="violet-glow inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#6366f1] px-5 py-2.5 text-xs font-semibold text-white transition-all hover:brightness-110 disabled:opacity-60"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Rendering {exportProgress}%
                  </>
                ) : (
                  <>
                    <Download className="h-3.5 w-3.5" />
                    Export WebM Video
                  </>
                )}
              </button>
            </div>

            {/* Scrubber */}
            <div className="mt-4">
              <input
                type="range"
                min={0}
                max={totalDuration || 1}
                step={0.1}
                value={currentTime}
                disabled={isExporting}
                onChange={(e) => {
                  setCurrentTime(Number(e.target.value));
                  spokenSceneRef.current = -1;
                }}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#2a251f] accent-[#8b5cf6]"
              />
            </div>

            {/* Export Status */}
            {(exportMessage || downloadUrl) && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#a78bfa]/30 bg-[#8b5cf6]/10 px-4 py-3 text-xs text-[#e9d5ff]">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#a78bfa]" />
                  {exportMessage}
                </span>
                {downloadUrl && (
                  <a
                    href={downloadUrl}
                    download={`${(title || "frame-atelier-video")
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")}.webm`}
                    className="rounded-full bg-[#e2d6c1] px-4 py-1.5 text-xs font-semibold text-[#11100e] transition-transform hover:scale-[1.03]"
                  >
                    Download .webm
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Storyboard Scene Cards */}
          <div className="editorial-card rounded-3xl p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-editorial text-2xl text-[#f4eee3]">
                Storyboard Scenes
              </h2>
              <button
                type="button"
                onClick={handleAddScene}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#f4eee3]/15 bg-[#191612] px-3 py-1.5 text-xs font-medium text-[#e2d6c1] transition-colors hover:border-[#a78bfa]/50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Scene
              </button>
            </div>

            <div className="grid max-h-[300px] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
              {scenes.map((scene, idx) => {
                const isActive = idx === activeSceneInfo.index;
                return (
                  <div
                    key={scene.id}
                    onClick={() => handleJumpToScene(idx)}
                    className={cn(
                      "cursor-pointer rounded-2xl border p-3.5 transition-all",
                      isActive
                        ? "border-[#a78bfa]/70 bg-[#221b30]"
                        : "border-[#f4eee3]/10 bg-[#14120f] hover:border-[#f4eee3]/25"
                    )}
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#a78bfa]">
                        Scene {String(idx + 1).padStart(2, "0")} ·{" "}
                        {scene.durationSec.toFixed(1)}s
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveScene(scene.id);
                        }}
                        className="text-[#7f7668] transition-colors hover:text-rose-400"
                        aria-label="Remove scene"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <textarea
                      value={scene.caption}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) =>
                        handleUpdateSceneCaption(scene.id, e.target.value)
                      }
                      rows={2}
                      className="w-full resize-none rounded-lg border border-transparent bg-transparent text-xs leading-relaxed text-[#f4eee3] outline-none focus:border-[#f4eee3]/15 focus:bg-[#11100e] focus:p-1.5"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
