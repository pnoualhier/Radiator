import React from 'react';
import { Radio, Activity, Clock, AlertTriangle, Database, Server, ArrowRight } from 'lucide-react';
import type { NetworkHealthSummary } from '../types/radiation';
import { HelpTooltip } from './HelpTooltip';
import { Card } from './ui/primitives';

interface ReliabilityDashboardCardProps {
  summary: NetworkHealthSummary | null;
  loading?: boolean;
  onNavigateToHealth?: () => void;
}

export const ReliabilityDashboardCard: React.FC<ReliabilityDashboardCardProps> = ({
  summary,
  loading = false,
  onNavigateToHealth,
}) => {
  const totalRegistered =
    summary?.total_registered_stations ?? summary?.teleray_total_stations ?? null;
  const transmittingRecent =
    summary?.stations_transmitting_recent ?? summary?.teleray_active_stations ?? null;
  const offlineCount =
    totalRegistered !== null && transmittingRecent !== null
      ? Math.max(0, totalRegistered - transmittingRecent)
      : null;
  const unavailableSources = summary?.unavailable_sources_count ?? null;
  const totalSources =
    summary?.active_sources_count !== undefined && unavailableSources !== null
      ? 6
      : null;
  const lastSync = summary?.last_sync_timestamp || null;

  const pctActive =
    totalRegistered !== null && totalRegistered > 0 && transmittingRecent !== null
      ? Math.round((transmittingRecent / totalRegistered) * 100)
      : null;

  return (
    <Card className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--rf-app-border)] pb-3.5">
        <div className="flex items-start gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] flex items-center justify-center text-[#174A68] dark:text-[#62B8E4] shrink-0">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-[var(--rf-app-text)]">
                Fiabilité des données et couverture réelle
              </h2>
              <HelpTooltip
                title="Tableau de bord de fiabilité"
                position="bottom"
                align="start"
                content="Distingue le nombre total de stations référencées du nombre de stations ayant réellement transmis une mesure récente. Une source indisponible n’est jamais masquée."
              />
            </div>
            <p className="text-xs text-[var(--rf-app-muted)] mt-0.5">
              Comparaison entre stations connues, mesures récentes et sources disponibles
            </p>
          </div>
        </div>

        {onNavigateToHealth && (
          <button
            type="button"
            onClick={onNavigateToHealth}
            className="text-xs font-semibold text-[#174A68] dark:text-[#62B8E4] hover:underline inline-flex items-center gap-1 self-start sm:self-auto cursor-pointer"
          >
            <span>Détail par réseau</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* 4 Honest KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-[var(--rf-app-surface-2)]/70 border border-[var(--rf-app-border)] space-y-1">
          <div className="text-xs text-[var(--rf-app-muted)] flex items-center justify-between gap-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Database className="w-3.5 h-3.5 text-[#287CA5] dark:text-[#62B8E4]" />
              <span>Stations connues</span>
            </span>
          </div>
          <div className="text-2xl font-bold tabular-data text-[var(--rf-app-text)]">
            {loading ? '...' : totalRegistered ?? '—'}
          </div>
          <div className="text-xs text-[var(--rf-app-muted)]">Référencées dans la base</div>
        </div>

        <div className="p-3.5 rounded-xl bg-[var(--rf-app-surface-2)]/70 border border-[var(--rf-app-border)] space-y-1">
          <div className="text-xs text-[var(--rf-app-muted)] flex items-center justify-between gap-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Radio className="w-3.5 h-3.5 text-[#16A6A0]" />
              <span>Mesures récentes</span>
            </span>
          </div>
          <div className="text-2xl font-bold tabular-data text-[var(--rf-app-text)] flex items-baseline gap-1.5">
            <span>{loading ? '...' : transmittingRecent ?? '—'}</span>
            {pctActive !== null && (
              <span className="text-xs font-normal text-[var(--rf-app-muted)]">({pctActive} %)</span>
            )}
          </div>
          <div className="text-xs text-[var(--rf-app-muted)]">Transmettent réellement</div>
        </div>

        <div className="p-3.5 rounded-xl bg-[var(--rf-app-surface-2)]/70 border border-[var(--rf-app-border)] space-y-1">
          <div className="text-xs text-[var(--rf-app-muted)] flex items-center justify-between gap-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Dernière synchro</span>
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-bold tabular-data text-[var(--rf-app-text)]">
            {loading ? '...' : lastSync ?? 'Non disponible'}
          </div>
          <div className="text-xs text-[var(--rf-app-muted)]">Collecte serveur</div>
        </div>

        <div className="p-3.5 rounded-xl bg-[var(--rf-app-surface-2)]/70 border border-[var(--rf-app-border)] space-y-1">
          <div className="text-xs text-[var(--rf-app-muted)] flex items-center justify-between gap-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Server className="w-3.5 h-3.5 text-[var(--rf-app-muted)]" />
              <span>Sources en panne</span>
            </span>
          </div>
          <div className="text-2xl font-bold tabular-data text-[var(--rf-app-text)]">
            {loading
              ? '...'
              : unavailableSources !== null
              ? totalSources !== null
                ? `${unavailableSources} / ${totalSources}`
                : `${unavailableSources}`
              : '—'}
          </div>
          <div className="text-xs text-[var(--rf-app-muted)]">
            {unavailableSources === null
              ? 'Statut indisponible'
              : unavailableSources === 0
              ? 'Aucune source indisponible'
              : `${unavailableSources} source(s) hors service`}
          </div>
        </div>
      </div>

      {/* Integrity reminder */}
      <div
        style={{
          backgroundColor: 'var(--rf-status-info-bg)',
          borderColor: 'var(--rf-status-info-border)',
          color: 'var(--rf-status-info-text)',
        }}
        className="rounded-xl border p-3.5 text-xs flex items-start gap-2.5 leading-relaxed"
      >
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
        <div>
          <strong>Principe de transparence :</strong> un catalogue de stations enregistrées ne garantit pas qu’elles transmettent toutes en continu.
          {offlineCount !== null && totalRegistered !== null && transmittingRecent !== null && (
            <span>
              {' '}Actuellement, {transmittingRecent} sur {totalRegistered} stations ont une mesure récente ({offlineCount} sans relevé récent ou hors ligne).
            </span>
          )}
        </div>
      </div>
    </Card>
  );
};
