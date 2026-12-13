import React, { useState, useMemo } from 'react';
import {
  Search,
  X,
  MapPin,
  Radio,
  ShieldCheck,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Compass,
  Sparkles,
} from 'lucide-react';
import type { Station } from '../types/radiation';
import { searchGeographicZones, type GeoZone } from '../utils/geoSearch';
import { HelpTooltip } from './HelpTooltip';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  stations: Station[];
  onSelectStation: (stationId: number) => void;
  onMeasureZone?: (zone: GeoZone) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  stations,
  onSelectStation,
  onMeasureZone,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedZoneId, setExpandedZoneId] = useState<string | null>(null);

  const searchResult = useMemo(() => {
    return searchGeographicZones(searchTerm, stations);
  }, [searchTerm, stations]);

  if (!isOpen) return null;

  const handleZoneMeasureClick = (zone: GeoZone) => {
    if (onMeasureZone) {
      onMeasureZone(zone);
    }
    onClose();
  };

  const toggleExpandZone = (zoneId: string) => {
    setExpandedZoneId(prev => (prev === zoneId ? null : zoneId));
  };

  const QUICK_SUGGESTIONS = [
    'Paris',
    'Limoges',
    'Brest',
    'Cattenom',
    '75',
    'Haute-Vienne',
    'Bretagne',
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Recherche géographique"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-3 pt-12 sm:pt-20 backdrop-blur-sm"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border-strong)] shadow-2xl overflow-hidden flex flex-col max-h-[85vh] text-[var(--rf-app-text)]">
        {/* Search Header Bar */}
        <div className="p-4 border-b border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[var(--rf-status-info-bg)] text-[var(--rf-status-info-text)] border border-[var(--rf-status-info-border)] shrink-0">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              data-demo-id="recherche-champ"
              placeholder="Rechercher une commune, département, région, site (ex: Paris, Limoges, 75, Cattenom)..."
              autoFocus
              className="flex-1 bg-transparent text-sm sm:text-base text-[var(--rf-app-text)] placeholder:text-[var(--rf-app-muted)] focus:outline-none"
            />
            <HelpTooltip
              title="Recherche géographique"
              position="bottom"
              align="end"
              content="Saisissez un code postal, un numéro de département (ex: 75, 29), une commune ou un site surveillé pour afficher les stations de la zone."
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="p-1.5 text-[var(--rf-app-muted)] hover:text-[var(--rf-app-text)] rounded-lg hover:bg-[var(--rf-app-surface)] transition cursor-pointer"
                title="Effacer"
                aria-label="Effacer la recherche"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-[var(--rf-app-surface)] hover:bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] px-3 py-1.5 text-xs font-semibold text-[var(--rf-app-text-secondary)] hover:text-[var(--rf-app-text)] transition cursor-pointer"
            >
              Fermer
            </button>
          </div>

          {/* Quick Suggestions */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <div className="flex items-center gap-1 text-xs text-[var(--rf-app-muted)] mr-1">
              <Sparkles className="w-3.5 h-3.5 text-[#287CA5] dark:text-[#62B8E4]" />
              <span>Exemples :</span>
              <HelpTooltip
                title="Suggestions rapides"
                position="top"
                align="start"
                content="Explorez rapidement des contextes géologiques contrastés : Limoges ou Brest (socle granitique) face à Paris (bassin sédimentaire) ou un site surveillé."
              />
            </div>
            {QUICK_SUGGESTIONS.map(sug => {
              const active = searchTerm.toLowerCase() === sug.toLowerCase();
              return (
                <button
                  key={sug}
                  type="button"
                  onClick={() => setSearchTerm(sug)}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'bg-[#174A68] text-white border-[#174A68] dark:bg-[#4BA3D0] dark:text-[#0D1824] dark:border-[#4BA3D0]'
                      : 'bg-[var(--rf-app-surface)] hover:bg-[var(--rf-app-surface-2)] border-[var(--rf-app-border)] text-[var(--rf-app-text-secondary)] hover:text-[var(--rf-app-text)]'
                  }`}
                >
                  {sug}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 divide-y divide-[var(--rf-app-border)]">
          {!searchTerm.trim() ? (
            <div className="p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[var(--rf-status-info-bg)] text-[var(--rf-status-info-text)] border border-[var(--rf-status-info-border)] mx-auto flex items-center justify-center">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[var(--rf-app-text)]">
                Recherche géographique
              </h3>
              <p className="text-xs sm:text-sm text-[var(--rf-app-text-secondary)] max-w-md mx-auto leading-relaxed">
                Tapez le nom d'une <strong>commune</strong> (Paris, Limoges, Brest), d'un <strong>département</strong> (75, Haute-Vienne), d'une <strong>région</strong> ou d'un <strong>site surveillé</strong> pour afficher les stations associées.
              </p>
            </div>
          ) : searchResult.zones.length === 0 && searchResult.matchingStations.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-[var(--rf-app-text)]">
                Aucun résultat trouvé pour « {searchTerm} ».
              </p>
              <p className="text-xs text-[var(--rf-app-muted)]">
                Vérifiez l'orthographe ou essayez avec un numéro de département (ex : 87, 75, 29).
              </p>
            </div>
          ) : (
            <>
              {/* 1. Grouped Geographic Zones */}
              {searchResult.zones.length > 0 && (
                <div className="space-y-3">
                  <div className="text-xs font-bold text-[#174A68] dark:text-[#62B8E4] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Zones géographiques détectées ({searchResult.zones.length})</span>
                  </div>

                  <div className="space-y-3">
                    {searchResult.zones.map(zone => {
                      const isExpanded = expandedZoneId === zone.id;

                      return (
                        <div
                          key={zone.id}
                          data-demo-id={`recherche-zone-${zone.id}`}
                          className="rounded-2xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/60 p-4 space-y-3"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div className="p-2 rounded-xl bg-[var(--rf-status-info-bg)] text-[var(--rf-status-info-text)] border border-[var(--rf-status-info-border)] shrink-0 mt-0.5">
                                <MapPin className="w-5 h-5" />
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="text-base font-bold text-[var(--rf-app-text)]">
                                    {zone.name}
                                  </h4>
                                  <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-[var(--rf-app-text-secondary)] tabular-data">
                                    {zone.stationsCount} station{zone.stationsCount > 1 ? 's' : ''}
                                  </span>
                                  {zone.type === 'FACILITY' && (
                                    <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[var(--rf-status-info-bg)] border border-[var(--rf-status-info-border)] text-[var(--rf-status-info-text)]">
                                      Site surveillé
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-[var(--rf-app-muted)] mt-0.5">{zone.subtitle}</p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleZoneMeasureClick(zone)}
                              className="self-end sm:self-auto shrink-0 inline-flex items-center gap-2 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] text-white dark:text-[#0D1824] font-semibold px-3.5 py-2 text-xs transition cursor-pointer"
                              title="Centrer la carte sur cette zone"
                            >
                              <Compass className="w-4 h-4" />
                              <span>Mesurer autour de cette zone</span>
                            </button>
                          </div>

                          {/* Factual Zone Metrics Bar (no fabricated qualification) */}
                          {zone.stationsCount > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-3 rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-xs">
                              <div>
                                <span className="text-[11px] text-[var(--rf-app-muted)] block">
                                  Moyenne observée
                                </span>
                                <span className="text-sm font-bold tabular-data text-[var(--rf-app-text)]">
                                  {zone.averageDoseRate !== undefined ? `${zone.averageDoseRate} nSv/h` : 'Non disponible'}
                                </span>
                              </div>
                              <div>
                                <span className="text-[11px] text-[var(--rf-app-muted)] block">Plage locale</span>
                                <span className="font-semibold tabular-data text-[var(--rf-app-text-secondary)]">
                                  {zone.minDoseRate !== undefined && zone.maxDoseRate !== undefined
                                    ? `${zone.minDoseRate} à ${zone.maxDoseRate} nSv/h`
                                    : 'Non disponible'}
                                </span>
                              </div>
                              <div>
                                <span className="text-[11px] text-[var(--rf-app-muted)] block">Couverture</span>
                                <span className="font-semibold tabular-data text-[var(--rf-app-text-secondary)]">
                                  {zone.stationsCount} station{zone.stationsCount > 1 ? 's' : ''} répertoriée
                                  {zone.stationsCount > 1 ? 's' : ''}
                                </span>
                              </div>
                            </div>
                          )}

                          {zone.geologicalContext && (
                            <div className="text-xs text-[var(--rf-app-muted)] italic px-1">
                              {zone.geologicalContext}
                            </div>
                          )}

                          {zone.stationsCount > 0 && (
                            <div>
                              <button
                                type="button"
                                onClick={() => toggleExpandZone(zone.id)}
                                className="flex items-center gap-1 text-xs font-medium text-[#174A68] dark:text-[#62B8E4] hover:underline transition cursor-pointer"
                              >
                                <span>
                                  {isExpanded
                                    ? 'Masquer la liste des stations'
                                    : `Voir les ${zone.stationsCount} stations`}
                                </span>
                                {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                              </button>

                              {isExpanded && (
                                <div className="mt-2 divide-y divide-[var(--rf-app-border)] rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] p-1.5">
                                  {zone.stations.map(st => (
                                    <button
                                      key={st.id}
                                      type="button"
                                      onClick={() => {
                                        onSelectStation(st.id);
                                        onClose();
                                      }}
                                      className="w-full text-left p-2 hover:bg-[var(--rf-app-surface-2)] rounded-lg flex items-center justify-between text-xs transition cursor-pointer"
                                    >
                                      <div className="flex items-center gap-2 min-w-0">
                                        <Radio className="w-3.5 h-3.5 text-[#287CA5] dark:text-[#62B8E4] shrink-0" />
                                        <span className="text-[var(--rf-app-text)] font-semibold truncate">
                                          {st.name}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-2 shrink-0">
                                        <span className="font-bold tabular-data text-[#174A68] dark:text-[#62B8E4]">
                                          {typeof st.latest_measurement?.value === 'number'
                                            ? `${st.latest_measurement.value.toFixed(1)} ${st.latest_measurement.unit || st.unit || 'nSv/h'}`
                                            : '—'}
                                        </span>
                                        <ChevronRight className="w-3.5 h-3.5 text-[var(--rf-app-muted)]" />
                                      </div>
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 2. Direct Matching Stations */}
              {searchResult.matchingStations.length > 0 && (
                <div className="pt-4 space-y-3">
                  <div className="text-xs font-bold text-[var(--rf-app-muted)] flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-[#287CA5] dark:text-[#62B8E4]" />
                    <span>Stations correspondantes ({searchResult.matchingStations.length})</span>
                  </div>

                  <div className="divide-y divide-[var(--rf-app-border)]">
                    {searchResult.matchingStations.map(station => (
                      <button
                        key={station.id}
                        data-demo-id={`recherche-station-${station.id}`}
                        type="button"
                        onClick={() => {
                          onSelectStation(station.id);
                          onClose();
                        }}
                        className="w-full flex items-center justify-between p-3 text-left hover:bg-[var(--rf-app-surface-2)] rounded-xl transition cursor-pointer"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-[#287CA5] dark:text-[#62B8E4]">
                            <Radio className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-[var(--rf-app-text)] truncate">
                                {station.name}
                              </span>
                              {station.is_official ? (
                                <span className="inline-flex items-center gap-1 text-[11px] text-[var(--rf-status-ok-text)] bg-[var(--rf-status-ok-bg)] border border-[var(--rf-status-ok-border)] px-1.5 py-0.5 rounded-md font-medium">
                                  <ShieldCheck className="w-3 h-3" /> {station.source_code || 'Officiel'}
                                </span>
                              ) : (
                                <span className="text-[11px] text-[var(--rf-status-info-text)] bg-[var(--rf-status-info-bg)] border border-[var(--rf-status-info-border)] px-1.5 py-0.5 rounded-md font-medium">
                                  Citoyen
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-[var(--rf-app-muted)] mt-0.5">
                              <MapPin className="w-3 h-3 shrink-0" />
                              <span>
                                {station.commune || 'Localisation enregistrée'}
                                {station.department_code && ` (${station.department_code})`}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-bold tabular-data text-sm text-[#174A68] dark:text-[#62B8E4]">
                            {typeof station.latest_measurement?.value === 'number'
                              ? `${station.latest_measurement.value.toFixed(1)} ${station.latest_measurement.unit || station.unit || 'nSv/h'}`
                              : '—'}
                          </span>
                          <ChevronRight className="w-4 h-4 text-[var(--rf-app-muted)]" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
