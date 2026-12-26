"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";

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
  const [scenario, setScenario] = useState<"conservative" | "expected">("conservative");

  const isLight = tone === "light";

  const metrics = useMemo(() => {
    const isConservative = scenario === "conservative";
    const liftFactor = isConservative
      ? currentRoas < 2.2
        ? 1.28
        : currentRoas < 3.2
          ? 1.2
          : 1.12
      : currentRoas < 2.2
        ? 1.52
        : currentRoas < 3.2
          ? 1.38
          : 1.24;
    const cap = isConservative ? 4.8 : 6.2;
    const projectedRoas = Math.min(cap, Number((currentRoas * liftFactor).toFixed(2)));
    const currentRevenue = monthlySpend * currentRoas;
    const projectedRevenue = monthlySpend * projectedRoas;
    const incrementalRevenue = projectedRevenue - currentRevenue;
    const incrementalGrossProfit = incrementalRevenue * (grossMargin / 100);
    const annualizedLift = incrementalGrossProfit * 12;

    return {
      liftFactor,
      projectedRoas,
      currentRevenue,
      projectedRevenue,
      incrementalRevenue,
      incrementalGrossProfit,
      annualizedLift,
    };
  }, [monthlySpend, currentRoas, grossMargin, scenario]);

  const fillTrack = (value: number, min: number, max: number) => {
    const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
    const fill = isLight ? "#9a6b16" : "#f3d587";
    const track = isLight ? "rgba(18,19,22,0.14)" : "rgba(255,255,255,0.12)";
    return {
      background: `linear-gradient(to right, ${fill} 0%, ${fill} ${pct}%, ${track} ${pct}%, ${track} 100%)`,
    };
  };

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
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3
                className={`font-display text-2xl font-semibold sm:text-3xl ${
                  isLight ? "text-[#0d0e11]" : "text-white"
                }`}
              >
                Model your spend economics.
              </h3>

              <div
                role="tablist"
                aria-label="Projection scenario"
                className={`inline-flex rounded-md border p-1 ${
                  isLight
                    ? "border-stone-900/12 bg-[#f3f1ec]"
                    : "border-white/12 bg-white/[0.04]"
                }`}
              >
                {(["conservative", "expected"] as const).map((mode) => {
                  const active = scenario === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setScenario(mode)}
                      className={`rounded px-3 py-1 text-xs font-semibold capitalize transition ${
                        active
                          ? isLight
                            ? "bg-[#0d0e11] text-white"
                            : "bg-white text-[#050508]"
                          : isLight
                            ? "text-[#494b52] hover:text-[#0d0e11]"
                            : "text-stone-300 hover:text-white"
                      }`}
                    >
                      {mode}
                    </button>
                  );
                })}
              </div>
            </div>
            <p
              className={`mt-2.5 text-sm leading-[1.68] ${
                isLight ? "text-[#36383f]" : "text-[#d8d6ce]"
              }`}
            >
              Adjust monthly media spend, current blended ROAS, and product margin to compare{" "}
              {scenario === "conservative" ? "downside-protected" : "expected"} efficiency over
              twelve months.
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
                style={fillTrack(monthlySpend, 10000, 250000)}
                className="vx-slider w-full"
              />
              <div
                className={`mt-1.5 flex justify-between font-mono text-[11px] ${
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
                    isLight ? "text-[#9a6b16]" : "text-[#f3d587]"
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
                style={fillTrack(currentRoas, 1.2, 4.5)}
                className="vx-slider w-full"
              />
              <div className="mt-1.5 flex justify-between font-mono text-[11px] text-slate-500">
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
                    isLight ? "text-stone-800" : "text-stone-200"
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
                style={fillTrack(grossMargin, 30, 85)}
                className="vx-slider w-full"
              />
              <div className="mt-1.5 flex justify-between font-mono text-[11px] text-slate-500">
                <span>30%</span>
                <span>58%</span>
                <span>85%</span>
              </div>
            </div>
          </div>
        </div>

        {/* High-contrast Warm Obsidian Projection Panel */}
        <div className="dark-panel rounded-lg border border-stone-900/10 bg-[#111214] p-6 text-white shadow-[0_24px_60px_-20px_rgba(17,18,20,0.45)] lg:col-span-6 sm:p-7">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-stone-400">
            Projected 90-Day Scenario · {scenario === "conservative" ? "Conservative" : "Expected"}{" "}
            ({Math.round((metrics.liftFactor - 1) * 100)}% Lift Assumption)
          </p>

          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <p className="text-xs text-stone-400">Incremental Monthly Revenue</p>
              <p className="mt-1 font-display text-4xl font-semibold text-[#f3d587] tabular-nums sm:text-5xl">
                +{formatMoney(metrics.incrementalRevenue)}
              </p>
            </div>
            <div className="rounded-md border border-amber-300/25 bg-amber-300/10 px-3.5 py-2 text-right">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-200">
                Target ROAS
              </p>
              <p className="font-display text-2xl font-semibold text-white tabular-nums">
                {metrics.projectedRoas.toFixed(2)}x
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3.5">
            <div>
              <div className="mb-1.5 flex justify-between text-xs text-stone-400">
                <span>Current Monthly Revenue ({currentRoas.toFixed(1)}x)</span>
                <span className="font-mono text-stone-200 tabular-nums">
                  {formatMoney(metrics.currentRevenue)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-stone-500/80 transition-all duration-300"
                  style={{
                    width: `${Math.min(100, (metrics.currentRevenue / metrics.projectedRevenue) * 100)}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-xs text-stone-300">
                <span>Optimized Monthly Revenue ({metrics.projectedRoas.toFixed(2)}x)</span>
                <span className="font-mono font-semibold text-amber-200 tabular-nums">
                  {formatMoney(metrics.projectedRevenue)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-full rounded-full bg-gradient-to-r from-stone-400 via-amber-400 to-amber-200" />
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-md border border-white/10 bg-white/[0.04] p-3.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-stone-400">
                Est. Gross Profit Lift / Mo
              </p>
              <p className="mt-1 font-display text-xl font-semibold text-[#b8cbb8] tabular-nums">
                +{formatMoney(metrics.incrementalGrossProfit)}
              </p>
            </div>
            <div className="rounded-md border border-white/10 bg-white/[0.04] p-3.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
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
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-semibold text-[#050508] transition hover:bg-slate-200"
          >
            <span>Get free review</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <p className="mt-2.5 text-center text-[11px] text-slate-400">
            Directional estimate based on historical attribution and conversion improvements.
          </p>
        </div>
      </div>
    </div>
  );
}
