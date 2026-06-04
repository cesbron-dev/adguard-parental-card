import { describe, it, expect } from "vitest";
import { serviceAllowed, serviceAvailable, nextServiceCall } from "../src/model";

describe("service state (ON=bloqué ⇄ allumé=autorisé)", () => {
  it("allowed: switch off = autorisé", () => {
    expect(serviceAllowed("off")).toBe(true);
    expect(serviceAllowed("on")).toBe(false);
    expect(serviceAllowed("unavailable")).toBe(false);
  });

  it("available: seul on/off est disponible", () => {
    expect(serviceAvailable("on")).toBe(true);
    expect(serviceAvailable("off")).toBe(true);
    expect(serviceAvailable("unavailable")).toBe(false);
    expect(serviceAvailable("unknown")).toBe(false);
  });

  it("nextServiceCall: cliquer un service autorisé le bloque (turn_on)", () => {
    expect(nextServiceCall(true)).toBe("turn_on");
    expect(nextServiceCall(false)).toBe("turn_off");
  });
});
