export const SERVICE_EMOJI: Record<string, string> = {
  youtube: "▶️",
  tiktok: "🎵",
  instagram: "📸",
  discord: "💬",
  twitch: "🟣",
  snapchat: "👻",
  reddit: "🤖",
  facebook: "📘",
  netflix: "🎬",
  roblox: "🧱",
  minecraft: "⛏️",
};

export const FALLBACK_SERVICE_EMOJI = "🌐";
export const FALLBACK_KID_EMOJI = "🧒";

export interface KidColors {
  color: string;
  accent: string;
}

export const KID_PALETTE: KidColors[] = [
  { color: "#FF6B6B", accent: "#FF8E53" },
  { color: "#4ECDC4", accent: "#45B7D1" },
  { color: "#A78BFA", accent: "#EC4899" },
  { color: "#F59E0B", accent: "#EF4444" },
  { color: "#34D399", accent: "#10B981" },
];

export function paletteFor(index: number): KidColors {
  return KID_PALETTE[index % KID_PALETTE.length];
}
