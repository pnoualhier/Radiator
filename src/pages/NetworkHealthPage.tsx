import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { ApiService } from '../services/api';
import { HelpTooltip } from '../components/HelpTooltip';
import type { SourceHealth, NetworkHealthSummary } from '../types/radiation';
import {
  Activity,
  ShieldCheck,
  RefreshCw,
  Clock,
  Radio,
  CheckCircle2,
  AlertTriangle,
  Server,
  Zap,
  Database,
  ArrowRight,
  Cpu,
  Lock,
  FlaskConical,
} from 'lucide-react';
import {
  Card,
  PageHeader,
  SectionHeader,
  MetricCard,
  StatusPill,
  ScientificDisclosure,
  StateNotice,
} from '../components/ui/primitives';

interface NetworkHealthPageProps {
  onNavigateToTab?: (tab: any) => void;
  onSelectStation?: (stationId: number) => void;
}

interface IntegrationReport {
  code: string;
  name: string;
  is_connected: boolean;
  connection_state: string;
  imported_stations_count: number;
  imported_measurements_count: number;
  last_sync_time_human?: string;
  connection_qualification_notes?: string;
  integration_test?: {
    passed: boolean;
    latency_ms: number;
    endpoint_url: string;
    verdict: string;
  };
}

export const NetworkHealthPage: React.FC<NetworkHealthPageProps> = ({
  onNavigateToTab,
}) => {
  const [sourcesHealth, setSourcesHealth] = useState<SourceHealth[]>([]);
  const [summary, setSummary] = useState<NetworkHealthSummary | null>(null);
  const [integrationTests, setIntegrationTests] = useState<{
    tested_at?: string;
    networks_count?: number;
    connected_networks_count?: number;
    reports?: IntegrationReport[];
  } | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isPinging, setIsPinging] = useState<boolean>(false);
  const [pingResult, setPingResult] = useState<{
    durationMs: number;
    time: string;
    ok: boolean;
    detail?: string;
  } | null>(null);
  const [apiDiagnosticHint, setApiDiagnosticHint] = useState<string | null>(null);

  const probeSourcesEndpoint = useCallback(async (): Promise<string | null> => {
    try {
      const probe = await fetch('/api/v1/health/sources', {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      const ct = probe.headers.get('content-type') || '';
      if (!probe.ok) {
        return `Le point d’accès /api/v1/health/sources a répondu HTTP ${probe.status}${probe.statusText ? ` (${probe.statusText})` : ''}.`;
      }
      if (!ct.includes('application/json')) {
        return `Le serveur a renvoyé du contenu « ${ct || 'non-JSON'} » au lieu de JSON sur /api/v1/health/sources (probable redirection SPA / fichiers statiques sans backend actif).`;
      }
      return null;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erreur réseau';
      return `Requête vers /api/v1/health/sources bloquée ou impossible (${msg}).`;
    }
  }, []);

  const fetchHealthData = useCallback(async () => {
    try {
      const [sourcesRes, summaryRes, testsRes] = await Promise.all([
        ApiService.getSourcesHealth(),
        ApiService.getNetworkHealthSummary(),
        ApiService.getIntegrationTests(),
      ]);
      setSourcesHealth(sourcesRes);
      setSummary(summaryRes);
      setIntegrationTests(testsRes);
      if (sourcesRes.length === 0) {
        const hint = await probeSourcesEndpoint();
        setApiDiagnosticHint(hint);
      } else {
        setApiDiagnosticHint(null);
      }
      setLoadError(null);
    } catch (err) {
      console.error('Error fetching health data:', err);
      setLoadError('Impossible de joindre le service de supervision réseau.');
    } finally {
      setLoading(false);
    }
  }, [probeSourcesEndpoint]);

  useEffect(() => {
    fetchHealthData();
    const interval = setInterval(fetchHealthData, 30000);
    return () => clearInterval(interval);
  }, [fetchHealthData]);

  const handleTestLatency = async () => {
    setIsPinging(true);
    const start = performance.now();
    try {
      const res = await fetch('/api/v1/health', { cache: 'no-store' });
      const end = performance.now();
      const ct = res.headers.get('content-type') || '';
      const isApiJson = res.ok && ct.includes('application/json');
      setPingResult({
        durationMs: Math.round(end - start),
        time: new Date().toLocaleTimeString('fr-FR', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
        ok: isApiJson,
        detail: isApiJson
          ? undefined
          : !res.ok
          ? `HTTP ${res.status} (${res.statusText || 'erreur serveur'})`
          : `Réponse non-API (${ct || 'HTML'})`,
      });
      await fetchHealthData();
    } catch (e) {
      console.error(e);
      setPingResult({
        durationMs: Math.round(performance.now() - start),
        time: new Date().toLocaleTimeString('fr-FR', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
        ok: false,
        detail: 'Serveur API injoignable',
      });
    } finally {
      setIsPinging(false);
    }
  };

  const derivedStats = useMemo(() => {
    const totalSources = sourcesHealth.length;
    const connectedCount = sourcesHealth.filter(
      s => (s.connection_state === 'CONNECTED') && (s.imported_measurements_count ?? 0) > 0
    ).length;
    const catalogOnlyCount = sourcesHealth.filter(
      s =>
        s.code === 'TELERAY' ||
        s.connection_state === 'CATALOG_ONLY' ||
        s.connection_state === 'CATALOG_VERIFIED' ||
        s.connection_state === 'DEFERRED_PUBLICATION'
    ).length;

    const registered = summary?.total_registered_stations;
    const transmitting = summary?.stations_transmitting_recent;
    const transmittingPct =
      registered && registered > 0 && transmitting !== undefined
        ? Math.round((transmitting / registered) * 100)
        : null;

    const unavailableCount = summary?.unavailable_sources_count ?? null;

    return {
      totalSources,
      connectedCount,
      catalogOnlyCount,
      registered,
      transmitting,
      transmittingPct,
      unavailableCount,
      gap:
        registered !== undefined && transmitting !== undefined
          ? Math.max(0, registered - transmitting)
          : null,
    };
  }, [sourcesHealth, summary]);

  return (
    <div className="space-y-6 pb-20 md:pb-12 max-w-6xl mx-auto">
      <PageHeader
        eyebrow="Fiabilité des flux & supervision"
        icon={<Activity className="w-4 h-4" />}
        title="Santé du réseau et état réel des sources"
        subtitle="Distinction stricte entre les stations enregistrées au répertoire et celles qui transmettent réellement une mesure récente. Une source sans mesure importée n’est jamais présentée comme connectée en direct."
        meta={
          <>
            <StatusPill
              tone={derivedStats.connectedCount > 0 ? 'ok' : 'warn'}
              label={
                sourcesHealth.length > 0
                  ? `${derivedStats.connectedCount} source(s) en direct · ${derivedStats.totalSources} source(s) suivies`
                  : 'Supervision en attente de réponse serveur'
              }
            />
            <HelpTooltip
              title="Supervision télémétrique transparente"
              position="bottom"
              align="start"
              content="Ce tableau reflète l'état réel constaté par les connecteurs : certaines sources publiques (OpenRadiation, Safecast) fournissent un flux temps réel ouvert, tandis que d'autres (Téléray, EURDEP, OPERA-Air, HydroTéléray) font l'objet d'un référencement ou d'accès restreints selon les API ouvertes."
            />
          </>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTestLatency}
              disabled={isPinging}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-surface-elevated)] border border-[var(--rf-app-border)] px-3.5 py-2 text-xs font-semibold text-[var(--rf-app-text)] transition cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>{isPinging ? 'Test en cours...' : 'Tester la latence'}</span>
            </button>
            <button
              type="button"
              onClick={fetchHealthData}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] px-3.5 py-2 text-xs font-semibold text-white dark:text-[#0D1824] transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Actualiser</span>
            </button>
          </div>
        }
      />

      {loadError && (
        <StateNotice
          mode="error"
          title="Données de supervision indisponibles"
          description={loadError}
          onRetry={fetchHealthData}
        />
      )}

      {/* 4 Reliability KPIs (No hardcoded fallback numbers) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5" data-demo-id="fiabilite-indicateurs">
        <MetricCard
          label="Stations enregistrées (catalogue)"
          value={derivedStats.registered !== undefined ? derivedStats.registered : '—'}
          icon={<Database className="w-4 h-4" />}
          hint="Stations connues au répertoire"
          tone="info"
          statusLabel="Répertoire"
        />

        <MetricCard
          label="Transmettent en direct"
          value={derivedStats.transmitting !== undefined ? derivedStats.transmitting : '—'}
          unit={derivedStats.transmittingPct !== null ? `(${derivedStats.transmittingPct} %)` : undefined}
          icon={<Radio className="w-4 h-4" />}
          hint="Mesure récente reçue et validée"
          tone={
            derivedStats.transmitting === undefined
              ? 'neutral'
              : derivedStats.transmitting > 0
              ? 'ok'
              : 'warn'
          }
          statusLabel={
            derivedStats.transmitting === undefined
              ? 'Inconnu'
              : derivedStats.transmitting > 0
              ? 'Actives'
              : 'Aucune en direct'
          }
        />

        <MetricCard
          label="Dernière synchronisation"
          value={summary?.last_sync_timestamp || '—'}
          icon={<Clock className="w-4 h-4" />}
          hint={
            pingResult
              ? pingResult.ok
                ? `Latence serveur : ${pingResult.durationMs} ms (${pingResult.time})`
                : `Échec API : ${pingResult.detail} (${pingResult.time})`
              : summary?.telemetry_cycle
              ? `Cycle : ${summary.telemetry_cycle}`
              : 'Horodatage non disponible'
          }
          tone={
            pingResult && !pingResult.ok
              ? 'warn'
              : summary?.last_sync_timestamp
              ? 'info'
              : 'neutral'
          }
          statusLabel={
            pingResult && !pingResult.ok
              ? 'API non jointe'
              : summary?.last_sync_timestamp
              ? 'Horodatée'
              : 'En attente'
          }
        />

        <MetricCard
          label="Sources indisponibles"
          value={
            derivedStats.unavailableCount !== null && derivedStats.totalSources > 0
              ? `${derivedStats.unavailableCount} / ${derivedStats.totalSources}`
              : '—'
          }
          icon={<Server className="w-4 h-4" />}
          hint="Passerelles en panne ou injoignables"
          tone={
            derivedStats.unavailableCount === null
              ? 'neutral'
              : derivedStats.unavailableCount === 0
              ? 'ok'
              : 'warn'
          }
          statusLabel={
            derivedStats.unavailableCount === null
              ? 'Non vérifié'
              : derivedStats.unavailableCount === 0
              ? 'Aucun incident'
              : 'Incident actif'
          }
        />
      </div>

      {/* Explicit rule callout */}
      <div
        style={{
          backgroundColor: 'var(--rf-status-info-bg)',
          borderColor: 'var(--rf-status-info-border)',
          color: 'var(--rf-status-info-text)',
        }}
        className="rounded-2xl border p-4 text-xs flex items-start gap-3"
      >
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong>Règle de transparence métrologique :</strong> Ne jamais confondre les{' '}
          <strong className="tabular-data">
            {derivedStats.registered !== undefined ? derivedStats.registered : '—'} stations enregistrées
          </strong>{' '}
          avec les{' '}
          <strong className="tabular-data">
            {derivedStats.transmitting !== undefined ? derivedStats.transmitting : '—'} stations qui transmettent réellement
          </strong>{' '}
          en direct
          {derivedStats.gap !== null && (
            <>
              {' '}
              (soit <strong className="tabular-data">{derivedStats.gap}</strong> station(s) actuellement sans flux direct ou en répertoire seul)
            </>
          )}
          .
        </div>
      </div>

      {/* Network Sources Status Table */}
      <Card className="space-y-4" data-demo-id="fiabilite-sources">
        <SectionHeader
          icon={<Server className="w-4 h-4" />}
          title="État détaillé par source de données"
          subtitle="Preuve de fonctionnement réel : nombre de stations importées, mesures reçues et dernier contrôle"
        />

        {loading && sourcesHealth.length === 0 ? (
          <StateNotice
            mode="loading"
            title="Interrogation des connecteurs..."
            description="Vérification de l’état des sources et des dernières synchronisations."
          />
        ) : sourcesHealth.length === 0 ? (
          <StateNotice
            mode="empty"
            title="Aucune information de source reçue"
            description="Actualisez pour interroger l’état des connecteurs sur le serveur."
            onRetry={fetchHealthData}
          >
            <div className="max-w-3xl mx-auto rounded-2xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/65 p-4 sm:p-5 space-y-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-bold text-sm text-[var(--rf-app-text)] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>Mode opératoire : vérifier les points clés pouvant bloquer les données</span>
                </h4>
              </div>

              {apiDiagnosticHint && (
                <div
                  style={{
                    backgroundColor: 'var(--rf-status-warn-bg)',
                    borderColor: 'var(--rf-status-warn-border)',
                    color: 'var(--rf-status-warn-text)',
                  }}
                  className="rounded-xl border p-3 leading-relaxed"
                >
                  <strong>Constat automatique : </strong>
                  {apiDiagnosticHint}
                </div>
              )}

              <ol className="space-y-2.5 text-[var(--rf-app-text-secondary)] leading-relaxed">
                <li className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] p-3">
                  <div className="font-bold text-[var(--rf-app-text)] mb-0.5">
                    1. Ne pas confondre « Connecté » en haut de page et serveur API actif
                  </div>
                  <p>
                    Le voyant vert <strong>Connecté</strong> indique uniquement que votre appareil dispose d’une connexion Internet, pas que le serveur applicatif Radiation France répond correctement.
                  </p>
                </li>

                <li className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] p-3 space-y-1.5">
                  <div className="font-bold text-[var(--rf-app-text)]">
                    2. Vérifier le routage et l’exécution du backend (cause la plus fréquente en production)
                  </div>
                  <p>
                    Ouvrez l’onglet <em>Réseau (Network)</em> des outils développeur (<kbd className="px-1.5 py-0.5 rounded bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] font-mono text-[10px]">F12</kbd>) ou cliquez sur les liens de contrôle ci-dessous. Ils doivent renvoyer un code <strong>HTTP 200</strong> au format <strong>JSON</strong>. Si vous obtenez une page HTML, une erreur <strong>404</strong>, <strong>502</strong> ou <strong>503</strong>, le serveur Node (<code className="font-mono">npm start</code> / port 3000) n’est pas démarré ou le reverse-proxy (Nginx, Caddy, Cloudflare) sert uniquement les fichiers statiques sans rediriger <code className="font-mono">/api/*</code> vers le backend.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <a
                      href="/api/v1/health"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#174A68] dark:text-[#62B8E4] hover:underline"
                    >
                      Tester /api/v1/health
                    </a>
                    <a
                      href="/api/v1/health/sources"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#174A68] dark:text-[#62B8E4] hover:underline"
                    >
                      Tester /api/v1/health/sources
                    </a>
                  </div>
                </li>

                <li className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] p-3">
                  <div className="font-bold text-[var(--rf-app-text)] mb-0.5">
                    3. Contrôler le pare-feu et les flux HTTPS sortants du serveur d’hébergement
                  </div>
                  <p>
                    Le serveur doit pouvoir résoudre les DNS et contacter en HTTPS sortant (port <code className="font-mono">443</code>) les sources officielles et citoyennes : <code className="font-mono">teleray.asnr.fr</code>, <code className="font-mono">api.openradiation.net</code> et <code className="font-mono">api.safecast.org</code> (vérifiable côté serveur par <code className="font-mono">curl -I https://teleray.asnr.fr/api/measures</code>).
                  </p>
                </li>

                <li className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] p-3">
                  <div className="font-bold text-[var(--rf-app-text)] mb-0.5">
                    4. Purger le cache PWA / Service Worker et vérifier les bloqueurs côté navigateur
                  </div>
                  <p>
                    Testez en navigation privée ou forcez un rechargement complet (<kbd className="px-1.5 py-0.5 rounded bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] font-mono text-[10px]">Ctrl+Shift+R</kbd>). Dans <code className="font-mono">F12 → Application → Service Workers</code>, désinscrivez un éventuel ancien Service Worker puis vérifiez qu’aucun VPN, bloqueur de contenu ou filtre DNS (Pi-hole, NextDNS, proxy d’entreprise) n’intercepte <code className="font-mono">/api/v1/*</code>.
                  </p>
                </li>

                <li className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] p-3">
                  <div className="font-bold text-[var(--rf-app-text)] mb-0.5">
                    5. Vérifier le délai d’initialisation et les timeouts du reverse-proxy
                  </div>
                  <p>
                    Au premier démarrage du serveur, la synchronisation initiale des balises prend quelques secondes. Assurez-vous que le timeout du proxy (<code className="font-mono">proxy_read_timeout</code>) est supérieur ou égal à <strong>30 s</strong>, patientez 10 à 15 secondes puis cliquez sur <strong>Réessayer</strong>.
                  </p>
                </li>
              </ol>
            </div>
          </StateNotice>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--rf-app-border)] text-[var(--rf-app-muted)] uppercase text-[11px]">
                  <th className="pb-3 pr-3 font-semibold">Source</th>
                  <th className="pb-3 px-2 font-semibold">Statut réel</th>
                  <th className="pb-3 px-2 font-semibold">Dernière synchro</th>
                  <th className="pb-3 px-2 font-semibold text-right">Stations</th>
                  <th className="pb-3 px-2 font-semibold text-right hidden md:table-cell">Mesures importées</th>
                  <th className="pb-3 pl-3 font-semibold hidden lg:table-cell">Point d’accès & verdict</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--rf-app-border)]">
                {sourcesHealth.map(src => {
                  const importedMeas = src.imported_measurements_count ?? 0;
                  const connState = src.connection_state || 'DISCONNECTED';
                  const isLiveConnected = connState === 'CONNECTED' && importedMeas > 0;

                  const pill = isLiveConnected
                    ? { tone: 'ok' as const, label: 'Connecté en direct' }
                    : connState === 'CATALOG_ONLY' || connState === 'CATALOG_VERIFIED'
                    ? { tone: 'info' as const, label: 'Répertoire seul (0 mesure directe)' }
                    : connState === 'DEFERRED_PUBLICATION'
                    ? { tone: 'warn' as const, label: 'Publication différée' }
                    : connState === 'DEGRADED'
                    ? { tone: 'warn' as const, label: 'Flux dégradé' }
                    : connState === 'RESTRICTED_ACCESS'
                    ? { tone: 'neutral' as const, label: 'Accès restreint' }
                    : { tone: 'neutral' as const, label: 'Non connecté (0 mesure)' };

                  return (
                    <tr key={src.code} className="hover:bg-[var(--rf-app-surface-2)]/60 transition">
                      <td className="py-3.5 pr-3">
                        <div className="font-bold text-sm text-[var(--rf-app-text)]">
                          {src.short_name || src.name}
                        </div>
                        <div className="text-xs text-[var(--rf-app-muted)]">{src.name}</div>
                      </td>

                      <td className="py-3.5 px-2">
                        <StatusPill tone={pill.tone} label={pill.label} />
                      </td>

                      <td className="py-3.5 px-2">
                        <div className="font-semibold tabular-data text-[var(--rf-app-text)]">
                          {src.last_sync_time || 'Non synchronisée'}
                        </div>
                        <div className="text-[11px] text-[var(--rf-app-muted)]">
                          {src.sync_frequency || (isLiveConnected ? 'Flux actif' : 'Aucune synchro mesure')}
                        </div>
                      </td>

                      <td className="py-3.5 px-2 text-right font-bold tabular-data text-[var(--rf-app-text)]">
                        {src.imported_stations_count ?? src.total_stations ?? '—'}
                      </td>

                      <td className="py-3.5 px-2 text-right hidden md:table-cell tabular-data">
                        {importedMeas > 0 ? (
                          <span className="font-bold text-emerald-700 dark:text-emerald-400">
                            {importedMeas.toLocaleString('fr-FR')}
                          </span>
                        ) : (
                          <span className="text-[var(--rf-app-muted)]">0 (flux non ouvert)</span>
                        )}
                      </td>

                      <td className="py-3.5 pl-3 hidden lg:table-cell max-w-xs">
                        <div className="text-xs text-[var(--rf-app-text-secondary)] truncate" title={src.protocol}>
                          {src.protocol || '—'}
                        </div>
                        <div className="text-[11px] text-[var(--rf-app-muted)] truncate" title={src.data_integrity}>
                          {src.data_integrity || 'Contrôle non renseigné'}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Level 2: Integration tests & Metrological architecture */}
      <ScientificDisclosure
        title="Tests d’intégration des connecteurs & pipeline de validation"
        subtitle="Résultats techniques de connexion pour chaque réseau annoncé et règles de contrôle qualité"
        badge="Niveau 2 · Audit technique"
      >
        <div className="space-y-5">
          {integrationTests?.reports && integrationTests.reports.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-[var(--rf-app-text)] flex items-center gap-1.5">
                  <FlaskConical className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
                  <span>
                    Preuve d’intégration par réseau ({integrationTests.connected_networks_count ?? 0} /{' '}
                    {integrationTests.networks_count ?? integrationTests.reports.length} connectés en direct)
                  </span>
                </div>
                {integrationTests.tested_at && (
                  <span className="text-[11px] text-[var(--rf-app-muted)] tabular-data">
                    Vérifié le {new Date(integrationTests.tested_at).toLocaleString('fr-FR')}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {integrationTests.reports.map(rep => (
                  <div
                    key={rep.code}
                    className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] p-3.5 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[var(--rf-app-text)]">{rep.name}</span>
                      <StatusPill
                        tone={rep.is_connected ? 'ok' : rep.integration_test?.passed ? 'info' : 'warn'}
                        label={
                          rep.is_connected
                            ? 'Test flux OK'
                            : rep.integration_test?.passed
                            ? 'Catalogue vérifié'
                            : 'Flux non ouvert'
                        }
                      />
                    </div>
                    {rep.connection_qualification_notes && (
                      <p className="text-[var(--rf-app-text-secondary)] leading-relaxed">
                        {rep.connection_qualification_notes}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--rf-app-border)] text-[11px] text-[var(--rf-app-muted)] tabular-data">
                      <span>
                        {rep.imported_stations_count} stations · {rep.imported_measurements_count} mesures
                      </span>
                      {rep.integration_test && (
                        <span>Latence : {rep.integration_test.latency_ms} ms</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] p-4 space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-xs text-[var(--rf-app-text)]">
                <Cpu className="w-4 h-4 text-[#16A6A0]" />
                <span>Contrôles physiques automatisés</span>
              </div>
              <ul className="space-y-2 text-xs text-[var(--rf-app-text-secondary)]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    Rejet des valeurs négatives ou incohérentes avec la plage physique des capteurs avant publication.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    Marquage automatique en <strong>donnée ancienne (STALE)</strong> lorsque l’horodatage de mesure dépasse le seuil de fraîcheur.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    Identification des mesures citoyennes atypiques (qualification OpenRadiation).
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] p-4 space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-xs text-[var(--rf-app-text)]">
                <Lock className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
                <span>Chaînes de référence institutionnelles</span>
              </div>
              <ul className="space-y-2 text-xs text-[var(--rf-app-text-secondary)]">
                <li className="flex items-start gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#287CA5] dark:text-[#62B8E4] shrink-0 mt-0.5" />
                  <span>
                    <strong>Téléray (ASNR / IRSN) :</strong> sondes fixes au sol sous assurance qualité métrologique.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#287CA5] dark:text-[#62B8E4] shrink-0 mt-0.5" />
                  <span>
                    <strong>OPERA-Air :</strong> filtres grand débit dosés par spectrométrie HPGe (Germanium hyperpur) accréditée COFRAC (Comité Français d’Accréditation).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#287CA5] dark:text-[#62B8E4] shrink-0 mt-0.5" />
                  <span>
                    <strong>HydroTéléray :</strong> surveillance hydrologique continue des grands bassins fluviaux.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </ScientificDisclosure>

      {onNavigateToTab && (
        <Card padding="sm" className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-xs text-[var(--rf-app-text-secondary)]">
            Consultez le détail station par station pour inspecter la provenance et la fraîcheur de chaque relevé.
          </span>
          <button
            type="button"
            onClick={() => onNavigateToTab('stations')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] text-white dark:text-[#0D1824] font-semibold px-3.5 py-2 transition text-xs cursor-pointer shrink-0"
          >
            <span>Parcourir les stations</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </Card>
      )}
    </div>
  );
};
