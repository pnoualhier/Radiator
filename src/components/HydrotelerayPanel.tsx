import React, { useEffect, useState } from 'react';
import type { Station } from '../types/radiation';
import { ApiService } from '../services/api';
import { QualityBadge } from './QualityBadge';
import { Droplets, Layers, Info } from 'lucide-react';
import { Card, StatusPill } from './ui/primitives';

interface HydrotelerayPanelProps {
  stations: Station[];
  onSelectStation?: (stationId: number) => void;
}

export const HydrotelerayPanel: React.FC<HydrotelerayPanelProps> = ({
  stations,
  onSelectStation,
}) => {
  const [summary, setSummary] = useState<any>(null);
  const [basins, setBasins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [sumRes, basinsRes] = await Promise.all([
          ApiService.getHydroteleraySummary(),
          ApiService.getHydrotelerayBasins(),
        ]);
        setSummary(sumRes);
        setBasins(basinsRes);
      } catch (err) {
        console.error('Error loading HydroTéléray data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const hydroStations = stations.filter(s => s.source_code === 'HYDROTELERAY');
  const activeCount = hydroStations.filter(
    s => s.latest_measurement?.value !== undefined && s.latest_measurement?.data_nature !== 'UNAVAILABLE'
  ).length;

  return (
    <Card padding="lg" className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--rf-app-border)] pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#287CA5] dark:text-[#62B8E4]">
            <Droplets className="w-4 h-4" />
            <span>Réseau HydroTéléray (ASNR)</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-[var(--rf-app-text)]">
            Surveillance radiologique des cours d’eau
          </h3>
          <p className="text-xs sm:text-sm text-[var(--rf-app-text-secondary)] max-w-2xl leading-relaxed">
            Suivi en aval des sites nucléaires (Rhône, Loire, Seine, Rhin, Garonne, Meuse, Moselle) mesurant principalement l’activité en tritium (³H) en becquerels par litre (Bq/L).
          </p>
        </div>

        <StatusPill
          tone={activeCount > 0 ? 'info' : 'neutral'}
          label={
            loading
              ? 'Chargement...'
              : activeCount > 0
              ? `${activeCount} station(s) fluviale(s) active(s)`
              : 'Aucune mesure fluviale directe reçue'
          }
          icon={<Info className="w-3.5 h-3.5" />}
        />
      </div>

      {/* Reference thresholds vs live average */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/70 p-4 space-y-1">
          <div className="text-xs font-medium text-[var(--rf-app-muted)]">
            Moyenne observée sur les relevés reçus
          </div>
          <div className="text-2xl font-bold tabular-data text-[var(--rf-app-text)]">
            {summary?.average_tritium_bql != null
              ? `${summary.average_tritium_bql} Bq/L`
              : 'Non disponible'}
          </div>
          <p className="text-xs text-[var(--rf-app-text-secondary)]">
            Plage habituelle en rivière : 1,5 à 4,0 Bq/L selon les rejets autorisés et le débit.
          </p>
        </div>

        <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/70 p-4 space-y-1">
          <div className="text-xs font-medium text-[var(--rf-app-muted)]">
            Référence européenne (Directive 2013/51)
          </div>
          <div className="text-2xl font-bold tabular-data text-[var(--rf-app-text)]">100 Bq/L</div>
          <p className="text-xs text-[var(--rf-app-text-secondary)]">
            Seuil paramétrique indicatif déclenchant une recherche complémentaire pour l’eau potable.
          </p>
        </div>

        <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/70 p-4 space-y-1">
          <div className="text-xs font-medium text-[var(--rf-app-muted)]">
            Valeur guide OMS (eau de boisson)
          </div>
          <div className="text-2xl font-bold tabular-data text-[var(--rf-app-text)]">
            10 000 Bq/L
          </div>
          <p className="text-xs text-[var(--rf-app-text-secondary)]">
            Repère sanitaire international pour le tritium dans l’eau de consommation courante.
          </p>
        </div>
      </div>

      {/* Basins from API if available */}
      {basins.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-bold text-[var(--rf-app-text)]">
              <Layers className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
              <span>Bassins suivis ({basins.length})</span>
            </span>
            <span className="text-[var(--rf-app-muted)] tabular-data">
              {hydroStations.length} station{hydroStations.length > 1 ? 's' : ''}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {basins.map((b: any) => (
              <div
                key={b.basin}
                className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/60 p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-[var(--rf-app-text)]">
                    Bassin {b.basin}
                  </span>
                  <span className="font-semibold text-xs text-[#174A68] dark:text-[#62B8E4] tabular-data">
                    {b.average_bql != null ? `${b.average_bql} Bq/L` : '—'}
                  </span>
                </div>
                <div className="text-xs text-[var(--rf-app-text-secondary)]">
                  Cours d’eau : {b.river || b.basin}
                </div>
                {Array.isArray(b.associated_facilities) && b.associated_facilities.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {b.associated_facilities.map((fac: string, idx: number) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-[var(--rf-app-muted)] text-[11px]"
                      >
                        {fac.replace('CNPE de ', '').replace('Site de ', '')}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stations list */}
      {hydroStations.length > 0 && (
        <div className="space-y-2.5">
          <div className="text-xs font-bold text-[var(--rf-app-text)]">
            Stations HydroTéléray répertoriées ({hydroStations.length})
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {hydroStations.map(st => {
              const val = st.latest_measurement?.value;
              const hasValue = val !== undefined && st.latest_measurement?.data_nature !== 'UNAVAILABLE';
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onSelectStation && onSelectStation(st.id)}
                  className="flex items-center justify-between p-3 rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/60 hover:border-[#287CA5] transition text-left cursor-pointer"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-xs text-[var(--rf-app-text)] flex items-center gap-1.5">
                      <Droplets className="w-3.5 h-3.5 text-[#287CA5] dark:text-[#62B8E4] shrink-0" />
                      <span>{st.name}</span>
                    </div>
                    <div className="text-[11px] text-[var(--rf-app-muted)]">
                      {st.commune} ({st.department_code}) · {st.radionuclide_focus || 'Tritium (³H)'}
                    </div>
                  </div>

                  <div className="text-right shrink-0 ml-3 flex flex-col items-end">
                    <div className="text-sm font-bold tabular-data text-[var(--rf-app-text)]">
                      {hasValue ? `${val.toFixed(1)} Bq/L` : '—'}
                    </div>
                    <div className="mt-1">
                      <QualityBadge
                        measuredAt={st.latest_measurement?.measured_at}
                        qualityStatus={st.latest_measurement?.quality_status}
                        sourceCode={st.source_code}
                        measurementType={st.measurement_type}
                        dataNature={st.latest_measurement?.data_nature || st.data_nature}
                        variant="minimal"
                        align="right"
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
};
