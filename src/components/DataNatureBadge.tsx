import React from 'react';
import { Database, AlertTriangle, HelpCircle, CheckCircle2, FlaskConical } from 'lucide-react';

export interface DataNatureBadgeProps {
  dataNature?: 'LIVE' | 'CACHED' | 'DEMO' | 'UNAVAILABLE' | string;
  validationStatus?: string;
  isSimulated?: boolean;
  className?: string;
  compact?: boolean;
}

export const DataNatureBadge: React.FC<DataNatureBadgeProps> = ({
  dataNature,
  validationStatus,
  isSimulated,
  className = '',
  compact = false,
}) => {
  const isDemo = isSimulated || dataNature === 'DEMO';
  const isUnavailable = dataNature === 'UNAVAILABLE';
  const isCached = !isDemo && !isUnavailable && dataNature === 'CACHED';
  const isUnverified =
    validationStatus?.includes('NON_VERIFIE') || validationStatus?.includes('SOURCE_NON_VERIFIEE');

  if (isDemo) {
    return (
      <span
        style={{
          backgroundColor: 'var(--rf-status-demo-bg)',
          borderColor: 'var(--rf-status-demo-border)',
          color: 'var(--rf-status-demo-text)',
        }}
        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-0.5 text-xs font-semibold border ${className}`}
        title="Donnée de démonstration ou simulation d'étalonnage réservée aux tests."
      >
        <FlaskConical className="w-3.5 h-3.5 shrink-0" />
        <span>Démo</span>
        {!compact && <span className="opacity-85 font-normal">· Simulation</span>}
      </span>
    );
  }

  if (isUnavailable || isUnverified) {
    return (
      <span
        style={{
          backgroundColor: isUnverified ? 'var(--rf-status-warn-bg)' : 'var(--rf-status-neutral-bg)',
          borderColor: isUnverified ? 'var(--rf-status-warn-border)' : 'var(--rf-status-neutral-border)',
          color: isUnverified ? 'var(--rf-status-warn-text)' : 'var(--rf-status-neutral-text)',
        }}
        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-0.5 text-xs font-semibold border ${className}`}
        title="Télémesure directe indisponible ou en cours de vérification. Aucune valeur simulée n'est générée."
      >
        {isUnverified ? (
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <HelpCircle className="w-3.5 h-3.5 shrink-0" />
        )}
        <span>{isUnverified ? 'Non vérifié' : 'Indisponible'}</span>
        {!compact && (
          <span className="opacity-85 font-normal">
            · {isUnverified ? 'Source non validée' : 'Hors flux'}
          </span>
        )}
      </span>
    );
  }

  if (isCached) {
    return (
      <span
        style={{
          backgroundColor: 'var(--rf-status-info-bg)',
          borderColor: 'var(--rf-status-info-border)',
          color: 'var(--rf-status-info-text)',
        }}
        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-0.5 text-xs font-semibold border ${className}`}
        title="Donnée réelle archivée consultée depuis le cache local de votre appareil."
      >
        <Database className="w-3.5 h-3.5 shrink-0" />
        <span>En cache</span>
        {!compact && <span className="opacity-85 font-normal">· Archive locale</span>}
      </span>
    );
  }

  return (
    <span
      style={{
        backgroundColor: 'var(--rf-status-ok-bg)',
        borderColor: 'var(--rf-status-ok-border)',
        color: 'var(--rf-status-ok-text)',
      }}
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-0.5 text-xs font-semibold border ${className}`}
      title="Télémesure réelle reçue depuis la source réseau."
    >
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
      <span>En direct</span>
      {!compact && <span className="opacity-85 font-normal">· Flux réel</span>}
    </span>
  );
};
