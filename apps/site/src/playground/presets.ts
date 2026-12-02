import type { TokenValues } from "./tokens";

export type PresetName = "Neutral" | "Midnight" | "Paper" | "Scrawl";

export const presets: Record<PresetName, TokenValues> = {
  Neutral: {},
  Midnight: {
    "--parrot-text": "#e6e9f2",
    "--parrot-text-muted": "#98a0b8",
    "--parrot-surface": "#12141f",
    "--parrot-surface-raised": "#1b1e2e",
    "--parrot-border": "#2c3048",
    "--parrot-accent": "#7c8cff",
    "--parrot-accent-text": "#0b0d18",
    "--parrot-own-bubble": "#2b3366",
    "--parrot-other-bubble": "#1f2336",
    "--parrot-radius": "12px",
    "--parrot-focus-ring": "#a5b0ff",
  },
  Paper: {
    "--parrot-font": "Georgia, 'Times New Roman', serif",
    "--parrot-text": "#2b2620",
    "--parrot-text-muted": "#74695a",
    "--parrot-surface": "#faf6ee",
    "--parrot-surface-raised": "#fffdf8",
    "--parrot-border": "#e3d9c6",
    "--parrot-accent": "#8a5a2b",
    "--parrot-accent-text": "#fffdf8",
    "--parrot-own-bubble": "#efe2c8",
    "--parrot-other-bubble": "#f3ecdc",
    "--parrot-radius": "4px",
  },
  // Scrawl's palette (apps/web/src/app/globals.css): paper, ink, muted, line,
  // brand, desk, card; Figtree; radius 0; hard shadow.
  Scrawl: {
    "--parrot-font": '"Figtree", system-ui, sans-serif',
    "--parrot-text": "#33200f",
    "--parrot-text-muted": "#5a4733",
    "--parrot-surface": "#fffdf6",
    "--parrot-surface-raised": "#ffffff",
    "--parrot-border": "#e2d7ba",
    "--parrot-accent": "#3d2fc4",
    "--parrot-accent-text": "#ffffff",
    "--parrot-own-bubble": "#e9dfc6",
    "--parrot-other-bubble": "#ffffff",
    "--parrot-radius": "0",
    "--parrot-shadow": "5px 5px 0 rgb(51 32 15 / 0.28)",
    "--parrot-focus-ring": "#3d2fc4",
    "--parrot-danger": "#d63c17",
  },
};
