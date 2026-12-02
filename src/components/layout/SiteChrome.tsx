import { Link, useLocation } from "react-router-dom";
import { Command, SlidersHorizontal, SunMedium, Moon, BarChart2, User, Keyboard as KeyboardIcon } from "lucide-react";
import { EDITORIAL_THEMES, useThemeContext } from "@/contexts/ThemeContext";
import { useAuth } from "@/hooks/useAuth";

export function BrandWordmark() {
  return (
    <span className="inline-flex items-baseline select-none">
      <span className="font-editorial italic font-normal text-[1.32rem] tracking-[-0.01em] text-ink">
        type
      </span>
      <span className="font-display font-semibold text-[1.15rem] tracking-[-0.028em] text-accent">
        .
      </span>
      <span className="font-display font-semibold text-[1.15rem] tracking-[-0.028em] text-ink">
        tmtr
      </span>
    </span>
  );
}

interface SiteHeaderProps {
  focusHidden?: boolean;
  onOpenCommandPalette?: () => void;
  onOpenSettings?: () => void;
}

export function SiteHeader({
  focusHidden = false,
  onOpenCommandPalette,
  onOpenSettings,
}: SiteHeaderProps) {
  const location = useLocation();
  const { theme, toggleCarbonPaper } = useThemeContext();
  const { user } = useAuth();

  const currentThemeMeta = EDITORIAL_THEMES.find((t) => t.id === theme);
  const isLight = currentThemeMeta?.isLight ?? false;

  const navItemClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-display font-medium rounded-sm border transition-colors ${
      active
        ? "bg-surface text-ink border-line-strong"
        : "text-muted border-transparent hover:text-ink hover:bg-surface hover:border-line"
    }`;

  return (
    <header
      className={`w-full max-w-5xl mx-auto flex items-center justify-between py-6 px-4 sm:px-6 transition-opacity duration-200 ${
        focusHidden ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Left: Brand Wordmark + Primary Routes */}
      <div className="flex items-center gap-6">
        <Link
          to="/"
          className="hover:opacity-85 transition-opacity focus:outline-none"
          aria-label="type.tmtr home"
        >
          <BrandWordmark />
        </Link>

        <nav className="hidden sm:flex items-center gap-1" aria-label="Primary">
          <Link to="/" className={navItemClass(location.pathname === "/")}>
            <KeyboardIcon className="w-3.5 h-3.5" />
            <span>typing</span>
          </Link>
          <Link to="/user" className={navItemClass(location.pathname === "/user")}>
            <BarChart2 className="w-3.5 h-3.5" />
            <span>records</span>
          </Link>
        </nav>
      </div>

      {/* Right: Utility Controls */}
      <div className="flex items-center gap-1.5">
        {onOpenCommandPalette && (
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="btn-tactile btn-ghost-editorial px-2.5 py-1.5 text-xs"
            title="Open command bar (Ctrl+K)"
          >
            <Command className="w-3.5 h-3.5" />
            <span className="hidden md:inline font-mono text-[11px]">ctrl+k</span>
          </button>
        )}

        {onOpenSettings && (
          <button
            type="button"
            onClick={onOpenSettings}
            className="btn-tactile btn-ghost-editorial p-1.5"
            aria-label="Open settings"
            title="Instrument settings"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={toggleCarbonPaper}
          className="btn-tactile btn-ghost-editorial p-1.5"
          aria-label="Toggle theme (Ctrl+Alt+T)"
          title="Switch Carbon and Paper palette (Ctrl+Alt+T)"
        >
          {isLight ? <Moon className="w-3.5 h-3.5" /> : <SunMedium className="w-3.5 h-3.5" />}
        </button>

        <Link
          to="/user"
          className={navItemClass(location.pathname === "/user" || location.pathname === "/login")}
          title={user ? `Signed in as ${user.displayName || user.email}` : "View local records or sign in"}
        >
          <User className="w-3.5 h-3.5" />
          <span className="max-w-[110px] truncate">
            {user ? user.displayName?.split(" ")[0]?.toLowerCase() || "account" : "profile"}
          </span>
        </Link>
      </div>
    </header>
  );
}

interface SiteFooterProps {
  focusHidden?: boolean;
  quickRestartLabel?: string;
}

export function SiteFooter({
  focusHidden = false,
  quickRestartLabel = "tab + enter",
}: SiteFooterProps) {
  const { theme } = useThemeContext();

  return (
    <footer
      className={`w-full max-w-5xl mx-auto py-5 px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] font-mono text-faint transition-opacity duration-200 ${
        focusHidden ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Keyboard Shortcut Legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5">
        <span className="inline-flex items-center gap-1.5">
          <kbd className="px-1.5 py-0.5 bg-surface border border-line rounded-sm text-muted">
            {quickRestartLabel}
          </kbd>
          <span>restart</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <kbd className="px-1.5 py-0.5 bg-surface border border-line rounded-sm text-muted">
            ctrl + k
          </kbd>
          <span>commands</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <kbd className="px-1.5 py-0.5 bg-surface border border-line rounded-sm text-muted">
            ctrl + alt + t
          </kbd>
          <span>palette</span>
        </span>
      </div>

      {/* Right Metadata & Source */}
      <div className="flex items-center gap-4">
        <span className="text-muted">{theme}</span>
        <span className="text-line-strong">/</span>
        <a
          href="https://github.com/tamatar-23/type_tmtr"
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted hover:text-ink transition-colors"
        >
          github source
        </a>
      </div>
    </footer>
  );
}
