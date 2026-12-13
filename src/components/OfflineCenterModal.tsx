import React, { useEffect, useState } from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  WifiOff,
  Wifi,
  RefreshCw,
  Database,
  Radio,
  Server,
  Clock,
  X,
  ShieldCheck,
  CheckCircle2,
  HardDrive,
  Globe,
  AlertTriangle,
  ArrowRight,
  Check,
} from 'lucide-react';
import { getOfflineCenterStats, type OfflineCenterStats } from '../offline/db';
import type { AuditTimestamps } from '../types/radiation';
import { safeFormatTime, safeFormatDateTime } from '../utils/dateUtils';
import { HelpTooltip } from './HelpTooltip';
import { StatusPill } from './ui/primitives';

interface OfflineCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  lastSyncTimestamp?: string;
  auditTimestamps?: AuditTimestamps | null;
  onRefresh?: () => Promise<void> | void;
  isRefreshing?: boolean;
  onNavigateToTab?: (tab: string) => void;
}

export const OfflineCenterModal: React.FC<OfflineCenterModalProps> = ({
  isOpen,
  onClose,
  lastSyncTimestamp,
  auditTimestamps,
  onRefresh,
  isRefreshing = false,
  onNavigateToTab,
}) => {
  const isOnline = useOnlineStatus();
  const [stats, setStats] = useState<OfflineCenterStats | null>(null);
  const [isPinging, setIsPinging] = useState(false);
  const [pingSuccess, setPingSuccess] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState<'summary' | 'networks' | 'chain' | 'pages'>('summary');

  useEffect(() => {
    if (isOpen) {
      getOfflineCenterStats()
        .then(s => setStats(s))
        .catch(() => {});
    }
  }, [isOpen, lastSyncTimestamp]);

  const handleTestConnection = async () => {
    setIsPinging(true);
    setPingSuccess(null);
    try {
      const res = await fetch('/api/v1/health', { method: 'GET', cache: 'no-store' });
      if (res.ok) {
        setPingSuccess(true);
        if (onRefresh) {
          await onRefresh();
        }
      } else {
        setPingSuccess(false);
      }
    } catch {
      setPingSuccess(false);
    } finally {
      setIsPinging(false);
    }
  };

  if (!isOpen) return null;

  const cacheAnchor = auditTimestamps?.cache_timestamp || lastSyncTimestamp;
  const displayLastSync = cacheAnchor
    ? safeFormatTime(cacheAnchor, { hour: '2-digit', minute: '2-digit' }, stats?.lastSyncFormatted || 'Non disponible')
    : stats?.lastSyncFormatted || 'Non disponible';

  const telerayCount = stats?.telerayStationsCount ?? 0;
  const measurementsCount = stats?.telerayMeasurementsCount ?? 0;
  const maxAgeFormatted = stats?.maxAgeFormatted ?? 'Non déterminée';

  const relativeCacheAge = (() => {
    if (!cacheAnchor) return 'Aucune copie horodatée';
    const t = new Date(cacheAnchor).getTime();
    if (isNaN(t)) return 'Horodatage invalide';
    const diffMins = Math.max(0, Math.floor((Date.now() - t) / 60000));
    if (diffMins < 1) return "Moins d'une minute";
    if (diffMins < 60) return `Il y a ${diffMins} min`;
    const diffH = Math.floor(diffMins / 60);
    return `Il y a ${diffH} h ${diffMins % 60} min`;
  })();

  const offlineModules = [
    {
      title: 'Accueil et carte en cache',
      desc: 'Repères cartographiques et dernières valeurs enregistrées',
      tab: 'home',
    },
    {
      title: 'Répertoire des stations',
      desc: 'Stations mémorisées avec recherche locale par commune ou département',
      tab: 'stations',
    },
    {
      title: 'Fiches détaillées et transparence',
      desc: 'Provenance, horodatage et historique déjà mis en cache',
      tab: 'stations',
    },
    {
      title: 'Comparateur de stations',
      desc: 'Comparaison multi-stations sur les séries disponibles localement',
      tab: 'compare',
    },
    {
      title: 'Santé et fiabilité des sources',
      desc: 'Dernier état connu des connecteurs avant perte de connexion',
      tab: 'health',
    },
    {
      title: 'Grandeurs et unités',
      desc: 'Guide pédagogique des unités (nSv/h, µSv/h, Bq/m³, Bq/L)',
      tab: 'types',
    },
    {
      title: 'Méthodologie et sources',
      desc: 'Explications scientifiques, géologie, météo et licences',
      tab: 'info',
    },
  ];

  const onlineOnlyFeatures = [
    {
      title: 'Synchronisation en direct des sources',
      desc: 'Interrogation des flux ASNR/Téléray, EURDEP, OpenRadiation et Safecast',
    },
    {
      title: 'Téléchargement de nouveaux historiques',
      desc: "Séries temporelles pour des stations jamais ouvertes localement auparavant",
    },
    {
      title: 'Vérification des alertes officielles',
      desc: 'Récupération des derniers communiqués et flux de vigilance',
    },
    {
      title: 'Contrôle des mises à jour logicielles',
      desc: 'Vérification auprès du serveur de publication de l’application',
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="offline-center-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in"
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border-strong)] p-5 sm:p-6 shadow-2xl text-[var(--rf-app-text)] flex flex-col space-y-5" data-demo-id="horsligne-modale">
        {/* Header Section */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--rf-app-border)] pb-4">
          <div className="flex items-start gap-3">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
              style={{
                backgroundColor: isOnline ? 'var(--rf-status-ok-bg)' : 'var(--rf-status-warn-bg)',
                borderColor: isOnline ? 'var(--rf-status-ok-border)' : 'var(--rf-status-warn-border)',
                color: isOnline ? 'var(--rf-status-ok-text)' : 'var(--rf-status-warn-text)',
              }}
            >
              {isOnline ? <Wifi className="w-5 h-5" /> : <WifiOff className="w-5 h-5" />}
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="offline-center-title" className="text-lg font-bold text-[var(--rf-app-text)]">
                  Centre de données hors connexion
                </h2>
                <span className="rounded-md bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] px-2 py-0.5 text-[11px] font-medium text-[var(--rf-app-muted)]">
                  IndexedDB local
                </span>
                <HelpTooltip
                  title="Stockage local IndexedDB"
                  position="bottom"
                  align="start"
                  content="Détaille l'état réel des données enregistrées localement dans votre navigateur. Les mesures affichées hors ligne conservent leur horodatage d'origine pour éviter toute confusion avec du temps réel."
                />
              </div>

              <StatusPill
                tone={isOnline ? 'ok' : 'warn'}
                icon={isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
                label={isOnline ? 'En ligne — connexion réseau active' : 'Hors connexion — lecture du cache local'}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-[var(--rf-app-muted)] hover:text-[var(--rf-app-text)] hover:bg-[var(--rf-app-surface-2)] border border-transparent hover:border-[var(--rf-app-border)] transition cursor-pointer"
            aria-label="Fermer le centre d'information"
            data-demo-id="horsligne-fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center justify-between gap-2 border-b border-[var(--rf-app-border)] pb-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: 'summary', label: 'Dernières données' },
              { id: 'networks', label: `Réseaux en cache (${stats?.networks?.length ?? 0})` },
              { id: 'chain', label: "Chaîne d'horodatage" },
              { id: 'pages', label: 'Pages hors ligne' },
            ].map(tab => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824] shadow-xs'
                      : 'text-[var(--rf-app-text-secondary)] hover:text-[var(--rf-app-text)] hover:bg-[var(--rf-app-surface-2)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <HelpTooltip
            title="Diagnostics hors connexion"
            position="left"
            content="Consultez le volume réellement stocké localement, l'ancienneté exacte des relevés et les modules utilisables sans réseau."
          />
        </div>

        {/* TAB 1: SUMMARY */}
        {activeTab === 'summary' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/70 p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--rf-app-border)] pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Radio className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
                  <span className="text-sm font-bold text-[var(--rf-app-text)]">
                    Stockage local Téléray / ASNR
                  </span>
                  <span className="text-[11px] bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-[var(--rf-app-muted)] px-2 py-0.5 rounded-md font-medium">
                    Réseau de référence
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-[var(--rf-app-text-secondary)]">
                  <Clock className="w-3.5 h-3.5 text-[#287CA5] dark:text-[#62B8E4]" />
                  <span>Dernier cache :</span>
                  <strong className="text-[var(--rf-app-text)] bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] px-2 py-0.5 rounded-md tabular-data">
                    {displayLastSync}
                  </strong>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] p-3.5 flex flex-col justify-between">
                  <div className="text-xs font-medium text-[var(--rf-app-muted)]">Stations mémorisées</div>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-2xl font-bold tabular-data text-[var(--rf-app-text)]">
                      {telerayCount.toLocaleString('fr-FR')}
                    </span>
                    <span className="text-xs text-[var(--rf-app-muted)]">stations</span>
                  </div>
                  <div className="mt-1.5 text-[11px] text-[var(--rf-status-ok-text)] flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{telerayCount > 0 ? 'Consultables localement' : 'Cache vide pour Téléray'}</span>
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] p-3.5 flex flex-col justify-between">
                  <div className="text-xs font-medium text-[var(--rf-app-muted)]">Mesures conservées</div>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-2xl font-bold tabular-data text-[#174A68] dark:text-[#62B8E4]">
                      {measurementsCount.toLocaleString('fr-FR')}
                    </span>
                    <span className="text-xs text-[var(--rf-app-muted)]">relevés</span>
                  </div>
                  <div className="mt-1.5 text-[11px] text-[var(--rf-app-muted)]">
                    Séries déjà synchronisées
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--rf-status-warn-border)] bg-[var(--rf-status-warn-bg)] p-3.5 flex flex-col justify-between">
                  <div className="text-xs font-semibold text-[var(--rf-status-warn-text)]">
                    Ancienneté maximale en cache
                  </div>
                  <div className="mt-1">
                    <span className="text-2xl font-bold tabular-data text-[var(--rf-status-warn-text)]">
                      {maxAgeFormatted}
                    </span>
                  </div>
                  <div className="mt-1.5 text-[11px] text-[var(--rf-status-warn-text)] opacity-90">
                    Toujours comparée à l'heure actuelle
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/50 p-4 space-y-2.5 text-xs">
              <div className="flex items-center gap-2 font-semibold text-[var(--rf-app-text)]">
                <ShieldCheck className="w-4 h-4 text-[#16A6A0]" />
                <span>Ce qui reste disponible sans connexion Internet</span>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[var(--rf-app-text-secondary)]">
                {[
                  'Consultation des stations et relevés mémorisés',
                  'Fiches détaillées et provenance horodatée',
                  'Recherche géographique sur les données locales',
                  'Comparateur et favoris sur l’historique en cache',
                ].map(item => (
                  <li key={item} className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#16A6A0] mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* TAB 2: INVENTORY OF ALL CACHED NETWORKS */}
        {activeTab === 'networks' && (
          <div className="space-y-3">
            <p className="text-xs text-[var(--rf-app-text-secondary)]">
              Inventaire réel des réseaux présents dans votre base locale IndexedDB :
            </p>
            {stats?.networks && stats.networks.length > 0 ? (
              <div className="space-y-2.5">
                {stats.networks.map(net => (
                  <div
                    key={net.sourceCode}
                    className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/60 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[var(--rf-app-text)] text-sm">{net.networkName}</span>
                        <span className="text-[11px] bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] px-2 py-0.5 rounded-md font-mono text-[var(--rf-app-muted)]">
                          {net.sourceCode}
                        </span>
                      </div>
                      <div className="text-xs text-[var(--rf-app-muted)] mt-1">{net.qualityStatus}</div>
                    </div>

                    <div className="flex items-center gap-4 text-right tabular-data">
                      <div>
                        <div className="text-[11px] text-[var(--rf-app-muted)]">Stations</div>
                        <div className="font-bold text-[var(--rf-app-text)]">{net.stationsCount}</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[var(--rf-app-muted)]">Mesures</div>
                        <div className="font-bold text-[#174A68] dark:text-[#62B8E4]">
                          {net.measurementsCount.toLocaleString('fr-FR')}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[var(--rf-app-muted)]">Âge max</div>
                        <div className="font-semibold text-[var(--rf-app-text-secondary)]">{net.maxAgeFormatted}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] p-4 text-xs text-[var(--rf-app-muted)] text-center">
                Aucun réseau n’est encore enregistré dans la base locale IndexedDB.
              </div>
            )}
          </div>
        )}

        {/* TAB 3: TIMESTAMPS CHAIN */}
        {activeTab === 'chain' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/60 p-4 space-y-3">
              <p className="text-xs text-[var(--rf-app-text-secondary)]">
                Séparation explicite entre l'heure physique de la mesure, sa réception serveur et son écriture dans le cache local :
              </p>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)]">
                  <div className="flex items-center gap-2 font-semibold text-[var(--rf-app-text)]">
                    <Radio className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
                    <span>Mesure effectuée par le capteur</span>
                  </div>
                  <span className="font-bold tabular-data text-[var(--rf-app-text)]">
                    {auditTimestamps?.data_timestamp || lastSyncTimestamp
                      ? safeFormatTime(auditTimestamps?.data_timestamp || lastSyncTimestamp)
                      : 'Indisponible'}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)]">
                  <div className="flex items-center gap-2 font-semibold text-[var(--rf-app-text)]">
                    <Server className="w-4 h-4 text-[#16A6A0]" />
                    <span>Récupérée par le serveur Radiation France</span>
                  </div>
                  <span className="font-bold tabular-data text-[var(--rf-app-text)]">
                    {auditTimestamps?.server_timestamp || lastSyncTimestamp
                      ? safeFormatTime(auditTimestamps?.server_timestamp || lastSyncTimestamp)
                      : 'Indisponible'}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)]">
                  <div className="flex items-center gap-2 font-semibold text-[var(--rf-app-text)]">
                    <Database className="w-4 h-4 text-[var(--rf-status-ok-text)]" />
                    <span>Écrite en cache local (IndexedDB)</span>
                  </div>
                  <span className="font-bold tabular-data text-[var(--rf-app-text)]">
                    {auditTimestamps?.cache_timestamp || lastSyncTimestamp
                      ? safeFormatTime(auditTimestamps?.cache_timestamp || lastSyncTimestamp)
                      : 'Indisponible'}
                  </span>
                </div>

                {auditTimestamps?.source_timestamp && (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-[var(--rf-app-text-secondary)]">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[var(--rf-app-muted)]" />
                      <span>Horodatage brut transmis par la source</span>
                    </div>
                    <span className="font-medium tabular-data">
                      {safeFormatTime(auditTimestamps.source_timestamp)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-[var(--rf-app-muted)] px-1">
              <span className="flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5" />
                <span>Volume estimé du cache local</span>
              </span>
              <span className="text-[var(--rf-app-text)] font-bold tabular-data">
                {stats?.storageEstimateMb !== undefined ? `${stats.storageEstimateMb} Mo` : 'Non disponible'}
              </span>
            </div>
          </div>
        )}

        {/* TAB 4: PAGES & FUNCTIONALITIES AVAILABILITY */}
        {activeTab === 'pages' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[var(--rf-status-warn-border)] bg-[var(--rf-status-warn-bg)] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[var(--rf-status-warn-text)] text-xs flex items-center gap-2">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>Ancienneté réelle des données enregistrées localement</span>
                </span>
                <span className="text-[11px] bg-[var(--rf-app-surface)] text-[var(--rf-app-text-secondary)] px-2 py-0.5 rounded-md border border-[var(--rf-app-border)]">
                  IndexedDB
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="bg-[var(--rf-app-surface)] p-2.5 rounded-xl border border-[var(--rf-app-border)]">
                  <span className="text-[11px] text-[var(--rf-app-muted)] block">Dernier enregistrement</span>
                  <span className="text-[var(--rf-app-text)] font-bold tabular-data">
                    {cacheAnchor ? safeFormatDateTime(cacheAnchor, 'Non disponible') : 'Aucun enregistrement'}
                  </span>
                </div>
                <div className="bg-[var(--rf-app-surface)] p-2.5 rounded-xl border border-[var(--rf-app-border)]">
                  <span className="text-[11px] text-[var(--rf-app-muted)] block">Âge du cache</span>
                  <span className="text-[var(--rf-status-warn-text)] font-bold tabular-data">{relativeCacheAge}</span>
                </div>
                <div className="bg-[var(--rf-app-surface)] p-2.5 rounded-xl border border-[var(--rf-app-border)]">
                  <span className="text-[11px] text-[var(--rf-app-muted)] block">Volume Téléray local</span>
                  <span className="text-[var(--rf-app-text)] font-bold tabular-data">
                    {telerayCount} stations • {measurementsCount.toLocaleString('fr-FR')} mesures
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Column A: Offline Available */}
              <div className="rounded-2xl border border-[var(--rf-status-ok-border)] bg-[var(--rf-app-surface-2)]/60 p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-[var(--rf-app-border)] pb-2">
                  <div className="flex items-center gap-2 text-[var(--rf-status-ok-text)] font-bold text-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Disponibles hors connexion</span>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[var(--rf-status-ok-bg)] text-[var(--rf-status-ok-text)] border border-[var(--rf-status-ok-border)] tabular-data">
                    {offlineModules.length} modules
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  {offlineModules.map((p, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] flex items-center justify-between gap-2"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="font-semibold text-[var(--rf-app-text)] truncate">{p.title}</div>
                        <div className="text-[11px] text-[var(--rf-app-muted)] truncate">{p.desc}</div>
                      </div>
                      {onNavigateToTab && (
                        <button
                          type="button"
                          onClick={() => {
                            onNavigateToTab(p.tab);
                            onClose();
                          }}
                          className="shrink-0 p-1.5 rounded-lg text-[var(--rf-app-muted)] hover:text-[#174A68] dark:hover:text-[#62B8E4] hover:bg-[var(--rf-app-surface-2)] transition cursor-pointer"
                          title="Accéder à la page"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Column B: Online Required */}
              <div className="rounded-2xl border border-[var(--rf-status-warn-border)] bg-[var(--rf-app-surface-2)]/60 p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-[var(--rf-app-border)] pb-2">
                  <div className="flex items-center gap-2 text-[var(--rf-status-warn-text)] font-bold text-xs">
                    <Globe className="w-4 h-4" />
                    <span>Nécessitent une connexion</span>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[var(--rf-status-warn-bg)] text-[var(--rf-status-warn-text)] border border-[var(--rf-status-warn-border)]">
                    Réseau requis
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  {onlineOnlyFeatures.map((f, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] space-y-0.5"
                    >
                      <div className="font-semibold text-[var(--rf-app-text)]">{f.title}</div>
                      <div className="text-[11px] text-[var(--rf-app-muted)]">{f.desc}</div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-[var(--rf-status-warn-border)] bg-[var(--rf-status-warn-bg)] p-3 text-xs text-[var(--rf-status-warn-text)] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">
                    En mode hors connexion, seules les données déjà mémorisées peuvent être consultées ; elles peuvent donc être datées.
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Button Section */}
        <div className="border-t border-[var(--rf-app-border)] pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-[var(--rf-app-muted)]">
            {isOnline
              ? 'Connexion disponible : vous pouvez lancer une synchronisation manuelle.'
              : 'Hors connexion : l’application rafraîchira ses données au retour du réseau.'}
          </p>

          <button
            type="button"
            onClick={handleTestConnection}
            disabled={isPinging || isRefreshing}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] text-white dark:text-[#0D1824] disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isPinging || isRefreshing ? 'animate-spin' : ''}`} />
            <span>
              {isPinging || isRefreshing
                ? 'Actualisation en cours...'
                : 'Actualiser lorsque la connexion revient'}
            </span>
          </button>
        </div>

        {/* Feedback banner */}
        {pingSuccess !== null && (
          <div
            className="p-3 rounded-xl border text-xs flex items-center gap-2"
            style={{
              backgroundColor: pingSuccess ? 'var(--rf-status-ok-bg)' : 'var(--rf-status-warn-bg)',
              borderColor: pingSuccess ? 'var(--rf-status-ok-border)' : 'var(--rf-status-warn-border)',
              color: pingSuccess ? 'var(--rf-status-ok-text)' : 'var(--rf-status-warn-text)',
            }}
          >
            {pingSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Connexion établie : synchronisation relancée.</span>
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4 shrink-0" />
                <span>Réseau toujours inaccessible : consultation maintenue sur le cache local.</span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
