import React, { useMemo, useState } from "react";
import { TestResult, WordTelemetry } from "@/types/typing";
import {
  ComposedChart,
  Line,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";
import { RotateCcw, ArrowRight } from "lucide-react";

interface ResultsDisplayProps {
  result: TestResult;
  onNextTest: () => void;
  onRepeatTest: () => void;
  nextButtonRef?: React.RefObject<HTMLButtonElement>;
}

export function ResultsDisplay({
  result,
  onNextTest,
  onRepeatTest,
  nextButtonRef,
}: ResultsDisplayProps) {
  const [hoveredWord, setHoveredWord] = useState<{ index: number; data: WordTelemetry } | null>(
    null
  );

  const chartData = useMemo(() => {
    const history = result.wpmHistory || [];
    if (history.length === 0) {
      return [
        {
          time: 1,
          wpm: result.wpm,
          rawWpm: result.rawWpm,
          burstWpm: result.wpm,
          errors: result.incorrect,
          errorDot: result.incorrect > 0 ? result.wpm : null,
        },
      ];
    }
    return history.map((pt) => ({
      ...pt,
      errorDot: pt.errors > 0 ? pt.wpm : null,
    }));
  }, [result]);

  const modeSummary = useMemo(() => {
    const parts: string[] = [
      `${result.settings.mode} ${result.settings.duration}`,
      result.settings.wordbank === "english-1k" ? "en 1k" : "en 200",
    ];
    if (result.settings.punctuation) parts.push("punct");
    if (result.settings.numbers) parts.push("num");
    return parts.join(" · ");
  }, [result.settings]);

  return (
    <section className="w-full max-w-5xl mx-auto animate-view-enter space-y-4 py-2">
      {/* Top Row: Hero Telemetry + Trajectory Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 border border-line bg-surface rounded-md overflow-hidden">
        {/* Left Hero Column */}
        <div className="lg:col-span-3 p-5 flex flex-row lg:flex-col justify-between lg:justify-center gap-5 border-b lg:border-b-0 lg:border-r border-line">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-[11px] font-display uppercase tracking-[0.14em] text-muted">
                net speed
              </span>
              {result.isPersonalBest && (
                <span className="px-1.5 py-0.5 text-[10px] font-mono border border-pass/50 text-pass bg-bg rounded-sm">
                  new record
                </span>
              )}
            </div>
            <div className="font-mono text-5xl sm:text-6xl font-medium tracking-tight text-accent tabular-nums leading-none">
              {result.wpm}
            </div>
            <div className="text-xs font-mono text-faint mt-1">words per minute</div>
          </div>

          <div className="lg:pt-4 lg:border-t lg:border-line">
            <div className="text-[11px] font-display uppercase tracking-[0.14em] text-muted mb-1.5">
              accuracy
            </div>
            <div className="font-mono text-4xl sm:text-5xl font-medium tracking-tight text-ink tabular-nums leading-none">
              {result.accuracy}%
            </div>
            <div className="text-xs font-mono text-faint mt-1">
              {result.correctKeystrokes}/{result.totalKeystrokes} keystrokes
            </div>
          </div>
        </div>

        {/* Right Trajectory Chart */}
        <div className="lg:col-span-9 p-4 sm:p-6 flex flex-col justify-between bg-bg/40">
          <div className="flex items-center justify-between mb-3 text-xs font-mono text-muted">
            <span>velocity profile</span>
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-[2px] bg-accent inline-block" /> net wpm
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-[2px] border-t border-dashed border-muted inline-block" /> raw
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-[1px] bg-fail inline-block" /> error
              </span>
            </div>
          </div>

          <div className="h-44 sm:h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="var(--line)" strokeDasharray="2 3" vertical={false} />
                <XAxis
                  dataKey="time"
                  tickFormatter={(v) => `${Math.round(Number(v))}s`}
                  stroke="var(--faint)"
                  tick={{ fill: "var(--muted)", fontSize: 11, fontFamily: "var(--font-mono)" }}
                  tickLine={false}
                  axisLine={{ stroke: "var(--line)" }}
                />
                <YAxis
                  stroke="var(--faint)"
                  tick={{ fill: "var(--muted)", fontSize: 11, fontFamily: "var(--font-mono)" }}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, "auto"]}
                />
                <RechartsTooltip
                  cursor={{ stroke: "var(--line-strong)", strokeWidth: 1 }}
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    const pt = payload[0].payload;
                    return (
                      <div className="bg-surface border border-line-strong px-3 py-2 rounded-sm font-mono text-xs space-y-1">
                        <div className="text-muted border-b border-line pb-1 mb-1">
                          second {pt.time}s
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-muted">net:</span>
                          <span className="text-accent font-medium">{pt.wpm} wpm</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-muted">raw:</span>
                          <span className="text-ink">{pt.rawWpm} wpm</span>
                        </div>
                        {typeof pt.burstWpm === "number" && (
                          <div className="flex justify-between gap-4">
                            <span className="text-muted">burst:</span>
                            <span className="text-ink">{pt.burstWpm} wpm</span>
                          </div>
                        )}
                        {pt.errors > 0 && (
                          <div className="flex justify-between gap-4 text-fail">
                            <span>errors:</span>
                            <span>{pt.errors}</span>
                          </div>
                        )}
                      </div>
                    );
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="rawWpm"
                  stroke="var(--muted)"
                  strokeWidth={1.25}
                  strokeDasharray="3 3"
                  dot={false}
                  activeDot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="wpm"
                  stroke="var(--accent)"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 3, fill: "var(--accent)", strokeWidth: 0 }}
                  isAnimationActive={false}
                />
                <Scatter dataKey="errorDot" fill="var(--fail)" isAnimationActive={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 6-Cell Architectural Hairline Stat Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-[1px] bg-line border border-line rounded-md overflow-hidden">
        <div className="bg-surface p-4">
          <div className="text-[11px] font-display uppercase tracking-[0.12em] text-muted mb-1">
            configuration
          </div>
          <div className="font-mono text-sm text-ink truncate" title={modeSummary}>
            {modeSummary}
          </div>
        </div>

        <div className="bg-surface p-4">
          <div className="text-[11px] font-display uppercase tracking-[0.12em] text-muted mb-1">
            raw speed
          </div>
          <div className="font-mono text-xl text-ink tabular-nums">{result.rawWpm}</div>
        </div>

        <div className="bg-surface p-4">
          <div className="text-[11px] font-display uppercase tracking-[0.12em] text-muted mb-1">
            characters
          </div>
          <div
            className="font-mono text-sm text-ink tabular-nums"
            title="correct / incorrect / extra / missed"
          >
            <span className="text-pass">{result.correct}</span>
            <span className="text-faint">/</span>
            <span className={result.incorrect > 0 ? "text-fail" : "text-muted"}>
              {result.incorrect}
            </span>
            <span className="text-faint">/</span>
            <span className={result.extra > 0 ? "text-fail" : "text-muted"}>{result.extra}</span>
            <span className="text-faint">/</span>
            <span className={result.missed > 0 ? "text-fail" : "text-muted"}>{result.missed}</span>
          </div>
        </div>

        <div className="bg-surface p-4">
          <div className="text-[11px] font-display uppercase tracking-[0.12em] text-muted mb-1">
            consistency
          </div>
          <div className="font-mono text-xl text-ink tabular-nums">{result.consistency}%</div>
        </div>

        <div className="bg-surface p-4">
          <div className="text-[11px] font-display uppercase tracking-[0.12em] text-muted mb-1">
            peak speed
          </div>
          <div className="font-mono text-xl text-ink tabular-nums">
            {result.peakWpm || result.wpm}
          </div>
        </div>

        <div className="bg-surface p-4">
          <div className="text-[11px] font-display uppercase tracking-[0.12em] text-muted mb-1">
            duration
          </div>
          <div className="font-mono text-xl text-ink tabular-nums">
            {Number(result.totalTime).toFixed(1)}s
          </div>
        </div>
      </div>

      {/* Word-by-Word Interactive Breakdown */}
      {result.wordBreakdown && result.wordBreakdown.length > 0 && (
        <div className="border border-line bg-surface rounded-md p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5">
            <span className="text-[11px] font-display uppercase tracking-[0.12em] text-muted">
              word history (hover word to inspect cadence)
            </span>
            <span className="font-mono text-xs text-muted min-h-[1rem]">
              {hoveredWord ? (
                <span>
                  <span className="text-ink">"{hoveredWord.data.target}"</span>
                  {hoveredWord.data.hasError && hoveredWord.data.typed !== hoveredWord.data.target && (
                    <span className="text-fail ml-2">typed "{hoveredWord.data.typed}"</span>
                  )}
                  <span className="text-accent ml-3">{hoveredWord.data.wpm} wpm</span>
                  <span className="text-faint ml-2">({hoveredWord.data.durationMs}ms)</span>
                </span>
              ) : (
                <span>{result.wordBreakdown.length} words logged</span>
              )}
            </span>
          </div>

          <div
            className="flex flex-wrap gap-x-2.5 gap-y-1.5 max-h-32 overflow-y-auto pr-1 font-mono text-sm"
            onMouseLeave={() => setHoveredWord(null)}
          >
            {result.wordBreakdown.map((item, idx) => (
              <span
                key={idx}
                onMouseEnter={() => setHoveredWord({ index: idx, data: item })}
                className={`cursor-default px-1 py-0.5 rounded-sm transition-colors ${
                  item.hasError
                    ? "text-fail border-b border-fail/60 bg-bg/50"
                    : "text-muted hover:text-ink hover:bg-surface-2"
                }`}
              >
                {item.target}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Action Controls (Verb + Object per camelCase anti-slop rules) */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          ref={nextButtonRef}
          type="button"
          onClick={onNextTest}
          className="btn-tactile btn-primary-editorial px-5 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-accent"
        >
          <span>Start next test</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onRepeatTest}
          className="btn-tactile btn-secondary-editorial px-5 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-accent"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Repeat words</span>
        </button>
      </div>
    </section>
  );
}
