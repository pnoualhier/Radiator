import React, { useEffect, useState, useMemo, useCallback } from 'react';
import type { Station, StationsCompareResponse } from '../types/radiation';
import { ApiService } from '../services/api';
import { HelpTooltip } from '../components/HelpTooltip';
import { QualityBadge } from '../components/QualityBadge';
import {
  Card,
  PageHeader,
  ScientificDisclosure,
  StateNotice,
  StatusPill,
} from '../components/ui/primitives';
import { useChartTheme } from '../hooks/useChartTheme';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  GitCompare,
  TrendingUp,
  TrendingDown,
  Minus,
  Plus,
  X,
  Clock,
  Layers,
  Activity,
  Info,
  Mountain,
} from 'lucide-react';

interface CompareStationsPageProps {
  stations: Station[];
  onSelectStation?: (stationId: number) => void;
  initialStationIds?: number[];
}

export const CompareStationsPage: React.FC<CompareStationsPageProps> = ({
  stations,
  initialStationIds = [1, 7, 8, 11],
}) => {
  const [selectedIds, setSelectedIds] = useState<number[]>(initialStationIds);
  const [periodHours, setPeriodHours] = useState<number>(168);
  const [data, setData] = useState<StationsCompareResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [hiddenLines, setHiddenLines] = useState<Record<number, boolean>>({});
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const chartTheme = useChartTheme();

  const loadComparison = useCallback(async (ids: number[], hours: number) => {
    setLoading(true);
    try {
      const res = await ApiService.compareStations(ids, hours);
      setData(res);
    } catch (err) {
      console.error('Failed to load station comparison:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadComparison(selectedIds, periodHours);
  }, [selectedIds, periodHours, loadComparison]);

  const handleRemoveStation = (id: number) => {
    if (selectedIds.length <= 2) return;
    setSelectedIds(selectedIds.filter(sId => sId !== id));
  };

  const handleAddStation = (id: number) => {
    if (selectedIds.includes(id) || selectedIds.length >= 6) return;
    setSelectedIds([...selectedIds, id]);
    setIsSearchOpen(false);
    setSearchQuery('');
  };

  const toggleLineVisibility = (stationId: number) => {
    setHiddenLines(prev => ({
      ...prev,
      [stationId]: !prev[stationId],
    }));
  };

  const targetMeasurementType = useMemo(() => {
    const firstSelected = stations.find(s => selectedIds.includes(s.id));
    return firstSelected?.measurement_type || 'AMBIENT_GAMMA_DOSE_RATE';
  }, [stations, selectedIds]);

  const targetUnit = useMemo(() => {
    const firstSelected = stations.find(s => selectedIds.includes(s.id));
    return firstSelected?.unit || 'nSv/h';
  }, [stations, selectedIds]);

  // Strict comparability: same physical type and same unit
  const availableToAdd = useMemo(() => {
    return stations
      .filter(s => !selectedIds.includes(s.id))
      .filter(s => {
        const sType = s.measurement_type || 'AMBIENT_GAMMA_DOSE_RATE';
        const sUnit = s.unit || 'nSv/h';
        return sType === targetMeasurementType && sUnit === targetUnit;
      })
      .filter(s => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          (s.commune && s.commune.toLowerCase().includes(q)) ||
          (s.department_code && s.department_code.toLowerCase().includes(q))
        );
      })
      .slice(0, 10);
  }, [stations, selectedIds, searchQuery, targetMeasurementType, targetUnit]);

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Comparaison territoriale"
        icon={<GitCompare className="w-4 h-4" />}
        title="Comparer plusieurs stations de même grandeur"
        subtitle="Superposez jusqu’à 6 stations partageant exactement le même type de mesure, la même unité et la même fenêtre temporelle. Un écart entre deux territoires reflète la géologie et l’altitude, jamais une alerte sanitaire."
        meta={
          <StatusPill
            tone="info"
            icon={<Layers className="w-3.5 h-3.5" />}
            label={`Grandeur comparée : ${
              targetMeasurementType === 'ATMOSPHERIC_AEROSOLS'
                ? `Aérosols (${targetUnit})`
                : targetMeasurementType === 'WATER_RADIOACTIVITY'
                ? `Eaux fluviales (${targetUnit})`
                : `Débit gamma ambiant (${targetUnit})`
            }`}
          />
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedIds([1, 7, 8, 11])}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                selectedIds.join(',') === '1,7,8,11'
                  ? 'bg-[#174A68] text-white border-[#174A68] dark:bg-[#4BA3D0] dark:text-[#0D1824] dark:border-[#4BA3D0]'
                  : 'bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-surface)] text-[var(--rf-app-text)] border-[var(--rf-app-border)]'
              }`}
            >
              Paris · Limoges · Brest · Lyon
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([7, 8, 15])}
              className="px-3 py-1.5 rounded-xl bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-[var(--rf-app-text)] text-xs font-semibold transition cursor-pointer"
            >
              Socles granitiques
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([1, 9, 10, 13])}
              className="px-3 py-1.5 rounded-xl bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-[var(--rf-app-text)] text-xs font-semibold transition cursor-pointer"
            >
              Plaines sédimentaires
            </button>
          </div>
        }
      />

      {/* Station selection bar */}
      <Card padding="sm" className="space-y-3" data-demo-id="comparer-stations">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[var(--rf-app-muted)] mr-1">
            Stations comparées ({selectedIds.length}/6) :
          </span>
          {data?.stations.map(item => {
            const isHidden = hiddenLines[item.station.id];
            return (
              <div
                key={item.station.id}
                className="flex items-center gap-2 pl-2.5 pr-2 py-1.5 rounded-xl border bg-[var(--rf-app-surface-2)] text-xs transition"
                style={{ borderColor: item.station.color }}
              >
                <button
                  type="button"
                  onClick={() => toggleLineVisibility(item.station.id)}
                  className="flex items-center gap-1.5 hover:opacity-80 cursor-pointer"
                  title="Afficher ou masquer la courbe"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{
                      backgroundColor: isHidden ? '#64748b' : item.station.color,
                      opacity: isHidden ? 0.4 : 1,
                    }}
                  />
                  <span
                    className={`font-bold ${
                      isHidden
                        ? 'line-through text-[var(--rf-app-muted)]'
                        : 'text-[var(--rf-app-text)]'
                    }`}
                  >
                    {item.station.commune || item.station.name}
                  </span>
                </button>

                <span className="text-[11px] text-[var(--rf-app-muted)] tabular-data">
                  ({item.latest_measurement.value} {item.latest_measurement.unit || targetUnit})
                </span>

                {selectedIds.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveStation(item.station.id)}
                    className="text-[var(--rf-app-muted)] hover:text-red-500 transition ml-0.5 p-0.5 rounded cursor-pointer"
                    title="Retirer de la comparaison"
                    aria-label={`Retirer ${item.station.name}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}

          {selectedIds.length < 6 && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-dashed border-[var(--rf-app-border-strong)] hover:border-[#287CA5] bg-[var(--rf-app-surface-2)] text-[var(--rf-app-text-secondary)] hover:text-[#174A68] dark:hover:text-[#62B8E4] text-xs font-semibold transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter une station</span>
              </button>

              {isSearchOpen && (
                <div className="absolute left-0 mt-2 w-72 rounded-2xl border border-[var(--rf-app-border-strong)] bg-[var(--rf-app-surface)] p-3 shadow-xl z-30 space-y-2">
                  <div className="text-xs font-semibold text-[var(--rf-app-muted)]">
                    Stations comparables ({targetUnit}) :
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Nom, commune, département..."
                    className="w-full rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] px-3 py-1.5 text-xs text-[var(--rf-app-text)] focus:outline-none focus:border-[#287CA5]"
                    autoFocus
                  />
                  <div className="max-h-48 overflow-y-auto divide-y divide-[var(--rf-app-border)] no-scrollbar">
                    {availableToAdd.length === 0 ? (
                      <div className="py-3 text-center text-xs text-[var(--rf-app-muted)]">
                        Aucune autre station compatible trouvée.
                      </div>
                    ) : (
                      availableToAdd.map(st => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => handleAddStation(st.id)}
                          className="w-full text-left py-2 px-2 hover:bg-[var(--rf-app-surface-2)] rounded-lg text-xs transition flex items-center justify-between cursor-pointer"
                        >
                          <div>
                            <div className="font-semibold text-[var(--rf-app-text)]">{st.name}</div>
                            <div className="text-[11px] text-[var(--rf-app-muted)]">
                              {st.commune} ({st.department_code})
                            </div>
                          </div>
                          <Plus className="w-3.5 h-3.5 text-[#287CA5] shrink-0" />
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </Card>

      {/* Non-alarmist pedagogical reminder */}
      <div
        data-demo-id="comparer-principe"
        style={{
          backgroundColor: 'var(--rf-status-info-bg)',
          borderColor: 'var(--rf-status-info-border)',
          color: 'var(--rf-status-info-text)',
        }}
        className="rounded-2xl border p-4 text-xs flex items-start gap-3"
      >
        <Info className="w-5 h-5 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold text-sm">
            Principe de lecture : un écart entre deux stations n’est pas une alerte sanitaire
          </div>
          <p className="leading-relaxed opacity-95">
            Comparer par exemple Paris (~75–90 nSv/h sur bassin sédimentaire) et Limoges (~130–150 nSv/h sur socle granitique) montre la variation naturelle du rayonnement tellurique selon les roches et l’altitude, et non un incident.
          </p>
        </div>
      </div>

      {/* Multi-Curve Chart */}
      <Card className="space-y-4" data-demo-id="comparer-courbes">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--rf-app-border)] pb-3">
          <div>
            <h2 className="text-base font-bold text-[var(--rf-app-text)] flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
              <span>Courbes temporelles superposées</span>
              <HelpTooltip
                title="Séries temporelles sur période identique"
                position="bottom"
                align="start"
                content="Alignement chronologique strict des stations sélectionnées sur la même unité."
              />
            </h2>
            <p className="text-xs text-[var(--rf-app-muted)] mt-0.5">
              Unité commune : {targetUnit} • Période identique pour toutes les stations
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-[var(--rf-app-surface-2)] p-1 border border-[var(--rf-app-border)] text-xs">
            {[
              { hours: 24, label: '24 h' },
              { hours: 48, label: '48 h' },
              { hours: 168, label: '7 jours' },
              { hours: 720, label: '30 jours' },
            ].map(p => (
              <button
                key={p.hours}
                type="button"
                onClick={() => setPeriodHours(p.hours)}
                data-demo-id={`comparer-periode-${p.hours}`}
                className={`px-3 py-1.5 rounded-lg transition font-semibold cursor-pointer ${
                  periodHours === p.hours
                    ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824]'
                    : 'text-[var(--rf-app-text-secondary)] hover:text-[var(--rf-app-text)]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <StateNotice
            mode="loading"
            title="Alignement des courbes en cours"
            description="Récupération des séries chronologiques pour les stations sélectionnées..."
          />
        ) : !data || data.timeline.length === 0 ? (
          <StateNotice
            mode="empty"
            title="Aucune série temporelle disponible pour cette comparaison"
            description="Les données comparatives ne sont pas disponibles hors ligne ou pour cette combinaison de stations."
          />
        ) : (
          <div className="h-72 sm:h-96 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.timeline} margin={{ top: 10, right: 10, left: -6, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.gridColor} vertical={false} />
                <XAxis
                  dataKey="shortTime"
                  stroke={chartTheme.axisColor}
                  tick={{ fontSize: 11, fill: chartTheme.tickColor }}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  stroke={chartTheme.axisColor}
                  tick={{ fontSize: 11, fill: chartTheme.tickColor }}
                  tickLine={false}
                  domain={['dataMin - 10', 'dataMax + 10']}
                  unit={` ${targetUnit}`}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload || !payload.length) return null;
                    const pointData = payload[0].payload;
                    return (
                      <div
                        style={{
                          backgroundColor: chartTheme.tooltipBg,
                          borderColor: chartTheme.tooltipBorder,
                          color: chartTheme.tooltipText,
                        }}
                        className="rounded-xl border p-3 shadow-xl text-xs space-y-2"
                      >
                        <div className="text-[11px] font-semibold flex items-center gap-1.5 opacity-80 border-b border-[var(--rf-app-border)] pb-1">
                          <Clock className="w-3 h-3" />
                          <span className="tabular-data">{pointData.formattedTime || label}</span>
                        </div>
                        <div className="space-y-1">
                          {data.stations.map(item => {
                            const val = pointData[`station_${item.station.id}`];
                            if (val === undefined) return null;
                            return (
                              <div key={item.station.id} className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className="w-2 h-2 rounded-full shrink-0"
                                    style={{ backgroundColor: item.station.color }}
                                  />
                                  <span className="font-medium">
                                    {item.station.commune || item.station.name}
                                  </span>
                                </div>
                                <span className="font-bold tabular-data">
                                  {val} {item.latest_measurement.unit || targetUnit}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }}
                />
                <Legend
                  verticalAlign="top"
                  height={36}
                  content={() => (
                    <div className="flex flex-wrap items-center justify-center gap-4 text-xs pb-2">
                      {data.stations.map(item => {
                        const isHidden = hiddenLines[item.station.id];
                        return (
                          <button
                            key={item.station.id}
                            type="button"
                            onClick={() => toggleLineVisibility(item.station.id)}
                            className="flex items-center gap-1.5 hover:opacity-80 transition cursor-pointer"
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{
                                backgroundColor: isHidden ? '#64748b' : item.station.color,
                                opacity: isHidden ? 0.3 : 1,
                              }}
                            />
                            <span
                              className={
                                isHidden
                                  ? 'line-through text-[var(--rf-app-muted)]'
                                  : 'text-[var(--rf-app-text)] font-semibold'
                              }
                            >
                              {item.station.commune || item.station.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                />

                {data.stations.map(item => {
                  if (hiddenLines[item.station.id]) return null;
                  return (
                    <Line
                      key={item.station.id}
                      type="monotone"
                      dataKey={`station_${item.station.id}`}
                      name={item.station.commune || item.station.name}
                      stroke={item.station.color}
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, strokeWidth: 1 }}
                      isAnimationActive={false}
                    />
                  );
                })}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* Level 2: Statistical Comparison Table */}
      <ScientificDisclosure
        title="Tableau statistique détaillé des stations comparées"
        subtitle="Dernière mesure, moyennes 24h et 7j, extremums, médiane, évolution et âge de la mesure"
        defaultOpen
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--rf-app-border)] text-[var(--rf-app-muted)] text-[11px]">
                <th className="pb-3 font-semibold">Station et géologie</th>
                <th className="pb-3 font-semibold text-right">Dernière valeur</th>
                <th className="pb-3 font-semibold text-right">Moy. 24 h</th>
                <th className="pb-3 font-semibold text-right">Moy. 7 j</th>
                <th className="pb-3 font-semibold text-right hidden sm:table-cell">Min</th>
                <th className="pb-3 font-semibold text-right hidden sm:table-cell">Max</th>
                <th className="pb-3 font-semibold text-right">Médiane</th>
                <th className="pb-3 font-semibold text-right">Évolution</th>
                <th className="pb-3 font-semibold text-right">Âge</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--rf-app-border)]">
              {(data?.stations || []).map(item => {
                const isPositive = item.evolution.delta > 0;
                const isNeutral = item.evolution.delta === 0;
                const unit = item.latest_measurement.unit || targetUnit;

                return (
                  <tr key={item.station.id} className="hover:bg-[var(--rf-app-surface)]/70">
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.station.color }}
                        />
                        <div>
                          <div className="font-bold text-[var(--rf-app-text)] text-sm">
                            {item.station.name}
                          </div>
                          {item.station.geology_label && (
                            <div className="text-[11px] text-[var(--rf-app-muted)]">
                              {item.station.geology_label}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-2 text-right tabular-data">
                      <div className="font-bold text-[var(--rf-app-text)] text-sm">
                        {item.latest_measurement.value}{' '}
                        <span className="text-[11px] font-normal text-[var(--rf-app-muted)]">{unit}</span>
                      </div>
                      <div className="mt-0.5 flex justify-end">
                        <QualityBadge
                          measuredAt={item.latest_measurement.measured_at}
                          qualityStatus={item.latest_measurement.quality_status}
                          sourceCode={item.station.source_code}
                          variant="compact"
                          align="right"
                        />
                      </div>
                    </td>

                    <td className="py-3 px-2 text-right font-semibold tabular-data text-[var(--rf-app-text)]">
                      {item.avg_24h} {unit}
                    </td>

                    <td className="py-3 px-2 text-right font-semibold tabular-data text-[var(--rf-app-text)]">
                      {item.avg_7d} {unit}
                    </td>

                    <td className="py-3 px-2 text-right hidden sm:table-cell tabular-data text-[var(--rf-app-text-secondary)]">
                      {item.minimum} {unit}
                    </td>

                    <td className="py-3 px-2 text-right hidden sm:table-cell tabular-data text-[var(--rf-app-text-secondary)]">
                      {item.maximum} {unit}
                    </td>

                    <td className="py-3 px-2 text-right font-bold tabular-data text-[#174A68] dark:text-[#62B8E4]">
                      {item.median} {unit}
                    </td>

                    <td className="py-3 px-2 text-right tabular-data">
                      <div className="inline-flex items-center gap-1 font-semibold text-[var(--rf-app-text-secondary)]">
                        {isNeutral ? (
                          <Minus className="w-3.5 h-3.5" />
                        ) : isPositive ? (
                          <TrendingUp className="w-3.5 h-3.5" />
                        ) : (
                          <TrendingDown className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {item.evolution.delta > 0 ? `+${item.evolution.delta}` : item.evolution.delta}
                        </span>
                        <span className="text-[11px] text-[var(--rf-app-muted)]">
                          ({item.evolution.delta_percent}%)
                        </span>
                      </div>
                    </td>

                    <td className="py-3 pl-2 text-right tabular-data text-[var(--rf-app-muted)]">
                      {item.age_display}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </ScientificDisclosure>

      {/* Geological context explanation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed">
        <Card padding="sm" className="space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-sm text-[var(--rf-app-text)]">
            <Mountain className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
            <span>Pourquoi certaines régions ont un fond naturel plus élevé ?</span>
          </div>
          <p className="text-[var(--rf-app-text-secondary)]">
            Les massifs granitiques anciens (Limousin, Bretagne, Vosges) contiennent naturellement davantage d’uranium-238, de thorium-232 et de potassium-40 dans la roche que les bassins sédimentaires calcaires comme l’Île-de-France.
          </p>
        </Card>

        <Card padding="sm" className="space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-sm text-[var(--rf-app-text)]">
            <Activity className="w-4 h-4 text-[#16A6A0]" />
            <span>Stabilité du bruit de fond naturel</span>
          </div>
          <p className="text-[var(--rf-app-text-secondary)]">
            Des moyennes 24 h et 7 jours proches confirment un niveau géologique constant propre à la station. Les hausses passagères de courte durée correspondent le plus souvent au lessivage du radon lors des pluies.
          </p>
        </Card>
      </div>
    </div>
  );
};
