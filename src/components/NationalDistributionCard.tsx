import React, { useMemo } from 'react';
import type { Station } from '../types/radiation';
import { BarChart3, Info } from 'lucide-react';
import { HelpTooltip } from './HelpTooltip';
import { Card } from './ui/primitives';

interface NationalDistributionCardProps {
  stations: Station[];
}

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) {
    return Math.round((sorted[base] + rest * (sorted[base + 1] - sorted[base])) * 10) / 10;
  }
  return Math.round(sorted[base] * 10) / 10;
}

export const NationalDistributionCard: React.FC<NationalDistributionCardProps> = ({ stations }) => {
  const { quantiles, count } = useMemo(() => {
    const ambientStations = stations.filter(s => {
      const type = s.measurement_type;
      return (
        (type === 'AMBIENT_GAMMA_DOSE_RATE' ||
          !type ||
          s.source_code === 'TELERAY' ||
          s.source_code === 'EURDEP') &&
        s.latest_measurement?.data_nature !== 'UNAVAILABLE'
      );
    });

    const values = ambientStations
      .map(s => s.latest_measurement?.value)
      .filter((v): v is number => typeof v === 'number' && v > 0 && v < 2000)
      .sort((a, b) => a - b);

    if (values.length === 0) {
      return { quantiles: null, count: 0 };
    }

    return {
      count: values.length,
      quantiles: {
        min: Math.round(values[0] * 10) / 10,
        p10: quantile(values, 0.1),
        p25: quantile(values, 0.25),
        mediane: quantile(values, 0.5),
        p75: quantile(values, 0.75),
        p90: quantile(values, 0.9),
        max: Math.round(values[values.length - 1] * 10) / 10,
      },
    };
  }, [stations]);

  if (!quantiles) return null;

  const cards = [
    { label: 'Minimum', value: quantiles.min, note: 'Plaines sédimentaires', highlight: false },
    { label: 'P10', value: quantiles.p10, note: '10 % sous ce seuil', highlight: false },
    { label: 'P25 (Q1)', value: quantiles.p25, note: 'Quart inférieur', highlight: false },
    { label: 'Médiane (P50)', value: quantiles.mediane, note: 'Repère central', highlight: true },
    { label: 'P75 (Q3)', value: quantiles.p75, note: 'Sols anciens', highlight: false },
    { label: 'P90', value: quantiles.p90, note: 'Granite / altitude', highlight: false },
    { label: 'Maximum', value: quantiles.max, note: 'Massifs granitiques', highlight: false },
  ];

  return (
    <Card className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--rf-app-border)] pb-3.5">
        <div className="flex items-start gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-[#174A68] dark:text-[#62B8E4]">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-[var(--rf-app-text)]">
                Répartition des mesures gamma en France
              </h3>
              <HelpTooltip
                title="Distribution statistique (quantiles)"
                position="bottom"
                align="start"
                content="Synthèse calculée uniquement sur les balises gamma disposant d’une valeur mesurée. La médiane (P50) indique le niveau central ; l’écart entre P25 et P75 regroupe 50 % des stations. Les valeurs hautes reflètent généralement des sols granitiques ou l’altitude."
              />
            </div>
            <p className="text-xs text-[var(--rf-app-muted)] mt-0.5 tabular-data">
              Calculée sur {count} station{count > 1 ? 's' : ''} disposant d’une valeur en nSv/h
            </p>
          </div>
        </div>

        <span className="text-xs font-semibold text-[#174A68] dark:text-[#62B8E4] bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] px-2.5 py-1 rounded-lg self-start sm:self-auto">
          Unité : nSv/h
        </span>
      </div>

      {/* 7 Quantiles Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {cards.map(c => (
          <div
            key={c.label}
            className={`p-3 rounded-xl border text-center space-y-0.5 tabular-data ${
              c.highlight
                ? 'bg-[#174A68]/10 dark:bg-[#4BA3D0]/15 border-[#287CA5]/50'
                : 'bg-[var(--rf-app-surface-2)]/70 border-[var(--rf-app-border)]'
            }`}
          >
            <div
              className={`text-xs font-semibold ${
                c.highlight
                  ? 'text-[#174A68] dark:text-[#62B8E4]'
                  : 'text-[var(--rf-app-muted)]'
              }`}
            >
              {c.label}
            </div>
            <div className="text-xl font-bold text-[var(--rf-app-text)]">
              {c.value.toFixed(0)}{' '}
              <span className="text-xs font-normal text-[var(--rf-app-muted)]">nSv/h</span>
            </div>
            <div className="text-[11px] text-[var(--rf-app-muted)] truncate">{c.note}</div>
          </div>
        ))}
      </div>

      {/* Percentile Bar */}
      <div className="space-y-1.5 pt-1 tabular-data">
        <div className="flex justify-between text-xs text-[var(--rf-app-muted)]">
          <span>Min : {quantiles.min} nSv/h</span>
          <span className="font-semibold text-[var(--rf-app-text)]">
            Médiane : {quantiles.mediane} nSv/h
          </span>
          <span>Max : {quantiles.max} nSv/h</span>
        </div>
        <div className="h-2.5 w-full bg-[var(--rf-app-surface-2)] rounded-full border border-[var(--rf-app-border)] overflow-hidden flex">
          <div
            className="h-full bg-[#287CA5]/35"
            style={{
              width: `${Math.max(
                5,
                ((quantiles.p25 - quantiles.min) / (quantiles.max - quantiles.min || 1)) * 100
              )}%`,
            }}
          />
          <div
            className="h-full bg-[#16A6A0]"
            style={{
              width: `${Math.max(
                20,
                ((quantiles.p75 - quantiles.p25) / (quantiles.max - quantiles.min || 1)) * 100
              )}%`,
            }}
          />
          <div className="h-full bg-amber-500/45 flex-1" />
        </div>
        <div className="flex flex-wrap justify-between gap-2 text-xs text-[var(--rf-app-muted)]">
          <span>P10 : {quantiles.p10}</span>
          <span>50 % central (P25–P75) : {quantiles.p25} à {quantiles.p75} nSv/h</span>
          <span>P90 : {quantiles.p90}</span>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/60 p-3.5 flex items-start gap-2.5 text-xs text-[var(--rf-app-text-secondary)] leading-relaxed">
        <Info className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4] shrink-0 mt-0.5" />
        <div>
          <strong className="text-[var(--rf-app-text)]">
            Pourquoi observer la répartition plutôt qu’une simple moyenne nationale ?
          </strong>{' '}
          Le rayonnement tellurique naturel varie selon la roche du sous-sol (70 à 90 nSv/h en bassin sédimentaire contre 150 à 250 nSv/h sur roches granitiques) et l’altitude. La médiane et les quartiles évitent d’écraser ces écarts naturels.
        </div>
      </div>
    </Card>
  );
};
