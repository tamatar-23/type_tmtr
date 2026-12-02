import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";
import { Download, LogOut, Trash2, Cloud, HardDrive } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { storageService } from "@/services/storage";
import { TestResult } from "@/types/typing";
import { SiteHeader, SiteFooter } from "@/components/layout/SiteChrome";

function formatDurationHuman(totalSec: number): string {
  if (totalSec <= 0) return "0s";
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = Math.round(totalSec % 60);
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

function formatTimestamp(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: "Unknown", time: "" };
  const date = d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const time = d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return { date, time };
}

const User = () => {
  const { user, loading: authLoading, signOut } = useAuth();
  const [history, setHistory] = useState<TestResult[]>(() => storageService.getLocalHistory());
  const [syncing, setSyncing] = useState(false);
  const [modeFilter, setModeFilter] = useState<"all" | "time" | "words">("all");
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    let active = true;

    const load = async () => {
      if (user) setSyncing(true);
      try {
        const merged = await storageService.getUnifiedHistory(user?.uid);
        if (active) setHistory(merged);
      } finally {
        if (active) setSyncing(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [user, authLoading]);

  const aggregates = useMemo(() => storageService.computeAggregateStats(history), [history]);
  const pbMatrix = useMemo(() => storageService.computePersonalBests(history), [history]);

  const filteredHistory = useMemo(() => {
    if (modeFilter === "all") return history;
    return history.filter((h) => h.settings.mode === modeFilter);
  }, [history, modeFilter]);

  const chartData = useMemo(() => {
    return [...filteredHistory]
      .slice(0, 60)
      .reverse()
      .map((item, idx) => ({
        session: idx + 1,
        wpm: item.wpm,
        rawWpm: item.rawWpm,
        accuracy: item.accuracy,
        date: formatTimestamp(item.timestamp).date,
        mode: `${item.settings.mode} ${item.settings.duration}`,
      }));
  }, [filteredHistory]);

  const overallBestWpm = aggregates.bestWPM;

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(history, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `typetmtr-records-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearLocal = () => {
    storageService.clearLocalHistory();
    setHistory([]);
    setConfirmClear(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg text-ink">
      <SiteHeader />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-10 animate-view-enter">
        {/* Identity & Sync Status Banner */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-line">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-muted">
              {user ? (
                <>
                  <Cloud className="w-3.5 h-3.5 text-pass" />
                  <span>{syncing ? "syncing cloud records..." : "cloud sync active"}</span>
                </>
              ) : (
                <>
                  <HardDrive className="w-3.5 h-3.5 text-accent" />
                  <span>local browser storage</span>
                </>
              )}
            </div>

            <h1 className="h1-editorial text-3xl sm:text-4xl">
              {user?.displayName ? (
                <>
                  {user.displayName} <span className="accent-italic">records</span>
                </>
              ) : (
                <>
                  Personal typing <span className="accent-italic">telemetry</span>
                </>
              )}
            </h1>

            <p className="text-sm font-sans text-muted max-w-xl">
              {user
                ? `Authenticated as ${user.email || "verified account"}. Every completed session syncs automatically.`
                : "Every completed test is saved locally in this browser. Sign in anytime to back up and merge your history across devices."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {user ? (
              <button
                type="button"
                onClick={() => signOut()}
                className="btn-tactile btn-secondary-editorial px-3.5 py-2 text-xs"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign out</span>
              </button>
            ) : (
              <Link
                to="/login"
                className="btn-tactile btn-primary-editorial px-4 py-2 text-xs"
              >
                <span>Sign in to sync</span>
              </Link>
            )}

            <Link
              to="/"
              className="btn-tactile btn-secondary-editorial px-4 py-2 text-xs"
            >
              <span>Start session</span>
            </Link>
          </div>
        </section>

        {/* Overview KPI Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-5 gap-[1px] bg-line border border-line rounded-md overflow-hidden">
          <div className="bg-surface p-4">
            <div className="text-[11px] font-display uppercase tracking-[0.12em] text-muted mb-1">
              tests completed
            </div>
            <div className="font-mono text-2xl sm:text-3xl text-ink tabular-nums">
              {aggregates.totalTests}
            </div>
          </div>

          <div className="bg-surface p-4">
            <div className="text-[11px] font-display uppercase tracking-[0.12em] text-muted mb-1">
              time typed
            </div>
            <div className="font-mono text-2xl sm:text-3xl text-ink tabular-nums">
              {formatDurationHuman(aggregates.totalTimeSeconds)}
            </div>
          </div>

          <div className="bg-surface p-4">
            <div className="text-[11px] font-display uppercase tracking-[0.12em] text-muted mb-1">
              personal peak
            </div>
            <div className="font-mono text-2xl sm:text-3xl text-accent tabular-nums">
              {aggregates.bestWPM}
              <span className="text-xs text-muted ml-1">wpm</span>
            </div>
          </div>

          <div className="bg-surface p-4">
            <div className="text-[11px] font-display uppercase tracking-[0.12em] text-muted mb-1">
              average speed
            </div>
            <div className="font-mono text-2xl sm:text-3xl text-ink tabular-nums">
              {aggregates.averageWPM}
              <span className="text-xs text-muted ml-1">wpm</span>
            </div>
            {aggregates.totalTests >= 3 && (
              <div className="text-[11px] font-mono text-faint mt-0.5">
                last 10: {aggregates.recentAvgWPM} wpm
              </div>
            )}
          </div>

          <div className="bg-surface p-4 col-span-2 sm:col-span-1">
            <div className="text-[11px] font-display uppercase tracking-[0.12em] text-muted mb-1">
              mean accuracy
            </div>
            <div className="font-mono text-2xl sm:text-3xl text-ink tabular-nums">
              {aggregates.averageAccuracy}%
            </div>
            {aggregates.totalTests > 0 && (
              <div className="text-[11px] font-mono text-faint mt-0.5">
                {aggregates.averageConsistency}% consistency
              </div>
            )}
          </div>
        </section>

        {/* Personal Bests Matrix (Time & Words) */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Time Mode PBs */}
          <div className="border border-line bg-surface rounded-md overflow-hidden">
            <div className="px-4 py-2.5 border-b border-line bg-bg/40 flex items-center justify-between">
              <span className="text-[11px] font-display uppercase tracking-[0.14em] text-muted">
                time mode records
              </span>
              <span className="text-[11px] font-mono text-faint">seconds</span>
            </div>
            <div className="grid grid-cols-4 divide-x divide-line">
              {[15, 30, 60, 120].map((sec) => {
                const entry = pbMatrix.time[sec];
                return (
                  <div key={sec} className="p-4 flex flex-col justify-between min-h-[104px]">
                    <div className="text-xs font-mono text-muted">{sec}s</div>
                    {entry ? (
                      <div>
                        <div className="font-mono text-2xl sm:text-3xl text-ink tabular-nums leading-tight">
                          {entry.wpm}
                        </div>
                        <div className="text-[11px] font-mono text-muted tabular-nums">
                          {entry.accuracy}% acc
                        </div>
                      </div>
                    ) : (
                      <div className="font-mono text-xl text-faint">0</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Words Mode PBs */}
          <div className="border border-line bg-surface rounded-md overflow-hidden">
            <div className="px-4 py-2.5 border-b border-line bg-bg/40 flex items-center justify-between">
              <span className="text-[11px] font-display uppercase tracking-[0.14em] text-muted">
                words mode records
              </span>
              <span className="text-[11px] font-mono text-faint">word count</span>
            </div>
            <div className="grid grid-cols-4 divide-x divide-line">
              {[10, 25, 50, 100].map((cnt) => {
                const entry = pbMatrix.words[cnt];
                return (
                  <div key={cnt} className="p-4 flex flex-col justify-between min-h-[104px]">
                    <div className="text-xs font-mono text-muted">{cnt}w</div>
                    {entry ? (
                      <div>
                        <div className="font-mono text-2xl sm:text-3xl text-ink tabular-nums leading-tight">
                          {entry.wpm}
                        </div>
                        <div className="text-[11px] font-mono text-muted tabular-nums">
                          {entry.accuracy}% acc
                        </div>
                      </div>
                    ) : (
                      <div className="font-mono text-xl text-faint">0</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Progression Graph */}
        {chartData.length > 1 && (
          <section className="border border-line bg-surface rounded-md p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-display uppercase tracking-[0.14em] text-muted">
                session progression (chronological)
              </span>
              <span className="text-xs font-mono text-faint">
                last {chartData.length} sessions
              </span>
            </div>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="editorialWpmFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.18} />
                      <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--line)" strokeDasharray="2 3" vertical={false} />
                  <XAxis
                    dataKey="session"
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
                  />
                  <RechartsTooltip
                    cursor={{ stroke: "var(--line-strong)", strokeWidth: 1 }}
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const d = payload[0].payload;
                      return (
                        <div className="bg-surface border border-line-strong px-3 py-2 rounded-sm font-mono text-xs space-y-1">
                          <div className="text-accent font-medium text-sm">{d.wpm} wpm</div>
                          <div className="text-muted">
                            {d.accuracy}% acc · {d.mode}
                          </div>
                          <div className="text-faint">{d.date}</div>
                        </div>
                      );
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="wpm"
                    stroke="var(--accent)"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#editorialWpmFill)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}

        {/* Session Log Table */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 bg-surface border border-line p-1 rounded-sm">
              {(["all", "time", "words"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setModeFilter(f)}
                  className={`px-2.5 py-1 text-xs font-display font-medium rounded-sm transition-colors ${
                    modeFilter === f
                      ? "bg-surface-2 text-accent border border-line-strong"
                      : "text-muted hover:text-ink border border-transparent"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {history.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="btn-tactile btn-secondary-editorial px-3 py-1.5 text-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export JSON</span>
                </button>

                {!user &&
                  (confirmClear ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleClearLocal}
                        className="btn-tactile px-3 py-1.5 text-xs bg-fail text-bg border-fail"
                      >
                        <span>Confirm delete</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClear(false)}
                        className="btn-tactile btn-ghost-editorial px-2.5 py-1.5 text-xs"
                      >
                        <span>Cancel</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClear(true)}
                      className="btn-tactile btn-ghost-editorial px-3 py-1.5 text-xs"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear local log</span>
                    </button>
                  ))}
              </div>
            )}
          </div>

          <div className="border border-line bg-surface rounded-md overflow-x-auto">
            <table className="w-full min-w-[760px] text-left border-collapse">
              <thead>
                <tr className="border-b border-line bg-bg/40 text-[11px] font-display uppercase tracking-[0.12em] text-muted">
                  <th className="py-3 pl-4 pr-2 font-medium w-20">status</th>
                  <th className="py-3 px-3 font-medium">wpm</th>
                  <th className="py-3 px-3 font-medium">raw</th>
                  <th className="py-3 px-3 font-medium">accuracy</th>
                  <th className="py-3 px-3 font-medium">consistency</th>
                  <th className="py-3 px-3 font-medium">chars (c/i/e/m)</th>
                  <th className="py-3 px-3 font-medium">mode</th>
                  <th className="py-3 pl-3 pr-4 font-medium text-right">recorded</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line font-mono text-xs tabular-nums">
                {filteredHistory.length > 0 ? (
                  filteredHistory.map((item) => {
                    const isPeak = item.wpm === overallBestWpm && overallBestWpm > 0;
                    const { date, time } = formatTimestamp(item.timestamp);
                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-surface-2/60 transition-colors"
                      >
                        <td className="py-3 pl-4 pr-2">
                          {isPeak || item.isPersonalBest ? (
                            <span className="px-1.5 py-0.5 text-[10px] border border-accent/50 text-accent bg-bg rounded-sm">
                              record
                            </span>
                          ) : (
                            <span className="text-faint">logged</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-sm font-medium text-ink">{item.wpm}</td>
                        <td className="py-3 px-3 text-muted">{item.rawWpm}</td>
                        <td className="py-3 px-3 text-ink">{item.accuracy}%</td>
                        <td className="py-3 px-3 text-muted">{item.consistency || 0}%</td>
                        <td className="py-3 px-3 text-muted">
                          {item.correct}/{item.incorrect}/{item.extra}/{item.missed}
                        </td>
                        <td className="py-3 px-3 text-ink">
                          {item.settings.mode} {item.settings.duration}
                          {item.settings.wordbank === "english-1k" ? " · 1k" : ""}
                        </td>
                        <td className="py-3 pl-3 pr-4 text-right text-muted">
                          <span>{date}</span>
                          {time && <span className="text-faint ml-1.5">{time}</span>}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={8} className="py-14 text-center font-sans text-sm text-muted">
                      No typing sessions recorded yet.{" "}
                      <Link to="/" className="text-accent underline underline-offset-4">
                        Start your first session
                      </Link>{" "}
                      to populate telemetry.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
};

export default User;
