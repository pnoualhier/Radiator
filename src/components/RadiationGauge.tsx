import React from 'react';
import {
  Activity,
  ShieldCheck,
  Info,
  AlertTriangle,
  CheckCircle2,
  Database,
  MinusCircle,
} from 'lucide-react';
import { QualityBadge } from './QualityBadge';
import type { QualityStatus } from '../utils/quality';
import { Card, StatusPill } from './ui/primitives';

interface RadiationGaugeProps {
  value: number;
  unit?: string;
  isOfficial?: boolean;
  dataNature?: 'LIVE' | 'CACHED' | 'DEMO' | 'UNAVAILABLE';
  isSimulated?: boolean;
  className?: string;
  showContext?: boolean;
  measuredAt?: string | null;
  qualityStatus?: QualityStatus | string;
  sourceCode?: string;
  measurementType?: string;
}

export const RadiationGauge: React.FC<RadiationGaugeProps> = ({
  value,
  unit = 'nSv/h',
  isOfficial = true,
  dataNature = 'LIVE',
  isSimulated = false,
  className = '',
  showContext = true,
  measuredAt,
  qualityStatus,
  sourceCode,
  measurementType,
}) => {
  if (dataNature === 'UNAVAILABLE') {
    return (
      <Card className={`space-y-3 ${className}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--rf-app-muted)]">
            <Activity className="w-4 h-4" />
            <span>Débit de dose gamma ambiant</span>
          </div>
          <StatusPill tone="neutral" label="Donnée indisponible" icon={<MinusCircle className="w-3.5 h-3.5" />} />
        </div>

        <div className="flex items-baseline gap-2 tabular-data">
          <span className="text-3xl md:text-4xl font-bold text-[var(--rf-app-muted)]">—</span>
          <span className="text-sm font-semibold text-[var(--rf-app-muted)]">{unit}</span>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/70 p-3 text-xs text-[var(--rf-app-text-secondary)]">
          <Info className="w-4 h-4 mt-0.5 shrink-0 text-[#287CA5] dark:text-[#62B8E4]" />
          <span>
            En l’absence de relevé récent reçu depuis la source, aucune valeur de remplacement n’est fabriquée.
          </span>
        </div>
      </Card>
    );
  }

  let barColor = 'bg-[#287CA5] dark:bg-[#4BA3D0]';
  let contextTone: 'info' | 'ok' | 'warn' = 'info';
  let badgeText =
    'Ordre de grandeur courant des plaines sédimentaires en France (typiquement 50 à 100 nSv/h).';
  const maxScale = 500;

  if (value > 300) {
    barColor = 'bg-amber-600 dark:bg-amber-400';
    contextTone = 'warn';
    badgeText =
      'Niveau supérieur aux plages habituelles (effet météo ponctuel, altitude ou événement à vérifier auprès de la source officielle).';
  } else if (value > 180) {
    barColor = 'bg-[#16A6A0]';
    contextTone = 'info';
    badgeText =
      'Niveau élevé fréquent sur socle granitique (Limousin, Bretagne, Massif central, Corse) ou en altitude.';
  } else if (value > 100) {
    barColor = 'bg-[#174A68] dark:bg-[#62B8E4]';
    contextTone = 'ok';
    badgeText = 'Ordre de grandeur habituel du bruit de fond naturel en France.';
  }

  const percentage = Math.min(100, Math.max(5, (value / maxScale) * 100));

  const isDemo = isSimulated || dataNature === 'DEMO';
  const isLive = !isDemo && dataNature === 'LIVE';
  const isCached = !isDemo && dataNature === 'CACHED';

  return (
    <Card className={`space-y-3.5 ${className}`} data-demo-id="fiche-valeur">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--rf-app-muted)]">
          <Activity className="w-4 h-4 text-[#174A68] dark:text-[#62B8E4]" />
          <span>Débit de dose gamma ambiant</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {isLive && (
            <StatusPill
              tone="ok"
              label="Donnée réelle"
              icon={<CheckCircle2 className="w-3.5 h-3.5" />}
            />
          )}
          {isCached && (
            <StatusPill
              tone="info"
              label="Cache local"
              icon={<Database className="w-3.5 h-3.5" />}
            />
          )}
          {isDemo && (
            <StatusPill
              tone="demo"
              label="Donnée simulée (Démo)"
              icon={<AlertTriangle className="w-3.5 h-3.5" />}
            />
          )}
          <span className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium bg-[var(--rf-app-surface-2)] text-[var(--rf-app-text-secondary)] border border-[var(--rf-app-border)]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{isOfficial ? 'Réseau officiel' : 'Réseau citoyen'}</span>
          </span>
        </div>
      </div>

      {/* Main numerical measurement */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-baseline gap-2 flex-wrap tabular-data">
          <span className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[var(--rf-app-text)]">
            {value.toFixed(1)}
          </span>
          <span className="text-sm font-semibold text-[var(--rf-app-text-secondary)]">{unit}</span>
          {unit === 'nSv/h' && (
            <span className="text-xs text-[var(--rf-app-muted)]">
              ({(value / 1000).toFixed(3)} µSv/h)
            </span>
          )}
        </div>

        {measuredAt && (
          <div className="shrink-0">
            <QualityBadge
              measuredAt={measuredAt}
              qualityStatus={qualityStatus}
              sourceCode={sourceCode}
              measurementType={measurementType}
              dataNature={dataNature}
              variant="full"
              align="right"
            />
          </div>
        )}
      </div>

      {/* Demo warning */}
      {isDemo && (
        <div
          style={{
            backgroundColor: 'var(--rf-status-demo-bg)',
            borderColor: 'var(--rf-status-demo-border)',
            color: 'var(--rf-status-demo-text)',
          }}
          className="flex items-start gap-2 rounded-xl border p-3 text-xs"
        >
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>
            <strong>Données d’essai :</strong> cette valeur appartient au jeu de démonstration et ne provient pas d’une télémesure en direct.
          </span>
        </div>
      )}

      {/* Visual reference scale */}
      <div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)]">
          <div
            className={`h-full rounded-full transition-all duration-500 ${barColor}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <div className="mt-1.5 flex justify-between text-[11px] text-[var(--rf-app-muted)] tabular-data">
          <span>0 nSv/h</span>
          <span>~100 (plaine)</span>
          <span>~250 (granite)</span>
          <span>500+</span>
        </div>
      </div>

      {showContext && (
        <div
          style={{
            backgroundColor:
              contextTone === 'warn'
                ? 'var(--rf-status-warn-bg)'
                : contextTone === 'ok'
                ? 'var(--rf-status-ok-bg)'
                : 'var(--rf-status-info-bg)',
            borderColor:
              contextTone === 'warn'
                ? 'var(--rf-status-warn-border)'
                : contextTone === 'ok'
                ? 'var(--rf-status-ok-border)'
                : 'var(--rf-status-info-border)',
            color:
              contextTone === 'warn'
                ? 'var(--rf-status-warn-text)'
                : contextTone === 'ok'
                ? 'var(--rf-status-ok-text)'
                : 'var(--rf-status-info-text)',
          }}
          className="flex items-start gap-2 rounded-xl border px-3 py-2 text-xs leading-relaxed"
        >
          <Info className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{badgeText}</span>
        </div>
      )}
    </Card>
  );
};
