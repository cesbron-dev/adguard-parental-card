import { describe, it, expect } from "vitest";
import { resolveServiceLabel, resolveServiceEmoji } from "../src/model";

describe("resolveServiceLabel", () => {
  it("priorise l'override YAML", () => {
    expect(resolveServiceLabel("youtube", "Bloquer YouTube", { label: "YT" })).toBe("YT");
  });
  it("sinon dérive du friendly_name en retirant le préfixe Bloquer", () => {
    expect(resolveServiceLabel("youtube", "Bloquer YouTube", undefined)).toBe("YouTube");
    expect(resolveServiceLabel("disney_plus", "Bloquer Disney+", undefined)).toBe("Disney+");
  });
  it("sinon retombe sur le slug prettifié", () => {
    expect(resolveServiceLabel("disney_plus", undefined, undefined)).toBe("Disney Plus");
    expect(resolveServiceLabel("youtube", "", undefined)).toBe("Youtube");
  });
});

describe("resolveServiceEmoji", () => {
  it("priorise l'override YAML", () => {
    expect(resolveServiceEmoji("youtube", { emoji: "🍿" })).toBe("🍿");
  });
  it("sinon utilise la table de défauts", () => {
    expect(resolveServiceEmoji("youtube", undefined)).toBe("▶️");
  });
  it("sinon retombe sur l'emoji générique", () => {
    expect(resolveServiceEmoji("unknown_svc", undefined)).toBe("🌐");
  });
});
