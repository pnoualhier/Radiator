import React from 'react';
import type { Station } from '../types/radiation';
import type { FavoriteItemData } from '../hooks/useFavorites';
import { HelpTooltip } from './HelpTooltip';
import { DataNatureBadge } from './DataNatureBadge';
import {
  Star,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Minus,
  Clock,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { Card } from './ui/primitives';

interface FavoriteStationsSectionProps {
  favoriteIds: number[];
  favoritesData: Record<number, FavoriteItemData>;
  stations: Station[];
  onSelectStation: (stationId: number) => void;
  onToggleFavorite: (stationId: number) => void;
  onFastRefresh: () => void;
  isFastRefreshing: boolean;
  fastRefreshDuration: number | null;
  lastRefreshedAt: Date | null;
}

export const FavoriteStationsSection: React.FC<FavoriteStationsSectionProps> = ({
  favoriteIds,
  favoritesData,
  stations,
  onSelectStation,
  onToggleFavorite,
  onFastRefresh,
  isFastRefreshing,
  fastRefreshDuration,
}) => {
  if (favoriteIds.length === 0) {
    return (
      <Card className="text-center space-y-2.5 border-dashed">
        <Star className="w-7 h-7 text-amber-500 mx-auto" />
        <h3 className="text-sm font-bold text-[var(--rf-app-text)]">Stations suivies (favoris)</h3>
        <p className="text-xs text-[var(--rf-app-muted)] max-w-md mx-auto">
          Ajoutez des stations en favoris depuis la liste ou la fiche d’une balise pour les retrouver immédiatement ici.
        </p>
        <button
          type="button"
          onClick={() => {
            onToggleFavorite(1);
            onToggleFavorite(7);
            onToggleFavorite(8);
          }}
          className="mt-1 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-border)]/40 border border-[var(--rf-app-border)] text-xs font-semibold text-[var(--rf-app-text)] transition cursor-pointer"
        >
          <span>Afficher trois stations de repère (Paris, Limoges, Brest)</span>
        </button>
      </Card>
    );
  }

  return (
    <section className="space-y-3" data-demo-id="accueil-favoris">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--rf-app-border)] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-amber-500">
            <Star className="w-4 h-4 fill-amber-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-[var(--rf-app-text)]">
                Mes stations suivies ({favoriteIds.length})
              </h2>
              <HelpTooltip
                title="Stations suivies en priorité"
                position="bottom"
                align="start"
                content="Vos stations favorites sont sauvegardées localement et actualisées en priorité dès l’ouverture de l’application."
              />
            </div>
            <p className="text-xs text-[var(--rf-app-muted)]">
              Accès rapide à vos balises enregistrées
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {fastRefreshDuration !== null && (
            <span className="text-xs text-[var(--rf-app-muted)] tabular-data">
              Synchro {fastRefreshDuration} ms
            </span>
          )}

          <button
            type="button"
            onClick={onFastRefresh}
            data-demo-id="favoris-actualiser"
            disabled={isFastRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--rf-app-surface)] hover:bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-[var(--rf-app-text)] text-xs font-semibold transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFastRefreshing ? 'animate-spin' : ''}`} />
            <span>{isFastRefreshing ? 'Actualisation...' : 'Actualiser'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {favoriteIds.map(stId => {
          const favData = favoritesData[stId];
          const station = stations.find(s => s.id === stId);

          const title =
            favData?.commune ||
            station?.commune ||
            favData?.station_name ||
            station?.name ||
            `Station #${stId}`;
          const dept = favData?.department_code || station?.department_code;
          const value = favData?.measurement?.value ?? station?.latest_measurement?.value;
          const unit = favData?.measurement?.unit || station?.latest_measurement?.unit || 'nSv/h';
          const avg24 = favData?.avg_24h;
          const trend = favData?.trend || 'STABLE';
          const measuredAt = favData?.measurement?.measured_at || station?.latest_measurement?.measured_at;
          const ageMinutes =
            favData?.measurement?.age_minutes ??
            (measuredAt
              ? Math.max(0, Math.round((Date.now() - new Date(measuredAt).getTime()) / 60000))
              : null);
          const isOfficial = favData?.is_official ?? station?.is_official ?? true;

          return (
            <Card
              key={stId}
              padding="sm"
              onClick={() => onSelectStation(stId)}
              className="group hover:border-[#287CA5] transition cursor-pointer flex flex-col justify-between space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-[var(--rf-app-text)] group-hover:text-[#174A68] dark:group-hover:text-[#62B8E4] transition">
                      {title}
                    </span>
                    {dept && (
                      <span className="text-xs text-[var(--rf-app-muted)] tabular-data">
                        ({dept})
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[var(--rf-app-muted)] mt-0.5 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#16A6A0] shrink-0" />
                    <span>{isOfficial ? 'Réseau officiel' : 'Réseau citoyen'}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={e => {
                    e.stopPropagation();
                    onToggleFavorite(stId);
                  }}
                  className="p-1.5 rounded-lg text-amber-500 hover:bg-[var(--rf-app-surface-2)] transition shrink-0 cursor-pointer"
                  title="Retirer des favoris"
                  aria-label="Retirer des favoris"
                >
                  <Star className="w-4 h-4 fill-amber-500" />
                </button>
              </div>

              <div className="flex items-end justify-between border-t border-[var(--rf-app-border)] pt-2.5 tabular-data">
                <div>
                  <span className="text-xs text-[var(--rf-app-muted)] block">Dernier relevé</span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="text-2xl font-bold text-[var(--rf-app-text)]">
                      {value !== undefined ? value.toFixed(1) : '—'}
                    </span>
                    <span className="text-xs text-[var(--rf-app-muted)]">{unit}</span>
                  </div>
                </div>

                {avg24 !== undefined && (
                  <div className="text-right">
                    <span className="text-xs text-[var(--rf-app-muted)] block">Moyenne 24 h</span>
                    <div className="flex items-center justify-end gap-1 text-xs font-semibold text-[var(--rf-app-text-secondary)] mt-0.5">
                      {trend === 'RISING' ? (
                        <TrendingUp className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      ) : trend === 'FALLING' ? (
                        <TrendingDown className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Minus className="w-3.5 h-3.5 text-[var(--rf-app-muted)]" />
                      )}
                      <span>
                        {avg24.toFixed(1)} {unit}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between text-xs text-[var(--rf-app-muted)] pt-2 border-t border-[var(--rf-app-border)]">
                <span className="flex items-center gap-1.5 flex-wrap">
                  <DataNatureBadge
                    dataNature={
                      station?.latest_measurement?.data_nature || station?.data_nature
                    }
                    isSimulated={
                      station?.latest_measurement?.is_simulated ?? station?.is_simulated
                    }
                    validationStatus={station?.validation_status}
                    compact
                  />
                  <span className="flex items-center gap-1 tabular-data">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {ageMinutes !== null ? `il y a ${ageMinutes} min` : 'Horodatage indisponible'}
                    </span>
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 text-[#174A68] dark:text-[#62B8E4] font-semibold">
                  <span>Fiche</span>
                  <ExternalLink className="w-3 h-3" />
                </span>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
};
