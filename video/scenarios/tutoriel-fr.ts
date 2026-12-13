// Tutoriel complet de Radiator (application Radiation France), en français.
// Chaque `narrate` est à la fois affiché et parlé. Cibles : attributs data-demo-id posés dans src/.
// Données : jeu de démonstration de l'application (fixtures réseau), jamais de mesures réelles.
// Aucune adresse de site ni de dépôt n'apparaît dans la vidéo.
import { defineScenario, type RuntimeStep } from '@nouhailler/video-studio'

export default defineScenario<RuntimeStep>({
  id: 'tutoriel-fr',
  video: {
    title: 'Radiator : le tutoriel complet',
    description: 'Lire une mesure de radioactivité ambiante, explorer la carte, comparer des territoires et vérifier les sources avec Radiator.',
    language: 'fr',
    voiceEnabled: true,
    resolution: { width: 1920, height: 1080 },
    fps: 30,
    clock: '2026-12-12T21:05:00+01:00',
    location: { city: 'Paris', lat: 48.8566, lng: 2.3522 },
    intro: {
      eyebrow: 'Tutoriel',
      title: 'Radiator',
      tagline: 'Comprendre la surveillance radiologique en France',
      narration:
        'Bienvenue dans ce tutoriel consacré à Radiator, l’application Radiation France de suivi de la radioactivité ambiante. Vous allez apprendre à lire une mesure, à explorer la carte, à comparer des territoires, et à vérifier d’où viennent les données.',
    },
    outro: {
      title: 'Radiator, l’essentiel',
      bullets: [
        'Lire une mesure et sa fraîcheur',
        'Filtrer la carte par milieu',
        'Comparer des stations de même grandeur',
        'Vérifier sources, alertes et fiabilité',
        'Consulter hors ligne et installer l’app',
      ],
      narration:
        'Pour résumer : vérifiez toujours la nature et la fraîcheur d’une mesure, filtrez la carte par milieu, comparez des stations de même grandeur, et gardez en tête qu’en cas d’alerte, seuls les canaux officiels font foi. Merci d’avoir suivi ce tutoriel.',
    },
    firstChapter: 'L’accueil',
  },
  scenario: {
    name: 'tutoriel-fr',
    label: 'Tutoriel complet',
    steps: [
      // ── 1. L'accueil ──────────────────────────────────────────────────────
      {
        type: 'highlight', target: 'accueil-bandeau-demo',
        narrate: 'Ce bandeau le signale clairement : ce tutoriel utilise le jeu de démonstration de l’application. Les valeurs sont simulées, aucune n’est une mesure officielle.',
        video: { transition: 'fade' },
      },
      {
        type: 'highlight', target: 'accueil-synthese',
        narrate: 'La synthèse générale distingue les stations répertoriées, celles qui transmettent une mesure récente, les sources actives et l’heure de la dernière synchronisation.',
      },
      {
        type: 'highlight', target: 'accueil-situation',
        narrate: 'Comprendre la situation résume trois repères en langage clair : le niveau observé, les alertes officielles et la fraîcheur des données. Faute de mesure réelle vérifiée, l’application préfère dire « non déterminable » plutôt que de conclure trop vite.',
        video: { readingPause: 800 },
      },

      // ── 2. Votre station et vos favoris ───────────────────────────────────
      {
        type: 'highlight', target: 'accueil-station-proche',
        narrate: 'Grâce à votre position, Radiator affiche la station de référence la plus proche. Ici, Paris-Montsouris : 85,7 nanosieverts par heure, une mesure valide relevée il y a huit minutes.',
        video: { chapter: 'Votre station et vos favoris', transition: 'fade', zoom: 1.15 },
      },
      {
        type: 'highlight', target: 'accueil-favoris',
        narrate: 'Plus bas, vos stations suivies : Paris, Limoges et Brest. Chaque carte montre le dernier relevé, la moyenne sur 24 heures et l’âge de la donnée.',
      },
      {
        type: 'click', target: 'favoris-actualiser',
        narrate: 'Le bouton Actualiser rafraîchit vos favoris en priorité, sans recharger tout le réseau.',
        video: { zoom: 1.3 },
      },

      // ── 3. La carte interactive ───────────────────────────────────────────
      {
        type: 'navigate', target: 'nav-map',
        narrate: 'Ouvrons la carte depuis la barre de navigation, en bas de l’écran.',
        video: { chapter: 'La carte interactive', transition: 'fade' },
      },
      {
        type: 'highlight', target: 'carte-milieux',
        narrate: 'D’abord, choisissez ce que vous voulez observer. Chaque milieu a son réseau et son unité : rayonnement ambiant, particules dans l’air, eaux des fleuves ou mesures citoyennes.',
      },
      {
        type: 'click', target: 'milieu-WATER_RADIOACTIVITY',
        narrate: 'Sélectionnons les eaux des fleuves, surveillées en becquerels par litre.',
      },
      {
        type: 'highlight', target: 'carte-leaflet',
        narrate: 'La carte ne garde que les douze stations fluviales. On évite ainsi de mélanger des unités qui ne se comparent pas.',
      },
      {
        type: 'click', target: 'milieu-tous',
        narrate: 'Revenons à tous les milieux.',
      },
      {
        type: 'click', target: 'carte-idw-comprendre',
        narrate: 'La coloration continue de la carte est une estimation. Le bouton Comprendre explique pourquoi.',
        video: { zoom: 1.3 },
      },
      {
        type: 'highlight', target: 'carte-idw-modale',
        narrate: 'C’est une interpolation calculée à partir des balises voisines. Seules les stations ponctuelles sont de vraies mesures physiques.',
        video: { readingPause: 600 },
      },
      {
        type: 'click', target: 'carte-idw-ok',
        narrate: 'Compris : refermons cette explication.',
      },

      // ── 4. Trouver une station ────────────────────────────────────────────
      {
        type: 'navigate', target: 'nav-stations',
        narrate: 'L’onglet Stations rassemble les 55 balises du répertoire, officielles et citoyennes.',
        video: { chapter: 'Trouver une station', transition: 'fade' },
      },
      {
        type: 'highlight', target: 'stations-tri',
        narrate: 'Vous pouvez les trier par nom, ou par valeur décroissante.',
        video: { zoom: 1.25 },
      },
      {
        type: 'click', target: 'stations-favoris',
        narrate: 'Le filtre Favoris ne garde que vos trois stations suivies.',
        video: { zoom: 1.25 },
      },
      {
        type: 'highlight', target: 'station-8',
        narrate: 'Chaque fiche affiche la source, le badge Démo, la valeur et sa fraîcheur. Ici, Brest est signalée comme mesure ancienne : son dernier relevé date de cinq heures.',
      },
      {
        type: 'click', target: 'header-recherche',
        narrate: 'Pour aller plus vite, utilisez la recherche, en haut de l’écran.',
        video: { zoom: 1.3 },
      },
      {
        type: 'type', target: 'recherche-champ', text: 'Paris',
        narrate: 'Tapez une commune, un département ou une région : les zones et les stations correspondantes apparaissent aussitôt.',
      },
      {
        type: 'navigate', target: 'recherche-station-1',
        narrate: 'Ouvrons la station Paris-Montsouris.',
      },

      // ── 5. Lire une fiche station ─────────────────────────────────────────
      {
        type: 'highlight', target: 'fiche-valeur',
        narrate: 'La fiche commence par la valeur : 85,7 nanosieverts par heure. La jauge la situe entre plaine et granite, et un encadré rappelle qu’il s’agit d’une donnée d’essai.',
        video: { chapter: 'Lire une fiche station', transition: 'fade' },
      },
      {
        type: 'highlight', target: 'fiche-tracabilite',
        narrate: 'La fiche de traçabilité détaille la source productrice, le type de mesure, l’unité, l’heure de mesure du capteur, l’heure de récupération par le serveur, et le statut du cache local.',
        video: { readingPause: 900 },
      },
      {
        type: 'highlight', target: 'fiche-pourquoi',
        narrate: '« Pourquoi cette valeur ? » décompose les influences naturelles : le sol, le rayonnement cosmique, la météo et l’incertitude du capteur.',
      },
      {
        type: 'highlight', target: 'fiche-24h',
        narrate: 'Le graphique des dernières 24 heures montre l’évolution, avec le minimum, la moyenne et le maximum.',
      },
      {
        type: 'click', target: 'fiche-export',
        narrate: 'Besoin des données brutes ? Exportez l’historique.',
        video: { zoom: 1.3 },
      },
      {
        type: 'highlight', target: 'export-modale',
        narrate: 'Choisissez la période, puis le format CSV ou JSON. Les métadonnées de provenance sont incluses dans le fichier.',
      },
      {
        type: 'click', target: 'export-fermer',
        narrate: 'Fermons cette fenêtre.',
      },

      // ── 6. Comparer les territoires ───────────────────────────────────────
      {
        type: 'navigate', target: 'fiche-comparer',
        narrate: 'Le bouton Comparer ouvre le comparateur avec cette station.',
        video: { chapter: 'Comparer les territoires', transition: 'fade' },
      },
      {
        type: 'highlight', target: 'comparer-stations',
        narrate: 'Paris, Limoges, Brest et Lyon sont comparées, toutes en débit de dose gamma, donc dans la même unité. On peut aller jusqu’à six stations.',
      },
      {
        type: 'highlight', target: 'comparer-principe',
        narrate: 'Point essentiel : un écart entre deux stations n’est pas une alerte. Limoges, sur un socle granitique, mesure naturellement plus que Paris, posée sur un bassin sédimentaire.',
        video: { readingPause: 600 },
      },
      {
        type: 'click', target: 'comparer-periode-24',
        narrate: 'Choisissons une période de 24 heures, identique pour toutes les stations.',
        video: { zoom: 1.3 },
      },
      {
        type: 'highlight', target: 'comparer-courbes',
        narrate: 'Les courbes se superposent sur une échelle commune. Limoges, en orange, reste nettement au-dessus de Paris, en bleu, et l’écart demeure stable : c’est la signature de la géologie.',
        video: { readingPause: 500 },
      },

      // ── 7. Alertes, chronologie et fiabilité ──────────────────────────────
      {
        type: 'navigate', target: 'nav-alerts',
        narrate: 'Passons aux alertes officielles.',
        video: { chapter: 'Alertes, chronologie et fiabilité', transition: 'fade' },
      },
      {
        type: 'highlight', target: 'alertes-avertissement',
        narrate: 'Avertissement important : l’absence d’alerte dans Radiator ne prouve pas qu’il n’en existe aucune. En cas d’urgence, suivez toujours la préfecture, FR-Alert et les communiqués officiels.',
        video: { readingPause: 700 },
      },
      {
        type: 'click', target: 'alertes-filtre-ACTIVE',
        narrate: 'Le filtre Actifs isole les communiqués en cours, ici un bulletin de surveillance nationale.',
        video: { zoom: 1.25 },
      },
      {
        type: 'navigate', target: 'nav-timeline',
        narrate: 'La chronologie aide à interpréter les variations passées.',
      },
      {
        type: 'click', target: 'chrono-filtre-ENVIRONMENTAL',
        narrate: 'Filtrons sur la pluie et le radon.',
        video: { zoom: 1.25 },
      },
      {
        type: 'highlight', target: 'chrono-evenement-evt-2026-01-tempete-bretagne',
        narrate: 'Exemple : lors d’un orage en Bretagne, la mesure grimpe de 50 %. La pluie rabat au sol les descendants du radon, puis le niveau revient à la normale en quelques heures.',
      },
      {
        type: 'navigate', target: 'nav-health',
        narrate: 'L’onglet Fiabilité montre l’état réel des sources.',
      },
      {
        type: 'highlight', target: 'fiabilite-indicateurs',
        narrate: 'Il sépare les 55 stations du répertoire de celles qui transmettent vraiment en direct, et compte les sources indisponibles.',
      },
      {
        type: 'highlight', target: 'fiabilite-sources',
        narrate: 'Le tableau détaille chaque source : connectée en direct, accès restreint ou non connectée. Une source sans mesure n’est jamais présentée comme active.',
      },

      // ── 8. Comprendre et paramétrer ───────────────────────────────────────
      {
        type: 'navigate', target: 'nav-types',
        narrate: 'L’onglet Mesures explique les unités.',
        video: { chapter: 'Comprendre et paramétrer', transition: 'fade' },
      },
      {
        type: 'highlight', target: 'types-catalogue',
        narrate: 'Huit grandeurs radiologiques y sont décrites : la dose gamma en nanosieverts par heure, les aérosols en microbecquerels par mètre cube, les eaux fluviales en becquerels par litre, et d’autres encore.',
      },
      {
        type: 'navigate', target: 'nav-info',
        narrate: 'Le Guide approfondit la méthodologie.',
      },
      {
        type: 'highlight', target: 'guide-sommaire',
        narrate: 'Son sommaire couvre le débit de dose, la différence entre sievert et becquerel, la géologie, la pluie, les limites des capteurs, et les mesures officielles face aux mesures citoyennes.',
        video: { zoom: 1.15 },
      },
      {
        type: 'click', target: 'header-menu',
        narrate: 'Le menu, en haut à gauche, donne accès à tous les modules.',
        video: { zoom: 1.3 },
      },
      {
        type: 'highlight', target: 'menu-lateral',
        narrate: 'Chaque module indique s’il reste consultable hors ligne, ou s’il demande le réseau.',
      },
      {
        type: 'click', target: 'menu-horsligne',
        narrate: 'Ouvrons le centre hors ligne.',
      },
      {
        type: 'highlight', target: 'horsligne-modale',
        narrate: 'Il montre ce qui est conservé sur l’appareil : stations mémorisées, mesures et ancienneté du cache. Ces données restent consultables sans connexion.',
      },
      {
        type: 'click', target: 'horsligne-fermer',
        narrate: 'Refermons-le.',
      },
      {
        type: 'click', target: 'header-parametres',
        narrate: 'Dernier arrêt : les paramètres.',
        video: { zoom: 1.3 },
      },
      {
        type: 'click', target: 'theme-dark',
        narrate: 'Le thème sombre s’active d’un geste,',
      },
      {
        type: 'click', target: 'theme-light',
        narrate: 'tout comme le thème clair, ou celui du système.',
      },
      {
        type: 'highlight', target: 'parametres-pwa',
        narrate: 'Cette section explique comment installer Radiation France sur votre écran d’accueil, comme une application, pour un accès rapide et une consultation hors connexion.',
      },
      {
        type: 'click', target: 'parametres-fermer',
        narrate: 'Vous êtes prêt à utiliser Radiator.',
      },
    ],
  },
})
