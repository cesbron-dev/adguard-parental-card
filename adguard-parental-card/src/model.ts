import {
  SERVICE_EMOJI,
  FALLBACK_SERVICE_EMOJI,
  FALLBACK_KID_EMOJI,
  paletteFor,
} from "./defaults";

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown> & { friendly_name?: string };
}

export interface Hass {
  states: Record<string, HassEntity>;
  callService(
    domain: string,
    service: string,
    data: Record<string, unknown>,
  ): Promise<unknown>;
}

export interface ServiceOverride {
  label?: string;
  emoji?: string;
}

export interface KidConfig {
  slug: string;
  name?: string;
  emoji?: string;
  color?: string;
  accent?: string;
}

export interface CardConfig {
  type: string;
  title?: string;
  kids?: KidConfig[];
  services?: Record<string, ServiceOverride>;
}

export interface ServiceView {
  id: string;
  entityId: string;
  label: string;
  emoji: string;
  allowed: boolean;
  available: boolean;
}

export interface KidView {
  slug: string;
  name: string;
  emoji: string;
  color: string;
  accent: string;
  services: ServiceView[];
  allowedCount: number;
  total: number;
}

export interface CardModel {
  title?: string;
  kids: KidView[];
}

const ENTITY_PREFIX = "switch.adguard_";
const FILTERING_RE = /^switch\.adguard_(.+)_filtering$/;

export function parseFilteringSlug(entityId: string): string | null {
  const m = FILTERING_RE.exec(entityId);
  return m ? m[1] : null;
}

export function discoverSlugs(states: Record<string, HassEntity>): string[] {
  const slugs: string[] = [];
  for (const id of Object.keys(states)) {
    const slug = parseFilteringSlug(id);
    if (slug && !slugs.includes(slug)) slugs.push(slug);
  }
  return slugs;
}

export function serviceEntitiesFor(
  states: Record<string, HassEntity>,
  slug: string,
): Map<string, string> {
  const prefix = `${ENTITY_PREFIX}${slug}_svc_`;
  const out = new Map<string, string>();
  for (const id of Object.keys(states)) {
    if (id.startsWith(prefix)) {
      const serviceId = id.slice(prefix.length);
      if (serviceId) out.set(serviceId, id);
    }
  }
  return out;
}

export function prettify(slug: string): string {
  return slug
    .split("_")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function resolveServiceLabel(
  id: string,
  friendlyName: string | undefined,
  override: ServiceOverride | undefined,
): string {
  if (override?.label) return override.label;
  if (friendlyName) {
    const stripped = friendlyName.replace(/^Bloquer\s+/i, "").trim();
    if (stripped) return stripped;
  }
  return prettify(id);
}

export function resolveServiceEmoji(
  id: string,
  override: ServiceOverride | undefined,
): string {
  if (override?.emoji) return override.emoji;
  return SERVICE_EMOJI[id] ?? FALLBACK_SERVICE_EMOJI;
}

export function serviceAllowed(state: string): boolean {
  return state === "off";
}

export function serviceAvailable(state: string): boolean {
  return state === "on" || state === "off";
}

// allowed=true → service actuellement autorisé ; cliquer le bloque (turn_on).
// allowed=false → service bloqué ; cliquer l'autorise (turn_off).
export function nextServiceCall(allowed: boolean): "turn_on" | "turn_off" {
  return allowed ? "turn_on" : "turn_off";
}

export function buildModel(hass: Hass, config: CardConfig): CardModel {
  const states = hass.states;
  const discovered = discoverSlugs(states);

  const overridesBySlug = new Map<string, KidConfig>();
  let orderedSlugs: string[];
  if (config.kids && config.kids.length) {
    for (const k of config.kids) overridesBySlug.set(k.slug, k);
    orderedSlugs = config.kids.map((k) => k.slug).filter((s) => discovered.includes(s));
  } else {
    orderedSlugs = discovered;
  }

  const kids: KidView[] = orderedSlugs.map((slug, index) => {
    const kidCfg = overridesBySlug.get(slug);
    const pal = paletteFor(index);
    const serviceEntities = serviceEntitiesFor(states, slug);

    const services: ServiceView[] = [];
    for (const [id, entityId] of serviceEntities) {
      const e = states[entityId];
      const override = config.services?.[id];
      const state = e?.state ?? "unavailable";
      services.push({
        id,
        entityId,
        label: resolveServiceLabel(id, e?.attributes?.friendly_name, override),
        emoji: resolveServiceEmoji(id, override),
        allowed: serviceAllowed(state),
        available: serviceAvailable(state),
      });
    }
    services.sort((a, b) => a.label.localeCompare(b.label, "fr"));

    return {
      slug,
      name: kidCfg?.name ?? prettify(slug),
      emoji: kidCfg?.emoji ?? FALLBACK_KID_EMOJI,
      color: kidCfg?.color ?? pal.color,
      accent: kidCfg?.accent ?? pal.accent,
      services,
      allowedCount: services.filter((s) => s.allowed).length,
      total: services.length,
    };
  });

  return { title: config.title, kids };
}
