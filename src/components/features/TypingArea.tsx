import React, { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CaretStyle, QuickRestartKey, Word } from "@/types/typing";
import { useThemeContext } from "@/contexts/ThemeContext";
import { playKeyReleaseSound } from "@/utils/sound";
import { Lock } from "lucide-react";

interface TypingAreaProps {
  words: Word[];
  currentWordIndex: number;
  currentCharIndex: number;
  onKeyDown: (
    key: string,
    modifiers: { ctrlKey?: boolean; altKey?: boolean; metaKey?: boolean }
  ) => void;
  onRestart: () => void;
  isActive: boolean;
  isFinished: boolean;
  disabled?: boolean;
  caretStyle: CaretStyle;
  quickRestart: QuickRestartKey;
  restartButtonRef?: React.RefObject<HTMLButtonElement>;
}

interface WordNodeProps {
  word: Word;
  wordIndex: number;
  isCurrent: boolean;
}

const WordNode = memo(
  function WordNode({ word, wordIndex, isCurrent }: WordNodeProps) {
    return (
      <div
        data-word={wordIndex}
        className={`relative inline-flex items-baseline select-none border-b ${
          word.isError && !isCurrent
            ? "border-fail/75"
            : "border-transparent"
        }`}
      >
        {word.chars.map((char, cIdx) => {
          let colorClass = "text-faint";
          if (char.status === "correct") {
            colorClass = "text-ink";
          } else if (char.status === "incorrect") {
            colorClass = "text-fail";
          } else if (char.status === "extra") {
            colorClass = "text-fail/80 underline decoration-fail/60";
          } else if (char.status === "missed") {
            colorClass = "text-muted underline decoration-fail/50";
          }

          return (
            <span
              key={cIdx}
              data-char={cIdx}
              className={`${colorClass} whitespace-pre transition-colors duration-75`}
            >
              {char.actualValue && char.status === "extra" ? char.actualValue : char.value}
            </span>
          );
        })}
      </div>
    );
  },
  (prev, next) => prev.word === next.word && prev.isCurrent === next.isCurrent
);

export function TypingArea({
  words,
  currentWordIndex,
  currentCharIndex,
  onKeyDown,
  onRestart,
  isActive,
  isFinished,
  disabled = false,
  caretStyle,
  quickRestart,
  restartButtonRef,
}: TypingAreaProps) {
  const { fontSize, typingFont, soundMode } = useThemeContext();

  const viewportRef = useRef<HTMLDivElement>(null);
  const tapeRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<HTMLDivElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const idleTimerRef = useRef<number | null>(null);

  const [capsLock, setCapsLock] = useState(false);
  const [isCaretIdle, setIsCaretIdle] = useState(true);
  const [tapeOffsetPx, setTapeOffsetPx] = useState(0);
  const [resizeTick, setResizeTick] = useState(0);

  // Reset tape scroll whenever words regenerate from index 0
  useEffect(() => {
    if (currentWordIndex === 0 && currentCharIndex === 0) {
      setTapeOffsetPx(0);
    }
  }, [currentWordIndex, currentCharIndex, words]);

  // Re-measure on viewport resize
  useEffect(() => {
    const handleResize = () => setResizeTick((t) => t + 1);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const bumpCaretActivity = useCallback(() => {
    setIsCaretIdle(false);
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = window.setTimeout(() => {
      setIsCaretIdle(true);
    }, 520);
  }, []);

  useEffect(() => {
    return () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
    };
  }, []);

  // Desktop zero-latency key listener + mechanical upstroke synthesis
  useEffect(() => {
    if (isFinished || disabled) return;

    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.getModifierState) {
        setCapsLock(e.getModifierState("CapsLock"));
      }

      // Let global shortcuts pass untouched (Ctrl+Alt+T, Cmd/Ctrl+K, browser reload Ctrl/Cmd+R, etc.)
      if (e.ctrlKey && e.altKey) return;
      if ((e.ctrlKey || e.metaKey) && ["k", "K", "r", "R", "l", "L", "c", "C", "v", "V"].includes(e.key)) {
        return;
      }

      // Handle Tab according to user preference (Tab+Enter focus vs single-key Tab)
      if (e.key === "Tab") {
        e.preventDefault();
        if (quickRestart === "tab") {
          onRestart();
        } else if (restartButtonRef?.current) {
          restartButtonRef.current.focus();
        }
        return;
      }

      // If restart button is currently focused and Enter is pressed, let native button click trigger onRestart
      if (e.key === "Enter" && document.activeElement === restartButtonRef?.current) {
        return;
      }

      // Ignore non-character keys
      if (["Shift", "Control", "Alt", "Meta", "CapsLock", "Escape"].includes(e.key)) {
        return;
      }

      // Ignore auto-repeat on character keys
      if (e.repeat && e.key !== "Backspace") {
        e.preventDefault();
        return;
      }

      // Ignore if user is typing inside an external input (other than our hidden mobile input)
      const activeEl = document.activeElement;
      if (
        activeEl &&
        activeEl !== mobileInputRef.current &&
        (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA")
      ) {
        return;
      }

      if (e.key === "Backspace" || e.key.length === 1) {
        if (document.activeElement === restartButtonRef?.current) {
          restartButtonRef.current?.blur();
        }
        e.preventDefault();
        bumpCaretActivity();
        onKeyDown(e.key, {
          ctrlKey: e.ctrlKey,
          altKey: e.altKey,
          metaKey: e.metaKey,
        });
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.getModifierState) {
        setCapsLock(e.getModifierState("CapsLock"));
      }
      if (soundMode !== "off" && (e.key === "Backspace" || e.key.length === 1)) {
        playKeyReleaseSound(soundMode, e.key);
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleGlobalKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [
    bumpCaretActivity,
    disabled,
    isFinished,
    onKeyDown,
    onRestart,
    quickRestart,
    restartButtonRef,
    soundMode,
  ]);

  // Sub-pixel GPU caret positioning & 3-line row-locked tape scrolling
  useLayoutEffect(() => {
    const tape = tapeRef.current;
    const caret = caretRef.current;
    if (!tape || !caret || words.length === 0) return;

    const wordEl = tape.querySelector<HTMLElement>(`[data-word="${currentWordIndex}"]`);
    if (!wordEl) return;

    const firstWordEl = tape.querySelector<HTMLElement>('[data-word="0"]');
    const baseTop = firstWordEl ? firstWordEl.offsetTop : 0;

    let x = wordEl.offsetLeft;
    const y = wordEl.offsetTop;
    let charWidth = 14;
    const charHeight = wordEl.offsetHeight || 36;

    const charEl = wordEl.querySelector<HTMLElement>(`[data-char="${currentCharIndex}"]`);
    if (charEl) {
      x = wordEl.offsetLeft + charEl.offsetLeft;
      charWidth = charEl.offsetWidth || 14;
    } else {
      const prevCharEl = wordEl.querySelector<HTMLElement>(
        `[data-char="${Math.max(0, currentCharIndex - 1)}"]`
      );
      if (prevCharEl) {
        x = wordEl.offsetLeft + prevCharEl.offsetLeft + prevCharEl.offsetWidth;
        charWidth = prevCharEl.offsetWidth || 14;
      } else {
        x = wordEl.offsetLeft + wordEl.offsetWidth;
      }
    }

    if (caretStyle === "line") {
      caret.style.width = "2px";
      caret.style.height = `${Math.round(charHeight * 0.76)}px`;
      const yOffset = Math.round(charHeight * 0.13);
      caret.style.transform = `translate3d(${x - 1}px, ${y + yOffset}px, 0)`;
    } else if (caretStyle === "underline") {
      caret.style.width = `${Math.max(10, charWidth)}px`;
      caret.style.height = "2px";
      caret.style.transform = `translate3d(${x}px, ${y + charHeight - 3}px, 0)`;
    } else {
      caret.style.width = `${Math.max(10, charWidth)}px`;
      caret.style.height = `${Math.round(charHeight * 0.8)}px`;
      const yOffset = Math.round(charHeight * 0.11);
      caret.style.transform = `translate3d(${x}px, ${y + yOffset}px, 0)`;
    }

    // Row-locked 3-line tape scroll using exact browser-measured row offsetTop (zero cumulative drift)
    let exactRowStride = parseFloat(window.getComputedStyle(tape).lineHeight) || charHeight * 1.6;
    const wordNodes = tape.children;
    for (let i = 0; i < wordNodes.length; i++) {
      const node = wordNodes[i] as HTMLElement;
      if (node.dataset.word !== undefined && node.offsetTop > baseTop + 6) {
        exactRowStride = node.offsetTop - baseTop;
        break;
      }
    }

    const relativeTop = y - baseTop;
    if (relativeTop > exactRowStride * 1.4) {
      const targetOffset = Math.max(0, Math.round(relativeTop - exactRowStride));
      if (targetOffset !== tapeOffsetPx) {
        setTapeOffsetPx(targetOffset);
      }
    } else if (tapeOffsetPx !== 0) {
      setTapeOffsetPx(0);
    }
  }, [
    currentWordIndex,
    currentCharIndex,
    words,
    caretStyle,
    fontSize,
    typingFont,
    resizeTick,
    tapeOffsetPx,
  ]);

  // Mobile virtual keyboard fallback handler
  const handleMobileInput = (e: React.FormEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const val = input.value;
    if (!val) return;
    const lastChar = val.slice(-1);
    input.value = "";
    bumpCaretActivity();
    onKeyDown(lastChar, {});
  };

  return (
    <div
      className="relative w-full"
      onClick={() => {
        if (window.matchMedia("(pointer: coarse)").matches) {
          mobileInputRef.current?.focus();
        }
      }}
    >
      {/* Caps Lock Warning Indicator */}
      <div className="h-7 mb-2 flex items-center justify-center">
        {capsLock && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 border border-accent/50 bg-surface rounded-sm text-xs font-mono text-accent">
            <Lock className="w-3 h-3" />
            <span>Caps Lock active</span>
          </div>
        )}
      </div>

      {/* Hidden input strictly for touch/mobile virtual keyboard support */}
      <input
        ref={mobileInputRef}
        type="text"
        inputMode="text"
        aria-label="Typing stream input"
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        onInput={handleMobileInput}
        className="sr-only pointer-events-none"
        tabIndex={-1}
      />

      {/* 3-line Viewport */}
      <div
        ref={viewportRef}
        className="relative w-full overflow-hidden select-none cursor-text"
        style={{
          fontFamily: "var(--typing-font)",
          fontSize: "var(--typing-font-size)",
          lineHeight: 1.6,
          height: "calc(var(--typing-font-size) * 1.6 * 3)",
        }}
      >
        <div
          ref={tapeRef}
          className="relative flex flex-wrap content-start gap-x-[0.44em] transition-transform duration-150 ease-out will-change-transform"
          style={{
            transform: `translate3d(0, -${tapeOffsetPx}px, 0)`,
            lineHeight: 1.6,
          }}
        >
          {/* GPU-Composited Caret */}
          {!isFinished && (
            <div
              ref={caretRef}
              className={`typing-caret typing-caret-smooth absolute left-0 top-0 z-10 rounded-[1px] ${
                caretStyle === "block"
                  ? "bg-accent/25 border border-accent/70"
                  : "bg-accent"
              } ${isCaretIdle && !isActive ? "typing-caret-idle" : ""}`}
            />
          )}

          {words.map((word, wIdx) => (
            <WordNode
              key={word.id}
              word={word}
              wordIndex={wIdx}
              isCurrent={wIdx === currentWordIndex}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
