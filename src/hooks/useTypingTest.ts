import { useState, useCallback, useEffect, useRef } from "react";
import {
  ErrorEvent,
  SoundMode,
  TestResult,
  TestSettings,
  TypingStats,
  Word,
  WordTelemetry,
  WpmSample,
} from "@/types/typing";
import { generateWordList } from "@/utils/words";
import { playKeySound } from "@/utils/sound";
import { storageService } from "@/services/storage";
import { useAuth } from "@/hooks/useAuth";

const INITIAL_STATS: TypingStats = {
  wpm: 0,
  rawWpm: 0,
  accuracy: 100,
  consistency: 100,
  peakWpm: 0,
  correct: 0,
  incorrect: 0,
  missed: 0,
  extra: 0,
  totalTime: 0,
  charCount: 0,
  totalKeystrokes: 0,
  correctKeystrokes: 0,
};

function buildWordObjects(strings: string[], startId = 0): Word[] {
  return strings.map((text, idx) => ({
    id: startId + idx,
    text,
    chars: text.split("").map((value) => ({ value, status: "pending" as const })),
    isError: false,
  }));
}

function computeConsistency(samples: WpmSample[]): number {
  if (samples.length < 2) return 100;
  const values = samples.map((s) => s.rawWpm);
  const mean = values.reduce((acc, v) => acc + v, 0) / values.length;
  if (mean <= 0) return 0;
  const variance = values.reduce((acc, v) => acc + (v - mean) ** 2, 0) / values.length;
  const cv = Math.sqrt(variance) / mean;
  return Math.max(0, Math.min(100, Math.round((1 - cv) * 100)));
}

interface EngineState {
  sourceStrings: string[];
  words: Word[];
  wordIdx: number;
  charIdx: number;
  isActive: boolean;
  isFinished: boolean;
  startPerfMs: number;
  endPerfMs: number;
  totalKeystrokes: number;
  correctKeystrokes: number;
  secKeystrokes: number;
  secErrors: number;
  lastRecordedSec: number;
  wpmHistory: WpmSample[];
  errorHistory: ErrorEvent[];
  nextWordId: number;
  completedResult: TestResult | null;
}

export function useTypingTest(settings: TestSettings, soundMode: SoundMode = "off") {
  const { user } = useAuth();

  const [words, setWords] = useState<Word[]>([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentCharIndex, setCurrentCharIndex] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(settings.mode === "time" ? settings.duration : 0);
  const [stats, setStats] = useState<TypingStats>(INITIAL_STATS);
  const [result, setResult] = useState<TestResult | null>(null);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const soundModeRef = useRef(soundMode);
  soundModeRef.current = soundMode;

  const userRef = useRef(user);
  userRef.current = user;

  const timerRef = useRef<number | null>(null);

  const engineRef = useRef<EngineState>({
    sourceStrings: [],
    words: [],
    wordIdx: 0,
    charIdx: 0,
    isActive: false,
    isFinished: false,
    startPerfMs: 0,
    endPerfMs: 0,
    totalKeystrokes: 0,
    correctKeystrokes: 0,
    secKeystrokes: 0,
    secErrors: 0,
    lastRecordedSec: 0,
    wpmHistory: [],
    errorHistory: [],
    nextWordId: 0,
    completedResult: null,
  });

  const clearTimers = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Monkeytype word-validated WPM + keystroke accuracy calculator
  const evaluateTelemetry = useCallback((elapsedSeconds: number, finalizing = false): TypingStats => {
    const eng = engineRef.current;
    const clampedSec = Math.max(0.15, elapsedSeconds);
    const minutes = clampedSec / 60;

    let correct = 0;
    let incorrect = 0;
    let extra = 0;
    let missed = 0;
    let netValidChars = 0;
    let rawTypedChars = 0;

    const upperBound = Math.min(eng.wordIdx, eng.words.length - 1);

    for (let i = 0; i <= upperBound; i++) {
      const w = eng.words[i];
      if (!w) continue;

      let wordCorrect = 0;
      let wordIncorrect = 0;
      let wordExtra = 0;
      let wordMissed = 0;

      for (let c = 0; c < w.chars.length; c++) {
        const st = w.chars[c].status;
        if (st === "correct") wordCorrect++;
        else if (st === "incorrect") wordIncorrect++;
        else if (st === "extra") wordExtra++;
        else if (st === "missed") wordMissed++;
      }

      correct += wordCorrect;
      incorrect += wordIncorrect;
      extra += wordExtra;
      missed += wordMissed;

      const isCompletedWord = i < eng.wordIdx;

      if (isCompletedWord) {
        // Space pressed after this word
        correct += 1;
        rawTypedChars += wordCorrect + wordIncorrect + wordExtra + 1;
        const wordPerfect = wordIncorrect === 0 && wordExtra === 0 && wordMissed === 0 && wordCorrect === w.text.length;
        if (wordPerfect) {
          netValidChars += w.text.length + 1;
        }
      } else {
        // Currently active (or final completed word in words mode)
        rawTypedChars += wordCorrect + wordIncorrect + wordExtra;
        if (finalizing && settingsRef.current.mode === "words") {
          const wordPerfect = wordIncorrect === 0 && wordExtra === 0 && wordMissed === 0 && wordCorrect === w.text.length;
          if (wordPerfect) {
            netValidChars += w.text.length;
          }
        } else {
          // While actively typing, credit clean prefix characters so live WPM is smooth
          if (wordIncorrect === 0 && wordExtra === 0) {
            netValidChars += wordCorrect;
          }
        }
      }
    }

    const rawWpm = Math.max(0, Math.round(rawTypedChars / 5 / minutes));
    const wpm = Math.max(0, Math.min(rawWpm, Math.round(netValidChars / 5 / minutes)));
    const accuracy =
      eng.totalKeystrokes > 0
        ? Math.max(0, Math.min(100, Math.round((eng.correctKeystrokes / eng.totalKeystrokes) * 100)))
        : 100;

    const consistency = computeConsistency(eng.wpmHistory);
    const peakFromSamples = eng.wpmHistory.length > 0 ? Math.max(...eng.wpmHistory.map((s) => s.wpm)) : 0;
    const peakWpm = Math.max(wpm, peakFromSamples);

    return {
      wpm,
      rawWpm,
      accuracy,
      consistency,
      peakWpm,
      correct,
      incorrect,
      missed,
      extra,
      totalTime: Number(clampedSec.toFixed(2)),
      charCount: rawTypedChars,
      totalKeystrokes: eng.totalKeystrokes,
      correctKeystrokes: eng.correctKeystrokes,
    };
  }, []);

  const buildWordBreakdown = useCallback((endPerfMs: number): WordTelemetry[] => {
    const eng = engineRef.current;
    const breakdown: WordTelemetry[] = [];
    const upper = Math.min(eng.wordIdx, eng.words.length - 1);

    for (let i = 0; i <= upper; i++) {
      const w = eng.words[i];
      if (!w) continue;
      const anyTyped = w.chars.some((c) => c.status !== "pending");
      if (!anyTyped && i === upper) continue;

      const typedChars = w.chars
        .filter((c) => c.status === "correct" || c.status === "incorrect" || c.status === "extra")
        .map((c) => c.actualValue ?? c.value)
        .join("");

      const tStart = w.startTimeMs ?? eng.startPerfMs;
      const tEnd = w.endTimeMs ?? endPerfMs;
      const durMs = Math.max(80, tEnd - tStart);
      const wordWpm = Math.round((w.text.length / 5) / (durMs / 60000));
      const hasError = w.chars.some(
        (c) => c.status === "incorrect" || c.status === "extra" || c.status === "missed"
      );

      breakdown.push({
        target: w.text,
        typed: typedChars,
        wpm: Math.min(350, Math.max(0, wordWpm)),
        hasError,
        durationMs: Math.round(durMs),
      });
    }
    return breakdown;
  }, []);

  const finalizeTest = useCallback(() => {
    const eng = engineRef.current;
    if (eng.isFinished) return;

    clearTimers();
    const nowPerf = performance.now();
    eng.isFinished = true;
    eng.isActive = false;
    eng.endPerfMs = nowPerf;

    const currentSettings = settingsRef.current;
    const rawElapsed = (nowPerf - eng.startPerfMs) / 1000;
    const exactSeconds =
      currentSettings.mode === "time" ? currentSettings.duration : Math.max(0.2, rawElapsed);

    // Ensure final second sample is captured
    const finalIntSec = Math.max(1, Math.round(exactSeconds));
    if (eng.lastRecordedSec < finalIntSec) {
      const partialStats = evaluateTelemetry(exactSeconds, true);
      const dt = Math.max(0.25, exactSeconds - eng.lastRecordedSec);
      const burstWpm = Math.max(0, Math.round((eng.secKeystrokes / 5) / (dt / 60)));
      eng.wpmHistory = [
        ...eng.wpmHistory,
        {
          time: Number(exactSeconds.toFixed(1)),
          wpm: partialStats.wpm,
          rawWpm: partialStats.rawWpm,
          burstWpm,
          errors: eng.secErrors,
        },
      ];
      eng.lastRecordedSec = finalIntSec;
      eng.secKeystrokes = 0;
      eng.secErrors = 0;
    }

    const finalStats = evaluateTelemetry(exactSeconds, true);
    const wordBreakdown = buildWordBreakdown(nowPerf);

    const draftResult: TestResult = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: new Date().toISOString(),
      settings: { ...currentSettings },
      wpmHistory: eng.wpmHistory,
      errorHistory: eng.errorHistory,
      wordBreakdown,
      ...finalStats,
    };

    const savedResult = storageService.recordCompletedTest(draftResult, userRef.current?.uid);
    eng.completedResult = savedResult;

    setStats(finalStats);
    setResult(savedResult);
    setTimeLeft(0);
    setIsActive(false);
    setIsFinished(true);
  }, [buildWordBreakdown, clearTimers, evaluateTelemetry]);

  const startTestLoop = useCallback(() => {
    const eng = engineRef.current;
    if (eng.isActive || eng.isFinished) return;

    const now = performance.now();
    eng.isActive = true;
    eng.startPerfMs = now;
    if (eng.words[0]) {
      eng.words[0] = { ...eng.words[0], startTimeMs: now };
    }
    setIsActive(true);

    timerRef.current = window.setInterval(() => {
      const e = engineRef.current;
      if (!e.isActive || e.isFinished) return;

      const elapsed = (performance.now() - e.startPerfMs) / 1000;
      const cfg = settingsRef.current;

      if (cfg.mode === "time") {
        const remaining = Math.max(0, Math.ceil(cfg.duration - elapsed));
        setTimeLeft(remaining);
        if (elapsed >= cfg.duration) {
          finalizeTest();
          return;
        }
      }

      const wholeSec = Math.floor(elapsed);
      if (wholeSec >= e.lastRecordedSec + 1) {
        const snap = evaluateTelemetry(wholeSec, false);
        const burstWpm = Math.max(0, Math.round((e.secKeystrokes / 5) * 60));
        e.wpmHistory = [
          ...e.wpmHistory,
          {
            time: wholeSec,
            wpm: snap.wpm,
            rawWpm: snap.rawWpm,
            burstWpm,
            errors: e.secErrors,
          },
        ];
        e.lastRecordedSec = wholeSec;
        e.secKeystrokes = 0;
        e.secErrors = 0;
        setStats(evaluateTelemetry(elapsed, false));
      } else {
        // Lightweight live telemetry refresh every tick (200ms)
        setStats(evaluateTelemetry(elapsed, false));
      }
    }, 200);
  }, [evaluateTelemetry, finalizeTest]);

  const loadFromStrings = useCallback(
    (wordStrings: string[], cfg: TestSettings) => {
      clearTimers();
      const wordObjs = buildWordObjects(wordStrings, 0);
      engineRef.current = {
        sourceStrings: wordStrings,
        words: wordObjs,
        wordIdx: 0,
        charIdx: 0,
        isActive: false,
        isFinished: false,
        startPerfMs: 0,
        endPerfMs: 0,
        totalKeystrokes: 0,
        correctKeystrokes: 0,
        secKeystrokes: 0,
        secErrors: 0,
        lastRecordedSec: 0,
        wpmHistory: [],
        errorHistory: [],
        nextWordId: wordObjs.length,
        completedResult: null,
      };
      setWords(wordObjs);
      setCurrentWordIndex(0);
      setCurrentCharIndex(0);
      setIsActive(false);
      setIsFinished(false);
      setTimeLeft(cfg.mode === "time" ? cfg.duration : 0);
      setStats(INITIAL_STATS);
      setResult(null);
    },
    [clearTimers]
  );

  const resetTest = useCallback(() => {
    const cfg = settingsRef.current;
    const count = cfg.mode === "words" ? cfg.duration : 140;
    const generated = generateWordList(count, {
      wordbank: cfg.wordbank,
      punctuation: cfg.punctuation,
      numbers: cfg.numbers,
    });
    loadFromStrings(generated, cfg);
  }, [loadFromStrings]);

  const repeatTest = useCallback(() => {
    const cfg = settingsRef.current;
    const existing = engineRef.current.sourceStrings;
    if (existing.length > 0) {
      const targetSlice = cfg.mode === "words" ? existing.slice(0, cfg.duration) : existing.slice(0, 140);
      loadFromStrings(targetSlice, cfg);
    } else {
      resetTest();
    }
  }, [loadFromStrings, resetTest]);

  useEffect(() => {
    const count = settings.mode === "words" ? settings.duration : 140;
    const generated = generateWordList(count, {
      wordbank: settings.wordbank,
      punctuation: settings.punctuation,
      numbers: settings.numbers,
    });
    loadFromStrings(generated, settings);
    return () => clearTimers();
  }, [
    settings.mode,
    settings.duration,
    settings.wordbank,
    settings.punctuation,
    settings.numbers,
    loadFromStrings,
    clearTimers,
  ]);

  const handleKeyDown = useCallback(
    (key: string, modifiers: { ctrlKey?: boolean; altKey?: boolean; metaKey?: boolean } = {}) => {
      const eng = engineRef.current;
      if (eng.isFinished) return;

      const cfg = settingsRef.current;
      const deleteWholeWord = Boolean(modifiers.ctrlKey || modifiers.altKey || modifiers.metaKey);

      // Ignore Space before test starts or at start of any word
      if (key === " " && eng.charIdx === 0) {
        return;
      }

      // Start test on first printable non-space keystroke
      if (!eng.isActive) {
        if (key.length === 1 && key !== " ") {
          startTestLoop();
        } else {
          return;
        }
      }

      const now = performance.now();
      const nextWords = eng.words.slice();
      let wIdx = eng.wordIdx;
      let cIdx = eng.charIdx;

      if (key === "Backspace") {
        playKeySound(soundModeRef.current, "backspace", "Backspace");

        if (deleteWholeWord) {
          if (cIdx > 0) {
            const cw = nextWords[wIdx];
            const resetChars = cw.text.split("").map((value) => ({ value, status: "pending" as const }));
            nextWords[wIdx] = { ...cw, chars: resetChars, isError: false };
            cIdx = 0;
          } else if (wIdx > 0 && nextWords[wIdx - 1].isError) {
            wIdx -= 1;
            const pw = nextWords[wIdx];
            const resetChars = pw.text.split("").map((value) => ({ value, status: "pending" as const }));
            nextWords[wIdx] = { ...pw, chars: resetChars, isError: false, endTimeMs: undefined };
            cIdx = 0;
          } else {
            return;
          }
        } else {
          if (cIdx > 0) {
            const cw = nextWords[wIdx];
            const updatedChars = cw.chars.slice();
            cIdx -= 1;
            if (cIdx >= cw.text.length) {
              updatedChars.pop();
            } else {
              updatedChars[cIdx] = { value: cw.text[cIdx], status: "pending" };
            }
            const stillErrored = updatedChars.some(
              (c) => c.status === "incorrect" || c.status === "extra"
            );
            nextWords[wIdx] = { ...cw, chars: updatedChars, isError: stillErrored };
          } else if (wIdx > 0 && nextWords[wIdx - 1].isError) {
            // Monkeytype rule: backspace into previous word only if it had an error
            wIdx -= 1;
            const pw = nextWords[wIdx];
            const updatedChars = pw.chars.map((c) =>
              c.status === "missed" ? { value: c.value, status: "pending" as const } : c
            );
            // Place cursor right after the last typed character in that word
            let resumeIdx = updatedChars.length;
            while (resumeIdx > 0 && updatedChars[resumeIdx - 1].status === "pending") {
              resumeIdx -= 1;
            }
            const stillErrored = updatedChars.some(
              (c) => c.status === "incorrect" || c.status === "extra"
            );
            nextWords[wIdx] = {
              ...pw,
              chars: updatedChars,
              isError: stillErrored,
              endTimeMs: undefined,
            };
            cIdx = resumeIdx;
          } else {
            return;
          }
        }
      } else if (key === " ") {
        const cw = nextWords[wIdx];
        const hasExistingError = cw.chars.some(
          (c) => c.status === "incorrect" || c.status === "extra"
        );
        const isIncomplete = cIdx < cw.text.length;

        if (cfg.stopOnError && (hasExistingError || isIncomplete)) {
          eng.totalKeystrokes += 1;
          eng.secErrors += 1;
          playKeySound(soundModeRef.current, "error", " ");
          return;
        }

        eng.totalKeystrokes += 1;
        eng.secKeystrokes += 1;

        const updatedChars = cw.chars.slice();
        if (isIncomplete) {
          for (let i = cIdx; i < cw.text.length; i++) {
            if (updatedChars[i].status === "pending") {
              updatedChars[i] = { ...updatedChars[i], status: "missed" };
            }
          }
          eng.secErrors += 1;
          eng.errorHistory = [
            ...eng.errorHistory,
            { time: (now - eng.startPerfMs) / 1000, index: wIdx },
          ];
          playKeySound(soundModeRef.current, "error", " ");
        } else {
          eng.correctKeystrokes += 1;
          playKeySound(soundModeRef.current, "space", " ");
        }

        const wordHasError = updatedChars.some((c) => c.status !== "correct");
        nextWords[wIdx] = {
          ...cw,
          chars: updatedChars,
          isError: wordHasError,
          endTimeMs: now,
        };

        // If on last word in Words mode, Space finishes the test
        if (cfg.mode === "words" && wIdx >= nextWords.length - 1) {
          eng.words = nextWords;
          eng.wordIdx = wIdx;
          eng.charIdx = cIdx;
          setWords(nextWords);
          finalizeTest();
          return;
        }

        wIdx += 1;
        cIdx = 0;

        if (nextWords[wIdx] && !nextWords[wIdx].startTimeMs) {
          nextWords[wIdx] = { ...nextWords[wIdx], startTimeMs: now };
        }

        // Infinite word stream replenishment in Time mode
        if (cfg.mode === "time" && nextWords.length - wIdx < 50) {
          const lastText = nextWords[nextWords.length - 1]?.text;
          const moreStrings = generateWordList(
            80,
            {
              wordbank: cfg.wordbank,
              punctuation: cfg.punctuation,
              numbers: cfg.numbers,
            },
            lastText
          );
          const moreWords = buildWordObjects(moreStrings, eng.nextWordId);
          eng.nextWordId += moreWords.length;
          eng.sourceStrings = [...eng.sourceStrings, ...moreStrings];
          nextWords.push(...moreWords);
        }
      } else if (key.length === 1) {
        const cw = nextWords[wIdx];
        const updatedChars = cw.chars.slice();

        eng.totalKeystrokes += 1;
        eng.secKeystrokes += 1;

        if (cIdx < cw.text.length) {
          const expected = cw.text[cIdx];
          if (key === expected) {
            updatedChars[cIdx] = { value: expected, status: "correct" };
            cIdx += 1;
            eng.correctKeystrokes += 1;
            playKeySound(soundModeRef.current, "char", key);
          } else {
            eng.secErrors += 1;
            eng.errorHistory = [
              ...eng.errorHistory,
              {
                time: (now - eng.startPerfMs) / 1000,
                index: wIdx,
                expected,
                actual: key,
              },
            ];
            playKeySound(soundModeRef.current, "error", key);

            if (cfg.stopOnError) {
              // Highlight target letter in error state without advancing cursor
              updatedChars[cIdx] = { value: expected, status: "incorrect" };
            } else {
              updatedChars[cIdx] = { value: expected, status: "incorrect", actualValue: key };
              cIdx += 1;
            }
          }
        } else {
          // Extra character past end of word
          eng.secErrors += 1;
          eng.errorHistory = [
            ...eng.errorHistory,
            {
              time: (now - eng.startPerfMs) / 1000,
              index: wIdx,
              actual: key,
            },
          ];
          playKeySound(soundModeRef.current, "error", key);

          if (!cfg.stopOnError && updatedChars.length < cw.text.length + 10) {
            updatedChars.push({ value: key, status: "extra", actualValue: key });
            cIdx += 1;
          }
        }

        const wordHasError = updatedChars.some(
          (c) => c.status === "incorrect" || c.status === "extra"
        );
        nextWords[wIdx] = {
          ...cw,
          chars: updatedChars,
          isError: wordHasError,
          startTimeMs: cw.startTimeMs ?? now,
        };

        // Words mode auto-finish the instant the last character of the last word is typed (zero spacebar needed)
        if (
          cfg.mode === "words" &&
          wIdx === nextWords.length - 1 &&
          cIdx >= cw.text.length
        ) {
          nextWords[wIdx] = { ...nextWords[wIdx], endTimeMs: now };
          eng.words = nextWords;
          eng.wordIdx = wIdx;
          eng.charIdx = cIdx;
          setWords(nextWords);
          setCurrentWordIndex(wIdx);
          setCurrentCharIndex(cIdx);
          finalizeTest();
          return;
        }
      } else {
        return;
      }

      eng.words = nextWords;
      eng.wordIdx = wIdx;
      eng.charIdx = cIdx;

      setWords(nextWords);
      setCurrentWordIndex(wIdx);
      setCurrentCharIndex(cIdx);
    },
    [finalizeTest, startTestLoop]
  );

  return {
    words,
    currentWordIndex,
    currentCharIndex,
    isActive,
    isFinished,
    timeLeft,
    stats,
    result,
    wordsCompleted: currentWordIndex,
    totalWordsTarget: settings.mode === "words" ? settings.duration : words.length,
    handleKeyDown,
    resetTest,
    repeatTest,
  };
}
