import React, { useState, useMemo } from 'react';
import type { Station, ObservationMode } from '../types/radiation';
import { RadiationMap } from '../components/RadiationMap';
import { MultiEnvironmentTree } from '../components/MultiEnvironmentTree';
import { ObservationModeSelector } from '../components/ObservationModeSelector';
import { QualityBadge } from '../components/QualityBadge';
import { DataNatureBadge } from '../components/DataNatureBadge';
import { OperaAirPanel } from '../components/OperaAirPanel';
import { HydrotelerayPanel } from '../components/HydrotelerayPanel';
import { HelpTooltip } from '../components/HelpTooltip';
import {
  Card,
  PageHeader,
  ScientificDisclosure,
  StatusPill,
} from '../components/ui/primitives';
import { evaluateMeasurementQuality } from '../utils/quality';
import {
  Radio,
  MapPin,
  Calendar,
  ExternalLink,
  ShieldCheck,
  Users,
  Map as MapIcon,
  Wind,
  Droplets,
  Globe,
} from 'lucide-react';
import type { GeoZone } from '../utils/geoSearch';
import { safeFormatDateTime, safeFormatNumber } from '../utils/dateUtils';

interface MapPageProps {
  stations: Station[];
  selectedStationId?: number | null;
  onSelectStation?: (stationId: number) => void;
  userCoords?: { latitude: number; longitude: number } | null;
  onLocateMe: () => void;
  isLocating?: boolean;
  activeZone?: GeoZone | null;
  onClearActiveZone?: () => void;
}

export const MapPage: React.FC<MapPageProps> = ({
  stations,
  selectedStationId,
  onSelectStation,
  userCoords,
  onLocateMe,
  isLocating,
  activeZone,
  onClearActiveZone,
}) => {
  const [observationMode, setObservationMode] = useState<ObservationMode>('ALL');
  const [selectedNuclide, setSelectedNuclide] = useState<string>('ALL');
  const [aerosolUnit, setAerosolUnit] = useState<'ubqm3' | 'bqm3'>('ubqm3');

  const selectedStation = stations.find(s => s.id === selectedStationId);

  const counts = useMemo(() => {
    const ambient = stations.filter(
      s =>
        s.measurement_type === 'AMBIENT_GAMMA_DOSE_RATE' ||
        s.source_code === 'TELERAY' ||
        s.source_code === 'EURDEP'
    ).length;
    const aerosols = stations.filter(
      s => s.measurement_type === 'ATMOSPHERIC_AEROSOLS' || s.source_code === 'OPERA_AIR'
    ).length;
    const water = stations.filter(
      s => s.measurement_type === 'WATER_RADIOACTIVITY' || s.source_code === 'HYDROTELERAY'
    ).length;
    const citizen = stations.filter(
      s => s.source_code === 'OPENRADIATION' || s.source_code === 'SAFECAST'
    ).length;
    return {
      all: stations.length,
      ambient,
      aerosols,
      water,
      citizen,
    };
  }, [stations]);

  const activeZoneHasLive = activeZone
    ? activeZone.stations.some(
        st =>
          st.latest_measurement &&
          st.latest_measurement.data_nature !== 'DEMO' &&
          st.latest_measurement.data_nature !== 'UNAVAILABLE' &&
          !st.is_simulated
      )
    : false;

  const selectedNature = selectedStation
    ? selectedStation.latest_measurement?.is_simulated || selectedStation.is_simulated
      ? 'DEMO'
      : selectedStation.latest_measurement?.data_nature || selectedStation.data_nature || 'LIVE'
    : undefined;
  const selectedQuality = selectedStation
    ? evaluateMeasurementQuality(
        selectedStation.latest_measurement?.measured_at,
        selectedStation.latest_measurement?.quality_status,
        selectedStation.source_code,
        selectedStation.measurement_type,
        selectedNature
      )
    : null;

  return (
    <div className="space-y-5 pb-8">
      <PageHeader
        eyebrow="Cartographie des réseaux"
        icon={<MapIcon className="w-4 h-4" />}
        title="Carte des stations et capteurs"
        subtitle="Visualisez la répartition territoriale des stations officielles (Téléray, OPERA-Air, HydroTéléray, EURDEP) et participatives (OpenRadiation, Safecast). Cliquez sur une balise pour consulter la valeur et sa fraîcheur."
        meta={
          <>
            <StatusPill
              tone="info"
              label={`${counts.all} stations au répertoire`}
              className="tabular-data"
            />
            <span className="text-xs text-[var(--rf-app-muted)]">
              Repères gamma : &lt; 75 (bas), 75–130 (habituel), &gt; 130 nSv/h (granite/altitude ou pic météo)
            </span>
          </>
        }
      />

      {/* Observation Mode Selector */}
      <ObservationModeSelector
        selectedMode={observationMode}
        onSelectMode={setObservationMode}
        selectedRadionuclide={selectedNuclide}
        onSelectRadionuclide={setSelectedNuclide}
        selectedAerosolUnit={aerosolUnit}
        onSelectAerosolUnit={setAerosolUnit}
        counts={counts}
      />

      {/* Level 2 Collapsible Multi-Environment Architecture */}
      <ScientificDisclosure
        title="Vue architecturale par milieu (Air / Eau / Sol / Citoyen)"
        subtitle="Filtrage rapide des réseaux spécialisés par compartiment environnemental"
        defaultOpen={false}
      >
        <MultiEnvironmentTree
          selectedMode={observationMode}
          onSelectMode={setObservationMode}
          counts={counts}
        />
      </ScientificDisclosure>

      {/* Active Geographic Zone Banner */}
      {activeZone && (
        <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-[#287CA5]">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-[var(--rf-status-info-bg)] text-[var(--rf-status-info-text)] border border-[var(--rf-status-info-border)] shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-[var(--rf-app-text)] text-sm">
                  Zone ciblée : {activeZone.name}
                </span>
                <span className="px-2 py-0.5 rounded-md text-xs bg-[var(--rf-app-surface-2)] text-[var(--rf-app-text-secondary)] border border-[var(--rf-app-border)] font-semibold tabular-data">
                  {activeZone.stationsCount} station{activeZone.stationsCount > 1 ? 's' : ''}
                </span>
                <StatusPill
                  tone={activeZoneHasLive ? 'ok' : 'neutral'}
                  label={activeZoneHasLive ? 'Données disponibles' : 'Données partielles ou cache'}
                  className="text-[11px] py-0.5 px-2"
                />
                <HelpTooltip
                  title="Synthèse géographique"
                  position="bottom"
                  align="start"
                  content="Regroupe les stations de cette zone et résume la plage des valeurs enregistrées selon le contexte géologique."
                />
              </div>
              <div className="text-xs text-[var(--rf-app-text-secondary)]">
                {activeZone.averageDoseRate !== undefined ? (
                  <span className="tabular-data">
                    Moyenne observée : <strong>{activeZone.averageDoseRate} nSv/h</strong> • Plage :{' '}
                    {activeZone.minDoseRate} à {activeZone.maxDoseRate} nSv/h
                  </span>
                ) : (
                  <span>{activeZone.subtitle}</span>
                )}
                {activeZone.geologicalContext && (
                  <span className="text-[var(--rf-app-muted)] block mt-0.5 italic">
                    {activeZone.geologicalContext}
                  </span>
                )}
              </div>
            </div>
          </div>

          {onClearActiveZone && (
            <button
              type="button"
              onClick={onClearActiveZone}
              className="self-end sm:self-auto px-3.5 py-2 rounded-xl bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-surface)] text-[var(--rf-app-text)] border border-[var(--rf-app-border)] text-xs font-semibold transition cursor-pointer"
            >
              Effacer la zone
            </button>
          )}
        </Card>
      )}

      {/* Map Container */}
      <div className="h-[68vh] md:h-[76vh] min-h-[540px] w-full relative rounded-2xl overflow-hidden border border-[var(--rf-app-border)] shadow-sm" data-demo-id="carte-leaflet">
        <RadiationMap
          stations={stations}
          selectedStationId={selectedStationId}
          onSelectStation={onSelectStation}
          userCoords={userCoords}
          onLocateMe={onLocateMe}
          isLocating={isLocating}
          observationMode={observationMode}
          onObservationModeChange={mode => setObservationMode(mode as ObservationMode)}
          radionuclideFilter={selectedNuclide}
          onRadionuclideFilterChange={setSelectedNuclide}
          aerosolUnit={aerosolUnit}
          onAerosolUnitChange={setAerosolUnit}
          focusCoords={activeZone ? activeZone.center : null}
          focusZoom={activeZone ? activeZone.suggestedZoom : undefined}
        />
      </div>

      {/* Selected Station Bottom Card */}
      {selectedStation && (
        <Card>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-lg font-bold text-[var(--rf-app-text)]">
                  {selectedStation.name}
                </span>
                {selectedStation.source_code === 'OPERA_AIR' ? (
                  <StatusPill tone="info" icon={<Wind className="w-3.5 h-3.5" />} label="OPERA-Air" />
                ) : selectedStation.source_code === 'HYDROTELERAY' ? (
                  <StatusPill tone="info" icon={<Droplets className="w-3.5 h-3.5" />} label="HydroTéléray" />
                ) : selectedStation.source_code === 'TELERAY' ? (
                  <StatusPill tone="ok" icon={<ShieldCheck className="w-3.5 h-3.5" />} label="Téléray" />
                ) : selectedStation.source_code === 'OPENRADIATION' ? (
                  <StatusPill tone="info" icon={<Users className="w-3.5 h-3.5" />} label="OpenRadiation" />
                ) : (
                  <StatusPill
                    tone="neutral"
                    icon={<Globe className="w-3.5 h-3.5" />}
                    label={selectedStation.source_name || selectedStation.source_code || 'Réseau'}
                  />
                )}
                {selectedQuality && (
                  <DataNatureBadge
                    dataNature={selectedNature}
                    isSimulated={
                      selectedStation.latest_measurement?.is_simulated ?? selectedStation.is_simulated
                    }
                    validationStatus={selectedStation.validation_status}
                  />
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--rf-app-muted)]">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {selectedStation.commune || 'Localisation enregistrée'}
                  {selectedStation.department_code && ` (${selectedStation.department_code})`}
                </span>
                {selectedStation.radionuclide_focus && (
                  <span className="font-medium text-[var(--rf-app-text-secondary)]">
                    Cible : {selectedStation.radionuclide_focus}
                  </span>
                )}
                {selectedStation.latest_measurement?.measured_at && (
                  <span className="flex items-center gap-1 tabular-data">
                    <Calendar className="w-3.5 h-3.5" />
                    {safeFormatDateTime(selectedStation.latest_measurement.measured_at)}
                  </span>
                )}
                <span>Source : {selectedStation.source_name || selectedStation.source_code || 'Non précisée'}</span>
              </div>
            </div>

            <div className="flex items-center justify-between md:justify-end gap-4">
              {selectedStation.latest_measurement && (
                <div className="text-left md:text-right space-y-1">
                  <div className="text-xs text-[var(--rf-app-muted)]">
                    {selectedStation.measurement_type === 'ATMOSPHERIC_AEROSOLS'
                      ? 'Concentration volumique'
                      : selectedStation.measurement_type === 'WATER_RADIOACTIVITY'
                      ? 'Activité volumique fluviale'
                      : 'Dernière mesure'}
                  </div>
                  <div className="text-2xl font-bold tabular-data text-[var(--rf-app-text)]">
                    {safeFormatNumber(
                      selectedStation.latest_measurement.value,
                      selectedStation.latest_measurement.value < 1 ? 2 : 1
                    )}{' '}
                    <span className="text-xs font-medium text-[var(--rf-app-muted)]">
                      {selectedStation.latest_measurement.unit || selectedStation.unit || 'nSv/h'}
                    </span>
                  </div>
                  <QualityBadge
                    measuredAt={selectedStation.latest_measurement.measured_at}
                    qualityStatus={selectedStation.latest_measurement.quality_status}
                    sourceCode={selectedStation.source_code}
                    measurementType={selectedStation.measurement_type}
                    dataNature={selectedNature}
                    variant="full"
                    align="right"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => onSelectStation?.(selectedStation.id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] text-white dark:text-[#0D1824] px-4 py-2.5 text-xs font-semibold transition shrink-0 cursor-pointer"
              >
                <span>Détails et historique</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* Vector-Specific Dedicated Panels */}
      {observationMode === 'ATMOSPHERIC_AEROSOLS' && (
        <OperaAirPanel
          stations={stations}
          onSelectStation={onSelectStation || (() => {})}
          selectedAerosolUnit={aerosolUnit}
        />
      )}

      {observationMode === 'WATER_RADIOACTIVITY' && (
        <HydrotelerayPanel stations={stations} onSelectStation={onSelectStation || (() => {})} />
      )}
    </div>
  );
};
