import React, { useEffect, useState, useCallback } from 'react';
import type { OfficialAlert } from '../types/radiation';
import { ApiService } from '../services/api';
import { safeFormatDateTime } from '../utils/dateUtils';
import { HelpTooltip } from '../components/HelpTooltip';
import {
  Card,
  PageHeader,
  ScientificDisclosure,
  StateNotice,
  StatusPill,
} from '../components/ui/primitives';
import {
  ShieldCheck,
  AlertTriangle,
  ExternalLink,
  Calendar,
  MapPin,
  CheckCircle2,
  RefreshCw,
  Server,
  Radio,
  Lock,
  Filter,
  FileCheck2,
} from 'lucide-react';

interface SyncReportSourceResult {
  code: string;
  status: string;
  latency_ms: number;
  url?: string;
}

interface SyncReport {
  sources_polled: number;
  latency_ms: number;
  sources_results?: SyncReportSourceResult[];
}

interface ConnectorStatus {
  status?: string;
}

export const AlertsPage: React.FC = () => {
  const [alerts, setAlerts] = useState<OfficialAlert[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncReport, setSyncReport] = useState<SyncReport | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [connectorStatus, setConnectorStatus] = useState<ConnectorStatus | null>(null);

  const loadAlerts = useCallback(async () => {
    try {
      const [alertsRes, statusRes] = await Promise.all([
        ApiService.getAlerts({
          status: statusFilter !== 'ALL' ? statusFilter : undefined,
        }),
        ApiService.getAlertConnectorStatus(),
      ]);
      setAlerts(alertsRes.data);
      setConnectorStatus(statusRes);
    } catch (err) {
      console.error('Failed to load alerts:', err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const handleManualSync = async () => {
    setIsSyncing(true);
    try {
      const report = await ApiService.syncAlerts();
      setSyncReport(report);
      await loadAlerts();
    } catch (err) {
      console.error('Manual alert sync failed:', err);
    } finally {
      setIsSyncing(false);
    }
  };

  const filteredAlerts = alerts.filter(a => {
    if (categoryFilter !== 'ALL' && a.category !== categoryFilter) {
      return false;
    }
    return true;
  });

  const activeAlertsCount = alerts.filter(a => a.status === 'ACTIVE').length;

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Communiqués et avis institutionnels"
        icon={<ShieldCheck className="w-4 h-4" />}
        title="Alertes et avis officiels de radioprotection"
        subtitle="Relais des communications officielles (ASNR, IRSN, ECURIE, Préfectures) classées sur l’échelle internationale INES (0 à 7), avec liens vers les publications d’origine."
        meta={
          <>
            <StatusPill
              tone={activeAlertsCount > 0 ? 'alert' : 'info'}
              label={`${activeAlertsCount} alerte${activeAlertsCount > 1 ? 's' : ''} active${
                activeAlertsCount > 1 ? 's' : ''
              } importée${activeAlertsCount > 1 ? 's' : ''}`}
            />
            <StatusPill
              tone={connectorStatus?.status ? 'ok' : 'neutral'}
              icon={<Server className="w-3.5 h-3.5" />}
              label={`Connecteur : ${connectorStatus?.status || 'Vérification requise'}`}
            />
          </>
        }
        actions={
          <button
            type="button"
            onClick={handleManualSync}
            disabled={isSyncing}
            className="inline-flex items-center gap-2 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] text-white dark:text-[#0D1824] font-semibold px-4 py-2 text-xs transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Vérification en cours...' : 'Vérifier les flux officiels'}</span>
          </button>
        }
      />

      {/* Mandatory Safety Notice */}
      <div
        data-demo-id="alertes-avertissement"
        style={{
          backgroundColor: 'var(--rf-status-warn-bg)',
          borderColor: 'var(--rf-status-warn-border)',
          color: 'var(--rf-status-warn-text)',
        }}
        className="rounded-2xl border p-4 text-xs flex items-start gap-3"
      >
        <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold text-sm">Avertissement essentiel de sécurité civile</div>
          <p className="leading-relaxed">
            <strong>
              L’absence d’alerte dans Radiator ne doit jamais être interprétée comme la preuve qu’aucune alerte officielle n’existe.
            </strong>{' '}
            En situation d’urgence, référez-vous systématiquement aux canaux officiels de l’État : Préfecture, notifications FR-Alert, sirènes SAIP et communiqués de l’ASNR.
          </p>
        </div>
      </div>

      {/* Importer Sync Audit Report if triggered */}
      {syncReport && (
        <Card padding="sm" className="space-y-2 text-xs border-[#16A6A0]">
          <div className="flex items-center justify-between border-b border-[var(--rf-app-border)] pb-2">
            <span className="text-[var(--rf-status-ok-text)] font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>Interrogation terminée ({syncReport.sources_polled} sources vérifiées)</span>
            </span>
            <span className="text-[var(--rf-app-muted)] tabular-data">
              Latence : {syncReport.latency_ms} ms
            </span>
          </div>
          {syncReport.sources_results && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {syncReport.sources_results.map(src => (
                <div
                  key={src.code}
                  className="p-2.5 rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] flex items-center justify-between text-xs"
                >
                  <span className="font-bold text-[var(--rf-app-text)]">{src.code}</span>
                  <span className="text-[var(--rf-app-muted)] tabular-data truncate max-w-[160px]">
                    {src.status} ({src.latency_ms} ms)
                  </span>
                  {src.url && (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#174A68] dark:text-[#62B8E4] shrink-0"
                      title={src.url}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Filter Bar */}
      <Card padding="sm" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-[var(--rf-app-surface-2)] p-1 rounded-xl border border-[var(--rf-app-border)] text-xs">
          {[
            { id: 'ALL', label: 'Tous' },
            { id: 'ACTIVE', label: `Actifs (${activeAlertsCount})` },
            { id: 'RESOLVED', label: 'Clos / résolus' },
          ].map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setStatusFilter(t.id)}
              data-demo-id={`alertes-filtre-${t.id}`}
              className={`px-3 py-1.5 rounded-lg transition font-semibold cursor-pointer ${
                statusFilter === t.id
                  ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824]'
                  : 'text-[var(--rf-app-text-secondary)] hover:text-[var(--rf-app-text)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-[var(--rf-app-muted)] shrink-0" />
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            aria-label="Filtrer par catégorie d'alerte"
            className="bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-xs text-[var(--rf-app-text)] rounded-xl px-3 py-2 focus:outline-none focus:border-[#287CA5]"
          >
            <option value="ALL">Toutes catégories</option>
            <option value="SURVEILLANCE_TELERAY">Bulletins Téléray</option>
            <option value="PHENOMENE_METEO_RADON">Météo & Radon</option>
            <option value="INCIDENT_EXPLOITATION">Incidents d’exploitation (INES)</option>
            <option value="EXERCICE_PPI">Exercices PPI</option>
          </select>
          <HelpTooltip
            title="Catégories d'avis"
            position="bottom"
            align="end"
            content="Distingue les bulletins périodiques, les phénomènes naturels documentés, les événements classés INES et les exercices."
          />
        </div>
      </Card>

      {/* Alerts Feed */}
      {loading ? (
        <StateNotice
          mode="loading"
          title="Interrogation du registre d’alertes"
          description="Récupération des derniers avis officiels importés..."
        />
      ) : filteredAlerts.length === 0 ? (
        <StateNotice
          mode="empty"
          title="Aucune alerte officielle importée pour ce filtre"
          description="Aucun avis ou communiqué officiel correspondant aux filtres n’est actuellement enregistré dans la base Radiator. Vérifiez directement les portails de l’ASNR et de votre Préfecture en cas de doute."
        />
      ) : (
        <div className="space-y-4">
          {filteredAlerts.map(alert => {
            const isResolved = alert.status === 'RESOLVED';
            const ines = alert.ines_level;
            const tone = isResolved
              ? 'neutral'
              : alert.severity === 'CRITICAL' || alert.severity === 'WARNING'
              ? 'alert'
              : 'warn';

            return (
              <Card key={alert.id} className="space-y-4" data-demo-id={`alerte-${alert.id}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--rf-app-border)] pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill
                      tone={tone}
                      label={alert.severity === 'NOTICE' ? 'Avis officiel' : alert.severity}
                    />

                    {ines !== undefined && (
                      <span className="px-2.5 py-1 rounded-lg border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] text-xs font-semibold text-[var(--rf-app-text)] tabular-data">
                        INES niveau {ines}
                      </span>
                    )}

                    <StatusPill
                      tone={isResolved ? 'ok' : 'warn'}
                      label={isResolved ? 'Clos / Résolu' : 'En cours'}
                      className="text-[11px]"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-[var(--rf-app-muted)] tabular-data">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Publié le {safeFormatDateTime(alert.published_at)}</span>
                  </div>
                </div>

                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[var(--rf-app-text)]">
                    {alert.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-[var(--rf-app-muted)]">
                    <span className="inline-flex items-center gap-1 font-medium text-[var(--rf-app-text-secondary)]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#16A6A0]" />
                      {alert.source_authority || alert.source_name || 'ASNR'}
                    </span>
                    {alert.external_id && <span>• Réf. {alert.external_id}</span>}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[var(--rf-app-text-secondary)] leading-relaxed bg-[var(--rf-app-surface-2)] p-3.5 rounded-xl border border-[var(--rf-app-border)]">
                  {alert.description}
                </p>

                {alert.instructions && (
                  <div
                    style={{
                      backgroundColor: 'var(--rf-status-ok-bg)',
                      borderColor: 'var(--rf-status-ok-border)',
                      color: 'var(--rf-status-ok-text)',
                    }}
                    className="p-3.5 rounded-xl border space-y-1 text-xs"
                  >
                    <div className="font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Consignes officielles aux populations</span>
                    </div>
                    <p>{alert.instructions}</p>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-[var(--rf-app-muted)] border-t border-[var(--rf-app-border)]">
                  <div className="flex flex-wrap items-center gap-3">
                    {alert.affected_area && (
                      <span className="flex items-center gap-1 text-[var(--rf-app-text-secondary)]">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>Zone : {alert.affected_area}</span>
                      </span>
                    )}
                    {alert.verification_seal && (
                      <span className="flex items-center gap-1 text-[var(--rf-status-ok-text)]">
                        <FileCheck2 className="w-3.5 h-3.5" />
                        <span>{alert.verification_seal}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {(alert.source_code === 'ASNR' || alert.source_code === 'IRSN_TELERAY') && (
                      <a
                        href="https://teleray.asnr.fr"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] px-3 py-1.5 text-[var(--rf-app-text)] font-semibold transition"
                      >
                        <Radio className="w-3.5 h-3.5 text-[#16A6A0]" />
                        <span>Portail Téléray</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}

                    {alert.official_url && (
                      <a
                        href={alert.official_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] px-3 py-1.5 text-white dark:text-[#0D1824] font-semibold transition"
                      >
                        <span>Communiqué d’origine</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Level 2: Non-synthetic alert pipeline explanation */}
      <ScientificDisclosure
        title="Principe de non-génération d’alerte synthétique"
        subtitle="Règle d’importation stricte, signature des sources et distinction avec les pics météo naturels"
        defaultOpen={false}
      >
        <div className="space-y-4 text-xs text-[var(--rf-app-text-secondary)]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Card padding="sm" className="space-y-1">
              <div className="font-bold text-[var(--rf-app-text)] flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
                <span>Relais exclusif des autorités</span>
              </div>
              <p className="leading-relaxed">
                Radiator ne crée jamais d’alerte automatique à partir d’une valeur isolée ou d’un écart entre stations. Seuls les avis importés depuis les flux officiels apparaissent ici.
              </p>
            </Card>
            <Card padding="sm" className="space-y-1">
              <div className="font-bold text-[var(--rf-app-text)] flex items-center gap-1.5">
                <Radio className="w-4 h-4 text-[#16A6A0]" />
                <span>Rôle des pics météo de radon</span>
              </div>
              <p className="leading-relaxed">
                Lors d’une averse, le lessivage des descendants du radon-222 peut élever temporairement un débit de dose sans aucun rejet artificiel.
              </p>
            </Card>
          </div>
        </div>
      </ScientificDisclosure>
    </div>
  );
};
