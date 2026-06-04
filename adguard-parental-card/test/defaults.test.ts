import { describe, it, expect } from "vitest";
import { SERVICE_EMOJI, KID_PALETTE, paletteFor } from "../src/defaults";

describe("defaults", () => {
  it("expose un emoji pour les services connus", () => {
    expect(SERVICE_EMOJI.youtube).toBe("▶️");
    expect(SERVICE_EMOJI.tiktok).toBe("🎵");
  });

  it("paletteFor boucle sur la palette par index", () => {
    expect(paletteFor(0)).toEqual(KID_PALETTE[0]);
    expect(paletteFor(KID_PALETTE.length)).toEqual(KID_PALETTE[0]);
    expect(paletteFor(KID_PALETTE.length + 1)).toEqual(KID_PALETTE[1]);
  });
});
