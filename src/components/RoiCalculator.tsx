"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Sparkles } from "lucide-react";

interface RoiCalculatorProps {
  onBookAudit: () => void;
  tone?: "dark" | "light";
}

function formatMoney(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${Math.round(n / 1000).toLocaleString()}K`;
  return `$${Math.round(n).toLocaleString()}`;
}

export function RoiCalculator({ onBookAudit, tone = "dark" }: RoiCalculatorProps) {
  const [monthlySpend, setMonthlySpend] = useState(40000);
  const [currentRoas, setCurrentRoas] = useState(2.3);
  const [grossMargin, setGrossMargin] = useState(62);

  const isLight = tone === "light";

  const metrics = useMemo(() => {
    const liftFactor = currentRoas < 2.2 ? 1.52 : currentRoas < 3.2 ? 1.38 : 1.24;
    const projectedRoas = Math.min(6.2, Number((currentRoas * liftFactor).toFixed(2)));
    const currentRevenue = monthlySpend * currentRoas;
    const projectedRevenue = monthlySpend * projectedRoas;
    const incrementalRevenue = projectedRevenue - currentRevenue;
    const incrementalGrossProfit = incrementalRevenue * (grossMargin / 100);
    const annualizedLift = incrementalGrossProfit * 12;

    return {
      projectedRoas,
      currentRevenue,
      projectedRevenue,
      incrementalRevenue,
      incrementalGrossProfit,
      annualizedLift,
    };
  }, [monthlySpend, currentRoas, grossMargin]);

  return (
    <div
      className={`overflow-hidden rounded-xl p-6 sm:p-8 lg:p-10 ${
        isLight ? "light-surface-card" : "liquid-glass-card"
      }`}
    >
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        {/* Controls */}
        <div className="space-y-7 lg:col-span-6">
          <div>
            <div
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] ${
                isLight
                  ? "border-indigo-600/20 bg-indigo-50 text-indigo-700"
                  : "border-indigo-400/25 bg-indigo-500/10 text-indigo-200"
              }`}
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Interactive Revenue Model
            </div>
            <h3
              className={`mt-4 font-display text-2xl font-semibold sm:text-3xl ${
                isLight ? "text-slate-950" : "text-white"
              }`}
            >
              Estimate your scaling upside.
            </h3>
            <p
              className={`mt-2 text-sm leading-relaxed ${
                isLight ? "text-slate-600" : "text-slate-400"
              }`}
            >
              Model what happens when we fix signal loss, deploy weekly creative sprints, and align
              your post-click funnel.
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <div className="mb-2 flex items-baseline justify-between">
                <label
                  htmlFor="calc-spend"
                  className={`text-sm font-medium ${isLight ? "text-slate-800" : "text-slate-200"}`}
                >
                  Monthly Meta Ad Spend
                </label>
                <span
                  className={`font-mono text-base font-semibold tabular-nums ${
                    isLight ? "text-slate-950" : "text-white"
                  }`}
                >
                  ${monthlySpend.toLocaleString()}
                </span>
              </div>
              <input
                id="calc-spend"
                type="range"
                min={10000}
                max={250000}
                step={5000}
                value={monthlySpend}
                onChange={(e) => setMonthlySpend(Number(e.target.value))}
                className={`vx-slider w-full ${isLight ? "!bg-slate-900/15" : ""}`}
              />
              <div
                className={`mt-1.5 flex justify-between font-mono text-[10px] ${
                  isLight ? "text-slate-500" : "text-slate-500"
                }`}
              >
                <span>$10K</span>
                <span>$125K</span>
                <span>$250K+</span>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-baseline justify-between">
                <label
                  htmlFor="calc-roas"
                  className={`text-sm font-medium ${isLight ? "text-slate-800" : "text-slate-200"}`}
                >
                  Current Blended ROAS
                </label>
                <span
                  className={`font-mono text-base font-semibold tabular-nums ${
                    isLight ? "text-indigo-700" : "text-cyan-300"
                  }`}
                >
                  {currentRoas.toFixed(1)}x
                </span>
              </div>
              <input
                id="calc-roas"
                type="range"
                min={1.2}
                max={4.5}
                step={0.1}
                value={currentRoas}
                onChange={(e) => setCurrentRoas(Number(e.target.value))}
                className={`vx-slider w-full ${isLight ? "!bg-slate-900/15" : ""}`}
              />
              <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-500">
                <span>1.2x</span>
                <span>2.8x</span>
                <span>4.5x</span>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-baseline justify-between">
                <label
                  htmlFor="calc-margin"
                  className={`text-sm font-medium ${isLight ? "text-slate-800" : "text-slate-200"}`}
                >
                  Product Gross Margin
                </label>
                <span
                  className={`font-mono text-base font-semibold tabular-nums ${
                    isLight ? "text-emerald-700" : "text-emerald-300"
                  }`}
                >
                  {grossMargin}%
                </span>
              </div>
              <input
                id="calc-margin"
                type="range"
                min={30}
                max={85}
                step={1}
                value={grossMargin}
                onChange={(e) => setGrossMargin(Number(e.target.value))}
                className={`vx-slider w-full ${isLight ? "!bg-slate-900/15" : ""}`}
              />
              <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-500">
                <span>30%</span>
                <span>58%</span>
                <span>85%</span>
              </div>
            </div>
          </div>
        </div>

        {/* High-contrast Obsidian Projection Panel */}
        <div className="rounded-lg border border-white/10 bg-[#070914] p-6 text-white shadow-[0_24px_60px_-20px_rgba(7,9,20,0.65)] lg:col-span-6 sm:p-7">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">
            Projected 90-Day Scenario
          </p>

          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <p className="text-xs text-slate-400">Incremental Monthly Revenue</p>
              <p className="mt-1 bg-gradient-to-r from-white via-indigo-200 to-cyan-200 bg-clip-text font-display text-4xl font-semibold text-transparent tabular-nums sm:text-5xl">
                +{formatMoney(metrics.incrementalRevenue)}
              </p>
            </div>
            <div className="rounded-md border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2 text-right">
              <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                Target ROAS
              </p>
              <p className="font-display text-2xl font-semibold text-white tabular-nums">
                {metrics.projectedRoas.toFixed(2)}x
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3.5">
            <div>
              <div className="mb-1.5 flex justify-between text-xs text-slate-400">
                <span>Current Monthly Revenue ({currentRoas.toFixed(1)}x)</span>
                <span className="font-mono text-slate-200 tabular-nums">
                  {formatMoney(metrics.currentRevenue)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-slate-500/80 transition-all duration-300"
                  style={{
                    width: `${Math.min(100, (metrics.currentRevenue / metrics.projectedRevenue) * 100)}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-xs text-slate-300">
                <span>Optimized Monthly Revenue ({metrics.projectedRoas.toFixed(2)}x)</span>
                <span className="font-mono font-semibold text-cyan-200 tabular-nums">
                  {formatMoney(metrics.projectedRevenue)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.4)]" />
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-md border border-white/10 bg-white/[0.04] p-3.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Est. Gross Profit Lift / Mo
              </p>
              <p className="mt-1 font-display text-xl font-semibold text-emerald-300 tabular-nums">
                +{formatMoney(metrics.incrementalGrossProfit)}
              </p>
            </div>
            <div className="rounded-md border border-white/10 bg-white/[0.04] p-3.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Annualized Impact
              </p>
              <p className="mt-1 font-display text-xl font-semibold text-white tabular-nums">
                +{formatMoney(metrics.annualizedLift)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBookAudit}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-semibold text-[#050508] transition hover:bg-indigo-100"
          >
            <span>Validate These Numbers on a Free Audit</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <p className="mt-2.5 text-center text-[11px] text-slate-400">
            Illustrative model based on median client lift across CAPI, creative &amp; CRO sprints.
          </p>
        </div>
      </div>
    </div>
  );
}
