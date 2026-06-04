import { describe, it, expect } from "vitest";
import { buildModel, Hass, HassEntity } from "../src/model";

function ent(id: string, state: string, friendly?: string): HassEntity {
  return { entity_id: id, state, attributes: friendly ? { friendly_name: friendly } : {} };
}

function makeHass(states: Record<string, HassEntity>): Hass {
  return { states, callService: async () => undefined };
}

const baseStates = {
  "switch.adguard_gabin_filtering": ent("switch.adguard_gabin_filtering", "on"),
  "switch.adguard_gabin_svc_youtube": ent("switch.adguard_gabin_svc_youtube", "off", "Bloquer YouTube"),
  "switch.adguard_gabin_svc_tiktok": ent("switch.adguard_gabin_svc_tiktok", "on", "Bloquer TikTok"),
  "switch.adguard_leo_filtering": ent("switch.adguard_leo_filtering", "on"),
  "switch.adguard_leo_svc_youtube": ent("switch.adguard_leo_svc_youtube", "off", "Bloquer YouTube"),
};

describe("buildModel", () => {
  it("auto-découvre les enfants et services, trie par label, compte les autorisés", () => {
    const model = buildModel(makeHass(baseStates), { type: "custom:adguard-parental-card" });
    expect(model.kids.map((k) => k.slug)).toEqual(["gabin", "leo"]);
    const gabin = model.kids[0];
    expect(gabin.name).toBe("Gabin");
    expect(gabin.services.map((s) => s.label)).toEqual(["TikTok", "YouTube"]);
    const yt = gabin.services.find((s) => s.id === "youtube")!;
    expect(yt.allowed).toBe(true);
    expect(yt.emoji).toBe("▶️");
    expect(gabin.allowedCount).toBe(1);
    expect(gabin.total).toBe(2);
  });

  it("respecte l'ordre et les overrides de config.kids, ignore les slugs inconnus", () => {
    const model = buildModel(makeHass(baseStates), {
      type: "custom:adguard-parental-card",
      title: "CP",
      kids: [
        { slug: "leo", name: "Léo", emoji: "⚽", color: "#111", accent: "#222" },
        { slug: "gabin" },
        { slug: "inconnu" },
      ],
    });
    expect(model.title).toBe("CP");
    expect(model.kids.map((k) => k.slug)).toEqual(["leo", "gabin"]);
    expect(model.kids[0].name).toBe("Léo");
    expect(model.kids[0].emoji).toBe("⚽");
    expect(model.kids[0].color).toBe("#111");
  });

  it("applique les overrides de services", () => {
    const model = buildModel(makeHass(baseStates), {
      type: "custom:adguard-parental-card",
      services: { youtube: { label: "YT", emoji: "🍿" } },
    });
    const yt = model.kids[0].services.find((s) => s.id === "youtube")!;
    expect(yt.label).toBe("YT");
    expect(yt.emoji).toBe("🍿");
  });

  it("retourne une liste vide quand aucune entité ne matche", () => {
    const model = buildModel(makeHass({ "light.k": ent("light.k", "on") }), {
      type: "custom:adguard-parental-card",
    });
    expect(model.kids).toEqual([]);
  });
});
