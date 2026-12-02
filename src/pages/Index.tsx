import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { TypingArea } from "@/components/features/TypingArea";
import { ModeSelector } from "@/components/ModeSelector";
import { StatsDisplay } from "@/components/StatsDisplay";
import { Keyboard } from "@/components/Keyboard";
import { ResultsDisplay } from "@/components/ResultsDisplay";
import { SettingsModal } from "@/components/features/SettingsModal";
import { CommandPalette } from "@/components/features/CommandPalette";
import { SiteHeader, SiteFooter } from "@/components/layout/SiteChrome";
import { useTypingTest } from "@/hooks/useTypingTest";
import { useThemeContext } from "@/contexts/ThemeContext";
import { TestSettings } from "@/types/typing";

const SETTINGS_STORAGE_KEY = "typetmtr-settings-v2";

function getSavedSettings(): TestSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && (p.mode === "time" || p.mode === "words") && typeof p.duration === "number") {
        return {
          mode: p.mode,
          duration: p.duration,
          wordbank: p.wordbank === "english-1k" ? "english-1k" : "english-200",
          punctuation: Boolean(p.punctuation),
          numbers: Boolean(p.numbers),
          stopOnError: Boolean(p.stopOnError),
        };
      }
    }
  } catch {}
  return {
    mode: "time",
    duration: 30,
    wordbank: "english-200",
    punctuation: false,
    numbers: false,
    stopOnError: false,
  };
}

const Index = () => {
  const { caretStyle, soundMode, quickRestart, showKeymap } = useThemeContext();
  const [settings, setSettings] = useState<TestSettings>(getSavedSettings);
  const [showSettings, setShowSettings] = useState(false);
  const [showCommands, setShowCommands] = useState(false);
  const [chromeDimmed, setChromeDimmed] = useState(false);

  const restartBtnRef = useRef<HTMLButtonElement>(null);
  const nextResultBtnRef = useRef<HTMLButtonElement>(null);

  const {
    words,
    currentWordIndex,
    currentCharIndex,
    isActive,
    isFinished,
    timeLeft,
    stats,
    result,
    wordsCompleted,
    totalWordsTarget,
    handleKeyDown,
    resetTest,
    repeatTest,
  } = useTypingTest(settings, soundMode);

  const updateSettings = useCallback((next: TestSettings) => {
    setSettings(next);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }, []);

  // Auto-fade chrome while actively typing; restore immediately on mouse movement or test stop
  useEffect(() => {
    if (!isActive || isFinished) {
      setChromeDimmed(false);
      return;
    }
    setChromeDimmed(true);

    const handleMouseMove = () => {
      setChromeDimmed(false);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [isActive, isFinished]);

  const handleCanvasKeyDown = useCallback(
    (key: string, modifiers: { ctrlKey?: boolean; altKey?: boolean; metaKey?: boolean }) => {
      if (!chromeDimmed && key.length === 1) {
        setChromeDimmed(true);
      }
      handleKeyDown(key, modifiers);
    },
    [chromeDimmed, handleKeyDown]
  );

  // Global Cmd/Ctrl+K, Esc command bar, and Results-screen Tab shortcut
  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        setShowSettings(false);
        setShowCommands((prev) => !prev);
        return;
      }

      if (e.key === "Escape" && !showSettings) {
        e.preventDefault();
        setShowCommands((prev) => !prev);
        return;
      }

      // Support Tab / Tab+Enter on the finished Results screen
      if (isFinished && !showSettings && !showCommands && e.key === "Tab") {
        e.preventDefault();
        if (quickRestart === "tab") {
          resetTest();
        } else {
          nextResultBtnRef.current?.focus();
        }
      }
    };

    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, [isFinished, quickRestart, resetTest, showCommands, showSettings]);

  const handleRestart = useCallback(() => {
    restartBtnRef.current?.blur();
    resetTest();
  }, [resetTest]);

  const isModalOpen = showSettings || showCommands;

  return (
    <div className="min-h-screen flex flex-col bg-bg text-ink transition-colors duration-150">
      <SiteHeader
        focusHidden={chromeDimmed}
        onOpenCommandPalette={() => setShowCommands(true)}
        onOpenSettings={() => setShowSettings(true)}
      />

      <main className="flex-1 flex flex-col justify-center w-full max-w-5xl mx-auto px-4 sm:px-6">
        {isFinished && result ? (
          <ResultsDisplay
            result={result}
            onNextTest={resetTest}
            onRepeatTest={repeatTest}
            nextButtonRef={nextResultBtnRef}
          />
        ) : (
          <div className="w-full flex flex-col items-center">
            {/* Top Mode Selector Slot (preserves exact vertical space so canvas never jumps on keystroke 1) */}
            <div
              className={`mb-10 transition-opacity duration-150 ${
                chromeDimmed ? "opacity-0 pointer-events-none" : "opacity-100"
              }`}
            >
              <ModeSelector
                settings={settings}
                onSettingsChange={updateSettings}
                disabled={isActive}
              />
            </div>

            {/* Central Stream Column */}
            <div className="w-full max-w-4xl mx-auto">
              <div className="h-8 mb-1 flex items-end">
                <StatsDisplay
                  stats={stats}
                  timeLeft={timeLeft}
                  mode={settings.mode}
                  wordsCompleted={wordsCompleted}
                  totalWordsTarget={totalWordsTarget}
                  isActive={isActive}
                />
              </div>

              <TypingArea
                words={words}
                currentWordIndex={currentWordIndex}
                currentCharIndex={currentCharIndex}
                onKeyDown={handleCanvasKeyDown}
                onRestart={handleRestart}
                isActive={isActive}
                isFinished={isFinished}
                disabled={isModalOpen}
                caretStyle={caretStyle}
                quickRestart={quickRestart}
                restartButtonRef={restartBtnRef}
              />

              {/* Focusable Restart Trigger (target of Tab in Monkeytype Tab+Enter flow) */}
              <div className="mt-8 flex justify-center">
                <button
                  ref={restartBtnRef}
                  type="button"
                  onClick={handleRestart}
                  aria-label="Restart typing test"
                  className="btn-tactile btn-ghost-editorial px-3.5 py-1.5 text-xs font-mono text-faint hover:text-ink focus:outline-none focus:text-accent focus:border-accent focus:bg-surface"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restart test</span>
                </button>
              </div>

              {showKeymap && <Keyboard />}
            </div>
          </div>
        )}
      </main>

      <SiteFooter
        focusHidden={chromeDimmed}
        quickRestartLabel={quickRestart === "tab" ? "tab" : "tab + enter"}
      />

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onSettingsChange={updateSettings}
      />

      <CommandPalette
        isOpen={showCommands}
        onClose={() => setShowCommands(false)}
        settings={settings}
        onSettingsChange={updateSettings}
        onRestartTest={resetTest}
      />
    </div>
  );
};

export default Index;
