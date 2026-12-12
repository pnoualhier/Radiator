import React, { useEffect, useState } from 'react';
import type { Station } from '../types/radiation';
import { ApiService } from '../services/api';
import { QualityBadge } from './QualityBadge';
import { Wind, Activity, Info } from 'lucide-react';
import { Card, StatusPill } from './ui/primitives';

interface OperaAirPanelProps {
  stations: Station[];
  onSelectStation?: (stationId: number) => void;
  selectedAerosolUnit?: 'ubqm3' | 'bqm3';
}

export const OperaAirPanel: React.FC<OperaAirPanelProps> = ({
  stations,
  onSelectStation,
  selectedAerosolUnit = 'ubqm3',
}) => {
  const [summary, setSummary] = useState<any>(null);
  const [radionuclides, setRadionuclides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [sumRes, radRes] = await Promise.all([
          ApiService.getOperaAirSummary(),
          ApiService.getOperaAirRadionuclides(),
        ]);
        setSummary(sumRes);
        setRadionuclides(radRes);
      } catch (err) {
        console.error('Error loading OPERA-Air data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const operaStations = stations.filter(s => s.source_code === 'OPERA_AIR');
  const stationsWithMeasurements = operaStations.filter(
    s => s.latest_measurement?.value !== undefined && s.latest_measurement?.data_nature !== 'UNAVAILABLE'
  );

  return (
    <Card padding="lg" className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--rf-app-border)] pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#16A6A0]">
            <Wind className="w-4 h-4" />
            <span>Réseau OPERA-Air (ASNR)</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-[var(--rf-app-text)]">
            Surveillance des aérosols atmosphériques
          </h3>
          <p className="text-xs sm:text-sm text-[var(--rf-app-text-secondary)] max-w-2xl leading-relaxed">
            Prélèvements continus sur filtres à grand débit (700 m³/h) et analyse en laboratoire pour détecter des radionucléides à l’état de traces.
          </p>
        </div>

        <StatusPill
          tone={stationsWithMeasurements.length > 0 ? 'info' : 'neutral'}
          label={
            loading
              ? 'Chargement...'
              : stationsWithMeasurements.length > 0
              ? `${stationsWithMeasurements.length} station(s) avec mesure`
              : 'Aucune mesure directe disponible'
          }
          icon={<Info className="w-3.5 h-3.5" />}
        />
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-[var(--rf-app-surface-2)]/70 border border-[var(--rf-app-border)] p-3.5 rounded-xl">
          <span className="text-[var(--rf-app-muted)] block">Stations répertoriées</span>
          <span className="text-lg font-bold tabular-data text-[var(--rf-app-text)] mt-0.5 block">
            {operaStations.length}
          </span>
        </div>

        <div className="bg-[var(--rf-app-surface-2)]/70 border border-[var(--rf-app-border)] p-3.5 rounded-xl">
          <span className="text-[var(--rf-app-muted)] block">Débit d’aspiration</span>
          <span className="text-lg font-bold tabular-data text-[var(--rf-app-text)] mt-0.5 block">
            700 m³/h
          </span>
        </div>

        <div className="bg-[var(--rf-app-surface-2)]/70 border border-[var(--rf-app-border)] p-3.5 rounded-xl">
          <span className="text-[var(--rf-app-muted)] block">Césium-137 (moyenne flux)</span>
          <span className="text-lg font-bold tabular-data text-[var(--rf-app-text)] mt-0.5 block">
            {summary?.average_cs137_ubqm3 != null
              ? selectedAerosolUnit === 'ubqm3'
                ? `${summary.average_cs137_ubqm3} µBq/m³`
                : `${summary.average_cs137_bqm3} Bq/m³`
              : 'Non disponible'}
          </span>
        </div>

        <div className="bg-[var(--rf-app-surface-2)]/70 border border-[var(--rf-app-border)] p-3.5 rounded-xl">
          <span className="text-[var(--rf-app-muted)] block">Délai d’analyse</span>
          <span className="text-lg font-bold text-[var(--rf-app-text)] mt-0.5 block">
            Hebdomadaire
          </span>
        </div>
      </div>

      {/* Radionuclides table */}
      {radionuclides.length > 0 && (
        <div className="rounded-2xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/50 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-[var(--rf-app-text)] flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-[#16A6A0]" />
              <span>Radionucléides suivis et plages de référence</span>
            </h4>
            <span className="text-xs text-[var(--rf-app-muted)]">
              Unité de référence : {selectedAerosolUnit === 'ubqm3' ? 'µBq/m³' : 'Bq/m³ (SI)'}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--rf-app-border)] text-[var(--rf-app-muted)]">
                  <th className="pb-2 pr-3 font-semibold">Isotope</th>
                  <th className="pb-2 pr-3 font-semibold">Origine</th>
                  <th className="pb-2 pr-3 font-semibold">Période (T½)</th>
                  <th className="pb-2 pr-3 font-semibold">Plage de référence France</th>
                  <th className="pb-2 font-semibold">Intérêt du suivi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--rf-app-border)]/70">
                {radionuclides.map(rn => (
                  <tr key={rn.nuclide} className="text-[var(--rf-app-text-secondary)]">
                    <td className="py-2.5 pr-3 font-bold text-[var(--rf-app-text)]">
                      {rn.nuclide} <span className="font-normal text-[var(--rf-app-muted)]">({rn.name})</span>
                    </td>
                    <td className="py-2.5 pr-3">{rn.origin_label?.split('(')[0]}</td>
                    <td className="py-2.5 pr-3 tabular-data">{rn.half_life}</td>
                    <td className="py-2.5 pr-3 font-semibold tabular-data text-[var(--rf-app-text)]">
                      {rn.standard_range_ubqm3}
                    </td>
                    <td className="py-2.5 max-w-xs leading-relaxed">{rn.significance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stations list */}
      {operaStations.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[var(--rf-app-text)]">
              Points de prélèvement OPERA-Air
            </span>
            <span className="text-[var(--rf-app-muted)] tabular-data">
              {operaStations.length} station{operaStations.length > 1 ? 's' : ''}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {operaStations.map(s => {
              const latest = s.latest_measurement;
              const val = latest?.value;
              const hasValue = val !== undefined && latest?.data_nature !== 'UNAVAILABLE';
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onSelectStation && onSelectStation(s.id)}
                  className="flex items-center justify-between p-3 rounded-xl bg-[var(--rf-app-surface-2)]/60 border border-[var(--rf-app-border)] hover:border-[#287CA5] transition cursor-pointer text-left"
                >
                  <div>
                    <div className="font-bold text-[var(--rf-app-text)] text-xs">
                      {s.commune || s.name}
                    </div>
                    <div className="text-[11px] text-[var(--rf-app-muted)] mt-0.5">
                      Prélèvement sur filtre 700 m³/h
                    </div>
                  </div>

                  <div className="text-right shrink-0 flex flex-col items-end">
                    <div className="text-sm font-bold tabular-data text-[var(--rf-app-text)]">
                      {hasValue
                        ? selectedAerosolUnit === 'ubqm3'
                          ? `${val < 1 ? val.toFixed(2) : val.toFixed(1)} µBq/m³`
                          : `${(val * 1e-6).toExponential(2)} Bq/m³`
                        : '—'}
                    </div>
                    <div className="mt-1">
                      <QualityBadge
                        measuredAt={latest?.measured_at}
                        qualityStatus={latest?.quality_status}
                        sourceCode={s.source_code}
                        measurementType={s.measurement_type}
                        dataNature={latest?.data_nature || s.data_nature}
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
