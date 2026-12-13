import React, { useEffect, useState } from 'react';
import type { StationDetail, Measurement, StationStatistics } from '../types/radiation';
import { ApiService } from '../services/api';
import { RadiationChart } from '../components/RadiationChart';
import { Last24hRadiationChart } from '../components/Last24hRadiationChart';
import { RadiationGauge } from '../components/RadiationGauge';
import { DataNatureBadge } from '../components/DataNatureBadge';
import { QualityBadge } from '../components/QualityBadge';
import { WhyThisValuePanel } from '../components/WhyThisValuePanel';
import { TransparentMeasurementSheet } from '../components/TransparentMeasurementSheet';
import { ExportDataModal } from '../components/ExportDataModal';
import { HelpTooltip } from '../components/HelpTooltip';
import {
  Card,
  PageHeader,
  ScientificDisclosure,
  StateNotice,
  StatusPill,
} from '../components/ui/primitives';
import { evaluateMeasurementQuality } from '../utils/quality';
import { safeFormatTime, safeFormatDateTime, safeFormatNumber } from '../utils/dateUtils';
import {
  ArrowLeft,
  MapPin,
  Radio,
  ShieldCheck,
  Users,
  Activity,
  Compass,
  Layers,
  ExternalLink,
  GitCompare,
  Star,
  Download,
  Droplets,
  Wind,
  Globe,
} from 'lucide-react';

interface StationDetailPageProps {
  stationId: number;
  onBack: () => void;
  onCompare?: (stationId: number) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (stationId: number) => void;
  onNavigateToMethodology?: () => void;
}

export const StationDetailPage: React.FC<StationDetailPageProps> = ({
  stationId,
  onBack,
  onCompare,
  isFavorite = false,
  onToggleFavorite,
  onNavigateToMethodology,
}) => {
  const [station, setStation] = useState<StationDetail | null>(null);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [statistics, setStatistics] = useState<StationStatistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [periodHours, setPeriodHours] = useState(168);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      setLoading(true);
      try {
        const [stationRes, historyRes, statsRes] = await Promise.all([
          ApiService.getStation(stationId),
          ApiService.getStationHistory(stationId, periodHours),
          ApiService.getStationStatistics(stationId, periodHours),
        ]);

        if (isMounted) {
          setStation(stationRes.data);
          setMeasurements(historyRes.data);
          setStatistics(statsRes.data);
        }
      } catch (err) {
        console.error('Failed to load station details:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, [stationId, periodHours]);

  const handlePeriodChange = async (hours: number) => {
    setPeriodHours(hours);
    try {
      const [historyRes, statsRes] = await Promise.all([
        ApiService.getStationHistory(stationId, hours),
        ApiService.getStationStatistics(stationId, hours),
      ]);
      setMeasurements(historyRes.data);
      setStatistics(statsRes.data);
    } catch (err) {
      console.error('Error changing period:', err);
    }
  };

  if (loading && !station) {
    return (
      <StateNotice
        mode="loading"
        title="Chargement de la fiche station"
        description="Récupération des dernières valeurs, métadonnées et séries historiques..."
      />
    );
  }

  if (!station) {
    return (
      <StateNotice
        mode="empty"
        title="Station introuvable"
        description="Cette station n’est pas disponible dans les données actives ou le cache local."
        action={
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] text-white dark:text-[#0D1824] px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour aux stations</span>
          </button>
        }
      />
    );
  }

  const latest = station.latest_measurement;
  const val = latest?.value ?? 0;
  const hasLatestValue = latest?.value !== undefined && latest?.value !== null;

  const latestNature =
    latest?.is_simulated || station.is_simulated
      ? 'DEMO'
      : latest?.data_nature || station.data_nature || 'LIVE';
  void evaluateMeasurementQuality(
    latest?.measured_at,
    latest?.quality_status,
    station.source_code,
    station.measurement_type,
    latestNature
  );

  const renderSourcePill = () => {
    if (station.source_code === 'OPERA_AIR') {
      return <StatusPill tone="info" icon={<Wind className="w-3.5 h-3.5" />} label="OPERA-Air (ASNR / IRSN)" />;
    }
    if (station.source_code === 'HYDROTELERAY') {
      return <StatusPill tone="info" icon={<Droplets className="w-3.5 h-3.5" />} label="HydroTéléray (ASNR / IRSN)" />;
    }
    if (station.source_code === 'TELERAY') {
      return <StatusPill tone="ok" icon={<ShieldCheck className="w-3.5 h-3.5" />} label="Téléray (ASNR / IRSN)" />;
    }
    if (station.source_code === 'OPENRADIATION') {
      return <StatusPill tone="info" icon={<Users className="w-3.5 h-3.5" />} label="OpenRadiation (Citoyen)" />;
    }
    return (
      <StatusPill
        tone="neutral"
        icon={<Globe className="w-3.5 h-3.5" />}
        label={station.source_name || station.source_code || 'Réseau'}
      />
    );
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Back button */}
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174A68] dark:text-[#62B8E4] hover:underline transition cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Retour aux stations</span>
      </button>

      {/* Level 1 Header */}
      <PageHeader
        eyebrow="Fiche de surveillance station"
        icon={<Radio className="w-4 h-4" />}
        title={station.name}
        subtitle={`Localisation : ${station.commune || 'Non précisée'}${
          station.department_code ? ` (${station.department_code})` : ''
        } • Coordonnées : ${station.latitude.toFixed(4)}° N, ${station.longitude.toFixed(4)}° E${
          station.altitude ? ` • Altitude ${station.altitude} m` : ''
        }`}
        meta={
          <>
            {renderSourcePill()}
            <DataNatureBadge
              dataNature={latestNature}
              isSimulated={latest?.is_simulated ?? station.is_simulated}
              validationStatus={station.validation_status}
            />
            <span className="text-xs text-[var(--rf-app-muted)] tabular-data">
              ID : {station.external_id || station.id}
            </span>
          </>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {onToggleFavorite && (
              <button
                type="button"
                onClick={() => onToggleFavorite(station.id)}
                data-demo-id="fiche-favori"
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                  isFavorite
                    ? 'bg-amber-500/15 border-amber-500/50 text-amber-700 dark:text-amber-300'
                    : 'bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-surface)] border-[var(--rf-app-border)] text-[var(--rf-app-text)]'
                }`}
              >
                <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-500 text-amber-500' : ''}`} />
                <span>{isFavorite ? 'Favori' : 'Ajouter aux favoris'}</span>
              </button>
            )}

            {onCompare && (
              <button
                type="button"
                onClick={() => onCompare(station.id)}
                data-demo-id="fiche-comparer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] px-3.5 py-2 text-xs font-semibold text-[var(--rf-app-text)] transition cursor-pointer"
              >
                <GitCompare className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
                <span>Comparer</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsExportModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] text-white dark:text-[#0D1824] px-3.5 py-2 text-xs font-semibold transition cursor-pointer"
              title="Exporter l'historique complet en CSV ou JSON"
              data-demo-id="fiche-export"
            >
              <Download className="w-4 h-4" />
              <span>Exporter CSV / JSON</span>
            </button>
          </div>
        }
      />

      {/* Level 1: Gauge + Transparent Measurement Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <RadiationGauge
            value={val}
            unit={latest?.unit || station.unit || 'nSv/h'}
            isOfficial={station.is_official}
            dataNature={latest?.data_nature || station.data_nature}
            isSimulated={latest?.is_simulated ?? station.is_simulated}
            measuredAt={latest?.measured_at}
            qualityStatus={latest?.quality_status}
            sourceCode={station.source_code}
            measurementType={station.measurement_type}
          />
        </div>

        <TransparentMeasurementSheet
          station={station}
          measurement={latest}
          onNavigateToMethodology={onNavigateToMethodology}
        />
      </div>

      {/* Level 1 Pedagogical Context: Why this value? */}
      <WhyThisValuePanel
        station={station}
        currentValue={val}
        onNavigateToMethodology={onNavigateToMethodology}
      />

      {/* Time-Series Evolution Charts */}
      <Last24hRadiationChart
        measurements={measurements}
        unit={latest?.unit || station.unit || 'nSv/h'}
        sourceCode={station.source_code}
        measurementType={station.measurement_type}
      />

      <RadiationChart
        measurements={measurements}
        statistics={statistics}
        unit={latest?.unit || station.unit || 'nSv/h'}
        onPeriodChange={handlePeriodChange}
      />

      {/* Level 2: Network Context & Isotopic Details */}
      {station.source_code === 'OPENRADIATION' && (
        <ScientificDisclosure
          title="Détails OpenRadiation (sciences participatives)"
          subtitle="Valeur brute en µSv/h, milieu d’acquisition et lien vers la fiche publique"
          defaultOpen
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[var(--rf-app-text-secondary)] max-w-2xl">
                Projet collaboratif copiloté par l’IRSN, Sorbonne Université, l’ANCCLI et les FabLabs.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {station.openradiation_meta?.public_url && (
                  <a
                    href={station.openradiation_meta.public_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#174A68] text-white text-xs font-semibold"
                  >
                    <span>Fiche OpenRadiation</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <a
                  href="https://openradiation.org/fr/data"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] text-[var(--rf-app-text)] text-xs font-semibold"
                >
                  <span>Open Data ODbL</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <Card padding="sm">
                <span className="text-[11px] text-[var(--rf-app-muted)] block">Débit brut relevé</span>
                <span className="text-sm font-bold tabular-data text-[var(--rf-app-text)]">
                  {station.openradiation_meta?.raw_usvh
                    ? `${station.openradiation_meta.raw_usvh.toFixed(4)} µSv/h`
                    : latest?.raw_value !== undefined
                    ? `${Number(latest.raw_value).toFixed(4)} µSv/h`
                    : hasLatestValue
                    ? `${(val / 1000).toFixed(4)} µSv/h`
                    : '—'}
                </span>
              </Card>
              <Card padding="sm">
                <span className="text-[11px] text-[var(--rf-app-muted)] block">Équivalent normalisé</span>
                <span className="text-sm font-bold tabular-data text-[var(--rf-app-text)]">
                  {hasLatestValue ? `${val.toFixed(1)} nSv/h` : '—'}
                </span>
              </Card>
              <Card padding="sm">
                <span className="text-[11px] text-[var(--rf-app-muted)] block">Milieu</span>
                <span className="text-sm font-bold text-[var(--rf-app-text)]">
                  {station.openradiation_meta?.qualification === 'groundlevel'
                    ? 'Extérieur au sol'
                    : station.openradiation_meta?.qualification === 'indoor'
                    ? 'Intérieur'
                    : station.openradiation_meta?.qualification || 'Ambiance'}
                </span>
              </Card>
              <Card padding="sm">
                <span className="text-[11px] text-[var(--rf-app-muted)] block">Qualification</span>
                <span className="text-sm font-bold text-[var(--rf-app-text)]">
                  {station.openradiation_meta?.atypical ? 'Atypique signalée' : 'Standard'}
                </span>
              </Card>
            </div>
          </div>
        </ScientificDisclosure>
      )}

      {station.source_code === 'OPERA_AIR' && (
        <ScientificDisclosure
          title="Méthode et contexte isotopique — OPERA-Air"
          subtitle="Aspiration grand débit (700 m³/h), spectrométrie HPGe et ordres de grandeur documentés"
          defaultOpen
        >
          <div className="space-y-4">
            <p className="text-xs text-[var(--rf-app-text-secondary)]">
              Mesure principale relevée pour cette station :{' '}
              <strong className="tabular-data text-[var(--rf-app-text)]">
                {hasLatestValue ? `${val < 1 ? val.toFixed(2) : val.toFixed(1)} µBq/m³` : 'Non disponible'}
              </strong>{' '}
              ({hasLatestValue ? `${(val * 1e-6).toExponential(2)} Bq/m³` : '—'}). Les autres fiches ci-dessous indiquent les ordres de grandeur naturels documentés par l’IRSN pour mise en perspective.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <Card padding="sm" className="space-y-1">
                <div className="font-bold text-[var(--rf-app-text)]">Césium-137 (mesure station)</div>
                <div className="text-lg font-bold tabular-data text-[#174A68] dark:text-[#62B8E4]">
                  {hasLatestValue ? `${val < 1 ? val.toFixed(2) : val.toFixed(1)} µBq/m³` : '—'}
                </div>
                <div className="text-[11px] text-[var(--rf-app-muted)]">Traces rémanentes historiques</div>
              </Card>
              <Card padding="sm" className="space-y-1">
                <div className="font-bold text-[var(--rf-app-text)]">Béryllium-7 (référence)</div>
                <div className="text-lg font-bold tabular-data text-[var(--rf-app-text)]">~3 500 µBq/m³</div>
                <div className="text-[11px] text-[var(--rf-app-muted)]">Ordre de grandeur cosmogénique naturel</div>
              </Card>
              <Card padding="sm" className="space-y-1">
                <div className="font-bold text-[var(--rf-app-text)]">Plomb-210 (référence)</div>
                <div className="text-lg font-bold tabular-data text-[var(--rf-app-text)]">~450 µBq/m³</div>
                <div className="text-[11px] text-[var(--rf-app-muted)]">Ordre de grandeur descendant du radon</div>
              </Card>
              <Card padding="sm" className="space-y-1">
                <div className="font-bold text-[var(--rf-app-text)]">Iode-131 (seuil laboratoire)</div>
                <div className="text-lg font-bold tabular-data text-[var(--rf-app-text)]">LD ~0,15 µBq/m³</div>
                <div className="text-[11px] text-[var(--rf-app-muted)]">Demi-vie 8 jours</div>
              </Card>
            </div>
          </div>
        </ScientificDisclosure>
      )}

      {station.source_code === 'HYDROTELERAY' && (
        <ScientificDisclosure
          title="Paramètres fluviaux et seuils réglementaires — HydroTéléray"
          subtitle="Activité volumique en tritium (Bq/L) comparée aux valeurs de référence"
          defaultOpen
        >
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Card padding="sm" className="space-y-1">
                <span className="text-[var(--rf-app-muted)]">Activité tritium relevée</span>
                <div className="text-xl font-bold tabular-data text-[var(--rf-app-text)]">
                  {hasLatestValue ? `${val.toFixed(1)} Bq/L` : 'Non disponible'}
                </div>
                <span className="text-[11px] text-[var(--rf-app-muted)]">
                  {station.hydroteleray_meta?.river_basin || 'Bassin fluvial'}
                </span>
              </Card>
              <Card padding="sm" className="space-y-1">
                <span className="text-[var(--rf-app-muted)]">Référence qualité UE</span>
                <div className="text-xl font-bold tabular-data text-[var(--rf-app-text)]">100 Bq/L</div>
                <span className="text-[11px] text-[var(--rf-app-muted)]">Directive 2013/51/Euratom</span>
              </Card>
              <Card padding="sm" className="space-y-1">
                <span className="text-[var(--rf-app-muted)]">Valeur guide OMS</span>
                <div className="text-xl font-bold tabular-data text-[var(--rf-app-text)]">10 000 Bq/L</div>
                <span className="text-[11px] text-[var(--rf-app-muted)]">Eau de boisson</span>
              </Card>
            </div>
            {station.hydroteleray_meta?.associated_facilities &&
              station.hydroteleray_meta.associated_facilities.length > 0 && (
                <p className="text-[var(--rf-app-text-secondary)]">
                  <strong>Installations en amont :</strong>{' '}
                  {station.hydroteleray_meta.associated_facilities.join(', ')}
                </p>
              )}
          </div>
        </ScientificDisclosure>
      )}

      {/* Level 2: Historical Measurements Log Table */}
      <ScientificDisclosure
        title="Journal détaillé des relevés et horodatages"
        subtitle="Dernières mesures enregistrées avec date capteur, date de récupération serveur, nature et qualité"
        defaultOpen={false}
      >
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-[var(--rf-app-text-secondary)]">
              <Activity className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
              <span>{measurements.length} mesure(s) chargée(s) sur la période</span>
              <HelpTooltip
                title="Traçabilité des relevés"
                position="top"
                align="start"
                content="Documente l'heure physique de mesure, l'heure de réception serveur, la valeur normalisée et son statut (LIVE, CACHED, DEMO ou UNAVAILABLE)."
              />
            </div>

            <button
              type="button"
              onClick={() => setIsExportModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--rf-app-surface)] hover:bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-xs font-semibold text-[#174A68] dark:text-[#62B8E4] self-start sm:self-auto transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exporter CSV / JSON</span>
            </button>
          </div>

          {measurements.length === 0 ? (
            <p className="text-xs text-[var(--rf-app-muted)] py-4 text-center">
              Aucun relevé historique disponible pour cette période.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--rf-app-border)] text-[var(--rf-app-muted)] text-[11px]">
                    <th className="pb-2.5 pr-3">Heure mesure</th>
                    <th className="pb-2.5 pr-3">Récupération</th>
                    <th className="pb-2.5 pr-3">Valeur</th>
                    <th className="pb-2.5 pr-3">
                      {station.measurement_type === 'ATMOSPHERIC_AEROSOLS'
                        ? 'Nucléide'
                        : station.measurement_type === 'WATER_RADIOACTIVITY'
                        ? 'Vecteur'
                        : 'Équivalent µSv/h'}
                    </th>
                    <th className="pb-2.5 pr-3">Nature</th>
                    <th className="pb-2.5">Qualité</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--rf-app-border)]">
                  {measurements
                    .slice(-15)
                    .reverse()
                    .map(m => {
                      const rowNature =
                        m.is_simulated || station.is_simulated
                          ? 'DEMO'
                          : m.data_nature || station.data_nature || 'LIVE';
                      return (
                        <tr key={m.id} className="hover:bg-[var(--rf-app-surface)]/70">
                          <td className="py-2.5 pr-3 tabular-data text-[var(--rf-app-text)]">
                            {safeFormatDateTime(m.measured_at || m.data_timestamp)}
                          </td>
                          <td className="py-2.5 pr-3 tabular-data text-[var(--rf-app-muted)]">
                            {safeFormatTime(
                              m.server_timestamp || m.received_at,
                              undefined,
                              'Non précisée'
                            )}
                          </td>
                          <td className="py-2.5 pr-3 font-bold tabular-data text-[var(--rf-app-text)]">
                            {safeFormatNumber(m.value, m.value < 1 ? 2 : 1)}{' '}
                            <span className="font-normal text-[var(--rf-app-muted)]">
                              {m.unit || station.unit || 'nSv/h'}
                            </span>
                          </td>
                          <td className="py-2.5 pr-3 tabular-data text-[var(--rf-app-text-secondary)]">
                            {station.measurement_type === 'ATMOSPHERIC_AEROSOLS'
                              ? station.radionuclide_focus || 'Aérosols'
                              : station.measurement_type === 'WATER_RADIOACTIVITY'
                              ? station.radionuclide_focus || 'Eau fluviale'
                              : `${(m.value / 1000).toFixed(3)} µSv/h`}
                          </td>
                          <td className="py-2.5 pr-3">
                            <DataNatureBadge
                              dataNature={rowNature}
                              isSimulated={m.is_simulated ?? station.is_simulated}
                              validationStatus={m.validation_status || station.validation_status}
                            />
                          </td>
                          <td className="py-2.5">
                            <QualityBadge
                              measuredAt={m.measured_at || m.data_timestamp}
                              qualityStatus={m.quality_status}
                              sourceCode={station.source_code}
                              measurementType={station.measurement_type}
                              dataNature={rowNature}
                              variant="compact"
                            />
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </ScientificDisclosure>

      <ExportDataModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        station={station}
        measurements={measurements}
      />
    </div>
  );
};
