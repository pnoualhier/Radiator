import React, { useState } from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { WifiOff, Database, Server, Radio, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';
import type { AuditTimestamps } from '../types/radiation';
import { safeFormatTime, safeFormatDate } from '../utils/dateUtils';

interface OfflineIndicatorProps {
  lastSyncTimestamp?: string;
  timestamps?: AuditTimestamps | null;
  onOpenCenter?: () => void;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({
  lastSyncTimestamp,
  timestamps,
  onOpenCenter,
}) => {
  const isOnline = useOnlineStatus();
  const [isExpanded, setIsExpanded] = useState(false);

  if (isOnline) return null;

  const dataTime = safeFormatTime(timestamps?.data_timestamp || lastSyncTimestamp);
  const serverTime = safeFormatTime(timestamps?.server_timestamp || lastSyncTimestamp);
  const cacheTime = safeFormatTime(timestamps?.cache_timestamp || lastSyncTimestamp);
  const sourceTime = safeFormatTime(timestamps?.source_timestamp || timestamps?.data_timestamp);
  const referenceDate = safeFormatDate(timestamps?.data_timestamp || lastSyncTimestamp);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-4 right-4 md:left-auto md:right-6 md:bottom-6 z-50 rounded-2xl bg-[var(--rf-app-surface-elevated)] border border-amber-300 dark:border-amber-700/70 p-4 shadow-xl text-[var(--rf-app-text)] max-w-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div
            style={{
              backgroundColor: 'var(--rf-status-warn-bg)',
              color: 'var(--rf-status-warn-text)',
            }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl mt-0.5"
          >
            <WifiOff className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-sm text-[var(--rf-app-text)]">Mode hors ligne</span>
              <span
                style={{
                  backgroundColor: 'var(--rf-status-info-bg)',
                  borderColor: 'var(--rf-status-info-border)',
                  color: 'var(--rf-status-info-text)',
                }}
                className="text-[11px] font-semibold border px-2 py-0.5 rounded-md"
              >
                Cache local
              </span>
            </div>
            <p className="text-xs text-[var(--rf-app-text-secondary)] mt-0.5">
              Connexion indisponible. Les dernières données archivées restent consultables.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded(prev => !prev)}
          className="text-[var(--rf-app-muted)] hover:text-[var(--rf-app-text)] p-1.5 rounded-lg hover:bg-[var(--rf-app-surface-2)] transition"
          aria-label={isExpanded ? 'Réduire les horodatages' : 'Afficher les horodatages'}
          title="Afficher la chaîne d'horodatage"
        >
          {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </button>
      </div>

      <div className="mt-3 pt-2.5 border-t border-[var(--rf-app-border)] space-y-1.5 text-xs tabular-data">
        <div className="flex items-center justify-between bg-[var(--rf-app-surface-2)] px-2.5 py-1.5 rounded-lg">
          <span className="flex items-center gap-1.5 text-[var(--rf-app-text-secondary)] font-medium">
            <Radio className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>Mesure effectuée</span>
          </span>
          <span className="font-semibold text-[var(--rf-app-text)]">{dataTime}</span>
        </div>

        <div className="flex items-center justify-between bg-[var(--rf-app-surface-2)] px-2.5 py-1.5 rounded-lg">
          <span className="flex items-center gap-1.5 text-[var(--rf-app-text-secondary)] font-medium">
            <Server className="w-3.5 h-3.5 text-[#287CA5] dark:text-[#62B8E4] shrink-0" />
            <span>Reçue serveur</span>
          </span>
          <span className="font-semibold text-[var(--rf-app-text)]">{serverTime}</span>
        </div>

        <div className="flex items-center justify-between bg-[var(--rf-app-surface-2)] px-2.5 py-1.5 rounded-lg">
          <span className="flex items-center gap-1.5 text-[var(--rf-app-text-secondary)] font-medium">
            <Database className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Mise en cache</span>
          </span>
          <span className="font-semibold text-[var(--rf-app-text)]">{cacheTime}</span>
        </div>
      </div>

      {onOpenCenter && (
        <div className="mt-3 pt-2.5 border-t border-[var(--rf-app-border)]">
          <button
            type="button"
            onClick={onOpenCenter}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-border)]/40 border border-[var(--rf-app-border)] text-[var(--rf-app-text)] text-xs font-semibold transition cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#174A68] dark:text-[#62B8E4]" />
            <span>Ouvrir le centre hors connexion</span>
          </button>
        </div>
      )}

      {isExpanded && (
        <div className="mt-2.5 pt-2.5 border-t border-[var(--rf-app-border)] text-xs space-y-1 text-[var(--rf-app-muted)] tabular-data">
          {referenceDate && (
            <div className="flex justify-between gap-2">
              <span>Date du lot de données :</span>
              <span className="text-[var(--rf-app-text)] font-medium">{referenceDate}</span>
            </div>
          )}
          <div className="flex justify-between gap-2">
            <span>Horodatage source réseau :</span>
            <span className="text-[var(--rf-app-text)] font-medium">{sourceTime}</span>
          </div>
        </div>
      )}
    </div>
  );
};
