import { TypingStats } from "@/types/typing";

interface StatsDisplayProps {
  stats: TypingStats;
  timeLeft: number;
  mode: "time" | "words";
  wordsCompleted: number;
  totalWordsTarget: number;
  isActive: boolean;
}

export function StatsDisplay({
  stats,
  timeLeft,
  mode,
  wordsCompleted,
  totalWordsTarget,
  isActive,
}: StatsDisplayProps) {
  return (
    <div
      className={`w-full flex items-baseline justify-between transition-opacity duration-150 ${
        isActive ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
    >
      {/* Left primary progress anchor aligned with word stream */}
      <div className="font-mono text-2xl font-medium tracking-tight text-accent tabular-nums">
        {mode === "time" ? `${timeLeft}s` : `${wordsCompleted}/${totalWordsTarget}`}
      </div>

      {/* Right subtle live telemetry */}
      <div className="flex items-baseline gap-6 font-mono text-xs text-muted tabular-nums">
        <div>
          <span className="text-ink font-medium text-sm mr-1">{stats.wpm}</span>
          <span>wpm</span>
        </div>
        <div>
          <span className="text-ink font-medium text-sm mr-1">{stats.accuracy}%</span>
          <span>acc</span>
        </div>
      </div>
    </div>
  );
}
