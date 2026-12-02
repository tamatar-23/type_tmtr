import { useEffect, useRef } from "react";

const KEY_ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m"],
] as const;

/**
 * Zero-rerender tactile keymap: manipulates data-active directly on DOM nodes
 * so active typing causes 0 React reconciliations.
 */
export function Keyboard() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const setKeyActive = (rawKey: string, active: boolean) => {
      const container = containerRef.current;
      if (!container) return;
      const normalized = rawKey === " " ? "space" : rawKey.toLowerCase();
      const el = container.querySelector<HTMLElement>(`[data-key="${CSS.escape(normalized)}"]`);
      if (el) {
        if (active) {
          el.setAttribute("data-pressed", "true");
        } else {
          el.removeAttribute("data-pressed");
        }
      }
    };

    const onDown = (e: KeyboardEvent) => setKeyActive(e.key, true);
    const onUp = (e: KeyboardEvent) => setKeyActive(e.key, false);
    const onBlur = () => {
      const container = containerRef.current;
      if (!container) return;
      container
        .querySelectorAll<HTMLElement>("[data-pressed]")
        .forEach((el) => el.removeAttribute("data-pressed"));
    };

    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  const keyClass =
    "h-8 flex items-center justify-center rounded-sm border border-line bg-surface font-mono text-xs text-muted transition-colors duration-75 data-[pressed=true]:bg-ink data-[pressed=true]:text-bg data-[pressed=true]:border-ink";

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="w-full max-w-lg mx-auto pt-4 select-none pointer-events-none opacity-65"
    >
      <div className="flex flex-col gap-1.5 items-center">
        {KEY_ROWS.map((row, idx) => (
          <div
            key={idx}
            className="flex gap-1.5 justify-center"
            style={{ paddingLeft: idx === 1 ? "12px" : idx === 2 ? "28px" : "0px" }}
          >
            {row.map((key) => (
              <div key={key} data-key={key} className={`w-8 ${keyClass}`}>
                {key}
              </div>
            ))}
          </div>
        ))}
        <div className="flex justify-center pt-0.5">
          <div data-key="space" className={`w-48 ${keyClass}`} />
        </div>
      </div>
    </div>
  );
}
