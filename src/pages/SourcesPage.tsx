import React, { useEffect, useState, useCallback } from 'react';
import type { Source, SourceHealth } from '../types/radiation';
import { ApiService } from '../services/api';
import {
  Database,
  ShieldCheck,
  Users,
  ExternalLink,
  RefreshCw,
  Key,
  Globe,
} from 'lucide-react';
import { SyncAdminModal } from '../components/SyncAdminModal';
import { safeFormatDateTime } from '../utils/dateUtils';
import { HelpTooltip } from '../components/HelpTooltip';
import {
  Card,
  PageHeader,
  StatusPill,
  ScientificDisclosure,
  StateNotice,
} from '../components/ui/primitives';

export const SourcesPage: React.FC = () => {
  const [sources, setSources] = useState<Source[]>([]);
  const [healthList, setHealthList] = useState<SourceHealth[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [sourcesRes, healthRes] = await Promise.all([
        ApiService.getSources(),
        ApiService.getSourcesHealth(),
      ]);
      setSources(sourcesRes.data);
      setHealthList(healthRes);
      setLoadError(null);
    } catch (err) {
      console.error('Failed to load sources:', err);
      setLoadError('Impossible de charger la liste des réseaux radiologiques.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openRadiationHealth = healthList.find(h => h.code === 'OPENRADIATION');
  const openRadiationLive =
    openRadiationHealth?.connection_state === 'CONNECTED' &&
    (openRadiationHealth.imported_measurements_count ?? 0) > 0;

  return (
    <div className="space-y-6 pb-20 md:pb-12 max-w-6xl mx-auto">
      <PageHeader
        eyebrow="Provenance & licences Open Data"
        icon={<Database className="w-4 h-4" />}
        title="Sources et réseaux radiologiques"
        subtitle="Transparence sur l’origine des données : qui mesure, sous quelle licence les relevés sont publiés et quel est le statut réel de chaque connecteur."
        meta={
          <HelpTooltip
            title="Répertoire des réseaux télémétriques"
            position="bottom"
            align="start"
            content="Inventaire des réseaux institutionnels d'État (Téléray, OPERA-Air, HydroTéléray de l'ASNR/IRSN), européens (EURDEP) et participatifs citoyens (OpenRadiation, Safecast)."
          />
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-surface-elevated)] border border-[var(--rf-app-border)] px-3.5 py-2 text-xs font-semibold text-[var(--rf-app-text)] transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Actualiser</span>
            </button>
            <button
              type="button"
              onClick={() => setIsAdminModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] px-3.5 py-2 text-xs font-semibold text-white dark:text-[#0D1824] transition cursor-pointer"
            >
              <Key className="w-3.5 h-3.5" />
              <span>Synchronisation manuelle</span>
            </button>
          </div>
        }
      />

      {/* 3 Pillars (Level 1) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <Card padding="sm" className="space-y-2">
          <div className="flex items-center justify-between">
            <StatusPill
              tone="ok"
              icon={<ShieldCheck className="w-3.5 h-3.5" />}
              label="Pôle institutionnel"
            />
            <HelpTooltip
              title="Pôle institutionnel de référence"
              position="bottom"
              align="end"
              content="Réseaux exploités par l'ASNR (Autorité de Sûreté Nucléaire et de Radioprotection, intégrant l'IRSN) sous assurance qualité métrologique."
            />
          </div>
          <p className="text-xs text-[var(--rf-app-text-secondary)] leading-relaxed">
            <strong>Téléray, OPERA-Air et HydroTéléray (ASNR / IRSN) :</strong> réseaux officiels de référence en France pour l’air, les poussières atmosphériques et les fleuves.
          </p>
        </Card>

        <Card padding="sm" className="space-y-2">
          <div className="flex items-center justify-between">
            <StatusPill
              tone="info"
              icon={<Users className="w-3.5 h-3.5" />}
              label="Pôle participatif citoyen"
            />
            <HelpTooltip
              title="Sciences citoyennes"
              position="bottom"
              align="end"
              content="OpenRadiation (consortium IRSN, Sorbonne Université, ANCCLI, FabLabs) et Safecast publient des mesures citoyennes en données ouvertes."
            />
          </div>
          <p className="text-xs text-[var(--rf-app-text-secondary)] leading-relaxed">
            <strong>OpenRadiation & Safecast :</strong> mesures citoyennes géolocalisées offrant une couverture de proximité complémentaire aux sondes fixes d’État.
          </p>
        </Card>

        <Card padding="sm" className="space-y-2">
          <div className="flex items-center justify-between">
            <StatusPill
              tone="neutral"
              icon={<Globe className="w-3.5 h-3.5" />}
              label="Pôle européen"
            />
            <HelpTooltip
              title="Échange transfrontalier EURDEP"
              position="bottom"
              align="end"
              content="EURDEP (European Radiological Data Exchange Platform), opérée par le Centre Commun de Recherche (JRC) de la Commission européenne."
            />
          </div>
          <p className="text-xs text-[var(--rf-app-text-secondary)] leading-relaxed">
            <strong>EURDEP (Commission européenne) :</strong> plateforme d’échange transfrontalier reliant les réseaux de surveillance nationaux européens.
          </p>
        </Card>
      </div>

      {loadError && (
        <StateNotice
          mode="error"
          title="Erreur de chargement"
          description={loadError}
          onRetry={loadData}
        />
      )}

      {loading && sources.length === 0 ? (
        <StateNotice
          mode="loading"
          title="Chargement du catalogue des sources..."
          description="Interrogation des métadonnées officielles et de l’état des connecteurs."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sources.map(source => {
            const health = healthList.find(h => h.code === source.code);
            const importedMeasurements = health?.imported_measurements_count ?? 0;
            const connState = health?.connection_state;
            const isLiveConnected = connState === 'CONNECTED' && importedMeasurements > 0;

            const connectionPill = isLiveConnected
              ? { tone: 'ok' as const, label: 'Connecté en direct' }
              : connState === 'CATALOG_ONLY' || connState === 'CATALOG_VERIFIED'
              ? { tone: 'info' as const, label: 'Répertoire seul (0 mesure directe)' }
              : connState === 'DEFERRED_PUBLICATION'
              ? { tone: 'warn' as const, label: 'Publication différée' }
              : connState === 'DEGRADED'
              ? { tone: 'warn' as const, label: 'Flux dégradé' }
              : connState === 'RESTRICTED_ACCESS'
              ? { tone: 'neutral' as const, label: 'Accès restreint' }
              : source.is_active
              ? { tone: 'neutral' as const, label: 'Non connecté en direct' }
              : { tone: 'neutral' as const, label: 'Désactivé' };

            return (
              <Card key={source.id} className="flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--rf-app-border)] pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-[var(--rf-app-text)]">
                          {source.name}
                        </h3>
                        <span className="text-xs font-mono text-[var(--rf-app-muted)]">
                          ({source.code})
                        </span>
                        <HelpTooltip
                          title={`Réseau ${source.name}`}
                          position="bottom"
                          align="start"
                          content={
                            source.code === 'TELERAY'
                              ? "Réseau national d'alerte de l'État (ASNR / IRSN) composé de balises gamma fixes à 1 m du sol."
                              : source.code === 'OPENRADIATION'
                              ? "Plateforme citoyenne mondiale de mesures géolocalisées sous licence libre ODbL."
                              : source.code === 'EURDEP'
                              ? "Plateforme européenne d'échange radiologique du Centre Commun de Recherche (JRC)."
                              : source.code === 'SAFECAST'
                              ? "Réseau mondial indépendant de surveillance citoyenne ouverte."
                              : `Réseau géré par ${source.organization || 'l’organisme partenaire'}.`
                          }
                        />
                      </div>
                      <p className="text-xs text-[var(--rf-app-text-secondary)] mt-0.5">
                        {source.organization}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusPill
                        tone={source.is_official ? 'ok' : 'info'}
                        icon={source.is_official ? <ShieldCheck className="w-3.5 h-3.5" /> : <Users className="w-3.5 h-3.5" />}
                        label={source.is_official ? 'Officiel' : 'Citoyen'}
                      />
                      <StatusPill tone={connectionPill.tone} label={connectionPill.label} />
                    </div>
                  </div>

                  {/* Level 1 summary fields */}
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] p-3">
                      <div className="text-[11px] text-[var(--rf-app-muted)]">Stations répertoriées</div>
                      <div className="font-bold tabular-data text-sm text-[var(--rf-app-text)] mt-0.5">
                        {health?.imported_stations_count ?? health?.total_stations ?? '—'}
                      </div>
                    </div>
                    <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] p-3">
                      <div className="text-[11px] text-[var(--rf-app-muted)]">Mesures importées</div>
                      <div className="font-bold tabular-data text-sm text-[var(--rf-app-text)] mt-0.5">
                        {importedMeasurements > 0
                          ? importedMeasurements.toLocaleString('fr-FR')
                          : '0'}
                      </div>
                    </div>
                  </div>

                  {/* Level 2 details inside disclosure */}
                  <ScientificDisclosure
                    title="Licence, attribution et dernier contrôle"
                    subtitle={source.license || 'Conditions de réutilisation et horodatage'}
                    badge="Niveau 2 · Métadonnées"
                  >
                    <div className="space-y-2.5 text-xs">
                      <div>
                        <span className="font-semibold text-[var(--rf-app-text)]">Licence : </span>
                        <span className="text-[var(--rf-app-text-secondary)]">
                          {source.license || 'Non spécifiée'}
                        </span>
                      </div>
                      {source.reuse_conditions && (
                        <p className="text-[var(--rf-app-text-secondary)] leading-relaxed">
                          {source.reuse_conditions}
                        </p>
                      )}
                      {source.attribution && (
                        <div className="rounded-lg border border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] p-2.5 text-[var(--rf-app-text-secondary)]">
                          <strong className="text-[var(--rf-app-text)]">Attribution requise : </strong>
                          {source.attribution}
                        </div>
                      )}
                      {health && (
                        <div className="pt-2 border-t border-[var(--rf-app-border)] flex flex-wrap justify-between gap-2 text-[var(--rf-app-muted)] tabular-data">
                          <span>Dernière synchro :</span>
                          <span className="font-medium text-[var(--rf-app-text)]">
                            {safeFormatDateTime(health.last_sync_at, 'Non synchronisée')}
                          </span>
                        </div>
                      )}
                    </div>
                  </ScientificDisclosure>
                </div>

                {source.api_url && (
                  <div className="pt-2 border-t border-[var(--rf-app-border)]">
                    <a
                      href={source.api_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174A68] dark:text-[#62B8E4] hover:underline"
                    >
                      <span>Accéder au portail officiel</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Level 2: OpenRadiation participatory focus */}
      <ScientificDisclosure
        title="Focus technique : dispositif participatif OpenRadiation"
        subtitle="Fonctionnement des mesures citoyennes en µSv/h, API REST et données ouvertes ODbL"
        badge={openRadiationLive ? 'Flux actif' : 'Documentation source'}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[var(--rf-app-text-secondary)] max-w-2xl leading-relaxed">
              Initié par l’IRSN, Sorbonne Université, l’ANCCLI et les FabLabs, OpenRadiation publie des mesures citoyennes géolocalisées en microsieverts par heure (µSv/h), normalisées en nanosieverts par heure (nSv/h) dans Radiation France.
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href="https://openradiation.org"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] text-white dark:text-[#0D1824] text-xs font-semibold transition"
              >
                <span>Portail OpenRadiation</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://openradiation.org/fr/data"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-[var(--rf-app-text)] text-xs font-semibold hover:bg-[var(--rf-app-surface-2)] transition"
              >
                <span>Exports quotidiens (ODbL)</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] p-3.5 space-y-1">
              <div className="font-bold text-[var(--rf-app-text)]">1. Valeurs brutes & normalisées</div>
              <p className="text-[var(--rf-app-text-secondary)]">
                Débit de dose natif en µSv/h converti en nSv/h, avec horodatage exact et coordonnées GPS.
              </p>
            </div>
            <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] p-3.5 space-y-1">
              <div className="font-bold text-[var(--rf-app-text)]">2. Contexte capteur</div>
              <p className="text-[var(--rf-app-text-secondary)]">
                Identifiant unique de rapport, modèle d’appareil (R-Kit, bGeigie), environnement (extérieur, intérieur, vol) et indicateur d’atypicité.
              </p>
            </div>
            <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] p-3.5 space-y-1">
              <div className="font-bold text-[var(--rf-app-text)]">3. Licence ouverte</div>
              <p className="text-[var(--rf-app-text-secondary)]">
                Réutilisation sous licence ODbL (Open Database License) avec traçabilité de l’identifiant source.
              </p>
            </div>
          </div>
        </div>
      </ScientificDisclosure>

      <SyncAdminModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        onSyncComplete={loadData}
      />
    </div>
  );
};
