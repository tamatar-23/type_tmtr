import { TestMode, TestResult } from "@/types/typing";
import { firestoreService } from "@/services/firestore";

const HISTORY_KEY = "typetmtr-history-v1";
const MAX_LOCAL_RESULTS = 500;

export interface PersonalBestEntry {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  timestamp: string;
}

export interface PersonalBestsMatrix {
  time: Record<number, PersonalBestEntry | null>;
  words: Record<number, PersonalBestEntry | null>;
}

export interface AggregateStats {
  totalTests: number;
  bestWPM: number;
  averageWPM: number;
  recentAvgWPM: number; // last 10 tests
  averageAccuracy: number;
  averageConsistency: number;
  totalTimeSeconds: number;
}

export const storageService = {
  getLocalHistory(): TestResult[] {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed;
    } catch {
      return [];
    }
  },

  saveLocalHistory(results: TestResult[]): void {
    try {
      const trimmed = results
        .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
        .slice(0, MAX_LOCAL_RESULTS);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
    } catch {}
  },

  clearLocalHistory(): void {
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {}
  },

  checkIsPersonalBest(candidate: Pick<TestResult, "wpm" | "accuracy" | "settings">, existing: TestResult[]): boolean {
    if (candidate.wpm <= 0 || candidate.accuracy < 40) return false;
    const matching = existing.filter(
      (r) =>
        r.settings.mode === candidate.settings.mode &&
        r.settings.duration === candidate.settings.duration
    );
    if (matching.length === 0) return true;
    const prevBest = Math.max(...matching.map((m) => m.wpm));
    return candidate.wpm > prevBest;
  },

  recordCompletedTest(result: TestResult, userId?: string | null): TestResult {
    const history = this.getLocalHistory();
    const isPb = this.checkIsPersonalBest(result, history);
    const enriched: TestResult = {
      ...result,
      isPersonalBest: isPb,
      synced: false,
    };

    const nextHistory = [enriched, ...history.filter((h) => h.id !== enriched.id)];
    this.saveLocalHistory(nextHistory);

    if (userId) {
      firestoreService
        .saveTestResult(userId, enriched)
        .then(() => {
          const latest = this.getLocalHistory().map((item) =>
            item.id === enriched.id ? { ...item, synced: true } : item
          );
          this.saveLocalHistory(latest);
        })
        .catch((err) => {
          console.warn("Cloud sync deferred (saved locally):", err);
        });
    }

    return enriched;
  },

  async getUnifiedHistory(userId?: string | null): Promise<TestResult[]> {
    const local = this.getLocalHistory();
    if (!userId) return local;

    try {
      const cloud = await firestoreService.getRecentTests(userId, 200);
      const cloudIds = new Set(cloud.map((c) => c.id));

      // Upload up to 15 unsynced local guest results so guest progress carries over on login
      const unsynced = local.filter((l) => !l.synced && !cloudIds.has(l.id)).slice(0, 15);
      if (unsynced.length > 0) {
        await Promise.allSettled(
          unsynced.map((item) => firestoreService.saveTestResult(userId, item))
        );
      }

      const byId = new Map<string, TestResult>();
      for (const item of local) {
        byId.set(item.id, { ...item, synced: cloudIds.has(item.id) || item.synced });
      }
      for (const item of cloud) {
        const existing = byId.get(item.id);
        byId.set(item.id, {
          ...item,
          wordBreakdown: existing?.wordBreakdown || item.wordBreakdown,
          isPersonalBest: existing?.isPersonalBest || item.isPersonalBest,
          synced: true,
        });
      }

      const merged = Array.from(byId.values()).sort(
        (a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp)
      );
      this.saveLocalHistory(merged);
      return merged;
    } catch (err) {
      console.warn("Falling back to local history:", err);
      return local;
    }
  },

  computePersonalBests(history: TestResult[]): PersonalBestsMatrix {
    const timeBuckets = [15, 30, 60, 120];
    const wordBuckets = [10, 25, 50, 100];

    const pickBest = (mode: TestMode, duration: number): PersonalBestEntry | null => {
      const matches = history.filter(
        (t) => t.settings.mode === mode && t.settings.duration === duration && t.wpm > 0
      );
      if (matches.length === 0) return null;
      const best = matches.reduce((prev, curr) =>
        curr.wpm > prev.wpm || (curr.wpm === prev.wpm && curr.accuracy > prev.accuracy) ? curr : prev
      );
      return {
        wpm: best.wpm,
        rawWpm: best.rawWpm,
        accuracy: best.accuracy,
        consistency: best.consistency,
        timestamp: best.timestamp,
      };
    };

    const matrix: PersonalBestsMatrix = {
      time: {},
      words: {},
    };
    for (const d of timeBuckets) matrix.time[d] = pickBest("time", d);
    for (const d of wordBuckets) matrix.words[d] = pickBest("words", d);
    return matrix;
  },

  computeAggregateStats(history: TestResult[]): AggregateStats {
    if (history.length === 0) {
      return {
        totalTests: 0,
        bestWPM: 0,
        averageWPM: 0,
        recentAvgWPM: 0,
        averageAccuracy: 0,
        averageConsistency: 0,
        totalTimeSeconds: 0,
      };
    }

    const totalTests = history.length;
    const bestWPM = Math.max(...history.map((h) => h.wpm));
    const sumWpm = history.reduce((acc, h) => acc + h.wpm, 0);
    const sumAcc = history.reduce((acc, h) => acc + h.accuracy, 0);
    const sumCon = history.reduce((acc, h) => acc + (h.consistency || 0), 0);
    const totalTimeSeconds = Math.round(history.reduce((acc, h) => acc + (h.totalTime || 0), 0));

    const recentSlice = history.slice(0, 10);
    const recentAvgWPM = Math.round(
      recentSlice.reduce((acc, h) => acc + h.wpm, 0) / recentSlice.length
    );

    return {
      totalTests,
      bestWPM,
      averageWPM: Math.round(sumWpm / totalTests),
      recentAvgWPM,
      averageAccuracy: Math.round(sumAcc / totalTests),
      averageConsistency: Math.round(sumCon / totalTests),
      totalTimeSeconds,
    };
  },
};
