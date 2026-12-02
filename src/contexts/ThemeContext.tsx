import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CaretStyle, FontSize, QuickRestartKey, SoundMode, TypingFont } from "@/types/typing";

export type EditorialTheme = "carbon" | "paper" | "espresso" | "moss" | "linen";

export interface ThemeMeta {
  id: EditorialTheme;
  label: string;
  description: string;
  bg: string;
  ink: string;
  accent: string;
  isLight: boolean;
}

export const EDITORIAL_THEMES: ThemeMeta[] = [
  {
    id: "carbon",
    label: "Matte Carbon",
    description: "Warm chalk over deep matte carbon",
    bg: "#0b0c0e",
    ink: "#efece6",
    accent: "#c87d55",
    isLight: false,
  },
  {
    id: "paper",
    label: "Editorial Paper",
    description: "Warm stone paper with carbon ink",
    bg: "#f6f5f1",
    ink: "#141413",
    accent: "#9e542e",
    isLight: true,
  },
  {
    id: "espresso",
    label: "Roasted Espresso",
    description: "Roasted umber and raw sienna",
    bg: "#12100e",
    ink: "#ede6dc",
    accent: "#c98458",
    isLight: false,
  },
  {
    id: "moss",
    label: "Forest Moss",
    description: "Mineral slate and botanical sage",
    bg: "#0d100e",
    ink: "#e8ece8",
    accent: "#7ea185",
    isLight: false,
  },
  {
    id: "linen",
    label: "Archival Linen",
    description: "Warm sand stone and iron gall ink",
    bg: "#ebe6dc",
    ink: "#1b1916",
    accent: "#944d2b",
    isLight: true,
  },
];

export const FONT_SIZE_OPTIONS: { id: FontSize; label: string; px: number }[] = [
  { id: "tall", label: "tall", px: 20 },
  { id: "grande", label: "grande", px: 30 },
  { id: "venti", label: "venti", px: 40 },
  { id: "trenta", label: "trenta", px: 48 },
];

const FONT_SIZE_MAP: Record<FontSize, string> = {
  tall: "20px",
  grande: "30px",
  venti: "40px",
  trenta: "48px",
};

const FONT_FAMILY_MAP: Record<TypingFont, string> = {
  display: "var(--font-display)",
  mono: "var(--font-mono)",
  sans: "var(--font-sans)",
};

interface PreferencesState {
  theme: EditorialTheme;
  typingFont: TypingFont;
  fontSize: FontSize;
  caretStyle: CaretStyle;
  soundMode: SoundMode;
  quickRestart: QuickRestartKey;
  showKeymap: boolean;
}

interface ThemeContextType extends PreferencesState {
  setTheme: (theme: EditorialTheme) => void;
  toggleCarbonPaper: () => void;
  setTypingFont: (font: TypingFont) => void;
  setFontSize: (size: FontSize) => void;
  setCaretStyle: (caret: CaretStyle) => void;
  setSoundMode: (sound: SoundMode) => void;
  setQuickRestart: (mode: QuickRestartKey) => void;
  setShowKeymap: (show: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const VALID_THEMES: EditorialTheme[] = ["carbon", "paper", "espresso", "moss", "linen"];

function readInitialTheme(): EditorialTheme {
  try {
    const raw = localStorage.getItem("typetmtr-theme") as EditorialTheme | null;
    if (raw && VALID_THEMES.includes(raw)) return raw;
  } catch {}
  return "carbon";
}

function readStored<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const raw = localStorage.getItem(key) as T | null;
    if (raw && allowed.includes(raw)) return raw;
  } catch {}
  return fallback;
}

export function ThemeContextProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<EditorialTheme>(readInitialTheme);
  // Default stream typeface: Satoshi ("display")
  const [typingFont, setTypingFontState] = useState<TypingFont>(() =>
    readStored("typetmtr-typing-font-v2", ["display", "mono", "sans"] as const, "display")
  );
  // Default Starbucks size: Grande (30px)
  const [fontSize, setFontSizeState] = useState<FontSize>(() =>
    readStored("typetmtr-size-v2", ["tall", "grande", "venti", "trenta"] as const, "grande")
  );
  const [caretStyle, setCaretStyleState] = useState<CaretStyle>(() =>
    readStored("typetmtr-caret", ["line", "block", "underline"] as const, "line")
  );
  const [soundMode, setSoundModeState] = useState<SoundMode>(() =>
    readStored("typetmtr-sound-v2", ["off", "thocky", "creamy", "clicky"] as const, "off")
  );
  const [quickRestart, setQuickRestartState] = useState<QuickRestartKey>(() =>
    readStored("typetmtr-quick-restart", ["tab-enter", "tab"] as const, "tab-enter")
  );
  const [showKeymap, setShowKeymapState] = useState<boolean>(() => {
    try {
      return localStorage.getItem("typetmtr-keymap") === "true";
    } catch {
      return false;
    }
  });

  const setTheme = useCallback((next: EditorialTheme) => {
    setThemeState(next);
    try {
      localStorage.setItem("typetmtr-theme", next);
    } catch {}
  }, []);

  const toggleCarbonPaper = useCallback(() => {
    setThemeState((prev) => {
      const currentMeta = EDITORIAL_THEMES.find((t) => t.id === prev);
      const next: EditorialTheme = currentMeta?.isLight ? "carbon" : "paper";
      try {
        localStorage.setItem("typetmtr-theme", next);
      } catch {}
      return next;
    });
  }, []);

  const setTypingFont = useCallback((next: TypingFont) => {
    setTypingFontState(next);
    try {
      localStorage.setItem("typetmtr-typing-font-v2", next);
    } catch {}
  }, []);

  const setFontSize = useCallback((next: FontSize) => {
    setFontSizeState(next);
    try {
      localStorage.setItem("typetmtr-size-v2", next);
    } catch {}
  }, []);

  const setCaretStyle = useCallback((next: CaretStyle) => {
    setCaretStyleState(next);
    try {
      localStorage.setItem("typetmtr-caret", next);
    } catch {}
  }, []);

  const setSoundMode = useCallback((next: SoundMode) => {
    setSoundModeState(next);
    try {
      localStorage.setItem("typetmtr-sound-v2", next);
    } catch {}
  }, []);

  const setQuickRestart = useCallback((next: QuickRestartKey) => {
    setQuickRestartState(next);
    try {
      localStorage.setItem("typetmtr-quick-restart", next);
    } catch {}
  }, []);

  const setShowKeymap = useCallback((next: boolean) => {
    setShowKeymapState(next);
    try {
      localStorage.setItem("typetmtr-keymap", String(next));
    } catch {}
  }, []);

  // Sync DOM attributes & CSS variables
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    root.style.setProperty("--typing-font-size", FONT_SIZE_MAP[fontSize]);
    root.style.setProperty("--typing-font", FONT_FAMILY_MAP[typingFont]);
  }, [theme, fontSize, typingFont]);

  // Capture-phase Ctrl+Alt+T listener per camelCase design specification
  useEffect(() => {
    const handleGlobalCaptureKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.altKey && (e.key === "t" || e.key === "T" || e.code === "KeyT")) {
        e.preventDefault();
        e.stopPropagation();
        toggleCarbonPaper();
      }
    };
    window.addEventListener("keydown", handleGlobalCaptureKeyDown, true);
    return () => window.removeEventListener("keydown", handleGlobalCaptureKeyDown, true);
  }, [toggleCarbonPaper]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        typingFont,
        fontSize,
        caretStyle,
        soundMode,
        quickRestart,
        showKeymap,
        setTheme,
        toggleCarbonPaper,
        setTypingFont,
        setFontSize,
        setCaretStyle,
        setSoundMode,
        setQuickRestart,
        setShowKeymap,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeContext() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useThemeContext must be used within ThemeContextProvider");
  }
  return context;
}
