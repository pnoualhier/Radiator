import React, { useState, useMemo } from 'react';
import type { Station, ObservationMode } from '../types/radiation';
import { ObservationModeSelector } from '../components/ObservationModeSelector';
import { QualityBadge } from '../components/QualityBadge';
import { DataNatureBadge } from '../components/DataNatureBadge';
import { HelpTooltip } from '../components/HelpTooltip';
import {
  Card,
  PageHeader,
  ScientificDisclosure,
  StateNotice,
  StatusPill,
} from '../components/ui/primitives';
import { evaluateMeasurementQuality } from '../utils/quality';
import {
  Search,
  Radio,
  MapPin,
  ArrowUpDown,
  ChevronRight,
  Wind,
  Droplets,
  GitCompare,
  Star,
} from 'lucide-react';

interface StationsListPageProps {
  stations: Station[];
  onSelectStation: (stationId: number) => void;
  onCompareStation?: (stationId: number) => void;
  userCoords?: { latitude: number; longitude: number } | null;
  favoriteIds?: number[];
  onToggleFavorite?: (stationId: number) => void;
}

export const StationsListPage: React.FC<StationsListPageProps> = ({
  stations,
  onSelectStation,
  onCompareStation,
  userCoords,
  favoriteIds = [],
  onToggleFavorite,
}) => {
  const [search, setSearch] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [observationMode, setObservationMode] = useState<ObservationMode>('ALL');
  const [selectedNuclide, setSelectedNuclide] = useState<string>('ALL');
  const [aerosolUnit, setAerosolUnit] = useState<'ubqm3' | 'bqm3'>('ubqm3');
  const [sortBy, setSortBy] = useState<'name' | 'value' | 'distance'>('name');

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

  const filteredAndSorted = useMemo(() => {
    const result = stations.filter(s => {
      if (observationMode === 'AMBIENT_GAMMA') {
        if (s.measurement_type && s.measurement_type !== 'AMBIENT_GAMMA_DOSE_RATE') return false;
      } else if (observationMode === 'ATMOSPHERIC_AEROSOLS') {
        if (s.source_code !== 'OPERA_AIR' && s.measurement_type !== 'ATMOSPHERIC_AEROSOLS')
          return false;
      } else if (observationMode === 'WATER_RADIOACTIVITY') {
        if (s.source_code !== 'HYDROTELERAY' && s.measurement_type !== 'WATER_RADIOACTIVITY')
          return false;
      } else if (observationMode === 'CITIZEN_DATA') {
        if (s.source_code !== 'OPENRADIATION' && s.source_code !== 'SAFECAST') return false;
      }

      if (selectedNuclide && selectedNuclide !== 'ALL') {
        const target = selectedNuclide.toUpperCase();
        if (!s.radionuclide_focus || !s.radionuclide_focus.toUpperCase().includes(target)) {
          return false;
        }
      }

      if (onlyFavorites && !favoriteIds.includes(s.id)) {
        return false;
      }

      if (search.trim()) {
        const q = search.toLowerCase().trim();
        const n = s.name.toLowerCase();
        const c = (s.commune || '').toLowerCase();
        const d = (s.department_code || '').toLowerCase();
        const src = (s.source_code || '').toLowerCase();
        const rad = (s.radionuclide_focus || '').toLowerCase();
        return n.includes(q) || c.includes(q) || d.includes(q) || src.includes(q) || rad.includes(q);
      }
      return true;
    });

    result.sort((a, b) => {
      if (sortBy === 'value') {
        const valA = a.latest_measurement?.value ?? -1;
        const valB = b.latest_measurement?.value ?? -1;
        return valB - valA;
      }
      if (sortBy === 'distance') {
        const distA = a.distance_km ?? 999999;
        const distB = b.distance_km ?? 999999;
        return distA - distB;
      }
      return a.name.localeCompare(b.name, 'fr');
    });

    return result;
  }, [stations, search, observationMode, selectedNuclide, sortBy, onlyFavorites, favoriteIds]);

  return (
    <div className="space-y-5 pb-8">
      <PageHeader
        eyebrow="Répertoire territorial"
        icon={<Radio className="w-4 h-4" />}
        title="Stations et capteurs répertoriés"
        subtitle="Consultez les balises fixes institutionnelles (Téléray, OPERA-Air, HydroTéléray, EURDEP) et les relevés citoyens (OpenRadiation, Safecast). Chaque fiche distingue clairement mesure récente, donnée ancienne, cache ou simulation."
        meta={
          <StatusPill
            tone="info"
            label={`${filteredAndSorted.length} affichée${filteredAndSorted.length > 1 ? 's' : ''} sur ${stations.length}`}
            className="tabular-data"
          />
        }
      />

      {/* Search & Primary Sort Controls */}
      <Card padding="sm" className="space-y-3">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-[var(--rf-app-muted)]" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher par commune, département (ex: 75, 87), station, réseau ou isotope (Cs-137, H-3)..."
              className="w-full rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] pl-9 pr-10 py-2 text-xs sm:text-sm text-[var(--rf-app-text)] placeholder:text-[var(--rf-app-muted)] focus:outline-none focus:border-[#287CA5]"
            />
            <div className="absolute right-3 top-2.5">
              <HelpTooltip
                title="Recherche multi-critères"
                position="bottom"
                align="end"
                content="Filtrez par nom de commune, numéro de département, réseau source (Téléray, OPERA-Air, OpenRadiation) ou radionucléide analysé."
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {favoriteIds.length > 0 && (
              <button
                type="button"
                onClick={() => setOnlyFavorites(!onlyFavorites)}
                data-demo-id="stations-favoris"
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition shrink-0 cursor-pointer ${
                  onlyFavorites
                    ? 'bg-[#174A68] text-white border-[#174A68] dark:bg-[#4BA3D0] dark:text-[#0D1824] dark:border-[#4BA3D0]'
                    : 'bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-surface)] border-[var(--rf-app-border)] text-[var(--rf-app-text-secondary)]'
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-current' : 'text-amber-500'}`} />
                <span>Favoris ({favoriteIds.length})</span>
              </button>
            )}

            <div className="flex items-center gap-2 flex-1 min-w-[180px]">
              <ArrowUpDown className="w-4 h-4 text-[var(--rf-app-muted)] shrink-0" />
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as 'name' | 'value' | 'distance')}
                aria-label="Critère de tri des stations"
                data-demo-id="stations-tri"
                className="w-full rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] px-3 py-2 text-xs text-[var(--rf-app-text)] focus:outline-none focus:border-[#287CA5]"
              >
                <option value="name">Trier : Nom alphabétique</option>
                <option value="value">Trier : Valeur décroissante</option>
                {userCoords && <option value="distance">Trier : Distance la plus proche</option>}
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* Collapsible Advanced Filters by Environment & Radionuclide */}
      <ScientificDisclosure
        title="Filtres par milieu physique, réseau et radionucléide"
        subtitle="Sélectionnez le type de surveillance (Air ambiant, Aérosols, Eaux fluviales, Réseaux citoyens)"
        defaultOpen={false}
      >
        <ObservationModeSelector
          selectedMode={observationMode}
          onSelectMode={setObservationMode}
          selectedRadionuclide={selectedNuclide}
          onSelectRadionuclide={setSelectedNuclide}
          selectedAerosolUnit={aerosolUnit}
          onSelectAerosolUnit={setAerosolUnit}
          counts={counts}
        />
      </ScientificDisclosure>

      {/* Stations List Cards */}
      {filteredAndSorted.length === 0 ? (
        <StateNotice
          mode="empty"
          title="Aucune station ne correspond à ces critères"
          description="Modifiez votre recherche ou réinitialisez les filtres de milieu et de favoris."
          onRetry={() => {
            setSearch('');
            setOnlyFavorites(false);
            setObservationMode('ALL');
            setSelectedNuclide('ALL');
          }}
          retryLabel="Réinitialiser les filtres"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredAndSorted.map(station => {
            const latest = station.latest_measurement;
            const val = latest?.value;
            const isOpera = station.source_code === 'OPERA_AIR';
            const isHydro = station.source_code === 'HYDROTELERAY';

            let displayVal = '—';
            let displayUnit = latest?.unit || station.unit || 'nSv/h';

            if (val !== undefined && val !== null) {
              if (isOpera) {
                if (aerosolUnit === 'bqm3') {
                  displayVal = (val * 1e-6).toExponential(2);
                  displayUnit = 'Bq/m³';
                } else {
                  displayVal = val < 1 ? val.toFixed(2) : val.toFixed(1);
                  displayUnit = 'µBq/m³';
                }
              } else if (isHydro) {
                displayVal = val.toFixed(1);
                displayUnit = 'Bq/L';
              } else {
                displayVal = val < 1 ? val.toFixed(2) : val.toFixed(1);
                displayUnit = latest?.unit || station.unit || 'nSv/h';
              }
            }

            const rowNature =
              latest?.is_simulated || station.is_simulated
                ? 'DEMO'
                : latest?.data_nature || station.data_nature || 'LIVE';
            void evaluateMeasurementQuality(
              latest?.measured_at,
              latest?.quality_status,
              station.source_code,
              station.measurement_type,
              rowNature
            );

            return (
              <Card
                key={station.id}
                data-demo-id={`station-${station.id}`}
                padding="sm"
                onClick={() => onSelectStation(station.id)}
                className="@container hover:border-[#287CA5] transition cursor-pointer group"
              >
                <div className="flex flex-col gap-3 @3xl:flex-row @3xl:items-center @3xl:justify-between">
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-[#174A68] dark:text-[#62B8E4]">
                    {isOpera ? (
                      <Wind className="w-5 h-5" />
                    ) : isHydro ? (
                      <Droplets className="w-5 h-5" />
                    ) : (
                      <Radio className="w-5 h-5" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-[var(--rf-app-text)] group-hover:text-[#174A68] dark:group-hover:text-[#62B8E4] transition text-sm truncate">
                        {station.name}
                      </span>
                      <span className="text-[11px] font-medium bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-[var(--rf-app-text-secondary)] px-1.5 py-0.5 rounded-md">
                        {station.source_name || station.source_code || 'Réseau'}
                      </span>
                      <DataNatureBadge
                        dataNature={rowNature}
                        isSimulated={latest?.is_simulated ?? station.is_simulated}
                        validationStatus={station.validation_status}
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--rf-app-muted)]">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span>
                          {station.commune || station.country || 'France'}
                          {station.department_code && ` (${station.department_code})`}
                        </span>
                      </span>
                      {station.radionuclide_focus && (
                        <span>• {station.radionuclide_focus.split(',')[0]}</span>
                      )}
                      {station.distance_km !== undefined && (
                        <span className="tabular-data">• {station.distance_km} km</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 border-t border-[var(--rf-app-border)] pt-2 @3xl:border-t-0 @3xl:pt-0">
                  <div className="flex flex-col items-start text-left mr-auto @3xl:mr-0 @3xl:items-end @3xl:text-right">
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-bold tabular-data text-[var(--rf-app-text)]">
                        {displayVal}
                      </span>
                      <span className="text-[11px] text-[var(--rf-app-muted)]">{displayUnit}</span>
                    </div>

                    <div className="mt-1">
                      <QualityBadge
                        measuredAt={latest?.measured_at}
                        qualityStatus={latest?.quality_status}
                        sourceCode={station.source_code}
                        measurementType={station.measurement_type}
                        dataNature={rowNature}
                        variant="compact"
                        align="right"
                      />
                    </div>
                  </div>

                  {onToggleFavorite && (
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation();
                        onToggleFavorite(station.id);
                      }}
                      title={
                        favoriteIds.includes(station.id)
                          ? 'Retirer des favoris'
                          : 'Ajouter aux favoris'
                      }
                      aria-label={
                        favoriteIds.includes(station.id)
                          ? 'Retirer des favoris'
                          : 'Ajouter aux favoris'
                      }
                      className="p-2 rounded-xl bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] transition cursor-pointer"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          favoriteIds.includes(station.id)
                            ? 'fill-amber-500 text-amber-500'
                            : 'text-[var(--rf-app-muted)]'
                        }`}
                      />
                    </button>
                  )}

                  {onCompareStation && (
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation();
                        onCompareStation(station.id);
                      }}
                      title="Comparer cette station"
                      aria-label="Comparer cette station"
                      className="hidden sm:inline-flex p-2 rounded-xl bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-surface)] text-[var(--rf-app-muted)] hover:text-[#174A68] dark:hover:text-[#62B8E4] border border-[var(--rf-app-border)] transition cursor-pointer"
                    >
                      <GitCompare className="w-4 h-4" />
                    </button>
                  )}

                  <ChevronRight className="w-4 h-4 text-[var(--rf-app-muted)] shrink-0" />
                </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
