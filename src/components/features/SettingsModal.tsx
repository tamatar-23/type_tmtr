import { useEffect } from "react";
import { X } from "lucide-react";
import {
  EDITORIAL_THEMES,
  FONT_SIZE_OPTIONS,
  useThemeContext,
} from "@/contexts/ThemeContext";
import {
  CaretStyle,
  QuickRestartKey,
  SoundMode,
  TestSettings,
  TypingFont,
} from "@/types/typing";
import { playKeySound } from "@/utils/sound";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: TestSettings;
  onSettingsChange: (settings: TestSettings) => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  settings,
  onSettingsChange,
}: SettingsModalProps) {
  const {
    theme,
    setTheme,
    typingFont,
    setTypingFont,
    fontSize,
    setFontSize,
    caretStyle,
    setCaretStyle,
    soundMode,
    setSoundMode,
    quickRestart,
    setQuickRestart,
    showKeymap,
    setShowKeymap,
  } = useThemeContext();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const optionBtn = (active: boolean) =>
    `px-3 py-1.5 text-xs font-display font-medium rounded-sm border transition-colors ${
      active
        ? "bg-surface-2 text-accent border-line-strong"
        : "bg-bg text-muted border-line hover:text-ink hover:border-line-strong"
    }`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Instrument settings"
    >
      <div
        className="w-full max-w-lg max-h-[88vh] overflow-y-auto bg-surface border border-line-strong rounded-md p-6 animate-view-enter space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line pb-4">
          <div>
            <h2 className="h1-editorial text-xl">
              Instrument <span className="accent-italic">configuration</span>
            </h2>
            <p className="text-xs font-mono text-muted mt-0.5">
              ctrl + alt + t toggles carbon and paper instantly
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="btn-tactile btn-ghost-editorial p-1.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Section 1: Editorial Palettes */}
        <div className="space-y-2.5">
          <div className="text-[11px] font-display uppercase tracking-[0.14em] text-muted">
            editorial palette
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {EDITORIAL_THEMES.map((t) => {
              const active = theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  className={`flex items-center justify-between px-3 py-2 rounded-sm border text-left transition-colors ${
                    active
                      ? "bg-surface-2 border-accent text-ink"
                      : "bg-bg border-line text-muted hover:text-ink hover:border-line-strong"
                  }`}
                >
                  <span className="text-xs font-display font-medium">{t.label}</span>
                  <span className="flex items-center gap-1">
                    <span
                      className="w-3 h-3 rounded-[2px] border border-line-strong"
                      style={{ backgroundColor: t.bg }}
                    />
                    <span
                      className="w-3 h-3 rounded-[2px]"
                      style={{ backgroundColor: t.ink }}
                    />
                    <span
                      className="w-3 h-3 rounded-[2px]"
                      style={{ backgroundColor: t.accent }}
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 2: Stream Typeface & Starbucks Size */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-line">
          <div className="space-y-2">
            <div className="text-[11px] font-display uppercase tracking-[0.14em] text-muted">
              stream typeface
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "display", label: "Satoshi" },
                  { id: "mono", label: "JetBrains Mono" },
                  { id: "sans", label: "Inter" },
                ] as { id: TypingFont; label: string }[]
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setTypingFont(f.id)}
                  className={optionBtn(typingFont === f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-display uppercase tracking-[0.14em] text-muted">
              size
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {FONT_SIZE_OPTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setFontSize(s.id)}
                  className={`${optionBtn(fontSize === s.id)} flex items-center justify-between`}
                >
                  <span>{s.label}</span>
                  <span className="font-mono text-[10px] opacity-70">{s.px}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Section 3: Caret & Mechanical Switch Acoustics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-line">
          <div className="space-y-2">
            <div className="text-[11px] font-display uppercase tracking-[0.14em] text-muted">
              caret geometry
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(["line", "block", "underline"] as CaretStyle[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCaretStyle(c)}
                  className={optionBtn(caretStyle === c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-display uppercase tracking-[0.14em] text-muted">
              acoustic synth
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: "off", label: "off" },
                  { id: "thocky", label: "thocky" },
                  { id: "creamy", label: "creamy" },
                  { id: "clicky", label: "clicky" },
                ] as { id: SoundMode; label: string }[]
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSoundMode(s.id);
                    if (s.id !== "off") {
                      playKeySound(s.id, "char", "f");
                    }
                  }}
                  className={optionBtn(soundMode === s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Section 4: Mechanics & Canvas Toggles */}
        <div className="space-y-2.5 pt-2 border-t border-line">
          <div className="text-[11px] font-display uppercase tracking-[0.14em] text-muted">
            typing mechanics
          </div>

          <div className="grid grid-cols-1 gap-2">
            <div className="flex items-center justify-between px-3 py-2 bg-bg border border-line rounded-sm">
              <div>
                <div className="text-xs font-display font-medium text-ink">Quick restart shortcut</div>
                <div className="text-[11px] font-sans text-muted">
                  Choose standard two-step Tab + Enter or single-key Tab
                </div>
              </div>
              <div className="flex gap-1">
                {(
                  [
                    { id: "tab-enter", label: "tab + enter" },
                    { id: "tab", label: "tab" },
                  ] as { id: QuickRestartKey; label: string }[]
                ).map((qr) => (
                  <button
                    key={qr.id}
                    type="button"
                    onClick={() => setQuickRestart(qr.id)}
                    className={`${optionBtn(quickRestart === qr.id)} font-mono`}
                  >
                    {qr.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onSettingsChange({ ...settings, stopOnError: !settings.stopOnError })
              }
              className="flex items-center justify-between px-3 py-2 bg-bg border border-line hover:border-line-strong rounded-sm text-left"
            >
              <div>
                <div className="text-xs font-display font-medium text-ink">Stop on error</div>
                <div className="text-[11px] font-sans text-muted">
                  Hold caret in place until the exact expected character is pressed
                </div>
              </div>
              <span
                className={`font-mono text-xs px-2 py-0.5 rounded-sm border ${
                  settings.stopOnError
                    ? "text-accent border-accent/50 bg-surface-2"
                    : "text-faint border-line"
                }`}
              >
                {settings.stopOnError ? "on" : "off"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowKeymap(!showKeymap)}
              className="flex items-center justify-between px-3 py-2 bg-bg border border-line hover:border-line-strong rounded-sm text-left"
            >
              <div>
                <div className="text-xs font-display font-medium text-ink">Visual keymap</div>
                <div className="text-[11px] font-sans text-muted">
                  Display minimal 1px hairline QWERTY reference below typing stream
                </div>
              </div>
              <span
                className={`font-mono text-xs px-2 py-0.5 rounded-sm border ${
                  showKeymap
                    ? "text-accent border-accent/50 bg-surface-2"
                    : "text-faint border-line"
                }`}
              >
                {showKeymap ? "shown" : "hidden"}
              </span>
            </button>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="pt-2 border-t border-line flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="btn-tactile btn-primary-editorial px-4 py-2 text-xs"
          >
            Save preferences
          </button>
        </div>
      </div>
    </div>
  );
}
