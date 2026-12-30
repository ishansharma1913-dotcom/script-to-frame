"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Film,
  Clock3,
  Layers,
  Sparkles,
  ArrowUpRight,
  Infinity as InfinityIcon,
} from "lucide-react";
import {
  DEFAULT_HISTORY,
  FORMAT_PRESETS,
  type RenderRecord,
  formatTimecode,
  loadRenderHistory,
} from "@/lib/studio";

export default function DashboardPage() {
  const [history, setHistory] = useState<RenderRecord[]>(DEFAULT_HISTORY);

  useEffect(() => {
    setHistory(loadRenderHistory());
  }, []);

  const stats = useMemo(() => {
    const totalVideos = history.length;
    const totalDuration = history.reduce((acc, r) => acc + r.durationSec, 0);
    const totalScenes = history.reduce((acc, r) => acc + r.scenesCount, 0);
    return { totalVideos, totalDuration, totalScenes };
  }, [history]);

  const formatBreakdown = useMemo(() => {
    const counts = { short: 0, animated: 0, long: 0 };
    history.forEach((r) => {
      counts[r.format] += 1;
    });
    return [
      { name: "Short 9:16", count: counts.short },
      { name: "Animated", count: counts.animated },
      { name: "Long-Form", count: counts.long },
    ];
  }, [history]);

  const durationTrend = useMemo(
    () =>
      [...history]
        .reverse()
        .map((item, idx) => ({
          label: `#${idx + 1}`,
          title: item.title,
          seconds: Number(item.durationSec.toFixed(1)),
          scenes: item.scenesCount,
        })),
    [history]
  );

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-20 sm:px-6">
      {/* Header */}
      <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#f4eee3]/10 pb-6 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#a78bfa]">
            Render Analytics
          </p>
          <h1 className="font-editorial mt-1.5 text-4xl tracking-tight text-[#f4eee3] sm:text-5xl">
            Studio Dashboard
          </h1>
        </div>

        <Link
          href="/studio"
          className="inline-flex items-center gap-2 rounded-full border border-[#a78bfa]/40 bg-gradient-to-r from-[#8b5cf6] to-[#6366f1] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_0_24px_rgba(139,92,246,0.3)] transition-all hover:brightness-110"
        >
          New Render
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Videos Rendered",
            value: String(stats.totalVideos),
            icon: Film,
            note: "Saved in local browser",
          },
          {
            label: "Total Runtime",
            value: formatTimecode(stats.totalDuration),
            icon: Clock3,
            note: "Combined exported length",
          },
          {
            label: "Scenes Choreographed",
            value: String(stats.totalScenes),
            icon: Layers,
            note: "Script beats processed",
          },
          {
            label: "Monthly Limit",
            value: "Unlimited",
            icon: InfinityIcon,
            note: "$0 local Canvas rendering",
          },
        ].map((kpi, idx) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: idx * 0.06 }}
            className="editorial-card rounded-3xl p-5"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#a89f91]">
                {kpi.label}
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#a78bfa]/25 bg-[#8b5cf6]/15 text-[#c4b5fd]">
                <kpi.icon className="h-4 w-4" />
              </span>
            </div>
            <p className="font-editorial mt-4 text-4xl text-[#f4eee3]">
              {kpi.value}
            </p>
            <p className="mt-1 text-xs text-[#8f8678]">{kpi.note}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="editorial-card rounded-3xl p-6 lg:col-span-7">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-editorial text-2xl text-[#f4eee3]">
                Export Duration Trend
              </h2>
              <p className="text-xs text-[#a89f91]">
                Seconds per rendered video across your recent sessions
              </p>
            </div>
            <Sparkles className="h-4 w-4 text-[#a78bfa]" />
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={durationTrend}>
                <defs>
                  <linearGradient id="violetArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="rgba(244,238,227,0.06)"
                  strokeDasharray="4 4"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  stroke="#7f7668"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#7f7668"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  unit="s"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#171411",
                    border: "1px solid rgba(167,139,250,0.35)",
                    borderRadius: "12px",
                    color: "#f4eee3",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="seconds"
                  name="Duration (s)"
                  stroke="#a78bfa"
                  strokeWidth={2.5}
                  fill="url(#violetArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="editorial-card rounded-3xl p-6 lg:col-span-5">
          <div className="mb-5">
            <h2 className="font-editorial text-2xl text-[#f4eee3]">
              Videos by Format
            </h2>
            <p className="text-xs text-[#a89f91]">
              Breakdown across Short, Animated & Long-Form
            </p>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={formatBreakdown}>
                <defs>
                  <linearGradient id="indigoBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a78bfa" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="rgba(244,238,227,0.06)"
                  strokeDasharray="4 4"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  stroke="#7f7668"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  stroke="#7f7668"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(139,92,246,0.08)" }}
                  contentStyle={{
                    backgroundColor: "#171411",
                    border: "1px solid rgba(167,139,250,0.35)",
                    borderRadius: "12px",
                    color: "#f4eee3",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="count"
                  name="Videos"
                  fill="url(#indigoBar)"
                  radius={[10, 10, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Render History Table */}
      <div className="editorial-card mt-6 overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between border-b border-[#f4eee3]/10 px-6 py-4">
          <h2 className="font-editorial text-2xl text-[#f4eee3]">
            Recent Exports
          </h2>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#a89f91]">
            Stored locally in browser
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#f4eee3]/8 font-mono text-[10px] uppercase tracking-[0.16em] text-[#8f8678]">
                <th className="px-6 py-3.5">Title</th>
                <th className="px-6 py-3.5">Format</th>
                <th className="px-6 py-3.5">Resolution</th>
                <th className="px-6 py-3.5">Scenes</th>
                <th className="px-6 py-3.5">Duration</th>
                <th className="px-6 py-3.5">Engine</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f4eee3]/6">
              {history.map((item) => (
                <tr
                  key={item.id}
                  className="transition-colors hover:bg-[#f4eee3]/[0.025]"
                >
                  <td className="px-6 py-4 font-medium text-[#f4eee3]">
                    {item.title}
                  </td>
                  <td className="px-6 py-4 text-[#c4b5fd]">
                    {FORMAT_PRESETS[item.format].label}
                  </td>
                  <td className="px-6 py-4 font-mono text-[#a89f91]">
                    {item.resolution}
                  </td>
                  <td className="px-6 py-4 font-mono text-[#e2d6c1]">
                    {item.scenesCount}
                  </td>
                  <td className="px-6 py-4 font-mono text-[#f4eee3]">
                    {formatTimecode(item.durationSec)}
                  </td>
                  <td className="px-6 py-4">
                    <span className="rounded-full border border-[#a78bfa]/25 bg-[#8b5cf6]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#c4b5fd]">
                      {item.engine}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
