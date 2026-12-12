import React, { useState } from 'react';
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
import type { Measurement, StationStatistics } from '../types/radiation';
import { safeFormatDate } from '../utils/dateUtils';
import { useChartTheme } from '../hooks/useChartTheme';
import { Card } from './ui/primitives';

interface RadiationChartProps {
  measurements: Measurement[];
  statistics?: StationStatistics | null;
  unit?: string;
  onPeriodChange?: (hours: number) => void;
}

export const RadiationChart: React.FC<RadiationChartProps> = ({
  measurements,
  statistics,
  unit = 'nSv/h',
  onPeriodChange,
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState<number>(168);
  const chartTheme = useChartTheme();

  const handlePeriodClick = (hours: number) => {
    setSelectedPeriod(hours);
    if (onPeriodChange) onPeriodChange(hours);
  };

  const chartData = measurements.map(m => {
    const d = new Date(m.measured_at);
    const validTime = isNaN(d.getTime()) ? 0 : d.getTime();
    return {
      timestamp: validTime,
      formattedTime: safeFormatDate(m.measured_at, {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
      }),
      value: m.value,
      quality: m.quality_status,
    };
  });

  return (
    <Card className="space-y-4">
      {/* Header + Period selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--rf-app-border)]">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-[var(--rf-app-text)]">
            Évolution chronologique des mesures
          </h3>
          <p className="text-xs text-[var(--rf-app-muted)] mt-0.5">
            Unité affichée :{' '}
            <span className="font-semibold text-[#174A68] dark:text-[#62B8E4]">{unit}</span>
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] p-1 text-xs font-semibold">
          {[
            { hours: 24, label: '24 h' },
            { hours: 168, label: '7 jours' },
            { hours: 720, label: '30 jours' },
          ].map(opt => (
            <button
              key={opt.hours}
              type="button"
              onClick={() => handlePeriodClick(opt.hours)}
              className={`rounded-lg px-3 py-1 transition cursor-pointer ${
                selectedPeriod === opt.hours
                  ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824] shadow-xs'
                  : 'text-[var(--rf-app-text-secondary)] hover:text-[var(--rf-app-text)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Statistics summary */}
      {statistics && statistics.count > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
          {[
            { label: 'Minimum', value: statistics.minimum },
            { label: 'Moyenne', value: statistics.average },
            { label: 'Médiane', value: statistics.median },
            { label: 'Maximum', value: statistics.maximum },
          ].map(item => (
            <div
              key={item.label}
              className="rounded-xl bg-[var(--rf-app-surface-2)]/70 border border-[var(--rf-app-border)] p-2.5"
            >
              <div className="text-xs text-[var(--rf-app-muted)]">{item.label}</div>
              <div className="text-sm font-bold tabular-data text-[var(--rf-app-text)] mt-0.5">
                {item.value?.toFixed(1) ?? '—'}{' '}
                <span className="text-xs font-normal text-[var(--rf-app-muted)]">{unit}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Chart */}
      <div className="h-64 w-full">
        {chartData.length === 0 ? (
          <div className="h-full flex items-center justify-center text-sm text-[var(--rf-app-muted)]">
            Aucune mesure disponible sur cette période.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="radiationGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={chartTheme.primaryFill} stopOpacity={0.32} />
                  <stop offset="95%" stopColor={chartTheme.primaryFill} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.gridColor} vertical={false} />
              <XAxis
                dataKey="formattedTime"
                stroke={chartTheme.axisColor}
                tick={{ fontSize: 11, fill: chartTheme.tickColor }}
                minTickGap={25}
              />
              <YAxis
                stroke={chartTheme.axisColor}
                tick={{ fontSize: 11, fill: chartTheme.tickColor }}
                domain={['auto', 'auto']}
                unit={` ${unit}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: chartTheme.tooltipBg,
                  borderColor: chartTheme.tooltipBorder,
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: chartTheme.tooltipText,
                  boxShadow: '0 10px 25px rgba(16, 29, 43, 0.14)',
                }}
                formatter={(val: unknown) => [
                  val != null ? `${Number(val).toFixed(1)} ${unit}` : '—',
                  'Mesure',
                ]}
                labelFormatter={label => `Horodatage : ${label}`}
              />
              {statistics?.average && (
                <ReferenceLine
                  y={statistics.average}
                  stroke={chartTheme.accentStroke}
                  strokeDasharray="4 4"
                  label={{
                    value: `Moyenne : ${statistics.average.toFixed(1)}`,
                    fill: chartTheme.accentStroke,
                    fontSize: 11,
                    position: 'insideTopRight',
                  }}
                />
              )}
              <Area
                type="monotone"
                dataKey="value"
                stroke={chartTheme.primaryStroke}
                strokeWidth={2.2}
                fillOpacity={1}
                fill="url(#radiationGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
};
