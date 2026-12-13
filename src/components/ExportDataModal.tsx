import React, { useState } from 'react';
import { Download, FileText, FileSpreadsheet, X, CheckCircle2, ShieldCheck } from 'lucide-react';
import type { Station, Measurement } from '../types/radiation';
import { safeFormatDateTime } from '../utils/dateUtils';

interface ExportDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  station: Station;
  measurements: Measurement[];
}

export const ExportDataModal: React.FC<ExportDataModalProps> = ({
  isOpen,
  onClose,
  station,
  measurements,
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState<'24h' | '7d' | '30d' | 'all'>('7d');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportedFormat, setExportedFormat] = useState<string | null>(null);

  if (!isOpen) return null;

  const now = Date.now();
  const filteredMeasurements = measurements.filter(m => {
    if (selectedPeriod === 'all') return true;
    const rawTs = m.measured_at || m.data_timestamp || (m as Measurement & { created_at?: string }).created_at;
    if (!rawTs) return true;
    const mDate = new Date(rawTs).getTime();
    if (isNaN(mDate)) return true;
    const diffHours = (now - mDate) / (1000 * 60 * 60);
    if (selectedPeriod === '24h') return diffHours <= 24;
    if (selectedPeriod === '7d') return diffHours <= 168;
    if (selectedPeriod === '30d') return diffHours <= 720;
    return true;
  });

  const generateCSV = () => {
    setIsExporting(true);
    setExportedFormat('CSV');

    const headers = [
      'station_id',
      'station_code',
      'station_name',
      'commune',
      'departement',
      'latitude',
      'longitude',
      'source_code',
      'source_name',
      'license',
      'attribution',
      'measurement_type',
      'measured_at_iso',
      'measured_at_local',
      'fetched_at_iso',
      'fetched_at_local',
      'raw_value',
      'raw_unit',
      'normalized_value_nsvh',
      'normalized_unit',
      'data_nature',
      'quality_status',
      'validation_status',
    ];

    const rows = filteredMeasurements.map(m => {
      const measuredIso = m.measured_at || m.data_timestamp || '';
      const measuredLocal = measuredIso ? safeFormatDateTime(measuredIso) : '';
      const fetchedIso = m.server_timestamp || m.received_at || '';
      const fetchedLocal = fetchedIso ? safeFormatDateTime(fetchedIso) : '';
      const rawVal = m.raw_value ?? m.value;
      const rawUn = m.raw_unit ?? m.unit ?? station.unit ?? 'nSv/h';
      const normVal = m.value;
      const normUn = m.unit ?? 'nSv/h';
      const dataNat = m.data_nature || station.data_nature || (station.is_simulated ? 'DEMO' : 'LIVE');

      return [
        station.id,
        `"${station.external_id || station.id}"`,
        `"${(station.name || '').replace(/"/g, '""')}"`,
        `"${(station.commune || '').replace(/"/g, '""')}"`,
        `"${station.department_code || ''}"`,
        station.latitude,
        station.longitude,
        `"${station.source_code || ''}"`,
        `"${(station.source_name || station.source_code || '').replace(/"/g, '""')}"`,
        `"${(station.source_code === 'TELERAY' ? 'Licence Ouverte v2.0 (Etalab)' : station.source_code === 'OPENRADIATION' ? 'ODbL v1.0' : station.source_code === 'SAFECAST' ? 'CC0 1.0 Universal' : 'Open Data').replace(/"/g, '""')}"`,
        `"${(station.source_code === 'TELERAY' ? 'Source : ASNR - Réseau Téléray' : 'Données ouvertes issues du réseau de surveillance').replace(/"/g, '""')}"`,
        `"${station.measurement_type || 'AMBIENT_GAMMA_DOSE_RATE'}"`,
        `"${measuredIso}"`,
        `"${measuredLocal}"`,
        `"${fetchedIso}"`,
        `"${fetchedLocal}"`,
        rawVal,
        `"${rawUn}"`,
        normVal,
        `"${normUn}"`,
        `"${dataNat}"`,
        `"${m.quality_status || 'VALID'}"`,
        `"${m.validation_status || 'AUTO_VALIDATED'}"`,
      ].join(',');
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeName = (station.name || 'station').toLowerCase().replace(/[^a-z0-9]/gi, '_');
    link.href = url;
    link.download = `radiation_fr_${safeName}_${selectedPeriod}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setTimeout(() => {
      setIsExporting(false);
    }, 800);
  };

  const generateJSON = () => {
    setIsExporting(true);
    setExportedFormat('JSON');

    const exportPayload = {
      metadata: {
        export_title: "Radiation France — Export d'historique métrologique",
        exported_at: new Date().toISOString(),
        exported_at_local: safeFormatDateTime(new Date().toISOString()),
        selected_period: selectedPeriod,
        records_count: filteredMeasurements.length,
        generator: 'Radiation France PWA (https://github.com/pnoualhier/Radiator)',
        data_integrity: "Conforme aux spécifications métrologiques d'Open Data et de traçabilité",
      },
      station: {
        id: station.id,
        external_id: station.external_id,
        name: station.name,
        commune: station.commune,
        department_code: station.department_code,
        region_code: station.region_code,
        latitude: station.latitude,
        longitude: station.longitude,
        altitude_m: station.altitude,
        station_type: station.station_type,
        is_official: station.is_official,
        source_code: station.source_code,
        source_name: station.source_name,
        license:
          station.source_code === 'TELERAY'
            ? 'Licence Ouverte v2.0 (Etalab)'
            : station.source_code === 'OPENRADIATION'
            ? 'ODbL v1.0'
            : 'CC0 1.0 Universal',
        attribution:
          station.source_code === 'TELERAY'
            ? 'Source : ASNR - Réseau Téléray'
            : 'Données ouvertes du réseau métrologique',
        measurement_type: station.measurement_type || 'AMBIENT_GAMMA_DOSE_RATE',
        nominal_unit: station.unit || 'nSv/h',
      },
      measurements: filteredMeasurements.map(m => ({
        id: m.id,
        measured_at_utc: m.measured_at || m.data_timestamp,
        measured_at_local: safeFormatDateTime(m.measured_at || m.data_timestamp),
        fetched_at_utc: m.server_timestamp || m.received_at,
        fetched_at_local: safeFormatDateTime(m.server_timestamp || m.received_at),
        raw_value: m.raw_value ?? m.value,
        raw_unit: m.raw_unit ?? m.unit ?? station.unit ?? 'nSv/h',
        normalized_value_nsvh: m.value,
        normalized_unit: m.unit ?? 'nSv/h',
        data_nature: m.data_nature || station.data_nature || (station.is_simulated ? 'DEMO' : 'LIVE'),
        quality_status: m.quality_status || 'VALID',
        validation_status: m.validation_status || 'AUTO_VALIDATED',
      })),
    };

    const jsonString = JSON.stringify(exportPayload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeName = (station.name || 'station').toLowerCase().replace(/[^a-z0-9]/gi, '_');
    link.href = url;
    link.download = `radiation_fr_${safeName}_${selectedPeriod}_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setTimeout(() => {
      setIsExporting(false);
    }, 800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[var(--rf-app-border-strong)] bg-[var(--rf-app-surface)] p-5 sm:p-6 shadow-2xl space-y-5 text-[var(--rf-app-text)] text-xs" data-demo-id="export-modale">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--rf-app-border)] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--rf-status-info-bg)] border border-[var(--rf-status-info-border)] flex items-center justify-center text-[var(--rf-status-info-text)]">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 id="export-modal-title" className="text-base font-bold text-[var(--rf-app-text)]">
                Exportation de l'historique
              </h2>
              <p className="text-xs text-[var(--rf-app-muted)]">
                {station.name} {station.commune || station.department_code ? `(${station.commune || station.department_code})` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            data-demo-id="export-fermer"
            className="rounded-xl p-2 text-[var(--rf-app-muted)] hover:text-[var(--rf-app-text)] hover:bg-[var(--rf-app-surface-2)] transition cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Period Selector */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-[var(--rf-app-text-secondary)] block">
            1. Sélectionner la période
          </span>
          <div className="grid grid-cols-4 gap-2">
            {[
              { id: '24h', label: '24 heures' },
              { id: '7d', label: '7 jours' },
              { id: '30d', label: '30 jours' },
              { id: 'all', label: 'Tout' },
            ].map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPeriod(p.id as '24h' | '7d' | '30d' | 'all')}
                className={`py-2 px-3 rounded-xl border text-center transition font-semibold cursor-pointer ${
                  selectedPeriod === p.id
                    ? 'bg-[#174A68] text-white border-[#174A68] dark:bg-[#4BA3D0] dark:text-[#0D1824] dark:border-[#4BA3D0]'
                    : 'bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-surface)] border-[var(--rf-app-border)] text-[var(--rf-app-text-secondary)]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="text-xs text-[var(--rf-app-muted)] flex items-center justify-between pt-1">
            <span>Enregistrements inclus dans l'export</span>
            <span className="text-[var(--rf-app-text)] font-bold tabular-data">
              {filteredMeasurements.length} mesures
            </span>
          </div>
        </div>

        {/* Metadata Preview */}
        <div className="rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] p-3.5 space-y-2 text-xs">
          <div className="text-[var(--rf-app-text)] font-semibold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#16A6A0]" />
            <span>Métadonnées de provenance intégrées</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[var(--rf-app-text-secondary)]">
            <div>
              Source : <span className="text-[var(--rf-app-text)] font-semibold">{station.source_code || 'Non précisée'}</span>
            </div>
            <div>
              Grandeur : <span className="text-[var(--rf-app-text)] font-semibold">{station.measurement_type || 'Débit gamma'}</span>
            </div>
            <div>
              Unités : <span className="text-[var(--rf-app-text)] font-semibold">Originale et normalisée</span>
            </div>
            <div>
              Horodatages : <span className="text-[var(--rf-app-text)] font-semibold">Mesure + récupération</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5 pt-2 border-t border-[var(--rf-app-border)]">
          <span className="text-xs font-semibold text-[var(--rf-app-text-secondary)] block">
            2. Choisir le format de téléchargement
          </span>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={generateCSV}
              disabled={isExporting || filteredMeasurements.length === 0}
              className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] text-white dark:text-[#0D1824] font-semibold transition disabled:opacity-50 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Télécharger CSV</span>
            </button>

            <button
              type="button"
              onClick={generateJSON}
              disabled={isExporting || filteredMeasurements.length === 0}
              className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-[var(--rf-app-text)] font-semibold transition disabled:opacity-50 cursor-pointer"
            >
              <FileText className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
              <span>Télécharger JSON</span>
            </button>
          </div>

          {exportedFormat && (
            <div className="flex items-center justify-center gap-1.5 text-xs text-[var(--rf-status-ok-text)] pt-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>Fichier {exportedFormat} généré et téléchargé.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
