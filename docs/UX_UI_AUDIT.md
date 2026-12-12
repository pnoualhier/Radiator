# Audit UX/UI complet — Radiator (Radiation France)

Date de l'audit : 2026-12-12  
Périmètre : ensemble du frontend React/Vite (`/src/`), point d'entrée `index.html`, styles globaux `src/index.css`, thème, pages, composants, modales, routes et contrats API consommés.

---

## 1. Inventaire complet des modules, routes et composants

### Routes & Paramètres URL à préserver intégralement
- `/` -> `LandingPage` (`src/pages/LandingPage.tsx`, CSS isolé `.rf-landing` dans `src/pages/LandingPage.css`).
- `/app` et `/app?tab=<tab>` -> `App` (`src/App.tsx`).
- Onglets valides (`NavTab`) :
  - `home` : Accueil / Tableau de bord
  - `map` : Carte interactive (Leaflet + clustering + zones géo)
  - `stations` : Liste des stations + filtres + favoris
  - `compare` : Comparaison multi-stations
  - `timeline` : Chronologie & événements
  - `health` : Santé & fiabilité des réseaux
  - `types` : Types de mesures et grandeurs
  - `alerts` : Registre et connecteur d'alertes officielles
  - `sources` : Sources et licences
  - `info` : Méthodologie & guide pédagogique (`MethodologyPage`)
- Vue détail station : sélection par état (`selectedStationId`) affichant `StationDetailPage` sans perte de retour ni de comparaison.

### Pages (`src/pages/`)
| Fichier | Statut | Rôle |
|---|---|---|
| `LandingPage.tsx` | Conservé intact | Vitrine publique `/` avec identité `.rf-landing` |
| `HomePage.tsx` | À refondre | Tableau de bord synthétique à 2 niveaux + synthèse 3 questions |
| `MapPage.tsx` | À refondre | Carte interactive, légende lisible, sélection et filtres repliables |
| `StationsListPage.tsx` | À refondre | Recherche, filtres principaux + avancés repliables, cartes stations |
| `StationDetailPage.tsx` | À refondre + fix crash | Fiche mesure transparente à 2 niveaux, jauge, graphique, export, historique |
| `CompareStationsPage.tsx` | À refondre | Comparateur multi-stations par unité comparable + notice de non-alerte |
| `AlertsPage.tsx` | À refondre | Registre officiel d'alertes, distinction statuts et avertissement de couverture |
| `TimelinePage.tsx` | À refondre | Chronologie verticale moderne, distinction scénarios d'archive vs temps réel |
| `NetworkHealthPage.tsx` | À refondre | Fiabilité réelle des connecteurs, suppression des compteurs figés |
| `MeasurementTypesPage.tsx` | À refondre | Grandeurs, unités et seuils pédagogiques à 2 niveaux |
| `SourcesPage.tsx` | À refondre | Provenance, licences, réseaux actifs vs catalogues |
| `MethodologyPage.tsx` | À refondre | Guide pédagogique grand public + détails métrologiques |
| `InfoPage.tsx` | Orphelin non importé | Doublon historique remplacé par `MethodologyPage.tsx` (à documenter, ne pas casser) |

### Composants (`src/components/`)
- **Navigation & shell** : `Header.tsx`, `Navigation.tsx`, `HamburgerMenu.tsx`, `ErrorBoundary.tsx`, `OfflineIndicator.tsx`, `PWAInstallButton.tsx`.
- **Visualisations & cartes** : `RadiationMap.tsx`, `RadiationChart.tsx`, `Last24hRadiationChart.tsx`, `RadiationGauge.tsx`, `NationalDistributionCard.tsx`.
- **Fiches & panneaux métier** : `TransparentMeasurementSheet.tsx`, `WhyThisValuePanel.tsx`, `ReliabilityDashboardCard.tsx`, `ObservationModeSelector.tsx`, `MultiEnvironmentTree.tsx`, `OperaAirPanel.tsx`, `HydrotelerayPanel.tsx`, `FavoriteStationsSection.tsx`.
- **Badges & aide** : `QualityBadge.tsx`, `DataNatureBadge.tsx`, `HelpTooltip.tsx`.
- **Modales** : `SystemSettingsModal.tsx`, `OfflineCenterModal.tsx`, `SearchModal.tsx`, `ExportDataModal.tsx`, `SyncAdminModal.tsx`, `LegalDisclaimerModal.tsx`, `ContextualTour.tsx`.
- **Doublon inutilisé** : `OfflineExperienceModal.tsx` (supplanté par `OfflineCenterModal.tsx`).

### Appels API et persistance consommés (`src/services/api.ts`, `src/offline/db.ts`)
- `/api/v1/stations` (avec paramètres `demo`, `source`, `measurement_type`, `observation_mode`, `radionuclide`, `region`, `department`, `bbox`, `lat`, `lon`, `radius`, `official`, `limit`)
- `/api/v1/stations/:id`, `/api/v1/stations/:id/measurements`, `/api/v1/stations/:id/statistics`, `/api/v1/stations/compare`
- `/api/v1/favorites/latest`, `/api/v1/measurement-types`
- `/api/v1/opera-air/radionuclides`, `/api/v1/opera-air/summary`
- `/api/v1/hydroteleray/summary`, `/api/v1/hydroteleray/basins`
- `/api/v1/sources`, `/api/v1/alerts`, `/api/v1/alerts/sync`, `/api/v1/alerts/connector-status`
- `/api/v1/health`, `/api/v1/health/sources`, `/api/v1/health/summary`, `/api/v1/health/integration-tests`
- `/api/v1/admin/sync/:source`
- Cache hors ligne IndexedDB via Dexie (`src/offline/db.ts`) avec conservation explicite des horodatages (`data_timestamp`, `source_timestamp`, `server_timestamp`, `cache_timestamp`).

---

## 2. Défauts critiques identifiés

### A. Bug bloquant à l'exécution
1. **Crash sur `StationDetailPage`** : `src/components/TransparentMeasurementSheet.tsx:116` passe `validationStatus={validationStatus}` à `<DataNatureBadge />`, alors que `validationStatus` n'est pas déclaré dans le composant -> `ReferenceError: validationStatus is not defined` dès l'ouverture d'une station.

### B. Défauts critiques du thème clair et de la lisibilité
1. **Absence de variante `@custom-variant dark` et surcharge CSS fragile** : `src/index.css` repose sur ~295 lignes de règles `html.light ... !important` qui contournent Tailwind au lieu d'utiliser des tokens sémantiques.
2. **Flash sombre et styles figés** : `index.html` impose `style="background-color: #020617; color: #f8fafc;"` sur `<html>`, `<body>` et le loader initial. `src/main.tsx` et `src/components/ErrorBoundary.tsx` codent également `#020617` en dur.
3. **Absence du choix Système** : `ThemeContext` ne gère que `'dark' | 'light'` (défaut `'dark'`), sans mode `'system'` (`prefers-color-scheme`).
4. **Graphiques Recharts non thématisés** : `RadiationChart.tsx`, `Last24hRadiationChart.tsx`, `CompareStationsPage.tsx` et `TimelinePage.tsx` utilisent en dur `#1e293b`, `#94a3b8` et des tooltips `#0f172a` qui détonnent en mode clair.
5. **Carte Leaflet et modales** : contrôles flottants et infobulles souvent figés en `bg-slate-900/90` ou `text-slate-200`, contrastes insuffisants sur les textes secondaires en clair.
6. **`src/utils/quality.ts`** : retourne des classes sombres figées (`bg-emerald-950/80 text-emerald-300`, `bg-slate-900/80 text-slate-300`), incompatibles avec un thème clair natif.

### C. Défauts d'honnêteté de l'information & valeurs codées en dur
1. **`HomePage.tsx`** : valeurs de repli figées `0 / 6` (l.371), `99%` (l.361, 379), `'10:42'` (l.102) au lieu d'utiliser `/api/v1/health/summary` et un état explicite `"Non déterminable"` si indisponible.
2. **`NetworkHealthPage.tsx`** : nombreux fallbacks figés (`457`, `453`, `99%`, `'10:42:17'`, `'0 / 6'`, `'10:42'`, `"2 flux en direct • 4 réseaux institutionnels répertoriés"`, `"Consulter les 457 balises"`).
3. **`ReliabilityDashboardCard.tsx`, `OfflineCenterModal.tsx`, `HamburgerMenu.tsx`** : fallbacks `457`, `453`, `12480`, `'10:42'`, `'3 h 12'`, `'99,1%'` donnant l'illusion d'un volume réel lorsqu'aucune donnée n'est chargée.
4. **`MapPage.tsx`** : le bandeau de zone active affiche `"Mesures en direct"` sans vérifier `data_nature`.
5. **`CompareStationsPage.tsx`** : tableau et graphique supposent `"nSv/h"` et affichent `"Valide"` en dur quel que soit l'état ou l'unité réelle.
6. **`HydrotelerayPanel.tsx` & `OperaAirPanel.tsx`** : affichent des mentions statiques positives (`"100% CONFORME AUX NORMES D'EAU POTABLE"`, `"AUCUNE ANOMALIE DÉTECTÉE"`) et des chiffres de repli statiques avant ou hors validation en direct.

### D. Défauts UX, hiérarchie et pédagogie
1. **Esthétique de console technique** : abondance de `font-mono uppercase`, titres façon commentaires `//`, icônes/pastilles emoji (`🟢`, `🟣`, `🧪`), animations `animate-pulse` / `animate-ping` sur des éléments statiques, et empilement de pilules bordées.
2. **Surcharge cognitive sur les écrans principaux** : densité élevée d'informations techniques simultanées sans séparation claire entre lecture grand public (Niveau 1) et détails métrologiques (Niveau 2).
3. **Acronymes et unités non contextualisés** : `ASNR`, `IRSN`, `LD`, `nSv/h`, `µSv/h`, `Bq/m³`, `µBq/m³`, `Bq/L` manquent souvent d'explication immédiate au premier contact.
