import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  EDITORIAL_THEMES,
  FONT_SIZE_OPTIONS,
  useThemeContext,
} from "@/contexts/ThemeContext";
import { TestSettings } from "@/types/typing";
import { playKeySound } from "@/utils/sound";
import { Search, Check } from "lucide-react";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  settings: TestSettings;
  onSettingsChange: (next: TestSettings) => void;
  onRestartTest?: () => void;
}

interface CommandItem {
  id: string;
  group: string;
  label: string;
  hint?: string;
  isActive?: boolean;
  action: () => void;
}

export function CommandPalette({
  isOpen,
  onClose,
  settings,
  onSettingsChange,
  onRestartTest,
}: CommandPaletteProps) {
  const navigate = useNavigate();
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

  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setQuery("");
    setSelectedIndex(0);
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 10);

    const onWindowKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };

    window.addEventListener("keydown", onWindowKeyDown, true);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onWindowKeyDown, true);
    };
  }, [isOpen, onClose]);

  const commands = useMemo<CommandItem[]>(() => {
    const items: CommandItem[] = [];

    if (onRestartTest) {
      items.push({
        id: "action-restart",
        group: "Actions",
        label: "Start fresh typing test",
        hint: "tab + enter",
        action: () => {
          onRestartTest();
          onClose();
        },
      });
    }

    // Modes & durations
    for (const d of [15, 30, 60, 120]) {
      items.push({
        id: `mode-time-${d}`,
        group: "Mode",
        label: `Set mode: Time ${d} seconds`,
        isActive: settings.mode === "time" && settings.duration === d,
        action: () => {
          onSettingsChange({ ...settings, mode: "time", duration: d });
          onClose();
        },
      });
    }
    for (const w of [10, 25, 50, 100]) {
      items.push({
        id: `mode-words-${w}`,
        group: "Mode",
        label: `Set mode: Words ${w} count`,
        isActive: settings.mode === "words" && settings.duration === w,
        action: () => {
          onSettingsChange({ ...settings, mode: "words", duration: w });
          onClose();
        },
      });
    }

    // Wordbank & Modifiers
    items.push(
      {
        id: "wb-200",
        group: "Lexicon",
        label: "Use lexicon: English 200",
        isActive: settings.wordbank === "english-200",
        action: () => {
          onSettingsChange({ ...settings, wordbank: "english-200" });
          onClose();
        },
      },
      {
        id: "wb-1k",
        group: "Lexicon",
        label: "Use lexicon: English 1k",
        isActive: settings.wordbank === "english-1k",
        action: () => {
          onSettingsChange({ ...settings, wordbank: "english-1k" });
          onClose();
        },
      },
      {
        id: "mod-punct",
        group: "Modifiers",
        label: `${settings.punctuation ? "Disable" : "Enable"} punctuation`,
        isActive: settings.punctuation,
        action: () => {
          onSettingsChange({ ...settings, punctuation: !settings.punctuation });
          onClose();
        },
      },
      {
        id: "mod-num",
        group: "Modifiers",
        label: `${settings.numbers ? "Disable" : "Enable"} numbers`,
        isActive: settings.numbers,
        action: () => {
          onSettingsChange({ ...settings, numbers: !settings.numbers });
          onClose();
        },
      },
      {
        id: "mod-stop-error",
        group: "Behavior",
        label: `${settings.stopOnError ? "Disable" : "Enable"} stop on error`,
        isActive: settings.stopOnError,
        action: () => {
          onSettingsChange({ ...settings, stopOnError: !settings.stopOnError });
          onClose();
        },
      }
    );

    // Themes
    for (const t of EDITORIAL_THEMES) {
      items.push({
        id: `theme-${t.id}`,
        group: "Palette",
        label: `Switch palette: ${t.label}`,
        hint: t.description,
        isActive: theme === t.id,
        action: () => {
          setTheme(t.id);
          onClose();
        },
      });
    }

    // Typography (Satoshi default first)
    items.push(
      {
        id: "font-display",
        group: "Typography",
        label: "Set stream font: Satoshi (Default)",
        isActive: typingFont === "display",
        action: () => {
          setTypingFont("display");
          onClose();
        },
      },
      {
        id: "font-mono",
        group: "Typography",
        label: "Set stream font: JetBrains Mono",
        isActive: typingFont === "mono",
        action: () => {
          setTypingFont("mono");
          onClose();
        },
      },
      {
        id: "font-sans",
        group: "Typography",
        label: "Set stream font: Inter Sans",
        isActive: typingFont === "sans",
        action: () => {
          setTypingFont("sans");
          onClose();
        },
      }
    );

    // Starbucks Sizes
    for (const sz of FONT_SIZE_OPTIONS) {
      const cap = sz.label.charAt(0).toUpperCase() + sz.label.slice(1);
      items.push({
        id: `size-${sz.id}`,
        group: "Size",
        label: `Set size: ${cap} (${sz.px}px)`,
        isActive: fontSize === sz.id,
        action: () => {
          setFontSize(sz.id);
          onClose();
        },
      });
    }

    for (const c of ["line", "block", "underline"] as const) {
      items.push({
        id: `caret-${c}`,
        group: "Caret",
        label: `Set caret style: ${c}`,
        isActive: caretStyle === c,
        action: () => {
          setCaretStyle(c);
          onClose();
        },
      });
    }

    // Mechanical Keyboard Acoustics
    for (const s of [
      { id: "off", label: "Off (Silent)" },
      { id: "thocky", label: "Thocky Mechanical Switch" },
      { id: "creamy", label: "Creamy Linear Switch" },
      { id: "clicky", label: "Clicky Mechanical Switch" },
    ] as const) {
      items.push({
        id: `sound-${s.id}`,
        group: "Acoustics",
        label: `Set acoustic synth: ${s.label}`,
        isActive: soundMode === s.id,
        action: () => {
          setSoundMode(s.id);
          if (s.id !== "off") {
            playKeySound(s.id, "char", "f");
          }
          onClose();
        },
      });
    }

    items.push(
      {
        id: "restart-shortcut-tab-enter",
        group: "Shortcuts",
        label: "Quick restart key: Tab + Enter (Monkeytype standard)",
        isActive: quickRestart === "tab-enter",
        action: () => {
          setQuickRestart("tab-enter");
          onClose();
        },
      },
      {
        id: "restart-shortcut-tab",
        group: "Shortcuts",
        label: "Quick restart key: Single Tab",
        isActive: quickRestart === "tab",
        action: () => {
          setQuickRestart("tab");
          onClose();
        },
      },
      {
        id: "toggle-keymap",
        group: "Canvas",
        label: `${showKeymap ? "Hide" : "Show"} visual keymap below stream`,
        isActive: showKeymap,
        action: () => {
          setShowKeymap(!showKeymap);
          onClose();
        },
      },
      {
        id: "nav-typing",
        group: "Navigation",
        label: "Open typing canvas",
        hint: "/",
        action: () => {
          navigate("/");
          onClose();
        },
      },
      {
        id: "nav-profile",
        group: "Navigation",
        label: "Open telemetry and personal records",
        hint: "/user",
        action: () => {
          navigate("/user");
          onClose();
        },
      },
      {
        id: "nav-login",
        group: "Navigation",
        label: "Open cloud sync sign-in",
        hint: "/login",
        action: () => {
          navigate("/login");
          onClose();
        },
      }
    );

    return items;
  }, [
    caretStyle,
    fontSize,
    navigate,
    onClose,
    onRestartTest,
    onSettingsChange,
    quickRestart,
    setCaretStyle,
    setFontSize,
    setQuickRestart,
    setShowKeymap,
    setSoundMode,
    setTheme,
    setTypingFont,
    settings,
    showKeymap,
    soundMode,
    theme,
    typingFont,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        (c.hint && c.hint.toLowerCase().includes(q))
    );
  }, [commands, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `[data-cmd-index="${selectedIndex}"]`
    );
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filtered.length > 0) {
        setSelectedIndex((prev) => (prev + 1) % filtered.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filtered.length > 0) {
        setSelectedIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filtered[selectedIndex];
      if (target) target.action();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4 bg-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command bar"
    >
      <div
        className="w-full max-w-xl bg-surface border border-line-strong rounded-md overflow-hidden animate-view-enter"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-line bg-bg/50">
          <Search className="w-4 h-4 text-muted shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command, palette, mode, size, or switch..."
            className="w-full bg-transparent text-sm font-sans text-ink placeholder:text-faint focus:outline-none"
          />
          <kbd className="px-1.5 py-0.5 text-[10px] font-mono text-muted border border-line rounded-sm shrink-0">
            esc
          </kbd>
        </div>

        {/* Command List */}
        <div ref={listRef} className="max-h-80 overflow-y-auto divide-y divide-line">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs font-mono text-muted">
              No matching commands found.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const selected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-cmd-index={idx}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={item.action}
                  className={`w-full flex items-center justify-between gap-4 px-4 py-2.5 text-left transition-colors ${
                    selected ? "bg-surface-2 text-ink" : "text-muted hover:text-ink"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-faint w-20 shrink-0">
                      {item.group}
                    </span>
                    <span className="text-sm font-display truncate text-ink">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.hint && (
                      <span className="text-xs font-mono text-faint hidden sm:inline">
                        {item.hint}
                      </span>
                    )}
                    {item.isActive && <Check className="w-3.5 h-3.5 text-accent" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Legend */}
        <div className="px-4 py-2 border-t border-line bg-bg/40 flex items-center justify-between text-[11px] font-mono text-faint">
          <span>navigate with up/down arrows</span>
          <span>enter to apply</span>
        </div>
      </div>
    </div>
  );
}
