import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  collection,
  addDoc,
  query,
  where,
  limit,
  getDocs,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { TestResult, TestSettings } from "@/types/typing";

export interface UserStats {
  totalTests: number;
  bestWPM: number;
  averageWPM: number;
  averageAccuracy: number;
  totalTime: number;
  lastTestDate?: Date;
}

export interface FirestoreTestResult {
  id: string;
  clientResultId?: string;
  userId: string;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  peakWpm: number;
  correct: number;
  incorrect: number;
  extra: number;
  missed: number;
  totalTime: number;
  charCount: number;
  totalKeystrokes?: number;
  correctKeystrokes?: number;
  settings: TestSettings;
  wpmHistory: TestResult["wpmHistory"];
  errorHistory: TestResult["errorHistory"];
  createdAt: Timestamp | null;
  timestampIso?: string;
}

function normalizeSettings(raw: Partial<TestSettings> & { difficulty?: string }): TestSettings {
  return {
    mode: raw?.mode === "words" ? "words" : "time",
    duration: typeof raw?.duration === "number" ? raw.duration : 30,
    wordbank:
      raw?.wordbank === "english-1k" || raw?.difficulty === "hard"
        ? "english-1k"
        : "english-200",
    punctuation: Boolean(raw?.punctuation),
    numbers: Boolean(raw?.numbers),
    stopOnError: Boolean(raw?.stopOnError),
  };
}

export const firestoreService = {
  async createUserProfile(
    userId: string,
    userData: {
      displayName?: string | null;
      email?: string | null;
      photoURL?: string | null;
    }
  ) {
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      await setDoc(userRef, {
        displayName: userData.displayName || null,
        email: userData.email || null,
        photoURL: userData.photoURL || null,
        createdAt: serverTimestamp(),
        totalTests: 0,
        bestWPM: 0,
        averageWPM: 0,
        averageAccuracy: 0,
        totalTime: 0,
      });
    }
  },

  async saveTestResult(userId: string, result: TestResult): Promise<string> {
    const testData = {
      userId,
      clientResultId: result.id,
      timestampIso: result.timestamp,
      wpm: result.wpm,
      rawWpm: result.rawWpm || 0,
      accuracy: result.accuracy,
      consistency: result.consistency || 0,
      peakWpm: result.peakWpm || result.wpm,
      correct: result.correct,
      incorrect: result.incorrect,
      extra: result.extra || 0,
      missed: result.missed || 0,
      totalTime: result.totalTime,
      charCount: result.charCount,
      totalKeystrokes: result.totalKeystrokes || result.charCount,
      correctKeystrokes: result.correctKeystrokes || result.correct,
      settings: result.settings,
      wpmHistory: result.wpmHistory || [],
      errorHistory: result.errorHistory || [],
      createdAt: serverTimestamp(),
    };

    const testRef = await addDoc(collection(db, "testResults"), testData);
    await this.updateUserStats(userId, result);
    return testRef.id;
  },

  async updateUserStats(userId: string, newResult: TestResult) {
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      await this.createUserProfile(userId, {});
    }

    const freshSnap = userSnap.exists() ? userSnap : await getDoc(userRef);
    const currentStats = (freshSnap.data() || {}) as Partial<UserStats>;

    const totalTests = (currentStats.totalTests || 0) + 1;
    const totalTime = (currentStats.totalTime || 0) + newResult.totalTime;
    const bestWPM = Math.max(currentStats.bestWPM || 0, newResult.wpm);
    const averageWPM = Math.round(
      ((currentStats.averageWPM || 0) * (totalTests - 1) + newResult.wpm) / totalTests
    );
    const averageAccuracy = Math.round(
      ((currentStats.averageAccuracy || 0) * (totalTests - 1) + newResult.accuracy) / totalTests
    );

    await updateDoc(userRef, {
      totalTests,
      bestWPM,
      averageWPM,
      averageAccuracy,
      totalTime,
      lastTestDate: serverTimestamp(),
    });
  },

  async getUserStats(userId: string): Promise<UserStats | null> {
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      const data = userSnap.data();
      return {
        totalTests: data.totalTests || 0,
        bestWPM: data.bestWPM || 0,
        averageWPM: data.averageWPM || 0,
        averageAccuracy: data.averageAccuracy || 0,
        totalTime: data.totalTime || 0,
        lastTestDate: data.lastTestDate?.toDate?.(),
      };
    }

    await this.createUserProfile(userId, {});
    return {
      totalTests: 0,
      bestWPM: 0,
      averageWPM: 0,
      averageAccuracy: 0,
      totalTime: 0,
    };
  },

  async getRecentTests(userId: string, limitCount: number = 100): Promise<TestResult[]> {
    // Use single-field where query + client sort so it never fails on missing composite index
    const q = query(
      collection(db, "testResults"),
      where("userId", "==", userId),
      limit(limitCount * 2)
    );

    const snapshot = await getDocs(q);
    const results: TestResult[] = [];

    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const createdAtMillis = data.createdAt?.toMillis?.()
        ? data.createdAt.toMillis()
        : data.timestampIso
        ? Date.parse(data.timestampIso)
        : Date.now();

      const wpmHistory = Array.isArray(data.wpmHistory) ? data.wpmHistory : [];
      // Compute fallback real consistency for legacy records missing the field
      let consistency = typeof data.consistency === "number" ? data.consistency : 0;
      if (!consistency && wpmHistory.length > 1) {
        const raws = wpmHistory.map((p: { rawWpm?: number; wpm?: number }) => p.rawWpm ?? p.wpm ?? 0);
        const mean = raws.reduce((a: number, b: number) => a + b, 0) / raws.length;
        if (mean > 0) {
          const variance = raws.reduce((acc: number, v: number) => acc + (v - mean) ** 2, 0) / raws.length;
          const cv = Math.sqrt(variance) / mean;
          consistency = Math.max(0, Math.min(100, Math.round((1 - cv) * 100)));
        }
      }

      results.push({
        id: data.clientResultId || docSnap.id,
        timestamp: new Date(createdAtMillis).toISOString(),
        wpm: data.wpm || 0,
        rawWpm: data.rawWpm || 0,
        accuracy: data.accuracy || 0,
        consistency,
        peakWpm: data.peakWpm || data.wpm || 0,
        correct: data.correct || 0,
        incorrect: data.incorrect || 0,
        extra: data.extra || 0,
        missed: data.missed || 0,
        totalTime: data.totalTime || 0,
        charCount: data.charCount || 0,
        totalKeystrokes: data.totalKeystrokes || data.charCount || 0,
        correctKeystrokes: data.correctKeystrokes || data.correct || 0,
        settings: normalizeSettings(data.settings || {}),
        wpmHistory,
        errorHistory: Array.isArray(data.errorHistory) ? data.errorHistory : [],
        synced: true,
      });
    });

    return results
      .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
      .slice(0, limitCount);
  },
};
