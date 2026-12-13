import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, CircleMarker, ImageOverlay } from 'react-leaflet';
import L from 'leaflet';
import type { Station } from '../types/radiation';
import {
  Navigation2,
  Filter,
  CheckSquare,
  Square,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Layers,
  Radio,
  Sparkles,
  AlertTriangle,
  Info,
  X,
  Compass,
  Plus,
  Minus,
  CheckCircle2,
} from 'lucide-react';
import {
  generateHeatmapDataUrl,
  interpolatePointDose,
  FRANCE_INTERPOLATION_BOUNDS,
  type InterpolatedPointResult,
} from '../utils/interpolation';
import { safeFormatDateTime } from '../utils/dateUtils';
import { explainMapPopupStation } from '../utils/stationExplainer';
import { HelpTooltip } from './HelpTooltip';
import { DataNatureBadge } from './DataNatureBadge';

export interface RadiationMapProps {
  stations: Station[];
  selectedStationId?: number | null;
  onSelectStation?: (stationId: number) => void;
  userCoords?: { latitude: number; longitude: number } | null;
  onLocateMe?: () => void;
  isLocating?: boolean;
  observationMode?: string;
  onObservationModeChange?: (mode: string) => void;
  radionuclideFilter?: string;
  onRadionuclideFilterChange?: (nuclide: string) => void;
  aerosolUnit?: 'ubqm3' | 'bqm3';
  onAerosolUnitChange?: (unit: 'ubqm3' | 'bqm3') => void;
  focusCoords?: [number, number] | null;
  focusZoom?: number;
}

function createMarkerIcon(
  value: number | undefined | null,
  isOfficial: boolean,
  dataNature?: string,
  _isSimulated?: boolean,
  sourceCode?: string,
  measurementType?: string,
  _unit?: string,
  isOffline?: boolean,
  isCitizen?: boolean,
  isCatalogOnly?: boolean
) {
  let bg = '#287CA5';
  let border = 'border: 2px solid #ffffff;';
  let badgeIcon = '';

  const hasValue = typeof value === 'number' && value > 0 && dataNature !== 'UNAVAILABLE';

  if (isCatalogOnly) {
    bg = '#335C75';
    border = 'border: 2px dashed #7DD3FC; opacity: 0.92;';
    badgeIcon = `<span style="position: absolute; top: -4px; right: -4px; background: #1E4963; color: #E0F2FE; font-size: 7px; font-weight: 700; width: 13px; height: 13px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 1.5px solid #fff;" title="Répertoire Téléray ASNR (flux brut non ouvert)">T</span>`;
  } else if (isOffline) {
    bg = '#64748B';
    border = 'border: 2px dashed #CBD5E1; opacity: 0.82;';
    badgeIcon = `<span style="position: absolute; top: -4px; right: -4px; background: #475569; color: #fff; font-size: 8px; width: 13px; height: 13px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 1.5px solid #fff;">–</span>`;
  } else if (isCitizen || sourceCode === 'OPENRADIATION' || sourceCode === 'SAFECAST') {
    bg = '#7C3AED';
    border = 'border: 2px dashed #DDD6FE;';
    badgeIcon = `<span style="position: absolute; top: -4px; right: -4px; background: #6D28D9; color: #fff; font-size: 7px; font-weight: 700; width: 13px; height: 13px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 1.5px solid #fff;" title="Capteur citoyen">C</span>`;
  } else if (
    isOfficial ||
    sourceCode === 'TELERAY' ||
    sourceCode === 'OPERA_AIR' ||
    sourceCode === 'HYDROTELERAY'
  ) {
    if (measurementType === 'ATMOSPHERIC_AEROSOLS' || sourceCode === 'OPERA_AIR') {
      bg = '#0F766E';
      border = 'border: 2px solid #5EEAD4;';
      badgeIcon = `<span style="position: absolute; bottom: -4px; right: -4px; background: #115E59; color: #fff; font-size: 7px; font-weight: 700; width: 13px; height: 13px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 1.5px solid #fff;">A</span>`;
    } else if (measurementType === 'WATER_RADIOACTIVITY' || sourceCode === 'HYDROTELERAY') {
      bg = '#0369A1';
      border = 'border: 2px solid #7DD3FC;';
      badgeIcon = `<span style="position: absolute; bottom: -4px; right: -4px; background: #075985; color: #fff; font-size: 7px; font-weight: 700; width: 13px; height: 13px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 1.5px solid #fff;">E</span>`;
    } else {
      if (hasValue && value > 180) {
        bg = '#B45309';
        border = 'border: 2px solid #FDE68A;';
      } else if (hasValue && value > 120) {
        bg = '#047857';
        border = 'border: 2px solid #A7F3D0;';
      } else {
        bg = '#174A68';
        border = 'border: 2px solid #BAE6FD;';
      }
    }
  }

  let valText = '—';
  if (hasValue && !isOffline && !isCatalogOnly) {
    if (measurementType === 'ATMOSPHERIC_AEROSOLS' || sourceCode === 'OPERA_AIR') {
      valText = value < 1 ? value.toFixed(1) : Math.round(value).toString();
    } else if (measurementType === 'WATER_RADIOACTIVITY' || sourceCode === 'HYDROTELERAY') {
      valText = value.toFixed(1);
    } else {
      valText = Math.round(value).toString();
    }
  }

  return L.divIcon({
    className: 'custom-radiation-marker',
    html: `
      <div style="
        position: relative;
        background: ${bg};
        color: #ffffff;
        width: 34px;
        height: 34px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: 'JetBrains Mono', monospace;
        font-size: 10px;
        font-weight: 700;
        box-shadow: 0 3px 10px rgba(16, 29, 43, 0.35);
        ${border}
      ">
        ${valText}
        ${badgeIcon}
      </div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -18],
  });
}

function createClusterIcon(count: number, avgDose: number | null) {
  let bg = '#174A68';
  let border = '#BAE6FD';
  if (avgDose && avgDose > 130) {
    bg = '#B45309';
    border = '#FDE68A';
  } else if (avgDose && avgDose > 90) {
    bg = '#047857';
    border = '#A7F3D0';
  }

  return L.divIcon({
    className: 'radiation-cluster-marker',
    html: `
      <div style="
        position: relative;
        width: 42px;
        height: 42px;
        border-radius: 50%;
        background: ${bg};
        border: 2px solid ${border};
        color: #ffffff;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 12px rgba(16, 29, 43, 0.35);
        font-family: 'JetBrains Mono', monospace;
        cursor: pointer;
      ">
        <span style="font-size: 13px; font-weight: 800; line-height: 1;">${count}</span>
        ${avgDose ? `<span style="font-size: 8px; opacity: 0.92; line-height: 1; margin-top: 2px;">${avgDose}</span>` : ''}
      </div>
    `,
    iconSize: [42, 42],
    iconAnchor: [21, 21],
  });
}

function MapRecenter({ coords, zoom }: { coords?: [number, number] | null; zoom?: number }) {
  const map = useMap();
  useEffect(() => {
    if (coords) {
      map.setView(coords, zoom || map.getZoom(), { animate: true });
    }
  }, [coords, zoom, map]);
  return null;
}

function MapInstanceBridge({ onMapReady }: { onMapReady: (map: L.Map) => void }) {
  const map = useMap();
  useEffect(() => {
    onMapReady(map);
  }, [map, onMapReady]);
  return null;
}

function MapSamplingHandler({
  onSample,
  active,
}: {
  onSample: (lat: number, lon: number) => void;
  active: boolean;
}) {
  const map = useMap();
  useEffect(() => {
    if (!active) return;
    const clickHandler = (e: L.LeafletMouseEvent) => {
      onSample(e.latlng.lat, e.latlng.lng);
    };
    map.on('click', clickHandler);
    return () => {
      map.off('click', clickHandler);
    };
  }, [map, onSample, active]);
  return null;
}

function StationsRenderLayer({
  stations,
  onSelectStation,
  aerosolUnit,
  useClustering,
  visible,
}: {
  stations: Station[];
  onSelectStation?: (id: number) => void;
  aerosolUnit?: 'ubqm3' | 'bqm3';
  useClustering: boolean;
  visible: boolean;
}) {
  const map = useMap();
  const [zoom, setZoom] = useState<number>(() => map.getZoom());

  useEffect(() => {
    const handleZoom = () => setZoom(map.getZoom());
    map.on('zoomend', handleZoom);
    return () => {
      map.off('zoomend', handleZoom);
    };
  }, [map]);

  const { clusters, individualStations } = useMemo(() => {
    if (!visible) return { clusters: [], individualStations: [] };
    if (!useClustering || zoom >= 10) {
      return { clusters: [], individualStations: stations };
    }

    const cellSize = zoom <= 6 ? 1.4 : zoom === 7 ? 0.9 : zoom === 8 ? 0.5 : 0.3;
    const grid = new Map<string, Station[]>();

    stations.forEach(s => {
      const key = `${Math.round(s.latitude / cellSize)}_${Math.round(s.longitude / cellSize)}`;
      const existing = grid.get(key) || [];
      existing.push(s);
      grid.set(key, existing);
    });

    const cls: Array<{
      id: string;
      center: [number, number];
      stations: Station[];
      count: number;
      avgDose: number | null;
    }> = [];
    const ind: Station[] = [];

    grid.forEach((stList, key) => {
      if (stList.length === 1) {
        ind.push(stList[0]);
      } else {
        const avgLat = stList.reduce((acc, s) => acc + s.latitude, 0) / stList.length;
        const avgLon = stList.reduce((acc, s) => acc + s.longitude, 0) / stList.length;

        const vals = stList
          .filter(s => !s.measurement_type || s.measurement_type === 'AMBIENT_GAMMA_DOSE_RATE')
          .map(s => s.latest_measurement?.value)
          .filter((v): v is number => typeof v === 'number' && v > 0);
        const avgDose =
          vals.length > 0 ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;

        cls.push({
          id: `cluster-${key}`,
          center: [avgLat, avgLon],
          stations: stList,
          count: stList.length,
          avgDose,
        });
      }
    });

    return { clusters: cls, individualStations: ind };
  }, [stations, zoom, useClustering, visible]);

  if (!visible) return null;

  return (
    <>
      {clusters.map(c => {
        const icon = createClusterIcon(c.count, c.avgDose);
        return (
          <Marker
            key={c.id}
            position={c.center}
            icon={icon}
            eventHandlers={{
              click: () => {
                map.setView(c.center, Math.min(12, zoom + 2), { animate: true });
              },
            }}
          >
            <Popup maxWidth={280}>
              <div className="p-1.5 space-y-2 text-xs">
                <div className="border-b border-[var(--rf-app-border)] pb-1.5 flex items-center justify-between gap-2">
                  <div className="font-bold">Regroupement ({c.count} stations)</div>
                  {c.avgDose !== null && (
                    <span className="font-semibold px-1.5 py-0.5 rounded bg-[var(--rf-app-surface-2)] tabular-data">
                      Moy. {c.avgDose} nSv/h
                    </span>
                  )}
                </div>

                <div className="max-h-36 overflow-y-auto space-y-1 divide-y divide-[var(--rf-app-border)]/50">
                  {c.stations.map(st => {
                    const stVal = st.latest_measurement?.value;
                    const stUnit = st.latest_measurement?.unit || st.unit || 'nSv/h';
                    const hasNumeric =
                      typeof stVal === 'number' &&
                      st.data_nature !== 'UNAVAILABLE' &&
                      st.latest_measurement?.data_nature !== 'UNAVAILABLE';
                    return (
                      <div key={st.id} className="pt-1 flex items-center justify-between gap-2">
                        <span className="truncate max-w-[165px] font-medium">
                          {st.commune || st.name}
                        </span>
                        <span className="font-semibold tabular-data shrink-0">
                          {hasNumeric ? `${stVal.toFixed(1)} ${stUnit}` : '—'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => map.setView(c.center, Math.min(12, zoom + 2), { animate: true })}
                  className="w-full py-1.5 px-3 rounded-lg bg-[#174A68] text-white text-xs font-semibold cursor-pointer"
                >
                  Zoomer sur ce secteur
                </button>
              </div>
            </Popup>
          </Marker>
        );
      })}

      {individualStations.map(station => {
        const latest = station.latest_measurement;
        const val = latest?.value;
        const isDemo = Boolean(
          station.is_simulated ||
            station.data_nature === 'DEMO' ||
            latest?.is_simulated ||
            latest?.data_nature === 'DEMO'
        );
        const measType =
          station.measurement_type || latest?.measurement_type || 'AMBIENT_GAMMA_DOSE_RATE';
        const unit =
          latest?.unit ||
          station.unit ||
          (measType === 'ATMOSPHERIC_AEROSOLS'
            ? 'µBq/m³'
            : measType === 'WATER_RADIOACTIVITY'
            ? 'Bq/L'
            : 'nSv/h');

        const isOfficial = Boolean(station.is_official);
        const isCatalogOnly = Boolean(
          isOfficial &&
            (station.data_nature === 'UNAVAILABLE' || latest?.data_nature === 'UNAVAILABLE')
        );
        const isOffline =
          !isCatalogOnly &&
          (station.is_active === false ||
            latest?.quality_status === 'MISSING' ||
            latest?.quality_status === 'STALE');
        const isCitizen =
          station.source_code === 'OPENRADIATION' ||
          station.source_code === 'SAFECAST' ||
          !station.is_official;

        const icon = createMarkerIcon(
          val,
          isOfficial,
          station.data_nature || latest?.data_nature,
          isDemo,
          station.source_code,
          measType,
          unit,
          isOffline,
          isCitizen,
          isCatalogOnly
        );

        let displayVal = '—';
        if (
          typeof val === 'number' &&
          !isOffline &&
          !isCatalogOnly &&
          latest?.data_nature !== 'UNAVAILABLE'
        ) {
          if (measType === 'ATMOSPHERIC_AEROSOLS' || station.source_code === 'OPERA_AIR') {
            displayVal =
              aerosolUnit === 'bqm3'
                ? `${(val * 1e-6).toExponential(2)} Bq/m³`
                : `${val.toFixed(2)} µBq/m³`;
          } else if (measType === 'WATER_RADIOACTIVITY' || station.source_code === 'HYDROTELERAY') {
            displayVal = `${val.toFixed(1)} Bq/L`;
          } else {
            displayVal = `${val.toFixed(1)} nSv/h`;
          }
        }

        const formattedDate = safeFormatDateTime(latest?.measured_at, 'Horodatage non disponible');
        const catalogNotice =
          (latest as { notice?: string } | undefined)?.notice ||
          'Répertoire officiel ASNR : télémesure directe non ouverte en flux public.';
        const contextInfo =
          !isOffline && !isCatalogOnly ? explainMapPopupStation(station) : null;

        return (
          <Marker
            key={station.id}
            position={[station.latitude, station.longitude]}
            icon={icon}
          >
            <Popup maxWidth={310} minWidth={255}>
              <div className="p-1.5 space-y-2 text-xs">
                <div>
                  <div className="font-bold text-sm leading-tight">{station.name}</div>
                  <div className="text-[11px] text-[var(--rf-app-muted)] mt-0.5">
                    {station.commune || 'Localisation fixe'}
                    {station.department_code ? ` (${station.department_code})` : ''}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                  <span className="font-semibold px-2 py-0.5 rounded bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)]">
                    {isCitizen ? 'Capteur citoyen' : `Officiel (${station.source_name || station.source_code})`}
                  </span>
                  <span className="font-medium px-2 py-0.5 rounded bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)]">
                    {isCatalogOnly
                      ? 'Répertoire ASNR (flux non ouvert)'
                      : isOffline
                      ? 'Ancienne / hors flux'
                      : 'Mesure disponible'}
                  </span>
                  <DataNatureBadge
                    dataNature={station.data_nature || latest?.data_nature}
                    isSimulated={latest?.is_simulated ?? station.is_simulated}
                    validationStatus={station.validation_status}
                    compact
                  />
                </div>

                <div className="rounded-lg border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/70 p-2.5">
                  <div className="text-[11px] text-[var(--rf-app-muted)]">
                    {isCatalogOnly ? 'Disponibilité du flux' : 'Dernière valeur'}
                  </div>
                  <div className="text-lg font-bold tabular-data">{displayVal}</div>
                  <div className="text-[11px] text-[var(--rf-app-muted)] mt-0.5 tabular-data">
                    {isCatalogOnly ? catalogNotice : formattedDate}
                  </div>
                </div>

                {contextInfo && (
                  <div
                    className="rounded-lg border p-2.5 space-y-1"
                    style={{
                      backgroundColor: `var(--rf-status-${contextInfo.tone}-bg)`,
                      borderColor: `var(--rf-status-${contextInfo.tone}-border)`,
                      color: `var(--rf-status-${contextInfo.tone}-text)`,
                    }}
                  >
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold leading-tight">
                        {contextInfo.tone === 'warn' ? (
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        ) : contextInfo.tone === 'info' ? (
                          <Info className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>{contextInfo.badge}</span>
                      </span>
                      {contextInfo.baselineText && (
                        <span className="text-[10px] font-semibold opacity-90 tabular-data">
                          {contextInfo.baselineText}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] leading-snug opacity-95">
                      {contextInfo.explanation}
                    </p>
                  </div>
                )}

                {onSelectStation && (
                  <button
                    type="button"
                    onClick={() => onSelectStation(station.id)}
                    className="w-full py-2 px-3 rounded-lg bg-[#174A68] hover:bg-[#287CA5] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <span>Ouvrir la fiche station</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </Popup>
          </Marker>
        );
      })}
    </>
  );
}

export const RadiationMap: React.FC<RadiationMapProps> = ({
  stations,
  selectedStationId,
  onSelectStation,
  userCoords,
  onLocateMe,
  isLocating,
  observationMode = 'ALL',
  onObservationModeChange,
  radionuclideFilter = 'ALL',
  onRadionuclideFilterChange,
  aerosolUnit = 'ubqm3',
  focusCoords,
  focusZoom,
}) => {
  const [viewMode, setViewMode] = useState<'STATIONS' | 'DISTRIBUTION' | 'COMBINED'>('COMBINED');
  const [distributionOpacity, setDistributionOpacity] = useState<number>(0.5);
  const [showMethodologyModal, setShowMethodologyModal] = useState<boolean>(false);

  const [sampledPoint, setSampledPoint] = useState<{
    lat: number;
    lon: number;
    result: InterpolatedPointResult | null;
  } | null>(null);

  const [sourcesFilter, setSourcesFilter] = useState({
    teleray: true,
    opera_air: true,
    hydroteleray: true,
    openradiation: true,
    safecast: true,
    eurdep: true,
  });

  const [statusFilter, setStatusFilter] = useState({
    active: true,
    ancienne: true,
  });

  const [measTypeFilter, setMeasTypeFilter] = useState<
    'ALL' | 'GAMMA' | 'AEROSOLS' | 'WATER' | 'SPECTROMETRY'
  >('ALL');
  const [timePeriodFilter, setTimePeriodFilter] = useState<'ALL' | '1h' | '24h' | '7d'>('ALL');
  const [displayStyleFilter, setDisplayStyleFilter] = useState<
    'ALL' | 'ACTIVE' | 'OFFLINE' | 'CITIZEN' | 'OFFICIAL'
  >('ALL');
  const [useClustering, setUseClustering] = useState<boolean>(true);
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
  const [mapInstance, setMapInstance] = useState<L.Map | null>(null);

  const toggleSource = (key: keyof typeof sourcesFilter) => {
    setSourcesFilter(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleStatus = (key: keyof typeof statusFilter) => {
    setStatusFilter(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleResetFilters = () => {
    setSourcesFilter({
      teleray: true,
      opera_air: true,
      hydroteleray: true,
      openradiation: true,
      safecast: true,
      eurdep: true,
    });
    setStatusFilter({ active: true, ancienne: true });
    setMeasTypeFilter('ALL');
    setTimePeriodFilter('ALL');
    setDisplayStyleFilter('ALL');
    onObservationModeChange?.('ALL');
    onRadionuclideFilterChange?.('ALL');
  };

  const filteredStations = useMemo(() => {
    const now = Date.now();

    return stations.filter(s => {
      // 1. Filtrage par mode d'observation (Milieu)
      if (observationMode && observationMode !== 'ALL') {
        if (observationMode === 'AMBIENT_GAMMA') {
          if (
            !(
              !s.measurement_type ||
              s.measurement_type === 'AMBIENT_GAMMA_DOSE_RATE' ||
              s.source_code === 'TELERAY' ||
              s.source_code === 'EURDEP'
            )
          ) {
            return false;
          }
        } else if (observationMode === 'ATMOSPHERIC_AEROSOLS') {
          if (!(s.source_code === 'OPERA_AIR' || s.measurement_type === 'ATMOSPHERIC_AEROSOLS')) {
            return false;
          }
        } else if (observationMode === 'WATER_RADIOACTIVITY') {
          if (!(s.source_code === 'HYDROTELERAY' || s.measurement_type === 'WATER_RADIOACTIVITY')) {
            return false;
          }
        } else if (observationMode === 'CITIZEN_DATA') {
          if (
            !(
              s.source_code === 'OPENRADIATION' ||
              s.source_code === 'SAFECAST' ||
              s.network_tier === 'PARTICIPATORY'
            )
          ) {
            return false;
          }
        }
      }

      // 2. Filtrage par radionucléide ciblé (OPERA-Air / spectrométrie)
      if (radionuclideFilter && radionuclideFilter !== 'ALL') {
        const targetNuclide = radionuclideFilter.toUpperCase();
        const matchesNuclide =
          Boolean(s.radionuclide_focus?.toUpperCase().includes(targetNuclide)) ||
          Boolean(
            s.opera_air_meta?.nuclides?.some(n => n.nuclide.toUpperCase() === targetNuclide)
          );
        if (!matchesNuclide) return false;
      }

      // 3. Filtrage par réseau / source exact
      const sourceMatches =
        (sourcesFilter.teleray && s.source_code === 'TELERAY') ||
        (sourcesFilter.opera_air && s.source_code === 'OPERA_AIR') ||
        (sourcesFilter.hydroteleray && s.source_code === 'HYDROTELERAY') ||
        (sourcesFilter.openradiation && s.source_code === 'OPENRADIATION') ||
        (sourcesFilter.safecast && s.source_code === 'SAFECAST') ||
        (sourcesFilter.eurdep && s.source_code === 'EURDEP');

      if (!sourceMatches) return false;

      // 4. Fraîcheur & statut répertoire
      const hasMeasuredAt = Boolean(s.latest_measurement?.measured_at);
      const measuredAtTime = hasMeasuredAt
        ? new Date(s.latest_measurement!.measured_at).getTime()
        : 0;
      const ageMs =
        hasMeasuredAt && Number.isFinite(measuredAtTime) ? now - measuredAtTime : Infinity;

      const isCatalogOnly = Boolean(
        s.is_official &&
          (s.data_nature === 'UNAVAILABLE' || s.latest_measurement?.data_nature === 'UNAVAILABLE')
      );
      const isAncienne =
        isCatalogOnly ||
        s.is_active === false ||
        s.latest_measurement?.quality_status === 'STALE' ||
        s.latest_measurement?.quality_status === 'MISSING' ||
        ageMs > 86400000;

      const statusMatches =
        (statusFilter.active && !isAncienne) || (statusFilter.ancienne && isAncienne);

      if (!statusMatches) return false;

      // 5. Type de mesure
      if (measTypeFilter === 'GAMMA') {
        if (!(!s.measurement_type || s.measurement_type === 'AMBIENT_GAMMA_DOSE_RATE')) return false;
      } else if (measTypeFilter === 'AEROSOLS') {
        if (!(s.measurement_type === 'ATMOSPHERIC_AEROSOLS' || s.source_code === 'OPERA_AIR')) {
          return false;
        }
      } else if (measTypeFilter === 'WATER') {
        if (!(s.measurement_type === 'WATER_RADIOACTIVITY' || s.source_code === 'HYDROTELERAY')) {
          return false;
        }
      } else if (measTypeFilter === 'SPECTROMETRY') {
        if (!(s.measurement_type === 'GAMMA_SPECTROMETRY' || Boolean(s.radionuclide_focus))) {
          return false;
        }
      }

      // 6. Fenêtre temporelle explicite (uniquement si l'utilisateur restreint à 1h / 24h / 7j)
      if (timePeriodFilter === '1h' && ageMs > 3600000) return false;
      if (timePeriodFilter === '24h' && ageMs > 86400000) return false;
      if (timePeriodFilter === '7d' && ageMs > 604800000) return false;

      // 7. Catégorie / style
      if (displayStyleFilter === 'ACTIVE' && isAncienne) return false;
      if (displayStyleFilter === 'OFFLINE' && !isAncienne) return false;
      if (displayStyleFilter === 'CITIZEN' && s.is_official) return false;
      if (displayStyleFilter === 'OFFICIAL' && !s.is_official) return false;

      return true;
    });
  }, [
    stations,
    observationMode,
    radionuclideFilter,
    sourcesFilter,
    statusFilter,
    measTypeFilter,
    timePeriodFilter,
    displayStyleFilter,
  ]);

  const heatmapDataUrl = useMemo(() => {
    if (viewMode === 'STATIONS') return null;
    return generateHeatmapDataUrl(stations, FRANCE_INTERPOLATION_BOUNDS, 250, 250);
  }, [stations, viewMode]);

  const handleMapSampleClick = useCallback(
    (lat: number, lon: number) => {
      if (viewMode === 'STATIONS') return;
      const result = interpolatePointDose(lat, lon, stations);
      setSampledPoint({ lat, lon, result });
    },
    [stations, viewMode]
  );

  const targetCoords = useMemo<[number, number] | null>(() => {
    if (focusCoords) return focusCoords;
    if (selectedStationId) {
      const s = stations.find(st => st.id === selectedStationId);
      if (s) return [s.latitude, s.longitude];
    }
    if (userCoords) return [userCoords.latitude, userCoords.longitude];
    return null;
  }, [focusCoords, selectedStationId, userCoords, stations]);

  const defaultCenter: [number, number] = [46.603354, 1.888334];
  const defaultZoom = 6;

  const sourceCounts = useMemo(
    () => ({
      teleray: stations.filter(s => s.source_code === 'TELERAY').length,
      opera_air: stations.filter(s => s.source_code === 'OPERA_AIR').length,
      hydroteleray: stations.filter(s => s.source_code === 'HYDROTELERAY').length,
      openradiation: stations.filter(s => s.source_code === 'OPENRADIATION').length,
      safecast: stations.filter(s => s.source_code === 'SAFECAST').length,
      eurdep: stations.filter(s => s.source_code === 'EURDEP').length,
    }),
    [stations]
  );

  const franceBounds: L.LatLngBoundsExpression = [
    [FRANCE_INTERPOLATION_BOUNDS.south, FRANCE_INTERPOLATION_BOUNDS.west],
    [FRANCE_INTERPOLATION_BOUNDS.north, FRANCE_INTERPOLATION_BOUNDS.east],
  ];

  const showStations = viewMode === 'STATIONS' || viewMode === 'COMBINED';
  const showDistribution = viewMode === 'DISTRIBUTION' || viewMode === 'COMBINED';

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden bg-[var(--rf-app-surface)] flex flex-col">
      {/* Precaution Banner when IDW surface is displayed */}
      {showDistribution && (
        <div
          style={{
            backgroundColor: 'var(--rf-status-warn-bg)',
            borderColor: 'var(--rf-status-warn-border)',
            color: 'var(--rf-status-warn-text)',
          }}
          className="z-30 shrink-0 border-b px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <div className="leading-snug">
              <strong>Nappe de distribution estimée (IDW) :</strong> cette coloration continue est une interpolation mathématique. Seules les stations ponctuelles sont des mesures physiques.
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowMethodologyModal(true)}
            data-demo-id="carte-idw-comprendre"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-[var(--rf-app-text)] text-xs font-semibold transition shrink-0 cursor-pointer"
          >
            <Info className="w-3.5 h-3.5" />
            <span>Comprendre</span>
          </button>
        </div>
      )}

      {/* Map Viewport */}
      <div className="relative flex-1 min-h-0 w-full">
        <MapContainer
          center={defaultCenter}
          zoom={defaultZoom}
          zoomControl={false}
          className="w-full h-full z-10"
          scrollWheelZoom={true}
        >
          <MapInstanceBridge onMapReady={setMapInstance} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            className="map-tiles"
          />

          {targetCoords && (
            <MapRecenter
              coords={targetCoords}
              zoom={focusZoom || (focusCoords ? 10 : selectedStationId ? 11 : 9)}
            />
          )}

          {userCoords && (
            <CircleMarker
              center={[userCoords.latitude, userCoords.longitude]}
              radius={8}
              pathOptions={{
                color: '#287CA5',
                fillColor: '#174A68',
                fillOpacity: 0.9,
                weight: 3,
              }}
            >
              <Popup>
                <div className="text-xs p-1">
                  <strong>Votre position approximative</strong>
                </div>
              </Popup>
            </CircleMarker>
          )}

          {showDistribution && heatmapDataUrl && (
            <ImageOverlay
              url={heatmapDataUrl}
              bounds={franceBounds}
              opacity={distributionOpacity}
              zIndex={12}
            />
          )}

          <MapSamplingHandler onSample={handleMapSampleClick} active={showDistribution} />

          {sampledPoint && sampledPoint.result && (
            <CircleMarker
              center={[sampledPoint.lat, sampledPoint.lon]}
              radius={7}
              pathOptions={{
                color: '#D97706',
                fillColor: '#F59E0B',
                fillOpacity: 0.95,
                weight: 2,
              }}
            >
              <Popup maxWidth={280}>
                <div className="p-1.5 space-y-2 text-xs">
                  <div className="border-b border-[var(--rf-app-border)] pb-1">
                    <span className="font-bold block">Estimation interpolée (non mesurée)</span>
                    <span className="text-[11px] text-[var(--rf-app-muted)] tabular-data">
                      {sampledPoint.lat.toFixed(3)}° N, {sampledPoint.lon.toFixed(3)}° E
                    </span>
                  </div>

                  <div className="rounded-lg border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/70 p-2 tabular-data">
                    <div className="text-[11px] text-[var(--rf-app-muted)]">Ordre de grandeur estimé</div>
                    <div className="text-lg font-bold">~{sampledPoint.result.estimatedDose} nSv/h</div>
                    <div className="text-[11px] text-[var(--rf-app-muted)]">
                      Indice de confiance : {sampledPoint.result.confidencePercent} %
                    </div>
                  </div>

                  <div className="text-[11px] space-y-0.5 text-[var(--rf-app-text-secondary)]">
                    <div>
                      Station la plus proche : <strong>{sampledPoint.result.nearestStationName}</strong>
                    </div>
                    <div>
                      Distance : {sampledPoint.result.distanceKm} km · Mesure :{' '}
                      <strong>{sampledPoint.result.nearestStationDose.toFixed(1)} nSv/h</strong>
                    </div>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          )}

          <StationsRenderLayer
            stations={filteredStations}
            onSelectStation={onSelectStation}
            aerosolUnit={aerosolUnit}
            useClustering={useClustering && filteredStations.length > 25}
            visible={showStations}
          />
        </MapContainer>

        {/* Top-Left: View Mode Switcher */}
        <div className="absolute top-3 left-3 z-20 flex flex-col gap-2 max-w-[calc(100vw-2rem)] sm:max-w-none">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--rf-app-surface)]/95 border border-[var(--rf-app-border)] shadow-md backdrop-blur-md text-xs">
            <button
              type="button"
              onClick={() => setViewMode('STATIONS')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                viewMode === 'STATIONS'
                  ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824]'
                  : 'text-[var(--rf-app-text-secondary)] hover:text-[var(--rf-app-text)]'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Stations</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('DISTRIBUTION')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                viewMode === 'DISTRIBUTION'
                  ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824]'
                  : 'text-[var(--rf-app-text-secondary)] hover:text-[var(--rf-app-text)]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Distribution</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('COMBINED')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                viewMode === 'COMBINED'
                  ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824]'
                  : 'text-[var(--rf-app-text-secondary)] hover:text-[var(--rf-app-text)]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Combinée</span>
            </button>

            <div className="px-0.5">
              <HelpTooltip
                title="Couches cartographiques"
                position="bottom"
                align="start"
                content="Affichez uniquement les balises physiques, la surface d’interpolation estimée, ou les deux ensemble."
              />
            </div>
          </div>

          {showDistribution && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--rf-app-surface)]/95 border border-[var(--rf-app-border)] shadow-md text-xs text-[var(--rf-app-text-secondary)] self-start">
              <span>Opacité :</span>
              <input
                type="range"
                min="0.2"
                max="0.85"
                step="0.05"
                value={distributionOpacity}
                onChange={e => setDistributionOpacity(parseFloat(e.target.value))}
                className="w-20 accent-[#174A68] dark:accent-[#4BA3D0] cursor-pointer"
                aria-label="Opacité de la couche de distribution"
              />
              <span className="font-semibold text-[var(--rf-app-text)] tabular-data">
                {Math.round(distributionOpacity * 100)} %
              </span>
            </div>
          )}

          {/* Clean non-overlapping Zoom Controls */}
          <div className="inline-flex flex-col rounded-xl bg-[var(--rf-app-surface)]/95 border border-[var(--rf-app-border)] shadow-md backdrop-blur-md self-start overflow-hidden">
            <button
              type="button"
              onClick={() => mapInstance?.zoomIn()}
              className="p-2 text-[var(--rf-app-text)] hover:bg-[var(--rf-app-surface-2)] border-b border-[var(--rf-app-border)] transition cursor-pointer"
              title="Zoomer"
              aria-label="Zoomer sur la carte"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => mapInstance?.zoomOut()}
              className="p-2 text-[var(--rf-app-text)] hover:bg-[var(--rf-app-surface-2)] transition cursor-pointer"
              title="Dézoomer"
              aria-label="Dézoomer sur la carte"
            >
              <Minus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Top-Right: Locate + Filter Drawer (bounded cleanly within map container) */}
        <div className="absolute top-3 right-3 bottom-3 z-20 flex flex-col items-end gap-2 max-w-[calc(100%-1.5rem)] sm:max-w-[360px] pointer-events-none">
          <div className="flex items-center gap-2 pointer-events-auto shrink-0">
            {onLocateMe && (
              <button
                type="button"
                onClick={onLocateMe}
                disabled={isLocating}
                className="flex items-center gap-1.5 rounded-xl bg-[var(--rf-app-surface)]/95 hover:bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] px-3 py-1.5 text-xs font-semibold text-[var(--rf-app-text)] shadow-md backdrop-blur-md transition disabled:opacity-50 cursor-pointer"
                title="Centrer sur ma position"
              >
                <Navigation2
                  className={`w-3.5 h-3.5 text-[#174A68] dark:text-[#62B8E4] ${
                    isLocating ? 'animate-spin' : ''
                  }`}
                />
                <span className="hidden sm:inline">Ma position</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              data-demo-id="carte-filtres"
              aria-expanded={isFilterOpen}
              className="flex items-center gap-2 rounded-xl bg-[var(--rf-app-surface)]/95 hover:bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] px-3 py-1.5 text-xs font-semibold text-[var(--rf-app-text)] shadow-md backdrop-blur-md transition cursor-pointer"
            >
              <Filter className="w-3.5 h-3.5 text-[#174A68] dark:text-[#62B8E4]" />
              <span>Filtres</span>
              <span className="px-1.5 py-0.5 rounded-md bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-[11px] tabular-data">
                {filteredStations.length}/{stations.length}
              </span>
              {isFilterOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {isFilterOpen && (
            <div className="pointer-events-auto w-full rounded-2xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] p-3.5 shadow-xl text-xs space-y-3 flex-initial min-h-0 overflow-y-auto overscroll-contain">
              <div className="flex items-center justify-between border-b border-[var(--rf-app-border)] pb-2">
                <span className="font-bold text-[var(--rf-app-text)]">Filtres cartographiques</span>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs text-[#174A68] dark:text-[#62B8E4] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Réinitialiser</span>
                </button>
              </div>

              {/* 1. Sources */}
              <div className="space-y-1.5">
                <div className="font-semibold text-[var(--rf-app-muted)]">Réseaux et sources</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { key: 'teleray' as const, label: 'Téléray / ASNR', count: sourceCounts.teleray },
                    { key: 'opera_air' as const, label: 'OPERA-Air', count: sourceCounts.opera_air },
                    { key: 'hydroteleray' as const, label: 'HydroTéléray', count: sourceCounts.hydroteleray },
                    { key: 'openradiation' as const, label: 'OpenRadiation', count: sourceCounts.openradiation },
                    { key: 'safecast' as const, label: 'Safecast', count: sourceCounts.safecast },
                    { key: 'eurdep' as const, label: 'EURDEP', count: sourceCounts.eurdep },
                  ].map(item => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => toggleSource(item.key)}
                      className={`flex items-center gap-2 p-2 rounded-xl border text-left transition cursor-pointer ${
                        sourcesFilter[item.key]
                          ? 'border-[#174A68] bg-[#174A68]/10 dark:border-[#4BA3D0] dark:bg-[#4BA3D0]/15 text-[var(--rf-app-text)]'
                          : 'border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/50 text-[var(--rf-app-muted)]'
                      }`}
                    >
                      {sourcesFilter[item.key] ? (
                        <CheckSquare className="w-4 h-4 text-[#174A68] dark:text-[#62B8E4] shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="font-semibold truncate">{item.label}</div>
                        <div className="text-[11px] opacity-80 tabular-data">{item.count}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Fraîcheur */}
              <div className="space-y-1.5 border-t border-[var(--rf-app-border)] pt-2.5">
                <div className="font-semibold text-[var(--rf-app-muted)]">Fraîcheur des mesures</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => toggleStatus('active')}
                    className={`flex items-center gap-2 p-2 rounded-xl border text-left transition cursor-pointer ${
                      statusFilter.active
                        ? 'border-[#174A68] bg-[#174A68]/10 dark:border-[#4BA3D0] dark:bg-[#4BA3D0]/15 text-[var(--rf-app-text)]'
                        : 'border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/50 text-[var(--rf-app-muted)]'
                    }`}
                  >
                    {statusFilter.active ? (
                      <CheckSquare className="w-4 h-4 text-[#174A68] dark:text-[#62B8E4] shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 shrink-0" />
                    )}
                    <span className="font-semibold">Mesures disponibles</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleStatus('ancienne')}
                    className={`flex items-center gap-2 p-2 rounded-xl border text-left transition cursor-pointer ${
                      statusFilter.ancienne
                        ? 'border-[#174A68] bg-[#174A68]/10 dark:border-[#4BA3D0] dark:bg-[#4BA3D0]/15 text-[var(--rf-app-text)]'
                        : 'border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/50 text-[var(--rf-app-muted)]'
                    }`}
                  >
                    {statusFilter.ancienne ? (
                      <CheckSquare className="w-4 h-4 text-[#174A68] dark:text-[#62B8E4] shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 shrink-0" />
                    )}
                    <span className="font-semibold">Catalogue / anciennes</span>
                  </button>
                </div>
              </div>

              {/* 3. Type de mesure */}
              <div className="space-y-1.5 border-t border-[var(--rf-app-border)] pt-2.5">
                <div className="font-semibold text-[var(--rf-app-muted)]">Type de mesure</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'ALL', label: 'Tous' },
                    { id: 'GAMMA', label: 'Gamma' },
                    { id: 'AEROSOLS', label: 'Aérosols' },
                    { id: 'WATER', label: 'Eaux' },
                    { id: 'SPECTROMETRY', label: 'Spectro' },
                  ].map(type => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setMeasTypeFilter(type.id as typeof measTypeFilter)}
                      className={`px-2 py-1.5 rounded-lg border text-center font-medium transition cursor-pointer ${
                        measTypeFilter === type.id
                          ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824] border-transparent'
                          : 'bg-[var(--rf-app-surface-2)]/60 border-[var(--rf-app-border)] text-[var(--rf-app-text-secondary)]'
                      }`}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. Période */}
              <div className="space-y-1.5 border-t border-[var(--rf-app-border)] pt-2.5">
                <div className="font-semibold text-[var(--rf-app-muted)]">Fenêtre temporelle</div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { id: 'ALL', label: 'Toutes' },
                    { id: '1h', label: '1 h' },
                    { id: '24h', label: '24 h' },
                    { id: '7d', label: '7 j' },
                  ].map(period => (
                    <button
                      key={period.id}
                      type="button"
                      onClick={() => setTimePeriodFilter(period.id as typeof timePeriodFilter)}
                      className={`px-2 py-1.5 rounded-lg border text-center font-medium transition cursor-pointer ${
                        timePeriodFilter === period.id
                          ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824] border-transparent'
                          : 'bg-[var(--rf-app-surface-2)]/60 border-[var(--rf-app-border)] text-[var(--rf-app-text-secondary)]'
                      }`}
                    >
                      {period.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 5. Catégorie & Clustering */}
              <div className="space-y-2 border-t border-[var(--rf-app-border)] pt-2.5">
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'ALL', label: 'Toutes stations' },
                    { id: 'OFFICIAL', label: 'Officielles' },
                    { id: 'CITIZEN', label: 'Citoyennes' },
                    { id: 'OFFLINE', label: 'Hors flux' },
                  ].map(item => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setDisplayStyleFilter(item.id as typeof displayStyleFilter)}
                      className={`px-2 py-1.5 rounded-lg border text-center font-medium transition cursor-pointer ${
                        displayStyleFilter === item.id
                          ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824] border-transparent'
                          : 'bg-[var(--rf-app-surface-2)]/60 border-[var(--rf-app-border)] text-[var(--rf-app-text-secondary)]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="font-medium text-[var(--rf-app-muted)]">
                    Regrouper les marqueurs proches
                  </span>
                  <button
                    type="button"
                    onClick={() => setUseClustering(!useClustering)}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                      useClustering
                        ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824] border-transparent'
                        : 'bg-[var(--rf-app-surface-2)] border-[var(--rf-app-border)] text-[var(--rf-app-text-secondary)]'
                    }`}
                  >
                    {useClustering ? 'Activé' : 'Désactivé'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom-Left: Public Legend */}
        <div className="absolute bottom-3 left-3 z-20 hidden md:flex flex-col gap-1.5 max-w-md">
          {showDistribution && (
            <div className="rounded-xl bg-[var(--rf-app-surface)]/95 border border-[var(--rf-app-border)] px-3 py-2 text-xs shadow-md backdrop-blur-md space-y-1">
              <div className="flex items-center justify-between font-semibold text-[var(--rf-app-text)]">
                <span>Échelle estimée (nSv/h)</span>
                <span className="text-[11px] font-normal text-[var(--rf-app-muted)]">Modèle IDW</span>
              </div>
              <div className="h-2.5 w-full rounded-md bg-gradient-to-r from-sky-500 via-teal-400 via-emerald-500 via-amber-400 to-red-500" />
              <div className="flex items-center justify-between text-[11px] text-[var(--rf-app-muted)] tabular-data">
                <span>&lt; 75 (plaine)</span>
                <span>100</span>
                <span>130</span>
                <span>&gt; 150 (granite)</span>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 rounded-xl bg-[var(--rf-app-surface)]/95 border border-[var(--rf-app-border)] px-3 py-1.5 text-xs text-[var(--rf-app-text)] shadow-md backdrop-blur-md">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#174A68] border border-sky-200" />
              <span>Officielle</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#335C75] border border-dashed border-sky-300" />
              <span>Téléray (répertoire)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#7C3AED] border border-purple-200" />
              <span>Citoyenne</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-500 border border-dashed border-slate-300" />
              <span>Ancienne</span>
            </span>
            <span className="font-semibold text-[#174A68] dark:text-[#62B8E4] tabular-data">
              {filteredStations.length} affichée{filteredStations.length > 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </div>

      {/* Methodology Modal */}
      {showMethodologyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] p-6 shadow-2xl space-y-4 text-[var(--rf-app-text)]" data-demo-id="carte-idw-modale">
            <div className="flex items-center justify-between border-b border-[var(--rf-app-border)] pb-3">
              <div className="flex items-center gap-2 font-bold text-sm">
                <Compass className="w-4 h-4 text-[#174A68] dark:text-[#62B8E4]" />
                <span>Carte de distribution vs mesures réelles</span>
              </div>
              <button
                type="button"
                onClick={() => setShowMethodologyModal(false)}
                className="p-1.5 rounded-lg text-[var(--rf-app-muted)] hover:text-[var(--rf-app-text)] hover:bg-[var(--rf-app-surface-2)] cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[var(--rf-app-text-secondary)] leading-relaxed">
              <div
                style={{
                  backgroundColor: 'var(--rf-status-warn-bg)',
                  borderColor: 'var(--rf-status-warn-border)',
                  color: 'var(--rf-status-warn-text)',
                }}
                className="p-3.5 rounded-xl border"
              >
                <strong>Une interpolation n’est pas une mesure directe.</strong> Seules les balises ponctuelles mesurent la radioactivité réelle sur place.
              </div>
              <p>
                La surface continue utilise une pondération par distance inverse (IDW) à partir des balises voisines afin d’illustrer les écarts géologiques (plaines sédimentaires autour de 70–90 nSv/h, massifs granitiques autour de 120–160 nSv/h).
              </p>
              <p>
                En cliquant sur la carte, vous pouvez consulter l’estimation mathématique ainsi que la distance à la station physique la plus proche.
              </p>
            </div>

            <div className="pt-1 flex justify-end">
              <button
                data-demo-id="carte-idw-ok"
                type="button"
                onClick={() => setShowMethodologyModal(false)}
                className="px-4 py-2 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] text-white dark:text-[#0D1824] font-semibold text-xs transition cursor-pointer"
              >
                Compris
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
