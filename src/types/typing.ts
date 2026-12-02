export type TestMode = "time" | "words";
export type WordbankType = "english-200" | "english-1k";
export type CaretStyle = "line" | "block" | "underline";
export type TypingFont = "display" | "mono" | "sans";
export type FontSize = "tall" | "grande" | "venti" | "trenta";
export type SoundMode = "off" | "thocky" | "creamy" | "clicky";
export type QuickRestartKey = "tab-enter" | "tab";

export interface TestSettings {
  mode: TestMode;
  duration: number; // 15 | 30 | 60 | 120 for time; 10 | 25 | 50 | 100 for words
  wordbank: WordbankType;
  punctuation: boolean;
  numbers: boolean;
  stopOnError: boolean;
}

export interface TypingStats {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  peakWpm: number;
  correct: number;
  incorrect: number;
  missed: number;
  extra: number;
  totalTime: number;
  charCount: number;
  totalKeystrokes: number;
  correctKeystrokes: number;
}

export interface WordTelemetry {
  target: string;
  typed: string;
  wpm: number;
  hasError: boolean;
  durationMs: number;
}

export interface WpmSample {
  time: number; // integer second 1, 2, ...
  wpm: number;
  rawWpm: number;
  burstWpm: number;
  errors: number;
}

export interface ErrorEvent {
  time: number;
  index: number;
  expected?: string;
  actual?: string;
}

export interface TestResult extends TypingStats {
  id: string;
  timestamp: string; // ISO string for clean local + cloud serialization
  settings: TestSettings;
  wpmHistory: WpmSample[];
  errorHistory: ErrorEvent[];
  wordBreakdown?: WordTelemetry[];
  isPersonalBest?: boolean;
  synced?: boolean;
}

export type CharStatus = "pending" | "correct" | "incorrect" | "extra" | "missed";

export interface Character {
  value: string;
  status: CharStatus;
  actualValue?: string;
}

export interface Word {
  id: number;
  text: string;
  chars: Character[];
  isError: boolean;
  startTimeMs?: number;
  endTimeMs?: number;
}
