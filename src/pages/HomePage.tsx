import React, { useState, useMemo } from 'react';
import type {
  Station,
  ObservationMode,
  AuditTimestamps,
  NetworkHealthSummary,
  OfficialAlert,
} from '../types/radiation';
import { ObservationModeSelector } from '../components/ObservationModeSelector';
import { MultiEnvironmentTree } from '../components/MultiEnvironmentTree';
import { NationalDistributionCard } from '../components/NationalDistributionCard';
import { QualityBadge } from '../components/QualityBadge';
import { DataNatureBadge } from '../components/DataNatureBadge';
import { OperaAirPanel } from '../components/OperaAirPanel';
import { HydrotelerayPanel } from '../components/HydrotelerayPanel';
import { FavoriteStationsSection } from '../components/FavoriteStationsSection';
import { HelpTooltip } from '../components/HelpTooltip';
import {
  Card,
  PageHeader,
  SectionHeader,
  MetricCard,
  StatusPill,
  ScientificDisclosure,
  StateNotice,
} from '../components/ui/primitives';
import { evaluateMeasurementQuality } from '../utils/quality';
import type { FavoriteItemData } from '../hooks/useFavorites';
import {
  safeFormatTime,
  safeFormatDateTime,
  safeFormatNumber,
} from '../utils/dateUtils';
import {
  Map,
  Radio,
  AlertTriangle,
  BookOpen,
  MapPin,
  Calendar,
  Navigation,
  ArrowRight,
  ShieldCheck,
  Activity,
  Layers,
  GitCompare,
  Server,
  Database,
  HelpCircle,
  History,
  Mountain,
  CloudRain,
  Gauge,
  ArrowRightLeft,
  Cpu,
  FlaskConical,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import type { NavTab } from '../components/Navigation';

interface HomePageProps {
  stations: Station[];
  nearestStation?: Station | null;
  onTabChange: (tab: NavTab) => void;
  onSelectStation: (stationId: number) => void;
  onRequestGeolocation: () => void;
  isLocating?: boolean;
  lastUpdated?: string;
  isCached?: boolean;
  auditTimestamps?: AuditTimestamps | null;
  favoriteIds?: number[];
  favoritesData?: Record<number, FavoriteItemData>;
  onToggleFavorite?: (stationId: number) => void;
  onFastRefreshFavorites?: () => void;
  isFastRefreshingFavorites?: boolean;
  fastRefreshDuration?: number | null;
  lastFavoritesRefresh?: Date | null;
  onOpenOfflineCenter?: () => void;
  networkHealthSummary?: NetworkHealthSummary | null;
  activeAlerts?: OfficialAlert[];
  isLoading?: boolean;
}

export const HomePage: React.FC<HomePageProps> = ({
  stations,
  nearestStation,
  onTabChange,
  onSelectStation,
  onRequestGeolocation,
  isLocating,
  lastUpdated,
  isCached,
  auditTimestamps,
  favoriteIds = [],
  favoritesData = {},
  onToggleFavorite,
  onFastRefreshFavorites,
  isFastRefreshingFavorites = false,
  fastRefreshDuration,
  lastFavoritesRefresh,
  onOpenOfflineCenter,
  networkHealthSummary,
  activeAlerts = [],
  isLoading = false,
}) => {
  const [observationMode, setObservationMode] = useState<ObservationMode>('ALL');
  const [selectedNuclide, setSelectedNuclide] = useState<string>('ALL');
  const [aerosolUnit, setAerosolUnit] = useState<'ubqm3' | 'bqm3'>('ubqm3');
  const [showTree, setShowTree] = useState<boolean>(false);

  const counts = useMemo(
    () => ({
      all: stations.length,
      ambient: stations.filter(
        s => !s.measurement_type || s.measurement_type === 'AMBIENT_GAMMA_DOSE_RATE'
      ).length,
      aerosols: stations.filter(
        s => s.source_code === 'OPERA_AIR' || s.measurement_type === 'ATMOSPHERIC_AEROSOLS'
      ).length,
      water: stations.filter(
        s => s.source_code === 'HYDROTELERAY' || s.measurement_type === 'WATER_RADIOACTIVITY'
      ).length,
      citizen: stations.filter(
        s => s.source_code === 'OPENRADIATION' || s.source_code === 'SAFECAST'
      ).length,
    }),
    [stations]
  );

  // Honest computed synthesis from real payloads
  const synthesis = useMemo(() => {
    const knownStations =
      networkHealthSummary?.total_registered_stations ?? stations.length;

    const evaluatedStations = stations.map(st => {
      const m = st.latest_measurement;
      const effectiveNature =
        m?.is_simulated || st.is_simulated
          ? 'DEMO'
          : m?.data_nature || st.data_nature || 'LIVE';
      const evalRes = evaluateMeasurementQuality(
        m?.measured_at,
        m?.quality_status,
        st.source_code,
        st.measurement_type,
        effectiveNature
      );
      return { station: st, measurement: m, quality: evalRes, dataNature: effectiveNature };
    });

    const recentValidGamma = evaluatedStations.filter(
      item =>
        (!item.station.measurement_type ||
          item.station.measurement_type === 'AMBIENT_GAMMA_DOSE_RATE') &&
        item.measurement?.value != null &&
        item.dataNature !== 'DEMO' &&
        item.dataNature !== 'UNAVAILABLE' &&
        !item.quality.isStale &&
        item.quality.status !== 'MISSING' &&
        item.quality.status !== 'INVALID'
    );

    const anyRecentVerified = evaluatedStations.filter(
      item =>
        item.measurement?.value != null &&
        item.dataNature !== 'DEMO' &&
        item.dataNature !== 'UNAVAILABLE' &&
        !item.quality.isStale &&
        item.quality.status !== 'MISSING'
    );

    const gammaValues = recentValidGamma
      .map(i => i.measurement!.value)
      .sort((a, b) => a - b);

    const medianGamma =
      gammaValues.length > 0
        ? gammaValues[Math.floor(gammaValues.length / 2)]
        : null;
    const minGamma = gammaValues.length > 0 ? gammaValues[0] : null;
    const maxGamma =
      gammaValues.length > 0 ? gammaValues[gammaValues.length - 1] : null;

    const transmittingRecent =
      networkHealthSummary?.stations_transmitting_recent ??
      anyRecentVerified.length;

    const totalSources = networkHealthSummary?.total_announced_sources;
    const unavailableSources = networkHealthSummary?.unavailable_sources_count;
    const activeSources =
      unavailableSources !== undefined && totalSources !== undefined
        ? Math.max(0, totalSources - unavailableSources)
        : networkHealthSummary?.active_sources_count;

    const syncLabel = networkHealthSummary?.last_sync_timestamp
      ? networkHealthSummary.last_sync_timestamp
      : lastUpdated
      ? safeFormatTime(lastUpdated, { hour: '2-digit', minute: '2-digit' }, 'Non disponible')
      : 'Non disponible';

    return {
      knownStations,
      transmittingRecent,
      verifiedRecentCount: anyRecentVerified.length,
      medianGamma,
      minGamma,
      maxGamma,
      totalSources,
      activeSources,
      unavailableSources,
      syncLabel,
      hasLiveGammaSample: gammaValues.length > 0,
    };
  }, [stations, networkHealthSummary, lastUpdated]);

  const formattedUpdate = lastUpdated
    ? safeFormatDateTime(lastUpdated, 'Non disponible')
    : 'Non disponible';

  const nearestMeas = nearestStation?.latest_measurement;
  const nearestNature = nearestStation
    ? nearestMeas?.is_simulated || nearestStation.is_simulated
      ? 'DEMO'
      : nearestMeas?.data_nature || nearestStation.data_nature || 'LIVE'
    : undefined;
  const nearestQuality = nearestStation
    ? evaluateMeasurementQuality(
        nearestMeas?.measured_at,
        nearestMeas?.quality_status,
        nearestStation.source_code,
        nearestStation.measurement_type,
        nearestNature
      )
    : null;

  const isAnyDemo = stations.some(s => s.is_simulated || s.data_nature === 'DEMO');

  const quickModules: Array<{
    tab: NavTab;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
  }> = [
    {
      tab: 'map',
      title: 'Carte interactive',
      subtitle: 'Explorer les stations sur le territoire',
      icon: <Map className="w-5 h-5" />,
    },
    {
      tab: 'stations',
      title: 'Stations',
      subtitle: `${stations.length} stations répertoriées`,
      icon: <Radio className="w-5 h-5" />,
    },
    {
      tab: 'compare',
      title: 'Comparer',
      subtitle: 'Courbes et géologie sur même unité',
      icon: <GitCompare className="w-5 h-5" />,
    },
    {
      tab: 'alerts',
      title: 'Alertes officielles',
      subtitle: 'Communiqués ASNR / INES',
      icon: <AlertTriangle className="w-5 h-5" />,
    },
    {
      tab: 'timeline',
      title: 'Chronologie',
      subtitle: 'Mesures, météo et événements',
      icon: <History className="w-5 h-5" />,
    },
    {
      tab: 'health',
      title: 'Santé du réseau',
      subtitle: 'Fiabilité et état des connecteurs',
      icon: <Activity className="w-5 h-5" />,
    },
  ];

  const pedagogicalCards = [
    {
      title: 'Qu’est-ce qu’un nanosievert par heure (nSv/h) ?',
      body: "C'est l'unité de débit de dose externe ambiant. En France, le fond naturel ordinaire va d'environ 50 à 250 nSv/h selon les roches et l'altitude.",
      icon: <Gauge className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />,
      tab: 'info' as NavTab,
    },
    {
      title: 'Sievert (Sv) vs Becquerel (Bq)',
      body: 'Le Becquerel mesure une activité présente dans l’air ou l’eau ; le Sievert évalue l’effet biologique d’une exposition sur l’organisme.',
      icon: <ArrowRightLeft className="w-4 h-4 text-[#16A6A0]" />,
      tab: 'types' as NavTab,
    },
    {
      title: 'Pourquoi Limoges diffère de Paris ?',
      body: 'Un sol granitique (Massif central, Bretagne) contient davantage de radioéléments naturels qu’un bassin calcaire (Paris), sans danger particulier.',
      icon: <Mountain className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />,
      tab: 'compare' as NavTab,
    },
    {
      title: 'Pourquoi la pluie augmente parfois la mesure ?',
      body: 'Les averses rabattent au sol les descendants naturels du radon présents dans l’air, créant un pic bref de quelques heures.',
      icon: <CloudRain className="w-4 h-4 text-[#16A6A0]" />,
      tab: 'info' as NavTab,
    },
    {
      title: 'Téléray, OPERA-Air et HydroTéléray',
      body: "L'ASNR associe sondes gamma continues (air ambiant), filtres aérosols (très fines traces) et suivi des cours d'eau.",
      icon: <Layers className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />,
      tab: 'types' as NavTab,
    },
    {
      title: 'Mesure officielle vs donnée citoyenne',
      body: 'Les réseaux publics assurent un étalonnage réglementaire ; les réseaux citoyens complètent le maillage par des relevés ouverts.',
      icon: <ShieldCheck className="w-4 h-4 text-[#16A6A0]" />,
      tab: 'sources' as NavTab,
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Demo Mode Notice */}
      {isAnyDemo && (
        <div
          data-demo-id="accueil-bandeau-demo"
          style={{
            backgroundColor: 'var(--rf-status-demo-bg)',
            borderColor: 'var(--rf-status-demo-border)',
            color: 'var(--rf-status-demo-text)',
          }}
          className="rounded-2xl border p-4 text-xs flex items-start gap-3"
        >
          <FlaskConical className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-sm">
              Mode démonstration actif — valeurs d’illustration
            </div>
            <p className="leading-relaxed opacity-90">
              Les séries affichées en mode démonstration simulent des profils géologiques de référence. Elles ne constituent ni des mesures temps réel ni des relevés officiels.
            </p>
          </div>
        </div>
      )}

      {/* Level 1 Hero Header */}
      <PageHeader
        eyebrow="Surveillance radiologique environnementale · France"
        icon={<Activity className="w-4 h-4" />}
        title="Comprendre la surveillance radiologique en France"
        subtitle="Consultez en langage clair le débit de dose ambiant (Téléray), les traces atmosphériques (OPERA-Air), le suivi fluvial (HydroTéléray) et les réseaux ouverts, avec accès complet aux métadonnées scientifiques."
        meta={
          <>
            <StatusPill
              tone={isCached ? 'warn' : 'info'}
              icon={<Calendar className="w-3.5 h-3.5" />}
              label={`${isCached ? 'Cache local' : 'Dernière récupération'} : ${formattedUpdate}`}
            />
            {onOpenOfflineCenter && (
              <button
                type="button"
                onClick={onOpenOfflineCenter}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-surface)] px-2.5 py-1 text-xs font-semibold text-[#174A68] dark:text-[#62B8E4] transition cursor-pointer"
              >
                <Database className="w-3.5 h-3.5" />
                <span>État hors connexion</span>
              </button>
            )}
          </>
        }
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onTabChange('map')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] text-white dark:text-[#0D1824] px-4 py-2 text-xs font-semibold transition cursor-pointer"
            >
              <Map className="w-4 h-4" />
              <span>Explorer la carte</span>
            </button>
            <button
              type="button"
              onClick={() => onTabChange('info')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--rf-app-text)] transition cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
              <span>Guide des unités</span>
            </button>
          </div>
        }
      />

      {isLoading && stations.length === 0 ? (
        <StateNotice
          mode="loading"
          title="Chargement des données de surveillance"
          description="Récupération de l’état des stations et des dernières mesures disponibles..."
        />
      ) : (
        <>
          {/* Section 1: Synthèse générale (4 honest KPI cards) */}
          <section className="space-y-3" data-demo-id="accueil-synthese">
            <SectionHeader
              title="Synthèse générale"
              subtitle="Indicateurs factuels distinguant les stations répertoriées des stations disposant d’une mesure récente."
              icon={<Activity className="w-4 h-4" />}
              action={
                <button
                  type="button"
                  onClick={() => onTabChange('health')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#174A68] dark:text-[#62B8E4] hover:underline cursor-pointer"
                >
                  <span>Détails de fiabilité</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <MetricCard
                label="Stations répertoriées"
                value={synthesis.knownStations > 0 ? synthesis.knownStations : '—'}
                unit="stations"
                hint="Catalogue total connu"
                icon={<Database className="w-4 h-4" />}
              />

              <MetricCard
                label="Mesures récentes vérifiées"
                value={stations.length > 0 ? synthesis.transmittingRecent : '—'}
                unit={
                  synthesis.knownStations > 0
                    ? `/ ${synthesis.knownStations}`
                    : undefined
                }
                hint={
                  synthesis.transmittingRecent > 0
                    ? 'Hors données périmées ou démo'
                    : 'Aucune mesure récente en direct'
                }
                tone={synthesis.transmittingRecent > 0 ? 'ok' : 'warn'}
                statusLabel={synthesis.transmittingRecent > 0 ? 'Vérifiées' : 'Indisponibles'}
                icon={<Radio className="w-4 h-4" />}
              />

              <MetricCard
                label="Sources actives"
                value={
                  synthesis.activeSources !== undefined
                    ? synthesis.totalSources !== undefined
                      ? `${synthesis.activeSources} / ${synthesis.totalSources}`
                      : `${synthesis.activeSources}`
                    : 'Non disponible'
                }
                hint={
                  synthesis.unavailableSources !== undefined && synthesis.unavailableSources > 0
                    ? `${synthesis.unavailableSources} source(s) indisponible(s)`
                    : 'Voir le détail par connecteur'
                }
                tone={
                  synthesis.unavailableSources === undefined
                    ? 'neutral'
                    : synthesis.unavailableSources === 0
                    ? 'ok'
                    : 'warn'
                }
                statusLabel={
                  synthesis.unavailableSources === undefined
                    ? 'Statut en attente'
                    : synthesis.unavailableSources === 0
                    ? 'Connecteurs actifs'
                    : 'Dégradation partielle'
                }
                icon={<Server className="w-4 h-4" />}
              />

              <MetricCard
                label="Dernière synchronisation"
                value={synthesis.syncLabel}
                hint={isCached ? 'Données lues depuis le cache local' : 'Dernier cycle serveur'}
                tone={isCached ? 'warn' : 'info'}
                statusLabel={isCached ? 'Cache local' : 'Synchronisé'}
                icon={<Clock className="w-4 h-4" />}
              />
            </div>
          </section>

          {/* Section 2: Comprendre la situation (3 direct plain-language cards) */}
          <section className="space-y-3" data-demo-id="accueil-situation">
            <SectionHeader
              title="Comprendre la situation"
              subtitle="Trois repères immédiats fondés uniquement sur les mesures disponibles."
              icon={<HelpCircle className="w-4 h-4" />}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Question 1 */}
              <Card className="space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--rf-app-muted)]">
                      1. Niveaux généraux observés
                    </span>
                    <StatusPill
                      tone={synthesis.hasLiveGammaSample ? 'info' : 'neutral'}
                      label={synthesis.hasLiveGammaSample ? 'Mesures gamma' : 'Non déterminable'}
                      className="text-[11px] py-0.5 px-2"
                    />
                  </div>
                  {synthesis.hasLiveGammaSample &&
                  synthesis.medianGamma !== null &&
                  synthesis.minGamma !== null &&
                  synthesis.maxGamma !== null ? (
                    <>
                      <p className="text-lg font-bold tabular-data text-[var(--rf-app-text)]">
                        Médiane : {safeFormatNumber(synthesis.medianGamma, 1)} nSv/h
                      </p>
                      <p className="text-xs text-[var(--rf-app-text-secondary)] leading-relaxed">
                        Valeurs récentes comprises entre{' '}
                        <strong className="tabular-data">{safeFormatNumber(synthesis.minGamma, 1)}</strong> et{' '}
                        <strong className="tabular-data">{safeFormatNumber(synthesis.maxGamma, 1)} nSv/h</strong>. Les différences régionales reflètent d’abord la géologie locale (granite vs calcaire).
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-bold text-[var(--rf-app-text)]">
                        Situation non déterminable avec les données disponibles
                      </p>
                      <p className="text-xs text-[var(--rf-app-text-secondary)] leading-relaxed">
                        Aucune mesure gamma récente et vérifiée n’est disponible en direct pour synthétiser un niveau national fiable.
                      </p>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onTabChange('compare')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#174A68] dark:text-[#62B8E4] hover:underline w-fit cursor-pointer"
                >
                  <span>Comparer plusieurs stations</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </Card>

              {/* Question 2 */}
              <Card className="space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--rf-app-muted)]">
                      2. Alertes officielles
                    </span>
                    <StatusPill
                      tone={activeAlerts.length > 0 ? 'alert' : 'info'}
                      label={
                        activeAlerts.length > 0
                          ? `${activeAlerts.length} active${activeAlerts.length > 1 ? 's' : ''}`
                          : 'Aucune remontée'
                      }
                      className="text-[11px] py-0.5 px-2"
                    />
                  </div>
                  <p className="text-lg font-bold text-[var(--rf-app-text)]">
                    {activeAlerts.length > 0
                      ? `${activeAlerts.length} communiqué${activeAlerts.length > 1 ? 's' : ''} officiel${activeAlerts.length > 1 ? 's' : ''}`
                      : 'Aucune alerte importée dans l’outil'}
                  </p>
                  <p className="text-xs text-[var(--rf-app-text-secondary)] leading-relaxed">
                    L’absence d’alerte dans Radiator ne prouve jamais qu’aucune alerte officielle n’existe. En situation d’urgence, consultez les canaux d’État (ASNR, Préfecture, FR-Alert).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onTabChange('alerts')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#174A68] dark:text-[#62B8E4] hover:underline w-fit cursor-pointer"
                >
                  <span>Consulter le journal des alertes</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </Card>

              {/* Question 3 */}
              <Card className="space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--rf-app-muted)]">
                      3. Disponibilité et fraîcheur
                    </span>
                    <StatusPill
                      tone={synthesis.verifiedRecentCount > 0 ? 'ok' : 'warn'}
                      label={
                        synthesis.verifiedRecentCount > 0
                          ? 'Données récentes'
                          : 'Données limitées'
                      }
                      className="text-[11px] py-0.5 px-2"
                    />
                  </div>
                  <p className="text-lg font-bold tabular-data text-[var(--rf-app-text)]">
                    {synthesis.verifiedRecentCount} / {stations.length} stations récentes
                  </p>
                  <p className="text-xs text-[var(--rf-app-text-secondary)] leading-relaxed">
                    Les données en direct, en cache, périmées ou d’essai sont strictement séparées. Un simple catalogue de stations ne garantit pas qu’elles transmettent toutes au même instant.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onTabChange('health')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#174A68] dark:text-[#62B8E4] hover:underline w-fit cursor-pointer"
                >
                  <span>Voir l’état détaillé des réseaux</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </Card>
            </div>
          </section>

          {/* Nearest Station Card */}
          <Card className="space-y-4" data-demo-id="accueil-station-proche">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rf-app-border)] pb-3">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
                <h2 className="text-base font-bold text-[var(--rf-app-text)]">
                  {nearestStation ? 'Station de référence la plus proche' : 'Votre station locale'}
                </h2>
                <HelpTooltip
                  title="Localisation par proximité"
                  position="bottom"
                  align="start"
                  content="Identifie la station la plus proche de votre position géographique afin d'afficher la dernière mesure disponible et son contexte local."
                />
              </div>
              <button
                type="button"
                onClick={onRequestGeolocation}
                disabled={isLocating}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--rf-app-text)] transition cursor-pointer"
              >
                <Navigation
                  className={`w-3.5 h-3.5 text-[#287CA5] dark:text-[#62B8E4] ${isLocating ? 'animate-spin' : ''}`}
                />
                <span>{nearestStation ? 'Actualiser ma position' : 'Utiliser ma position'}</span>
              </button>
            </div>

            {nearestStation && nearestMeas ? (
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg font-bold text-[var(--rf-app-text)]">
                      {nearestStation.name}
                    </span>
                    {nearestStation.distance_km !== undefined && (
                      <span className="text-xs font-semibold text-[#174A68] dark:text-[#62B8E4] tabular-data">
                        ({nearestStation.distance_km} km)
                      </span>
                    )}
                    {nearestQuality && (
                      <DataNatureBadge
                        dataNature={nearestNature}
                        isSimulated={nearestMeas.is_simulated ?? nearestStation.is_simulated}
                        validationStatus={nearestStation.validation_status}
                      />
                    )}
                  </div>

                  <div className="text-xs text-[var(--rf-app-muted)] flex flex-wrap items-center gap-2">
                    <span>
                      Source : {nearestStation.source_name || nearestStation.source_code || 'Non précisée'}
                    </span>
                    <span>•</span>
                    <span className="tabular-data">
                      Mesuré le {safeFormatDateTime(nearestMeas.measured_at, 'Horodatage indisponible')}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectStation(nearestStation.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-xs font-semibold text-[#174A68] dark:text-[#62B8E4] transition cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Pourquoi cette valeur ?</span>
                  </button>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-4">
                  <div className="text-left md:text-right space-y-1">
                    <div className="text-xs text-[var(--rf-app-muted)]">Dernière valeur relevée</div>
                    <div className="text-3xl font-bold tabular-data text-[var(--rf-app-text)]">
                      {nearestMeas.value !== undefined && nearestMeas.value !== null
                        ? safeFormatNumber(nearestMeas.value, nearestMeas.value < 1 ? 2 : 1)
                        : '—'}{' '}
                      <span className="text-sm font-medium text-[var(--rf-app-muted)]">
                        {nearestMeas.unit || nearestStation.unit || 'nSv/h'}
                      </span>
                    </div>
                    <QualityBadge
                      measuredAt={nearestMeas.measured_at}
                      qualityStatus={nearestMeas.quality_status}
                      sourceCode={nearestStation.source_code}
                      measurementType={nearestStation.measurement_type}
                      dataNature={nearestNature}
                      variant="full"
                      align="right"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectStation(nearestStation.id)}
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] text-white dark:text-[#0D1824] transition shrink-0 cursor-pointer"
                    title="Consulter la fiche complète de cette station"
                    aria-label="Consulter la fiche complète de cette station"
                  >
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)]">
                <p className="text-xs text-[var(--rf-app-text-secondary)]">
                  Activez la géolocalisation pour identifier automatiquement la station la plus proche de votre position.
                </p>
                <button
                  type="button"
                  onClick={onRequestGeolocation}
                  className="shrink-0 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] text-white dark:text-[#0D1824] px-3.5 py-2 text-xs font-semibold transition cursor-pointer"
                >
                  Localiser
                </button>
              </div>
            )}
          </Card>

          {/* Favorite Stations Section */}
          <FavoriteStationsSection
            favoriteIds={favoriteIds}
            favoritesData={favoritesData}
            stations={stations}
            onSelectStation={onSelectStation}
            onToggleFavorite={onToggleFavorite || (() => {})}
            onFastRefresh={onFastRefreshFavorites || (() => {})}
            isFastRefreshing={isFastRefreshingFavorites}
            fastRefreshDuration={fastRefreshDuration ?? null}
            lastRefreshedAt={lastFavoritesRefresh ?? null}
          />

          {/* Quick Links Grid */}
          <section className="space-y-3">
            <SectionHeader
              title="Accès rapide aux modules"
              subtitle="Naviguez vers la carte, l’annuaire des stations, les comparaisons ou les journaux de fiabilité."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {quickModules.map(mod => (
                <button
                  key={mod.tab}
                  type="button"
                  onClick={() => onTabChange(mod.tab)}
                  className="group flex items-start justify-between gap-3 rounded-2xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] hover:border-[#287CA5] p-4 text-left transition cursor-pointer shadow-xs"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--rf-status-info-bg)] text-[var(--rf-status-info-text)] border border-[var(--rf-status-info-border)]">
                      {mod.icon}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[var(--rf-app-text)] group-hover:text-[#174A68] dark:group-hover:text-[#62B8E4] transition">
                        {mod.title}
                      </div>
                      <div className="text-xs text-[var(--rf-app-muted)] mt-0.5">{mod.subtitle}</div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--rf-app-muted)] group-hover:translate-x-0.5 transition shrink-0 mt-1" />
                </button>
              ))}
            </div>
          </section>

          {/* 6 Pedagogical Cards */}
          <section className="space-y-3">
            <SectionHeader
              title="Comprendre en 2 minutes"
              subtitle="Repères essentiels pour lire une mesure sans jargon inutile."
              icon={<BookOpen className="w-4 h-4" />}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {pedagogicalCards.map(card => (
                <Card key={card.title} padding="sm" className="flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      {card.icon}
                      <h3 className="text-sm font-bold text-[var(--rf-app-text)]">{card.title}</h3>
                    </div>
                    <p className="text-xs text-[var(--rf-app-text-secondary)] leading-relaxed">
                      {card.body}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTabChange(card.tab)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#174A68] dark:text-[#62B8E4] hover:underline w-fit cursor-pointer"
                  >
                    <span>En savoir plus</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </Card>
              ))}
            </div>
          </section>

          {/* Level 2: Scientific Panels & Multi-Vector Exploration */}
          <ScientificDisclosure
            title="Analyse scientifique détaillée et filtres par milieu"
            subtitle="Distribution statistique nationale, sélecteur Air / Eau / Sol, OPERA-Air, HydroTéléray et chaîne d'audit"
            defaultOpen={false}
          >
            <div className="space-y-5">
              {/* 3-step audit timestamps */}
              {auditTimestamps && (
                <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] p-4 space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--rf-app-text)]">
                      Chaîne d’horodatage de la dernière récupération
                    </span>
                    <span className="text-[11px] text-[var(--rf-app-muted)]">
                      {isCached ? 'Cache local (IndexedDB)' : 'Flux réseau serveur'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="flex items-center gap-2 bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] px-3 py-2 rounded-xl">
                      <Radio className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[11px] text-[var(--rf-app-muted)]">Mesure capteur</div>
                        <div className="font-semibold tabular-data text-[var(--rf-app-text)]">
                          {safeFormatTime(auditTimestamps.data_timestamp)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] px-3 py-2 rounded-xl">
                      <Server className="w-4 h-4 text-[#16A6A0] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[11px] text-[var(--rf-app-muted)]">Récupération serveur</div>
                        <div className="font-semibold tabular-data text-[var(--rf-app-text)]">
                          {safeFormatTime(auditTimestamps.server_timestamp)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] px-3 py-2 rounded-xl">
                      <Database className="w-4 h-4 text-[var(--rf-status-ok-text)] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[11px] text-[var(--rf-app-muted)]">Écriture cache</div>
                        <div className="font-semibold tabular-data text-[var(--rf-app-text)]">
                          {safeFormatTime(auditTimestamps.cache_timestamp)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <NationalDistributionCard stations={stations} />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--rf-app-text)]">
                    Schéma multi-environnement (Air / Eau / Sol / Citoyen)
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowTree(prev => !prev)}
                    className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--rf-app-text)] hover:bg-[var(--rf-app-surface-2)] transition cursor-pointer"
                  >
                    {showTree ? 'Masquer le schéma' : 'Afficher le schéma'}
                  </button>
                </div>
                {showTree && (
                  <MultiEnvironmentTree
                    selectedMode={observationMode}
                    onSelectMode={setObservationMode}
                    counts={counts}
                  />
                )}
              </div>

              <ObservationModeSelector
                selectedMode={observationMode}
                onSelectMode={setObservationMode}
                selectedRadionuclide={selectedNuclide}
                onSelectRadionuclide={setSelectedNuclide}
                selectedAerosolUnit={aerosolUnit}
                onSelectAerosolUnit={setAerosolUnit}
                counts={counts}
              />

              {(observationMode === 'ATMOSPHERIC_AEROSOLS' || observationMode === 'ALL') && (
                <OperaAirPanel
                  stations={stations}
                  onSelectStation={onSelectStation}
                  selectedAerosolUnit={aerosolUnit}
                />
              )}

              {(observationMode === 'WATER_RADIOACTIVITY' || observationMode === 'ALL') && (
                <HydrotelerayPanel stations={stations} onSelectStation={onSelectStation} />
              )}

              {/* 3 Network Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Card padding="sm" className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--rf-status-ok-text)]">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Pôle institutionnel</span>
                  </div>
                  <div className="text-xl font-bold tabular-data text-[var(--rf-app-text)]">
                    {
                      stations.filter(
                        s =>
                          s.source_code === 'TELERAY' ||
                          s.source_code === 'OPERA_AIR' ||
                          s.source_code === 'HYDROTELERAY'
                      ).length
                    }{' '}
                    stations répertoriées
                  </div>
                  <p className="text-xs text-[var(--rf-app-text-secondary)]">
                    Réseaux ASNR / IRSN : Téléray (nSv/h), OPERA-Air (µBq/m³) et HydroTéléray (Bq/L).
                  </p>
                </Card>

                <Card padding="sm" className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#174A68] dark:text-[#62B8E4]">
                    <Cpu className="w-4 h-4" />
                    <span>Pôle participatif</span>
                  </div>
                  <div className="text-xl font-bold tabular-data text-[var(--rf-app-text)]">
                    {stations.filter(s => s.source_code === 'OPENRADIATION').length} mesures / capteurs
                  </div>
                  <p className="text-xs text-[var(--rf-app-text-secondary)]">
                    OpenRadiation (IRSN, Sorbonne Université, ANCCLI), capteurs citoyens normalisés.
                  </p>
                </Card>

                <Card padding="sm" className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#16A6A0]">
                    <Radio className="w-4 h-4" />
                    <span>Pôle international</span>
                  </div>
                  <div className="text-xl font-bold tabular-data text-[var(--rf-app-text)]">
                    {
                      stations.filter(
                        s => s.source_code === 'EURDEP' || s.source_code === 'SAFECAST'
                      ).length
                    }{' '}
                    stations transfrontalières
                  </div>
                  <p className="text-xs text-[var(--rf-app-text-secondary)]">
                    EURDEP (Commission Européenne — DG JRC) et données ouvertes Safecast.
                  </p>
                </Card>
              </div>
            </div>
          </ScientificDisclosure>
        </>
      )}
    </div>
  );
};
