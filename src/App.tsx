/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import type { Station, AuditTimestamps, NetworkHealthSummary, OfficialAlert } from './types/radiation';
import { ApiService, type ServerErrorInfo } from './services/api';
import { safeFormatDateTime } from './utils/dateUtils';
import { useGeolocation } from './hooks/useGeolocation';
import { Header } from './components/Header';
import { Navigation, type NavTab } from './components/Navigation';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OfflineCenterModal } from './components/OfflineCenterModal';
import { SearchModal } from './components/SearchModal';
import { SyncAdminModal } from './components/SyncAdminModal';
import { HamburgerMenu } from './components/HamburgerMenu';
import { SystemSettingsModal } from './components/SystemSettingsModal';
import { LegalDisclaimerModal } from './components/LegalDisclaimerModal';
import { ContextualTour } from './components/ContextualTour';
import { FlaskConical, AlertTriangle, Info } from 'lucide-react';

// Pages
import { HomePage } from './pages/HomePage';
import { MapPage } from './pages/MapPage';
import { StationsListPage } from './pages/StationsListPage';
import { StationDetailPage } from './pages/StationDetailPage';
import { AlertsPage } from './pages/AlertsPage';
import { SourcesPage } from './pages/SourcesPage';
import { MethodologyPage } from './pages/MethodologyPage';
import { MeasurementTypesPage } from './pages/MeasurementTypesPage';
import { NetworkHealthPage } from './pages/NetworkHealthPage';
import { CompareStationsPage } from './pages/CompareStationsPage';
import { TimelinePage } from './pages/TimelinePage';
import type { GeoZone } from './utils/geoSearch';
import { useFavorites } from './hooks/useFavorites';
import 'leaflet/dist/leaflet.css';

export default function App() {
  useEffect(() => {
    document.title = 'Radiation France — Application de surveillance radiologique';
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    description?.setAttribute(
      'content',
      'Accédez aux modules de l’application Radiation France. La disponibilité et la fraîcheur des données dépendent des sources.'
    );
    document
      .querySelector<HTMLLinkElement>('link[rel="canonical"]')
      ?.setAttribute('href', `${window.location.origin}/app`);
    document
      .querySelector<HTMLMetaElement>('meta[property="og:url"]')
      ?.setAttribute('content', `${window.location.origin}/app`);
  }, []);

  const [currentTab, setCurrentTab] = useState<NavTab>(() => {
    const requestedTab = new URLSearchParams(window.location.search).get('tab');
    const validTabs: NavTab[] = [
      'home',
      'map',
      'stations',
      'compare',
      'timeline',
      'health',
      'types',
      'alerts',
      'sources',
      'info',
    ];
    return validTabs.find(tab => tab === requestedTab) ?? 'home';
  });

  const [selectedStationId, setSelectedStationId] = useState<number | null>(null);
  const [compareStationIds, setCompareStationIds] = useState<number[]>([1, 7, 8, 11]);
  const [activeMapZone, setActiveMapZone] = useState<GeoZone | null>(null);
  const [stations, setStations] = useState<Station[]>([]);
  const [networkHealthSummary, setNetworkHealthSummary] = useState<NetworkHealthSummary | null>(null);
  const [activeAlertCount, setActiveAlertCount] = useState<number>(0);
  const [activeAlerts, setActiveAlerts] = useState<OfficialAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [isCached, setIsCached] = useState(false);
  const [auditTimestamps, setAuditTimestamps] = useState<AuditTimestamps | null>(null);
  const [initError, setInitError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<ServerErrorInfo | null>(null);
  const [isCacheEmpty, setIsCacheEmpty] = useState<boolean>(false);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);

  // Favorites Hook (IndexedDB persistence + Fast Startup Refresh)
  const {
    favoriteIds,
    favoritesData,
    isFavorite,
    toggleFavorite,
    fastRefreshFavorites,
    isFastRefreshing: isFastRefreshingFavorites,
    fastRefreshDuration,
    lastRefreshedAt: lastFavoritesRefresh,
  } = useFavorites();

  // Modals
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAdminSyncOpen, setIsAdminSyncOpen] = useState(false);
  const [isOfflineCenterOpen, setIsOfflineCenterOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem('radiation_france_disclaimer_accepted') !== 'true';
    } catch {
      return false;
    }
  });

  const { latitude, longitude, loading: isLocating, requestPosition } = useGeolocation();

  const loadStations = useCallback(
    async (userLat?: number | null, userLon?: number | null, demoOverride?: boolean) => {
      try {
        const activeDemo = demoOverride !== undefined ? demoOverride : isDemoMode;
        const params: Record<string, unknown> = { demo: activeDemo, limit: 2000 };
        if (userLat != null && userLon != null) {
          params.lat = userLat;
          params.lon = userLon;
        }
        const [res, healthRes, alertsRes] = await Promise.all([
          ApiService.getStations(params),
          ApiService.getNetworkHealthSummary(),
          ApiService.getAlerts({ status: 'ACTIVE' }).catch(() => null),
        ]);

        setStations(res.data);
        setLastUpdated(res.timestamp);
        setIsCached(res.isCached);
        if (healthRes) {
          setNetworkHealthSummary(healthRes);
        }
        if (alertsRes?.data) {
          const officialActive = alertsRes.data.filter(a => a.status === 'ACTIVE');
          setActiveAlerts(officialActive);
          setActiveAlertCount(officialActive.length);
        }
        if (res.timestamps) {
          setAuditTimestamps(res.timestamps);
        }
        if (res.serverError) {
          setServerError(res.serverError);
        } else {
          setServerError(null);
        }
        setIsCacheEmpty(Boolean(res.isCacheEmpty));
        setInitError(null);
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : 'Impossible de joindre le flux de surveillance radiologique.';
        setInitError(message);
      } finally {
        setLoading(false);
        setIsRefreshing(false);
      }
    },
    [isDemoMode]
  );

  useEffect(() => {
    loadStations();
  }, [loadStations]);

  useEffect(() => {
    if (latitude != null && longitude != null) {
      loadStations(latitude, longitude);
    }
  }, [latitude, longitude, loadStations]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadStations(latitude, longitude);
  };

  const handleToggleDemoMode = async () => {
    const next = !isDemoMode;
    setIsDemoMode(next);
    setIsRefreshing(true);
    await loadStations(latitude, longitude, next);
  };

  const nearestStation = useMemo(() => {
    if (stations.length === 0) return null;
    if (latitude != null && longitude != null) {
      const sorted = [...stations].sort(
        (a, b) => (a.distance_km ?? 999999) - (b.distance_km ?? 999999)
      );
      return sorted[0];
    }
    return stations[0];
  }, [stations, latitude, longitude]);

  const handleSelectStation = (stationId: number) => {
    setSelectedStationId(stationId);
  };

  const handleBackFromDetail = () => {
    setSelectedStationId(null);
  };

  const handleTabChange = (tab: NavTab) => {
    setSelectedStationId(null);
    setCurrentTab(tab);
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tab);
    window.history.replaceState(null, '', url);
  };

  const handleOpenCompare = (stationId?: number) => {
    if (stationId && !compareStationIds.includes(stationId)) {
      setCompareStationIds(prev => [stationId, ...prev.slice(0, 3)]);
    }
    handleTabChange('compare');
  };

  const handleMeasureZone = (zone: GeoZone) => {
    setActiveMapZone(zone);
    handleTabChange('map');
    setIsSearchOpen(false);
  };

  const handleClearActiveZone = () => {
    setActiveMapZone(null);
  };

  const userCoords = useMemo(() => {
    if (latitude != null && longitude != null) {
      return { latitude, longitude };
    }
    return null;
  }, [latitude, longitude]);

  return (
    <div className="min-h-screen bg-[var(--rf-app-bg)] text-[var(--rf-app-text)] flex flex-col font-sans antialiased">
      <Header
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenAdminSync={() => setIsAdminSyncOpen(true)}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
        onNavigateToHealth={() => handleTabChange('health')}
        onOpenOfflineCenter={() => setIsOfflineCenterOpen(true)}
        onOpenMenu={() => setIsMenuOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenTour={() => setIsTourOpen(true)}
        isDemoMode={isDemoMode}
        onToggleDemoMode={handleToggleDemoMode}
      />

      <Navigation
        currentTab={currentTab}
        onTabChange={handleTabChange}
        alertCount={activeAlertCount}
      />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 pt-5 pb-24 md:pb-12">
        {/* Demo Mode Banner */}
        {isDemoMode && (
          <div
            style={{
              backgroundColor: 'var(--rf-status-demo-bg)',
              borderColor: 'var(--rf-status-demo-border)',
              color: 'var(--rf-status-demo-text)',
            }}
            className="mb-5 rounded-2xl border p-4 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5">
              <FlaskConical className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="font-bold text-sm">
                  Mode démonstration actif (données d’essai)
                </div>
                <p className="opacity-90 leading-relaxed">
                  Toutes les stations affichées sont identifiées <strong>Démo</strong>. Aucune valeur simulée n’est présentée comme une mesure réelle officielle.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleToggleDemoMode}
              className="self-start sm:self-auto shrink-0 px-3.5 py-2 rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-[var(--rf-app-text)] font-semibold hover:bg-[var(--rf-app-surface-2)] transition text-xs cursor-pointer"
            >
              Revenir aux données réelles
            </button>
          </div>
        )}

        {/* Explicit Server Error / Degradation Banner */}
        {serverError && (
          <div
            style={{
              backgroundColor: 'var(--rf-status-warn-bg)',
              borderColor: 'var(--rf-status-warn-border)',
              color: 'var(--rf-status-warn-text)',
            }}
            className="mb-5 rounded-2xl border p-4 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="font-bold text-sm">
                  Incident serveur temporaire (HTTP {serverError.status})
                </div>
                <p className="opacity-90 leading-relaxed">
                  Le serveur n’a pas pu répondre sur <code className="font-mono">{serverError.endpoint}</code>. Par transparence, aucune fausse donnée n’a été générée : vous consultez le cache local enregistré à{' '}
                  <strong>
                    {auditTimestamps?.cache_timestamp
                      ? safeFormatDateTime(auditTimestamps.cache_timestamp)
                      : 'précédemment'}
                  </strong>{' '}
                  (horodatage de mesure :{' '}
                  <strong>
                    {auditTimestamps?.data_timestamp
                      ? safeFormatDateTime(auditTimestamps.data_timestamp)
                      : 'inconnu'}
                  </strong>
                  ).
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleRefresh()}
              className="self-start sm:self-auto shrink-0 px-3.5 py-2 rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-[var(--rf-app-text)] font-semibold transition text-xs cursor-pointer"
            >
              Réessayer
            </button>
          </div>
        )}

        {/* Empty Cache Notice */}
        {isCacheEmpty && (serverError || initError) && (
          <div
            style={{
              backgroundColor: 'var(--rf-status-info-bg)',
              borderColor: 'var(--rf-status-info-border)',
              color: 'var(--rf-status-info-text)',
            }}
            className="mb-5 rounded-2xl border p-4 text-xs flex items-start gap-2.5"
          >
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <strong>Cache local vide : </strong>
              <span>
                Aucune mesure n’est encore enregistrée sur cet appareil. Une première synchronisation en ligne est nécessaire.
              </span>
            </div>
          </div>
        )}

        {initError && !serverError && (
          <div
            style={{
              backgroundColor: 'var(--rf-status-alert-bg)',
              borderColor: 'var(--rf-status-alert-border)',
              color: 'var(--rf-status-alert-text)',
            }}
            className="mb-5 rounded-2xl border p-4 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <strong>Connexion indisponible : </strong>
                <span>{initError}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleRefresh()}
              className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-[var(--rf-app-text)] font-semibold transition text-xs cursor-pointer"
            >
              Réessayer
            </button>
          </div>
        )}

        {selectedStationId != null ? (
          <StationDetailPage
            stationId={selectedStationId}
            onBack={handleBackFromDetail}
            onCompare={handleOpenCompare}
            isFavorite={isFavorite(selectedStationId)}
            onToggleFavorite={toggleFavorite}
            onNavigateToMethodology={() => handleTabChange('info')}
          />
        ) : (
          <>
            {currentTab === 'home' && (
              <HomePage
                stations={stations}
                nearestStation={nearestStation}
                onTabChange={handleTabChange}
                onSelectStation={handleSelectStation}
                onRequestGeolocation={requestPosition}
                isLocating={isLocating}
                lastUpdated={lastUpdated}
                isCached={isCached}
                auditTimestamps={auditTimestamps}
                favoriteIds={favoriteIds}
                favoritesData={favoritesData}
                onToggleFavorite={toggleFavorite}
                onFastRefreshFavorites={fastRefreshFavorites}
                isFastRefreshingFavorites={isFastRefreshingFavorites}
                fastRefreshDuration={fastRefreshDuration}
                lastFavoritesRefresh={lastFavoritesRefresh}
                onOpenOfflineCenter={() => setIsOfflineCenterOpen(true)}
                networkHealthSummary={networkHealthSummary}
                activeAlerts={activeAlerts}
                isLoading={loading}
              />
            )}

            {currentTab === 'map' && (
              <MapPage
                stations={stations}
                selectedStationId={selectedStationId}
                onSelectStation={handleSelectStation}
                userCoords={userCoords}
                onLocateMe={requestPosition}
                isLocating={isLocating}
                activeZone={activeMapZone}
                onClearActiveZone={handleClearActiveZone}
              />
            )}

            {currentTab === 'stations' && (
              <StationsListPage
                stations={stations}
                onSelectStation={handleSelectStation}
                onCompareStation={handleOpenCompare}
                userCoords={userCoords}
                favoriteIds={favoriteIds}
                onToggleFavorite={toggleFavorite}
              />
            )}

            {currentTab === 'compare' && (
              <CompareStationsPage
                stations={stations}
                onSelectStation={handleSelectStation}
                initialStationIds={compareStationIds}
              />
            )}

            {currentTab === 'timeline' && <TimelinePage />}

            {currentTab === 'health' && (
              <NetworkHealthPage
                onNavigateToTab={handleTabChange}
                onSelectStation={handleSelectStation}
              />
            )}

            {currentTab === 'types' && (
              <MeasurementTypesPage
                stations={stations}
                onTabChange={handleTabChange}
                onSelectStation={handleSelectStation}
              />
            )}

            {currentTab === 'alerts' && <AlertsPage />}

            {currentTab === 'sources' && <SourcesPage />}

            {currentTab === 'info' && <MethodologyPage />}
          </>
        )}
      </main>

      <OfflineIndicator
        lastSyncTimestamp={lastUpdated}
        timestamps={auditTimestamps}
        onOpenCenter={() => setIsOfflineCenterOpen(true)}
      />

      <OfflineCenterModal
        isOpen={isOfflineCenterOpen}
        onClose={() => setIsOfflineCenterOpen(false)}
        lastSyncTimestamp={lastUpdated}
        auditTimestamps={auditTimestamps}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        onNavigateToTab={tab => {
          handleTabChange(tab as NavTab);
          setIsOfflineCenterOpen(false);
        }}
      />

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        stations={stations}
        onSelectStation={handleSelectStation}
        onMeasureZone={handleMeasureZone}
      />

      <SyncAdminModal
        isOpen={isAdminSyncOpen}
        onClose={() => setIsAdminSyncOpen(false)}
        onSyncComplete={handleRefresh}
      />

      <HamburgerMenu
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        currentTab={currentTab}
        onTabChange={handleTabChange}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenDisclaimer={() => setIsDisclaimerOpen(true)}
        onOpenTour={() => setIsTourOpen(true)}
        onOpenOfflineCenter={() => setIsOfflineCenterOpen(true)}
        alertCount={activeAlertCount}
        knownStationsCount={networkHealthSummary?.total_registered_stations ?? stations.length}
        sourcesOnlineCount={networkHealthSummary?.active_sources_count}
        totalSourcesCount={networkHealthSummary?.unavailable_sources_count !== undefined ? 6 : undefined}
      />

      <SystemSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onOpenDisclaimer={() => setIsDisclaimerOpen(true)}
      />

      <LegalDisclaimerModal
        isOpen={isDisclaimerOpen}
        onClose={() => setIsDisclaimerOpen(false)}
      />

      <ContextualTour
        isOpen={isTourOpen}
        onClose={() => setIsTourOpen(false)}
        onNavigateToTab={tab => handleTabChange(tab as NavTab)}
      />
    </div>
  );
}
