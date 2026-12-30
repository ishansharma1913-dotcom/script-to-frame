export type VideoFormat = "short" | "animated" | "long";

export type VisualStyle =
  | "editorial"
  | "kinetic"
  | "neon"
  | "minimal";

export interface SceneItem {
  id: string;
  index: number;
  title: string;
  narration: string;
  caption: string;
  durationSec: number;
  transition: "fade" | "slide" | "zoom" | "wipe";
  accent: string;
  bgTone: string;
  motionPreset: "drift" | "pulse" | "orbit" | "type";
}

export interface RenderRecord {
  id: string;
  title: string;
  format: VideoFormat;
  style: VisualStyle;
  durationSec: number;
  scenesCount: number;
  createdAt: string;
  resolution: string;
  engine: "Browser Canvas + WebM";
}

export const FORMAT_PRESETS: Record<
  VideoFormat,
  {
    label: string;
    ratioLabel: string;
    width: number;
    height: number;
    description: string;
    defaultDuration: string;
  }
> = {
  short: {
    label: "Short / Reels",
    ratioLabel: "9:16 Vertical",
    width: 720,
    height: 1280,
    description: "Fast-paced vertical stories for Reels, Shorts & TikTok.",
    defaultDuration: "15–60s",
  },
  animated: {
    label: "Animated Explainer",
    ratioLabel: "16:9 Motion",
    width: 1280,
    height: 720,
    description: "Kinetic typography, glowing shapes & smooth editorial transitions.",
    defaultDuration: "30–120s",
  },
  long: {
    label: "Long-Form Cinema",
    ratioLabel: "16:9 Widescreen",
    width: 1280,
    height: 720,
    description: "Multi-chapter YouTube essays, documentaries & presentations.",
    defaultDuration: "2–15m",
  },
};

export const STYLE_PRESETS: Record<
  VisualStyle,
  {
    label: string;
    bgFrom: string;
    bgTo: string;
    accent: string;
    secondary: string;
    text: string;
    muted: string;
  }
> = {
  editorial: {
    label: "Warm Editorial",
    bgFrom: "#15120F",
    bgTo: "#241D2E",
    accent: "#8B5CF6",
    secondary: "#E7DFD1",
    text: "#F4EEE3",
    muted: "#B6AA99",
  },
  kinetic: {
    label: "Indigo Pulse",
    bgFrom: "#0E0F1A",
    bgTo: "#1E1638",
    accent: "#6366F1",
    secondary: "#A78BFA",
    text: "#F5F3FF",
    muted: "#A5B4FC",
  },
  neon: {
    label: "Violet Noir",
    bgFrom: "#0B0912",
    bgTo: "#1B1230",
    accent: "#A855F7",
    secondary: "#C4B5FD",
    text: "#FAF5FF",
    muted: "#B8A6D9",
  },
  minimal: {
    label: "Sand & Charcoal",
    bgFrom: "#191714",
    bgTo: "#26221D",
    accent: "#D6CBB8",
    secondary: "#8B5CF6",
    text: "#F7F2E8",
    muted: "#ABA090",
  },
};

export const SAMPLE_SCRIPTS: Record<VideoFormat, { title: string; script: string }> = {
  short: {
    title: "3 Habits of High-Output Creators",
    script: `Most creators burn out before finding their voice.
Here are three quiet habits that compound every single week.
First: script the story in five raw lines before touching the timeline.
Second: cut every scene that doesn't move the emotion forward.
Third: ship consistently and refine one detail per video.`,
  },
  animated: {
    title: "How Ideas Become Motion",
    script: `Every great film begins as a single sentence on a blank screen.
Words shape rhythm. Rhythm shapes pace. Pace creates emotion.
With client-side rendering, your browser becomes the editing suite.
No queues, no render credits, no artificial ceilings.
Just your script, your aesthetic, and unlimited frames.`,
  },
  long: {
    title: "The Quiet Return of Editorial Design",
    script: `For a decade, digital products raced to look identical.
Same cold grays, same cramped cards, same breathless pop-ups.
Now a calmer movement is taking hold across creative tools.
Generous margins, expressive serif type, and deliberate motion return focus to craft.
When the interface slows down, the storyteller finally has room to think.
That is the standard Frame Atelier is built around.`,
  },
};

export function parseScriptToScenes(
  script: string,
  style: VisualStyle,
  format: VideoFormat
): SceneItem[] {
  const palette = STYLE_PRESETS[style];
  const rawLines = script
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const lines =
    rawLines.length > 0
      ? rawLines
      : [
          "Write or paste your script to generate animated scenes.",
          "Each line becomes a timed visual beat in your browser timeline.",
        ];

  const transitions: SceneItem["transition"][] = ["fade", "slide", "zoom", "wipe"];
  const motions: SceneItem["motionPreset"][] = ["drift", "pulse", "orbit", "type"];

  return lines.map((line, i) => {
    const words = line.split(/\s+/).length;
    const baseDuration = format === "short" ? 3.2 : format === "animated" ? 4.4 : 5.5;
    const durationSec = Math.max(
      2.6,
      Math.min(9.0, Number((baseDuration + words * 0.22).toFixed(1)))
    );

    const shortTitle =
      line.split(/\s+/).slice(0, 4).join(" ").replace(/[.,:;!?]+$/, "") ||
      `Scene ${i + 1}`;

    return {
      id: `scene-${i + 1}-${Date.now()}`,
      index: i + 1,
      title: shortTitle,
      narration: line,
      caption: line,
      durationSec,
      transition: transitions[i % transitions.length],
      accent: i % 2 === 0 ? palette.accent : palette.secondary,
      bgTone: i % 2 === 0 ? palette.bgFrom : palette.bgTo,
      motionPreset: motions[i % motions.length],
    };
  });
}

const STORAGE_KEY = "frame-atelier-renders-v1";

export function loadRenderHistory(): RenderRecord[] {
  if (typeof window === "undefined") return DEFAULT_HISTORY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_HISTORY;
    const parsed = JSON.parse(raw) as RenderRecord[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_HISTORY;
  } catch {
    return DEFAULT_HISTORY;
  }
}

export function saveRenderRecord(record: RenderRecord): RenderRecord[] {
  const existing = loadRenderHistory();
  const next = [record, ...existing].slice(0, 30);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors in private browsing
    }
  }
  return next;
}

export const DEFAULT_HISTORY: RenderRecord[] = [
  {
    id: "demo-1",
    title: "Autumn Film Reel Teaser",
    format: "short",
    style: "editorial",
    durationSec: 22.4,
    scenesCount: 5,
    createdAt: "2026-12-28T10:15:00Z",
    resolution: "720×1280",
    engine: "Browser Canvas + WebM",
  },
  {
    id: "demo-2",
    title: "Design Systems Explained",
    format: "animated",
    style: "kinetic",
    durationSec: 46.8,
    scenesCount: 8,
    createdAt: "2026-12-27T16:40:00Z",
    resolution: "1280×720",
    engine: "Browser Canvas + WebM",
  },
  {
    id: "demo-3",
    title: "The Craft of Slow Cinema",
    format: "long",
    style: "minimal",
    durationSec: 124.0,
    scenesCount: 14,
    createdAt: "2026-12-25T19:05:00Z",
    resolution: "1280×720",
    engine: "Browser Canvas + WebM",
  },
  {
    id: "demo-4",
    title: "Creator Workflow Breakdown",
    format: "short",
    style: "neon",
    durationSec: 28.5,
    scenesCount: 6,
    createdAt: "2026-12-24T09:30:00Z",
    resolution: "720×1280",
    engine: "Browser Canvas + WebM",
  },
];

export function formatTimecode(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const tenths = Math.floor((seconds % 1) * 10);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
}
