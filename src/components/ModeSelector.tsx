import { TestSettings, WordbankType } from "@/types/typing";

interface ModeSelectorProps {
  settings: TestSettings;
  onSettingsChange: (settings: TestSettings) => void;
  disabled?: boolean;
}

const TIME_OPTIONS = [15, 30, 60, 120] as const;
const WORD_OPTIONS = [10, 25, 50, 100] as const;

export function ModeSelector({ settings, onSettingsChange, disabled }: ModeSelectorProps) {
  const durations = settings.mode === "time" ? TIME_OPTIONS : WORD_OPTIONS;

  const pillClass = (active: boolean) =>
    `px-2.5 py-1 text-xs font-display font-medium rounded-sm transition-colors duration-100 ${
      active
        ? "bg-surface-2 text-accent border border-line-strong"
        : "text-muted hover:text-ink border border-transparent"
    }`;

  const numClass = (active: boolean) =>
    `px-2.5 py-1 text-xs font-mono rounded-sm transition-colors duration-100 ${
      active
        ? "bg-surface-2 text-accent border border-line-strong font-medium"
        : "text-muted hover:text-ink border border-transparent"
    }`;

  return (
    <nav
      aria-label="Test configuration"
      className="inline-flex flex-wrap items-center justify-center gap-1 px-2 py-1.5 bg-surface border border-line rounded-md"
    >
      {/* Modifiers: Punctuation & Numbers */}
      <div className="flex items-center gap-0.5">
        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            onSettingsChange({ ...settings, punctuation: !settings.punctuation })
          }
          className={pillClass(settings.punctuation)}
        >
          <span className="font-mono mr-1 opacity-75">@</span>punctuation
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onSettingsChange({ ...settings, numbers: !settings.numbers })}
          className={pillClass(settings.numbers)}
        >
          <span className="font-mono mr-1 opacity-75">#</span>numbers
        </button>
      </div>

      <div className="w-[1px] h-4 bg-line-strong mx-1 hidden sm:block" />

      {/* Mode: Time vs Words */}
      <div className="flex items-center gap-0.5">
        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            settings.mode !== "time" &&
            onSettingsChange({ ...settings, mode: "time", duration: 30 })
          }
          className={pillClass(settings.mode === "time")}
        >
          time
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            settings.mode !== "words" &&
            onSettingsChange({ ...settings, mode: "words", duration: 25 })
          }
          className={pillClass(settings.mode === "words")}
        >
          words
        </button>
      </div>

      <div className="w-[1px] h-4 bg-line-strong mx-1" />

      {/* Duration / Count */}
      <div className="flex items-center gap-0.5">
        {durations.map((val) => (
          <button
            key={val}
            type="button"
            disabled={disabled}
            onClick={() => onSettingsChange({ ...settings, duration: val })}
            className={numClass(settings.duration === val)}
          >
            {val}
          </button>
        ))}
      </div>

      <div className="w-[1px] h-4 bg-line-strong mx-1 hidden md:block" />

      {/* Wordbank: English 200 vs English 1k */}
      <div className="flex items-center gap-0.5">
        {(
          [
            { id: "english-200", label: "en 200" },
            { id: "english-1k", label: "en 1k" },
          ] as { id: WordbankType; label: string }[]
        ).map((wb) => (
          <button
            key={wb.id}
            type="button"
            disabled={disabled}
            onClick={() => onSettingsChange({ ...settings, wordbank: wb.id })}
            className={numClass(settings.wordbank === wb.id)}
          >
            {wb.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
