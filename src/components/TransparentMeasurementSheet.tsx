import React from 'react';
import {
  ShieldCheck,
  Radio,
  Server,
  Database,
  AlertTriangle,
  ArrowRight,
  Clock,
  CheckCircle2,
  FlaskConical,
  MinusCircle,
} from 'lucide-react';
import type { Station, LatestMeasurement, Measurement } from '../types/radiation';
import { DataNatureBadge } from './DataNatureBadge';
import { safeFormatTime, safeFormatDate } from '../utils/dateUtils';
import { getStaleThresholdHours } from '../utils/quality';
import { HelpTooltip } from './HelpTooltip';
import { Card } from './ui/primitives';

interface TransparentMeasurementSheetProps {
  station: Station;
  measurement?: LatestMeasurement | Measurement | null;
  className?: string;
  onNavigateToMethodology?: () => void;
}

export const TransparentMeasurementSheet: React.FC<TransparentMeasurementSheetProps> = ({
  station,
  measurement,
  className = '',
  onNavigateToMethodology,
}) => {
  const meas = measurement || station.latest_measurement;
  const measAny = meas as Record<string, unknown> | undefined;

  const measuredTime =
    meas?.measured_at ||
    (measAny?.data_timestamp as string | undefined) ||
    station.latest_measurement?.measured_at;
  const fetchedTime =
    (measAny?.server_timestamp as string | undefined) ||
    (measAny?.received_at as string | undefined) ||
    (measAny?.fetched_at as string | undefined);
  const cachedTime = measAny?.cache_timestamp as string | undefined;
  const measuredDate = safeFormatDate(measuredTime, undefined, 'Date non renseignée');

  const rawValue = (measAny?.raw_value as number | undefined) ?? meas?.value;
  const rawUnit = (measAny?.raw_unit as string | undefined) ?? meas?.unit ?? station.unit ?? 'nSv/h';
  const normalizedValue = meas?.value;
  const normalizedUnit = meas?.unit ?? station.unit ?? 'nSv/h';

  const sourceName = station.source_name || station.source_code || 'Source non précisée';
  const measurementType =
    station.measurement_type ||
    (measAny?.measurement_type as string | undefined) ||
    'AMBIENT_GAMMA_DOSE_RATE';

  const validationStatus =
    (measAny?.validation_status as string | undefined) ?? station.validation_status;

  const measurementTypeLabels: Record<string, { label: string; matrix: string }> = {
    AMBIENT_GAMMA_DOSE_RATE: {
      label: 'Débit d’équivalent de dose ambiant H*(10)',
      matrix: 'Air ambiant extérieur à 1 m du sol',
    },
    ATMOSPHERIC_AEROSOLS: {
      label: 'Activité des aérosols atmosphériques',
      matrix: 'Filtres aérosols à grand débit',
    },
    WATER_RADIOACTIVITY: {
      label: 'Surveillance radiologique des eaux de surface',
      matrix: 'Eaux fluviales en aval d’installations',
    },
    WATER_TRITIUM: {
      label: 'Activité volumique en Tritium (³H)',
      matrix: 'Eaux fluviales',
    },
    RADIONUCLIDE_CONCENTRATION: {
      label: 'Concentration en radionucléides spécifiques',
      matrix: 'Spectrométrie gamma',
    },
  };

  const typeInfo = measurementTypeLabels[measurementType] || {
    label: measurementType,
    matrix: 'Milieu environnemental',
  };

  const dataNature =
    (measAny?.data_nature as string | undefined) ||
    station.data_nature ||
    (station.is_simulated ? 'DEMO' : 'LIVE');
  const isSimulated = Boolean(measAny?.is_simulated || station.is_simulated || dataNature === 'DEMO');

  const staleThreshold = getStaleThresholdHours(station.source_code, measurementType);
  const measuredTimestamp = measuredTime ? new Date(measuredTime).getTime() : 0;
  const ageMs = measuredTimestamp > 0 ? Math.max(0, Date.now() - measuredTimestamp) : 0;
  const ageHours = ageMs / 3600000;
  const isStale = Boolean(
    measAny?.is_stale ||
      meas?.quality_status === 'STALE' ||
      (measuredTimestamp > 0 && ageHours >= staleThreshold)
  );

  return (
    <Card className={`space-y-4 ${className}`} data-demo-id="fiche-tracabilite">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--rf-app-border)] pb-3.5">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] flex items-center justify-center text-[#174A68] dark:text-[#62B8E4] shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-[var(--rf-app-text)]">
                Fiche de traçabilité de la mesure
              </h3>
              <HelpTooltip
                title="Fiche de mesure transparente"
                position="bottom"
                align="start"
                content="Chaque valeur affiche sa source productrice, la grandeur physique mesurée, les unités d’origine et normalisée, ainsi que les trois horodatages distincts : mesure capteur, réception serveur et mise en cache locale."
              />
            </div>
            <p className="text-xs text-[var(--rf-app-muted)] mt-0.5">
              Provenance, horodatages distincts et statut réel de la donnée
            </p>
          </div>
        </div>

        <div className="self-start sm:self-auto">
          <DataNatureBadge
            dataNature={dataNature}
            validationStatus={validationStatus}
            isSimulated={isSimulated}
          />
        </div>
      </div>

      {/* Staleness Banner */}
      {isStale && (
        <div
          style={{
            backgroundColor: 'var(--rf-status-warn-bg)',
            borderColor: 'var(--rf-status-warn-border)',
            color: 'var(--rf-status-warn-text)',
          }}
          className="flex items-start gap-3 p-3.5 rounded-xl border text-xs"
        >
          <Clock className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-sm">Mesure ancienne — relevé non récent</div>
            <p className="opacity-90 leading-relaxed">
              Une synchronisation récente ne signifie pas une mesure récente : la balise n’a pas transmis de nouveau relevé dans le délai attendu ({staleThreshold} h). La valeur reste affichée pour information historique.
            </p>
          </div>
        </div>
      )}

      {/* 6-cell structured grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {/* 1. Source */}
        <div className="p-3.5 rounded-xl bg-[var(--rf-app-surface-2)]/70 border border-[var(--rf-app-border)] space-y-1">
          <span className="text-xs font-medium text-[var(--rf-app-muted)] block">
            1. Source productrice
          </span>
          <div className="text-sm font-bold text-[var(--rf-app-text)]">{sourceName}</div>
          <div className="text-xs text-[var(--rf-app-text-secondary)]">
            {station.is_official ? 'Réseau institutionnel' : 'Réseau citoyen / collaboratif'}
          </div>
        </div>

        {/* 2. Type */}
        <div className="p-3.5 rounded-xl bg-[var(--rf-app-surface-2)]/70 border border-[var(--rf-app-border)] space-y-1">
          <span className="text-xs font-medium text-[var(--rf-app-muted)] block">
            2. Type de mesure
          </span>
          <div className="text-sm font-bold text-[var(--rf-app-text)] truncate" title={typeInfo.label}>
            {typeInfo.label}
          </div>
          <div className="text-xs text-[var(--rf-app-text-secondary)] truncate">
            {typeInfo.matrix}
          </div>
        </div>

        {/* 3. Unit & Value */}
        <div className="p-3.5 rounded-xl bg-[var(--rf-app-surface-2)]/70 border border-[var(--rf-app-border)] space-y-1">
          <span className="text-xs font-medium text-[var(--rf-app-muted)] block">
            3. Valeur et unité
          </span>
          <div className="font-bold text-[var(--rf-app-text)] flex items-baseline gap-1.5 flex-wrap tabular-data">
            <span className="text-base text-[#174A68] dark:text-[#62B8E4]">
              {normalizedValue !== undefined ? Number(normalizedValue).toFixed(1) : '—'}
            </span>
            <span className="text-xs font-semibold">{normalizedUnit}</span>
            {rawUnit !== normalizedUnit && rawValue !== undefined && (
              <span className="text-xs text-[var(--rf-app-muted)] font-normal">
                (origine : {Number(rawValue).toFixed(4)} {rawUnit})
              </span>
            )}
          </div>
          <div className="text-xs text-[var(--rf-app-text-secondary)]">
            Unité normalisée pour comparaison
          </div>
        </div>

        {/* 4. Measured at */}
        <div className="p-3.5 rounded-xl bg-[var(--rf-app-surface-2)]/70 border border-[var(--rf-app-border)] space-y-1">
          <span className="text-xs font-medium text-[var(--rf-app-muted)] flex items-center justify-between">
            <span>4. Heure de mesure (capteur)</span>
            <Radio className="w-3.5 h-3.5 text-[#174A68] dark:text-[#62B8E4]" />
          </span>
          <div className="text-sm font-bold text-[var(--rf-app-text)] flex items-center gap-2 tabular-data">
            <span>
              {safeFormatTime(
                measuredTime,
                { hour: '2-digit', minute: '2-digit', second: '2-digit' },
                'Non disponible'
              )}
            </span>
            {isStale && (
              <span
                style={{
                  backgroundColor: 'var(--rf-status-warn-bg)',
                  color: 'var(--rf-status-warn-text)',
                }}
                className="text-[11px] font-semibold px-1.5 py-0.5 rounded"
              >
                Ancienne
              </span>
            )}
          </div>
          <div className="text-xs text-[var(--rf-app-text-secondary)] tabular-data">
            Date : {measuredDate}
          </div>
        </div>

        {/* 5. Server received */}
        <div className="p-3.5 rounded-xl bg-[var(--rf-app-surface-2)]/70 border border-[var(--rf-app-border)] space-y-1">
          <span className="text-xs font-medium text-[var(--rf-app-muted)] flex items-center justify-between">
            <span>5. Heure de récupération</span>
            <Server className="w-3.5 h-3.5 text-[#287CA5] dark:text-[#62B8E4]" />
          </span>
          <div className="text-sm font-bold text-[var(--rf-app-text)] tabular-data">
            {safeFormatTime(
              fetchedTime,
              { hour: '2-digit', minute: '2-digit', second: '2-digit' },
              'Non renseignée'
            )}
          </div>
          <div className="text-xs text-[var(--rf-app-text-secondary)]">
            Réception sur le serveur d’agrégation
          </div>
        </div>

        {/* 6. Status & Local Cache */}
        <div className="p-3.5 rounded-xl bg-[var(--rf-app-surface-2)]/70 border border-[var(--rf-app-border)] space-y-1">
          <span className="text-xs font-medium text-[var(--rf-app-muted)] flex items-center justify-between">
            <span>6. Statut et cache local</span>
            <Database className="w-3.5 h-3.5 text-[#16A6A0]" />
          </span>
          <div className="text-sm font-bold text-[var(--rf-app-text)] flex items-center gap-1.5">
            {dataNature === 'LIVE' && (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Donnée réelle (en direct)</span>
              </>
            )}
            {dataNature === 'CACHED' && (
              <>
                <Database className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                <span>Archive locale (cache)</span>
              </>
            )}
            {dataNature === 'DEMO' && (
              <>
                <FlaskConical className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                <span>Simulation (démo)</span>
              </>
            )}
            {dataNature === 'UNAVAILABLE' && (
              <>
                <MinusCircle className="w-4 h-4 text-slate-500 shrink-0" />
                <span>Indisponible</span>
              </>
            )}
          </div>
          <div className="text-xs text-[var(--rf-app-text-secondary)] tabular-data">
            {cachedTime
              ? `Mis en cache à ${safeFormatTime(cachedTime)}`
              : 'Pas d’horodatage de cache local'}
          </div>
        </div>
      </div>

      {onNavigateToMethodology && (
        <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--rf-app-muted)]">
          <span>
            Besoin d’aide pour interpréter les unités et la variabilité naturelle ?
          </span>
          <button
            type="button"
            onClick={onNavigateToMethodology}
            className="inline-flex items-center gap-1 text-[#174A68] dark:text-[#62B8E4] hover:underline font-semibold cursor-pointer"
          >
            <span>Consulter le guide pédagogique</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </Card>
  );
};
