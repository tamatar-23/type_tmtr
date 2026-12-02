# type.tmtr

A minimalist, zero-latency typing instrument engineered with editorial typography and sub-millisecond input physics.

## Design & Engineering Architecture

- **Zero-Lag Ref-Backed Engine (`useTypingTest.ts`)**: Keystroke mutations execute against a mutable engine reference using `performance.now()` high-resolution clocks. Word nodes are isolated via reference-equal `React.memo` boundaries so each keystroke reconciles at most the active word rather than the full lexicon buffer.
- **GPU-Composited Caret & Row-Locked Stream (`TypingArea.tsx`)**: Caret geometry (`line`, `block`, `underline`) and 3-line tape scrolling operate inside a single GPU-composited coordinate layer (`translate3d`) measured via `useLayoutEffect` DOM offsets, eliminating viewport reflow and cumulative line-height drift.
- **Authentic Monkeytype Mechanics & Telemetry**:
  - Word-validated Net WPM, Raw WPM, and per-second burst tracking.
  - Keystroke-level accuracy (backspaced errors remain accounted for in keystroke precision).
  - True statistical consistency computed from the coefficient of variation (`1 - stdDev / mean`) of per-second velocity samples.
  - Guarded empty-word spacebar behavior, error-gated previous-word backspacing, infinite Time-mode lexicon replenishment, and interactive per-word post-test cadence inspection.
- **Zero-Asset WebAudio Synthesis (`sound.ts`)**: Optional tactile switch and mechanical typewriter acoustics synthesized in real time via Web Audio API bandpass noise impulses and triangle housing resonance (zero network audio decode latency).
- **Local-First + Cloud Sync (`storage.ts` & `firestore.ts`)**: Every completed test persists immediately to `localStorage` so guest sessions, personal-best matrices (`15/30/60/120s` and `10/25/50/100w`), and JSON exports work offline without login walls, merging automatically with Firebase Auth and Firestore upon sign-in.
- **camelCase Editorial Design System**:
  - Surfaces separated strictly via `1px` hairlines (`--line`) and subtle luminance steps (`Matte Carbon` `#0b0c0e` and `Warm Editorial Paper` `#f6f5f1`, plus `Roasted Espresso`, `Forest Moss`, and `Archival Linen`).
  - Typographic hierarchy pairing `Satoshi`, `Instrument Serif` Italic, `Inter`, and `JetBrains Mono`.
  - Capture-phase `Ctrl + Alt + T` instant palette switching and `Ctrl + K` keyboard-first command bar.

## Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
