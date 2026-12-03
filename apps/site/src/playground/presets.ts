import type { TokenValues } from "./tokens";

export type PresetName = "Neutral" | "Midnight" | "Paper";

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
};
