// Configuration video-studio de Radiator (Radiation France).
// Doc : https://github.com/nouhailler/video-studio#readme
//
// video-studio est un outil global de la machine : il n'est pas une dépendance de
// l'application et n'est jamais ajouté au package.json.
import { defineVideoConfig } from '@nouhailler/video-studio'
import presentation from './scenarios/presentation-fr'
import tutoriel from './scenarios/tutoriel-fr'

// L'application lit ses données sur /api/v1 (serveur Express). La capture sert le build
// statique : toutes les réponses viennent du jeu de démonstration de l'application
// (stations marquées « Démo · Simulation »), figé dans fixtures/network. Jamais de données réelles.
const json = (id: string, match: RegExp, file: string, note?: string) => ({
  id, match, file, contentType: 'application/json', nature: 'simulé' as const, ...(note ? { note } : {}),
})

const STATION_IDS = [1, 7, 8, 11] // Paris, Limoges, Brest, Lyon (favoris et comparaison par défaut)

const fixtures = [
  // Du plus général au plus précis : la dernière route enregistrée est prioritaire.
  json('stations', /\/api\/v1\/stations(\?|$)/, 'stations.json', 'Jeu de démonstration de l’application (55 stations simulées)'),
  json('compare-7j', /\/api\/v1\/stations\/compare\?/, 'compare-1-7-8-11.json'),
  json('compare-24h', /\/api\/v1\/stations\/compare\?.*hours=24(&|$)/, 'compare-1-7-8-11-h24.json'),
  ...STATION_IDS.flatMap((id) => [
    json(`station-${id}`, new RegExp(`/api/v1/stations/${id}(\\?|$)`), `station-${id}.json`),
    json(`station-${id}-mesures`, new RegExp(`/api/v1/stations/${id}/measurements`), `meas-${id}.json`),
    json(`station-${id}-stats-7j`, new RegExp(`/api/v1/stations/${id}/statistics`), `stats-${id}-h168.json`),
    json(`station-${id}-stats-24h`, new RegExp(`/api/v1/stations/${id}/statistics\\?hours=24(&|$)`), `stats-${id}-h24.json`),
    json(`station-${id}-stats-30j`, new RegExp(`/api/v1/stations/${id}/statistics\\?hours=720(&|$)`), `stats-${id}-h720.json`),
  ]),
  json('favoris', /\/api\/v1\/favorites\/latest/, 'favorites-1-7-8.json'),
  json('alertes', /\/api\/v1\/alerts(\?|$)/, 'alerts.json'),
  json('alertes-actives', /\/api\/v1\/alerts\?status=ACTIVE/, 'alerts-active.json'),
  json('alertes-connecteur', /\/api\/v1\/alerts\/connector-status/, 'alerts-connector-status.json'),
  json('sante', /\/api\/v1\/health(\?|$)/, 'health.json', 'État réseau simulé pour la démonstration'),
  json('sante-sources', /\/api\/v1\/health\/sources/, 'health-sources.json', 'État réseau simulé pour la démonstration'),
  json('sante-synthese', /\/api\/v1\/health\/summary/, 'health-summary.json', 'État réseau simulé pour la démonstration'),
  json('sante-tests', /\/api\/v1\/health\/integration-tests/, 'health-integration-tests.json', 'État réseau simulé pour la démonstration'),
  json('sources', /\/api\/v1\/sources(\?|$)/, 'sources.json'),
  json('types-mesure', /\/api\/v1\/measurement-types/, 'measurement-types.json'),
  json('opera-radionucleides', /\/api\/v1\/opera-air\/radionuclides/, 'opera-air-radionuclides.json'),
  json('opera-synthese', /\/api\/v1\/opera-air\/summary/, 'opera-air-summary.json'),
  json('hydro-synthese', /\/api\/v1\/hydroteleray\/summary/, 'hydroteleray-summary.json'),
  json('hydro-bassins', /\/api\/v1\/hydroteleray\/basins/, 'hydroteleray-basins.json'),
  json('mesures-recentes', /\/api\/v1\/measurements\/latest/, 'measurements-latest.json'),
  json('teleray-rapport', /\/api\/v1\/teleray\/validation-report/, 'teleray-validation-report.json'),
]

export default defineVideoConfig({
  name: 'Radiator',
  app: {
    build: 'npm run build',
    staticDir: 'dist',
  },
  // Moteur injecté : les étapes ciblent des attributs data-demo-id posés dans l'app.
  // L'application est servie sous /app (la racine est la page vitrine).
  driver: { type: 'runtime', url: '/app', targetAttribute: 'data-demo-id', loadingSelector: '.rf-boot-loader' },
  layout: 'phone',
  scenarios: [presentation, tutoriel],
  validation: {
    sourceDirs: ['src'],
    // Identifiants construits dans le JSX (onglets, cartes, filtres…).
    extraTargets: [
      'nav-home', 'nav-map', 'nav-stations', 'nav-compare', 'nav-timeline', 'nav-health', 'nav-types', 'nav-alerts', 'nav-sources', 'nav-info',
      'milieu-AMBIENT_GAMMA', 'milieu-ATMOSPHERIC_AEROSOLS', 'milieu-WATER_RADIOACTIVITY', 'milieu-CITIZEN_DATA',
      'station-1', 'station-7', 'station-8', 'recherche-station-1', 'recherche-station-7',
      'chrono-evenement-evt-2026-01-tempete-bretagne',
      'comparer-periode-24', 'comparer-periode-48', 'comparer-periode-168', 'comparer-periode-720',
      'alertes-filtre-ALL', 'alertes-filtre-ACTIVE', 'alertes-filtre-RESOLVED',
      'chrono-filtre-ALL', 'chrono-filtre-OFFICIAL', 'chrono-filtre-ENVIRONMENTAL', 'chrono-filtre-SPIKES',
      'theme-light', 'theme-dark', 'theme-system',
    ],
  },
  theme: {
    brand: 'Radiator',
    logo: '../public/pwa-512x512.png',
    // Pas d'adresse du site dans la vidéo (le nom de domaine peut changer).
    colors: { accent: '#fbbf24', accentLight: '#fcd34d', accentDark: '#d97706', accentInk: '#1a1405' },
    labels: { chapter: 'Chapitre', tutorial: 'Tutoriel', intro: 'Introduction', outro: 'Conclusion' },
  },
  // Avertissement légal et visite guidée déjà passés ; thème clair. Aucune donnée personnelle.
  preseed: () => ({
    radiation_france_disclaimer_accepted: 'true',
    radiation_france_tour_completed: 'true',
    radiation_france_theme: 'light',
  }),
  network: { fixtures },
  pronunciations: {
    fr: [
      [/nSv\/h/g, 'nanosieverts par heure'],
      [/µSv\/h/g, 'microsieverts par heure'],
      [/Bq\/m³/g, 'becquerels par mètre cube'],
      [/Bq\/L/g, 'becquerels par litre'],
      [/\bPWA\b/g, 'P W A'],
      [/\bIDW\b/g, 'I D W'],
      [/\bASNR\b/g, 'A S N R'],
      [/\bIRSN\b/g, 'I R S N'],
      [/\bINES\b/g, 'inès'],
      [/\bCSV\b/g, 'C S V'],
      [/\bJSON\b/g, 'jason'],
      [/FR-Alert/g, 'F R alerte'],
    ],
  },
})
