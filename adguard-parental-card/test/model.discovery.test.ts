import { describe, it, expect } from "vitest";
import {
  parseFilteringSlug,
  discoverSlugs,
  serviceEntitiesFor,
  prettify,
  HassEntity,
} from "../src/model";

function entity(id: string, state = "off"): HassEntity {
  return { entity_id: id, state, attributes: {} };
}

describe("entity discovery", () => {
  it("extrait le slug d'une entité filtering", () => {
    expect(parseFilteringSlug("switch.adguard_gabin_filtering")).toBe("gabin");
    expect(parseFilteringSlug("switch.adguard_salle_de_jeux_filtering")).toBe("salle_de_jeux");
    expect(parseFilteringSlug("switch.adguard_gabin_svc_youtube")).toBeNull();
    expect(parseFilteringSlug("light.kitchen")).toBeNull();
  });

  it("découvre les slugs uniques depuis les entités filtering", () => {
    const states = {
      "switch.adguard_gabin_filtering": entity("switch.adguard_gabin_filtering"),
      "switch.adguard_leo_filtering": entity("switch.adguard_leo_filtering"),
      "switch.adguard_gabin_svc_youtube": entity("switch.adguard_gabin_svc_youtube"),
      "light.kitchen": entity("light.kitchen"),
    };
    expect(discoverSlugs(states)).toEqual(["gabin", "leo"]);
  });

  it("liste les entités de service d'un enfant avec leur id", () => {
    const states = {
      "switch.adguard_gabin_svc_youtube": entity("switch.adguard_gabin_svc_youtube"),
      "switch.adguard_gabin_svc_disney_plus": entity("switch.adguard_gabin_svc_disney_plus"),
      "switch.adguard_leo_svc_tiktok": entity("switch.adguard_leo_svc_tiktok"),
    };
    const map = serviceEntitiesFor(states, "gabin");
    expect(map.get("youtube")).toBe("switch.adguard_gabin_svc_youtube");
    expect(map.get("disney_plus")).toBe("switch.adguard_gabin_svc_disney_plus");
    expect(map.has("tiktok")).toBe(false);
  });

  it("prettify transforme un slug en nom lisible", () => {
    expect(prettify("gabin")).toBe("Gabin");
    expect(prettify("salle_de_jeux")).toBe("Salle De Jeux");
  });
});
