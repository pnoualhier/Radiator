# Design System — Radiation France (Radiator)

Système graphique centralisé conçu pour une lecture claire, rigoureuse et accessible au grand public comme aux spécialistes, en thème clair comme en thème sombre.

---

## 1. Principes visuels

1. **Identité éditoriale sobre et professionnelle** : évoquer la confiance institutionnelle, la transparence scientifique et la clarté SaaS moderne. Aucun effet "console militaire", aucune pastille décorative animée (`animate-pulse`), aucune décoration superflue.
2. **Double niveau de lecture systématique** :
   - **Niveau 1 (Grand public)** : réponse claire en français courant, statut explicite (icône + libellé), explication simple de la mesure et de ses limites.
   - **Niveau 2 (Scientifique)** : panneau ou accordéon dépliable (`ScientificDisclosure`) regroupant valeurs exactes, incertitudes, horodatages d'audit (`measured_at`, `source_timestamp`, `received_at`, `cached_at`), méthode, identifiants et export.
3. **Intégrité et non-déformation** : aucun état inconnu ne prend une couleur "normale", aucune donnée en cache/démo/périmée n'apparaît comme une mesure directe vérifiée.

---

## 2. Palette & Tokens CSS (`src/index.css`)

Le thème repose sur `@custom-variant dark (&:where(.dark, .dark *));` et des variables sémantiques dans `:root` (clair) et `.dark` (sombre), synchronisées via `ThemeContext` (`'light' | 'dark' | 'system'`).

### Tokens de marque et surfaces

| Token CSS | Clair (`:root`) | Sombre (`.dark`) | Usage |
|---|---|---|---|
| `--rf-app-bg` | `#F5F8FA` | `#101B29` | Fond principal de l'application |
| `--rf-app-surface` | `#FFFFFF` | `#192A3A` | Cartes, panneaux, modales |
| `--rf-app-surface-2` | `#EDF3F7` | `#213548` | Surfaces secondaires, champs, tableaux |
| `--rf-app-surface-elevated` | `#FFFFFF` | `#1E3144` | Menus déroulants, tooltips, popovers |
| `--rf-app-text` | `#193044` | `#F1F5F9` | Texte principal (contraste >= 11:1) |
| `--rf-app-text-secondary` | `#4E6275` | `#C7D3DF` | Texte courant secondaire (>= 5.5:1) |
| `--rf-app-muted` | `#627487` | `#B4C2D0` | Libellés tertiaires, métadonnées (>= 4.5:1) |
| `--rf-app-border` | `#D7E2EA` | `#2B4157` | Bordures subtiles (1px) |
| `--rf-app-border-strong` | `#B8CAD7` | `#3B5773` | Séparateurs actifs et focus |
| `--rf-brand-primary` | `#174A68` | `#4BA3D0` | Action / identité principale |
| `--rf-brand-secondary` | `#287CA5` | `#62B8E4` | Liens, séries secondaires |
| `--rf-brand-accent` | `#16A6A0` | `#2DD4BF` | Accent environnemental / actif |

> Note : la vitrine `/` (`.rf-landing` dans `src/pages/LandingPage.css`) conserve ses propres variables isolées afin de garantir zéro régression.

### Tokens d'état sémantiques (indépendants de la marque)

Chaque état doit toujours associer **icône + libellé textuel + couleur** :

| État | Clair (fond / bordure / texte) | Sombre (fond / bordure / texte) | Icône standard |
|---|---|---|---|
| `INFO` / Mesure récente vérifiée | `#ECFDF5` / `#A7F3D0` / `#065F46` | `rgba(16,185,129,.14)` / `rgba(52,211,153,.35)` / `#6EE7B7` | `CheckCircle2` |
| `VIGILANCE` / `STALE` (Donnée ancienne) | `#FFFBEB` / `#FDE68A` / `#92400E` | `rgba(245,158,11,.14)` / `rgba(251,191,36,.35)` / `#FCD34D` | `Clock` / `AlertTriangle` |
| `ALERT` / `ERROR` (Alerte / Anomalie) | `#FEF2F2` / `#FECACA` / `#991B1B` | `rgba(239,68,68,.15)` / `rgba(248,113,113,.38)` / `#FCA5A5` | `AlertOctagon` |
| `UNAVAILABLE` / `MISSING` (Indisponible) | `#F1F5F9` / `#CBD5E1` / `#475569` | `rgba(148,163,184,.12)` / `rgba(148,163,184,.28)` / `#CBD5E1` | `MinusCircle` |
| `UNVERIFIED` / `CACHED` (Hors ligne / Estimé) | `#EFF6FF` / `#BFDBFE` / `#1E40AF` | `rgba(59,130,246,.14)` / `rgba(96,165,250,.35)` / `#93C5FD` | `Database` / `Info` |
| `DEMO` (Données de démonstration) | `#F5F3FF` / `#DDD6FE` / `#5B21B6` | `rgba(139,92,246,.16)` / `rgba(167,139,250,.4)` / `#DDD6FE` | `FlaskConical` |

---

## 3. Typographie & Hiérarchie

Chargement via Google Fonts dans `index.html` avec fallback système immédiat :
- **Titres (`--font-display`)** : `'Manrope', system-ui, sans-serif` (poids 600–800, tracking `-0.02em`).
- **Corps (`--font-sans`)** : `'DM Sans', system-ui, -apple-system, sans-serif` (15–16px, line-height `1.55`).
- **Codes et données tabulaires (`--font-mono`)** : `'JetBrains Mono', ui-monospace, monospace` réservé aux identifiants de balises, codes API et unités techniques.
- **Chiffres tabulaires (`.tabular-data`)** : `font-variant-numeric: tabular-nums;` obligatoire sur toutes les mesures, écarts, coordonnées et colonnes de tableaux.

### Échelle typographique
- **Titre de page (`h1`)** : `1.5rem–1.875rem` (`24–30px`), `font-display font-bold`.
- **Titre de section (`h2`)** : `1.125rem–1.25rem` (`18–20px`), `font-display font-bold`.
- **Titre de carte (`h3`)** : `0.95rem–1.05rem` (`15–17px`), `font-display font-semibold`.
- **Corps lisible** : `0.9375rem` (`15px`) ou `0.875rem` (`14px`) pour les descriptions.
- **Libellé secondaire / méta** : `0.75rem–0.8125rem` (`12–13px`), sans abus de `uppercase`.
- **Valeur mesurée principale** : `1.875rem–2.75rem`, `font-display font-bold tabular-nums`.

---

## 4. Espacements, Rayons & Élévation

- **Conteneur principal** : `max-w-7xl mx-auto px-4 sm:px-6`.
- **Rayons** :
  - Cartes principales : `rounded-2xl` (`16px`)
  - Sous-panneaux, champs et boutons : `rounded-xl` (`12px`)
  - Badges sémantiques : `rounded-lg` (`8px`), maximum 2 badges par ligne sur une carte afin d'éviter l'accumulation visuelle.
- **Élévation** : bordure nette `1px solid var(--rf-app-border)` ; ombre douce en mode clair (`0 1px 3px rgba(16, 29, 43, 0.05)`) et sobriété sans halo néon en mode sombre.
- **Accessibilité** : zones cliquables >= `40px`, focus visible `outline: 2px solid var(--rf-brand-secondary)`, respect strict de `@media (prefers-reduced-motion: reduce)`.

---

## 5. Composants partagés (`src/components/ui/primitives.tsx`)

1. `Card` : conteneur unifié clair/sombre (`default`, `subtle`, `callout`).
2. `PageHeader` : fil contextuel, titre `h1`, description grand public et actions alignées.
3. `SectionHeader` : titre `h2`, sous-titre explicatif et action facultative.
4. `MetricCard` : KPI honnête avec valeur tabulaire, unité explicite, provenance et état (affiche `"Non déterminable"` si donnée absente).
5. `StatusPill` : badge accessible icône + texte (`success`, `warning`, `danger`, `info`, `demo`, `neutral`).
6. `ScientificDisclosure` : accordéon / panneau dépliable dédié au **Niveau 2 (Détails scientifiques et techniques)** pour garder le Niveau 1 épuré.
7. `StateNotice` : composants d'état cohérents pour chargement, liste vide et erreur réseau/serveur avec action de reprise.
8. `ThemeSwitcher` : sélecteur à 3 positions (**Clair** / **Sombre** / **Système**) accessible depuis le header et les paramètres système.

---

## 6. Graphiques & Cartographie

- **Recharts (`src/hooks/useChartTheme.ts`)** : fournit dynamiquement les couleurs de grille (`#DCE5EB` en clair / `#2B4157` en sombre), d'axes (`#4E6275` / `#B4C2D0`), de fond de tooltip (`#FFFFFF` / `#192A3A`) et de courbe (`#174A68` / `#38BDF8`, `#16A6A0` / `#2DD4BF`).
- **Leaflet (`src/index.css` & `RadiationMap.tsx`)** : fond `#E6EEF4` en thème clair avec tuiles neutres lisibles, fond `#0F1B29` en thème sombre avec tuiles atténuées sans perte de contraste des marqueurs. Popups entièrement thématisés selon `--rf-app-surface` et `--rf-app-text`.
