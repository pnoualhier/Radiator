import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  CartesianGrid,
} from 'recharts';
import type { Measurement } from '../types/radiation';
import { safeFormatTime, safeFormatDate, safeFormatNumber } from '../utils/dateUtils';
import { Clock, TrendingUp, TrendingDown, Minus, Activity, Info } from 'lucide-react';
import { HelpTooltip } from './HelpTooltip';
import { useChartTheme } from '../hooks/useChartTheme';
import { Card } from './ui/primitives';

interface Last24hRadiationChartProps {
  measurements: Measurement[];
  unit?: string;
  sourceCode?: string;
  measurementType?: string;
}

export const Last24hRadiationChart: React.FC<Last24hRadiationChartProps> = ({
  measurements,
  unit = 'nSv/h',
  measurementType,
}) => {
  const chartTheme = useChartTheme();

  const { chartData, stats, latestPoint, baselineValue } = useMemo(() => {
    if (!measurements || measurements.length === 0) {
      return { chartData: [], stats: null, latestPoint: null, baselineValue: 100 };
    }

    const sorted = [...measurements].sort(
      (a, b) => new Date(a.measured_at).getTime() - new Date(b.measured_at).getTime()
    );

    const now = Date.now();
    const twentyFourHoursMs = 24 * 60 * 60 * 1000;
    const latestTimestamp = new Date(sorted[sorted.length - 1].measured_at).getTime();

    const anchorTime = isNaN(latestTimestamp) ? now : Math.max(now, latestTimestamp);
    const windowStart = anchorTime - twentyFourHoursMs;

    let filtered = sorted.filter(m => {
      const t = new Date(m.measured_at).getTime();
      return !isNaN(t) && t >= windowStart;
    });

    if (filtered.length < 4) {
      filtered = sorted.slice(-24);
    }

    const values = filtered.map(m => m.value).filter(v => v !== undefined && !isNaN(v));
    const count = values.length;

    let min = 0;
    let max = 0;
    let avg = 0;
    const latest = values.length > 0 ? values[values.length - 1] : 0;
    const first = values.length > 0 ? values[0] : 0;

    if (count > 0) {
      min = Math.min(...values);
      max = Math.max(...values);
      avg = values.reduce((sum, v) => sum + v, 0) / count;
    }

    const deltaPercent = first > 0 ? ((latest - first) / first) * 100 : 0;

    const formattedData = filtered.map(m => {
      const d = new Date(m.measured_at);
      const validTime = isNaN(d.getTime()) ? 0 : d.getTime();
      const hourMinute = safeFormatTime(
        m.measured_at,
        { hour: '2-digit', minute: '2-digit' },
        '00:00'
      );
      const fullDateTime = safeFormatDate(m.measured_at, {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });

      return {
        timestamp: validTime,
        hourMinute,
        fullDateTime,
        value: m.value,
        quality: m.quality_status || 'VALID',
        diffFromAvg: avg > 0 ? m.value - avg : 0,
      };
    });

    return {
      chartData: formattedData,
      stats: { count, min, max, avg, latest, deltaPercent },
      latestPoint: filtered[filtered.length - 1] || null,
      baselineValue: 100,
    };
  }, [measurements]);

  const isDoseRate = !measurementType || measurementType === 'AMBIENT_GAMMA_DOSE_RATE';

  return (
    <Card className="space-y-4" data-demo-id="fiche-24h">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--rf-app-border)] pb-3.5">
        <div className="flex items-start gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-[#174A68] dark:text-[#62B8E4]">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-[var(--rf-app-text)]">
                Évolution sur les 24 dernières heures
              </h3>
              <HelpTooltip
                title="Profil sur 24 heures"
                position="bottom"
                align="start"
                content="Courbe des relevés récents sur 24 heures. Des variations modérées d’un jour à l’autre sont habituelles sous l’effet de la pluie, de la pression atmosphérique et du radon naturel."
              />
            </div>
            <p className="text-xs text-[var(--rf-app-muted)] mt-0.5">
              Série temporelle récente · Unité :{' '}
              <span className="font-semibold text-[var(--rf-app-text)]">{unit}</span>
            </p>
          </div>
        </div>

        {stats && (
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] px-3 py-1.5 text-xs tabular-data self-start sm:self-auto">
            {Math.abs(stats.deltaPercent) < 3 ? (
              <Minus className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : stats.deltaPercent > 0 ? (
              <TrendingUp className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5 text-[#287CA5] dark:text-[#62B8E4]" />
            )}
            <span className="text-[var(--rf-app-muted)]">Évolution 24 h :</span>
            <span className="font-bold text-[var(--rf-app-text)]">
              {stats.deltaPercent > 0 ? '+' : ''}
              {stats.deltaPercent.toFixed(1)} % (
              {Math.abs(stats.deltaPercent) < 3 ? 'Stable' : 'Variable'})
            </span>
          </div>
        )}
      </div>

      {/* KPI Bar */}
      {stats && stats.count > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            {
              label: 'Dernier relevé',
              val: stats.latest,
              sub: `à ${safeFormatTime(latestPoint?.measured_at, {
                hour: '2-digit',
                minute: '2-digit',
              })}`,
            },
            { label: 'Minimum 24 h', val: stats.min, sub: 'Valeur la plus basse' },
            { label: 'Moyenne 24 h', val: stats.avg, sub: 'Niveau moyen observé' },
            { label: 'Maximum 24 h', val: stats.max, sub: 'Valeur la plus haute' },
          ].map(item => (
            <div
              key={item.label}
              className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/70 p-3"
            >
              <div className="text-xs text-[var(--rf-app-muted)]">{item.label}</div>
              <div className="mt-1 flex items-baseline gap-1 tabular-data">
                <span className="text-lg font-bold text-[var(--rf-app-text)]">
                  {safeFormatNumber(item.val, item.val < 1 ? 2 : 1)}
                </span>
                <span className="text-xs text-[var(--rf-app-muted)]">{unit}</span>
              </div>
              <div className="mt-0.5 text-xs text-[var(--rf-app-muted)]">{item.sub}</div>
            </div>
          ))}
        </div>
      )}

      {/* Chart */}
      <div className="h-64 w-full">
        {chartData.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-sm text-[var(--rf-app-muted)] gap-2">
            <Activity className="w-5 h-5" />
            <span>Aucune mesure enregistrée sur les 24 dernières heures.</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 14, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="gradient24h" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={chartTheme.primaryFill} stopOpacity={0.32} />
                  <stop offset="95%" stopColor={chartTheme.primaryFill} stopOpacity={0.02} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.gridColor} vertical={false} />

              <XAxis
                dataKey="hourMinute"
                stroke={chartTheme.axisColor}
                tick={{ fontSize: 11, fill: chartTheme.tickColor }}
                minTickGap={20}
                tickLine={false}
              />

              <YAxis
                stroke={chartTheme.axisColor}
                tick={{ fontSize: 11, fill: chartTheme.tickColor }}
                domain={['auto', 'auto']}
                unit={` ${unit}`}
                tickLine={false}
              />

              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div
                        style={{
                          backgroundColor: chartTheme.tooltipBg,
                          borderColor: chartTheme.tooltipBorder,
                          color: chartTheme.tooltipText,
                        }}
                        className="rounded-xl border p-3 shadow-lg text-xs space-y-1.5 min-w-[200px] tabular-data"
                      >
                        <div className="flex items-center justify-between border-b border-[var(--rf-app-border)] pb-1 text-[var(--rf-app-muted)]">
                          <span>{data.fullDateTime}</span>
                          <span className="font-semibold">{data.quality}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-[var(--rf-app-muted)]">Mesure :</span>
                          <span className="font-bold">
                            {data.value != null ? `${Number(data.value).toFixed(1)} ${unit}` : '—'}
                          </span>
                        </div>
                        {stats && stats.avg > 0 && (
                          <div className="flex items-center justify-between text-xs text-[var(--rf-app-muted)]">
                            <span>Écart à la moyenne :</span>
                            <span className="font-semibold text-[var(--rf-app-text)]">
                              {data.diffFromAvg > 0 ? '+' : ''}
                              {data.diffFromAvg.toFixed(1)} {unit}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  }
                  return null;
                }}
              />

              {stats && stats.avg > 0 && (
                <ReferenceLine
                  y={stats.avg}
                  stroke={chartTheme.accentStroke}
                  strokeDasharray="4 4"
                  label={{
                    value: `Moyenne 24 h : ${stats.avg.toFixed(1)}`,
                    fill: chartTheme.accentStroke,
                    fontSize: 11,
                    position: 'insideTopRight',
                  }}
                />
              )}

              {isDoseRate && (
                <ReferenceLine
                  y={baselineValue}
                  stroke={chartTheme.secondaryStroke}
                  strokeDasharray="2 4"
                  strokeOpacity={0.75}
                  label={{
                    value: 'Repère ~100 nSv/h',
                    fill: chartTheme.secondaryStroke,
                    fontSize: 10,
                    position: 'insideBottomRight',
                  }}
                />
              )}

              <Area
                type="monotone"
                dataKey="value"
                stroke={chartTheme.primaryStroke}
                strokeWidth={2.2}
                dot={{ r: 2, fill: chartTheme.primaryStroke, strokeWidth: 0 }}
                activeDot={{ r: 5, fill: chartTheme.primaryStroke, strokeWidth: 0 }}
                fillOpacity={1}
                fill="url(#gradient24h)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Contextual footnote */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--rf-app-border)] text-xs text-[var(--rf-app-muted)]">
        <div className="flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-[#16A6A0] shrink-0" />
          <span>
            Fond naturel habituel en métropole : <strong>50 à 250 nSv/h</strong> selon la géologie et l’altitude
          </span>
        </div>
        <span>Une hausse isolée nécessite toujours une confirmation par la source officielle.</span>
      </div>
    </Card>
  );
};
