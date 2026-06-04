import { LitElement, html, css, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import {
  Hass,
  CardConfig,
  KidView,
  ServiceView,
  buildModel,
  nextServiceCall,
} from "./model";

const VERSION = "0.1.0";

export class AdguardParentalCard extends LitElement {
  @property({ attribute: false }) public hass?: Hass;
  @state() private config?: CardConfig;

  public setConfig(config: CardConfig): void {
    if (!config) throw new Error("Configuration invalide pour adguard-parental-card");
    this.config = config;
  }

  public getCardSize(): number {
    if (!this.hass || !this.config) return 3;
    return Math.max(1, buildModel(this.hass, this.config).kids.length) * 3;
  }

  private onServiceClick(svc: ServiceView): void {
    if (!this.hass || !svc.available) return;
    this.hass.callService("switch", nextServiceCall(svc.allowed), {
      entity_id: svc.entityId,
    });
  }

  protected render() {
    if (!this.hass || !this.config) return nothing;
    const model = buildModel(this.hass, this.config);
    if (!model.kids.length) {
      return html`<ha-card
        ><div class="empty">Aucun client AdGuard détecté</div></ha-card
      >`;
    }
    return html`
      <div class="wrap">
        ${model.title
          ? html`<h1 class="title">🛡️ ${model.title}</h1>`
          : nothing}
        <div class="grid">${model.kids.map((k) => this.renderKid(k))}</div>
      </div>
    `;
  }

  private renderKid(kid: KidView) {
    const bg = `linear-gradient(135deg, ${kid.color} 0%, ${kid.accent} 100%)`;
    return html`
      <div class="kid">
        <div class="header" style="background:${bg}">
          <div class="avatar">${kid.emoji}</div>
          <div class="meta">
            <div class="name">${kid.name}</div>
            <div class="count">${kid.allowedCount}/${kid.total} autorisés</div>
          </div>
        </div>
        <div class="services">
          ${kid.services.map((s) => this.renderService(kid, s))}
        </div>
      </div>
    `;
  }

  private renderService(kid: KidView, svc: ServiceView) {
    const on = svc.allowed && svc.available;
    const style = on
      ? `border-color:${kid.color};background:${kid.color}25;color:#fff;`
      : "";
    return html`
      <button
        class="svc ${on ? "allowed" : ""} ${svc.available ? "" : "unavailable"}"
        style=${style}
        ?disabled=${!svc.available}
        title=${svc.label}
        @click=${() => this.onServiceClick(svc)}
      >
        <span class="emoji">${svc.emoji}</span>
        <span class="label">${svc.label}</span>
      </button>
    `;
  }

  static styles = css`
    :host {
      font-family: "Nunito", system-ui, sans-serif;
    }
    .wrap {
      padding: 8px;
    }
    .title {
      margin: 4px 8px 16px;
      font-size: 22px;
      font-weight: 900;
      color: var(--primary-text-color, #fff);
      letter-spacing: -0.5px;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 16px;
    }
    .kid {
      border-radius: 24px;
      overflow: hidden;
      background: #1a1a2e;
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.3);
    }
    .header {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 20px 20px 18px;
    }
    .avatar {
      font-size: 32px;
      width: 56px;
      height: 56px;
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(10px);
    }
    .name {
      font-size: 20px;
      font-weight: 900;
      color: #fff;
      letter-spacing: -0.5px;
    }
    .count {
      font-size: 12px;
      font-weight: 700;
      color: rgba(255, 255, 255, 0.85);
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .services {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
      padding: 16px 20px 20px;
    }
    .svc {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      padding: 10px 4px;
      border-radius: 14px;
      border: 2px solid rgba(255, 255, 255, 0.08);
      background: rgba(255, 255, 255, 0.05);
      color: #555;
      font-family: inherit;
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .svc .emoji {
      font-size: 18px;
    }
    .svc .label {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 100%;
    }
    .svc.unavailable {
      opacity: 0.4;
      cursor: not-allowed;
    }
    .empty {
      padding: 24px;
      text-align: center;
      color: var(--secondary-text-color, #888);
      font-weight: 700;
    }
  `;
}

customElements.define("adguard-parental-card", AdguardParentalCard);

interface CustomCardEntry {
  type: string;
  name: string;
  description: string;
}
const w = window as unknown as { customCards?: CustomCardEntry[] };
w.customCards = w.customCards || [];
w.customCards.push({
  type: "adguard-parental-card",
  name: "AdGuard Parental Card",
  description: "Contrôle parental AdGuard par enfant",
});

console.info(
  `%c ADGUARD-PARENTAL-CARD %c ${VERSION} `,
  "background:#A78BFA;color:#fff;border-radius:4px 0 0 4px;padding:2px 4px",
  "background:#1a1a2e;color:#fff;border-radius:0 4px 4px 0;padding:2px 4px",
);
