# AdGuard Parental Card

Carte Lovelace de contrôle parental pour Home Assistant, à utiliser avec l'add-on
[`adguard-mqtt-bridge`](../adguard-mqtt-bridge/). Elle affiche, par enfant
(client AdGuard), une grille de services autorisables/blocables en un clic.

> **Sémantique** : un bouton coloré = service **autorisé**. Cliquer dessus bloque
> le service (le switch `svc_*` du bridge passe à `ON` = bloqué). L'inversion est
> gérée par la carte.

## Installation (manuelle)

1. `npm install && npm run build` (ou récupérer `dist/adguard-parental-card.js`).
2. Copier `dist/adguard-parental-card.js` dans `/config/www/` de Home Assistant.
3. Ajouter la ressource Lovelace (Paramètres → Tableaux de bord → ⋮ → Ressources) :
   - URL : `/local/adguard-parental-card.js`
   - Type : **Module JavaScript**
4. Ajouter la carte à un dashboard (voir config ci-dessous).

> **HACS** : ce dossier est structuré pour HACS (`hacs.json` présent). HACS
> n'installe que depuis GitHub ; pour une install HACS réelle, pousser le contenu
> de ce dossier comme racine d'un repo GitHub dédié.

## Configuration

```yaml
type: custom:adguard-parental-card
title: Contrôle parental          # optionnel
kids:                             # optionnel — sinon auto-découverte
  - slug: gabin                   # = slug présent dans switch.adguard_<slug>_filtering
    name: Gabin                   # optionnel (défaut : slug prettifié)
    emoji: "🎮"                   # optionnel
    color: "#FF6B6B"             # optionnel
    accent: "#FF8E53"            # optionnel
services:                         # optionnel — overrides visuels par service_id
  youtube: { label: YouTube, emoji: "▶️" }
```

Sans `kids`, la carte découvre automatiquement tous les enfants et leurs services
à partir des entités publiées par le bridge. Les labels sont dérivés du
`friendly_name` des entités ; les emojis d'une table de défauts.

## Développement

- `npm test` — tests unitaires (Vitest) de la logique (`src/model.ts`).
- `npm run watch` — rebuild du bundle en continu.
- `npm run build` — produit `dist/adguard-parental-card.js`.
