import React from 'react';
import type { ObservationMode } from '../types/radiation';
import { Radio, Wind, Droplets, Users, Layers } from 'lucide-react';
import { Card } from './ui/primitives';

interface MultiEnvironmentTreeProps {
  selectedMode: ObservationMode;
  onSelectMode: (mode: ObservationMode) => void;
  counts?: {
    all: number;
    ambient: number;
    aerosols: number;
    water: number;
    citizen: number;
  };
  compact?: boolean;
}

export const MultiEnvironmentTree: React.FC<MultiEnvironmentTreeProps> = ({
  selectedMode,
  onSelectMode,
  counts,
}) => {
  return (
    <Card padding="lg" className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[var(--rf-app-border)] pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#174A68] dark:text-[#62B8E4]">
            <Layers className="w-4 h-4" />
            <span>Milieux surveillés</span>
          </div>
          <h3 className="text-lg font-bold text-[var(--rf-app-text)] mt-1">
            Air ambiant, eaux de surface et capteurs citoyens
          </h3>
          <p className="text-xs sm:text-sm text-[var(--rf-app-text-secondary)] mt-0.5 max-w-2xl">
            Chaque milieu emploie des instruments et des unités adaptés. Sélectionnez un réseau pour filtrer la carte ou la liste.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectMode('ALL')}
          className={`shrink-0 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
            selectedMode === 'ALL'
              ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824]'
              : 'bg-[var(--rf-app-surface-2)] text-[var(--rf-app-text)] border border-[var(--rf-app-border)] hover:bg-[var(--rf-app-border)]/40'
          }`}
        >
          <span>Tous les milieux {counts?.all !== undefined ? `(${counts.all})` : ''}</span>
        </button>
      </div>

      {/* 3 Clean Environment Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 1. AIR */}
        <div className="rounded-2xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/50 p-4 flex flex-col justify-between space-y-3">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--rf-app-border)] pb-2.5">
              <div className="flex items-center gap-2 font-bold text-sm text-[var(--rf-app-text)]">
                <Wind className="w-4 h-4 text-[#16A6A0]" />
                <span>Air & atmosphère</span>
              </div>
              <span className="text-xs text-[var(--rf-app-muted)]">2 réseaux</span>
            </div>

            <button
              type="button"
              onClick={() => onSelectMode('AMBIENT_GAMMA')}
              className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                selectedMode === 'AMBIENT_GAMMA'
                  ? 'border-[#174A68] bg-[#174A68]/10 dark:border-[#4BA3D0] dark:bg-[#4BA3D0]/15'
                  : 'border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] hover:bg-[var(--rf-app-surface-2)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-bold text-xs text-[var(--rf-app-text)]">
                  <Radio className="w-3.5 h-3.5 text-[#174A68] dark:text-[#62B8E4]" />
                  Téléray (ASNR)
                </span>
                <span className="text-[11px] font-semibold text-[var(--rf-app-muted)] tabular-data">
                  nSv/h
                </span>
              </div>
              <p className="text-xs text-[var(--rf-app-text-secondary)] mt-1">
                Débit de dose gamma ambiant en extérieur.
              </p>
              {counts?.ambient !== undefined && (
                <div className="text-[11px] text-[var(--rf-app-muted)] mt-1.5 tabular-data">
                  {counts.ambient} station{counts.ambient > 1 ? 's' : ''}
                </div>
              )}
            </button>

            <button
              type="button"
              onClick={() => onSelectMode('ATMOSPHERIC_AEROSOLS')}
              className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                selectedMode === 'ATMOSPHERIC_AEROSOLS'
                  ? 'border-[#174A68] bg-[#174A68]/10 dark:border-[#4BA3D0] dark:bg-[#4BA3D0]/15'
                  : 'border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] hover:bg-[var(--rf-app-surface-2)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-bold text-xs text-[var(--rf-app-text)]">
                  <Wind className="w-3.5 h-3.5 text-[#16A6A0]" />
                  OPERA-Air (ASNR)
                </span>
                <span className="text-[11px] font-semibold text-[var(--rf-app-muted)] tabular-data">
                  µBq/m³
                </span>
              </div>
              <p className="text-xs text-[var(--rf-app-text-secondary)] mt-1">
                Aérosols sur filtres et analyse par spectrométrie.
              </p>
              {counts?.aerosols !== undefined && (
                <div className="text-[11px] text-[var(--rf-app-muted)] mt-1.5 tabular-data">
                  {counts.aerosols} station{counts.aerosols > 1 ? 's' : ''}
                </div>
              )}
            </button>
          </div>
        </div>

        {/* 2. EAU */}
        <div className="rounded-2xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/50 p-4 flex flex-col justify-between space-y-3">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--rf-app-border)] pb-2.5">
              <div className="flex items-center gap-2 font-bold text-sm text-[var(--rf-app-text)]">
                <Droplets className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
                <span>Eaux de surface</span>
              </div>
              <span className="text-xs text-[var(--rf-app-muted)]">Fleuves</span>
            </div>

            <button
              type="button"
              onClick={() => onSelectMode('WATER_RADIOACTIVITY')}
              className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                selectedMode === 'WATER_RADIOACTIVITY'
                  ? 'border-[#174A68] bg-[#174A68]/10 dark:border-[#4BA3D0] dark:bg-[#4BA3D0]/15'
                  : 'border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] hover:bg-[var(--rf-app-surface-2)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-bold text-xs text-[var(--rf-app-text)]">
                  <Droplets className="w-3.5 h-3.5 text-[#287CA5] dark:text-[#62B8E4]" />
                  HydroTéléray
                </span>
                <span className="text-[11px] font-semibold text-[var(--rf-app-muted)] tabular-data">
                  Bq/L
                </span>
              </div>
              <p className="text-xs text-[var(--rf-app-text-secondary)] mt-1">
                Suivi des principaux cours d’eau en aval des sites nucléaires (tritium ³H).
              </p>
              {counts?.water !== undefined && (
                <div className="text-[11px] text-[var(--rf-app-muted)] mt-1.5 tabular-data">
                  {counts.water} station{counts.water > 1 ? 's' : ''}
                </div>
              )}
            </button>
          </div>
        </div>

        {/* 3. CITOYEN */}
        <div className="rounded-2xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/50 p-4 flex flex-col justify-between space-y-3">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--rf-app-border)] pb-2.5">
              <div className="flex items-center gap-2 font-bold text-sm text-[var(--rf-app-text)]">
                <Users className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span>Réseaux citoyens</span>
              </div>
              <span className="text-xs text-[var(--rf-app-muted)]">Participatif</span>
            </div>

            <button
              type="button"
              onClick={() => onSelectMode('CITIZEN_DATA')}
              className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                selectedMode === 'CITIZEN_DATA'
                  ? 'border-[#174A68] bg-[#174A68]/10 dark:border-[#4BA3D0] dark:bg-[#4BA3D0]/15'
                  : 'border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] hover:bg-[var(--rf-app-surface-2)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-bold text-xs text-[var(--rf-app-text)]">
                  <Users className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  OpenRadiation & Safecast
                </span>
                <span className="text-[11px] font-semibold text-[var(--rf-app-muted)] tabular-data">
                  µSv/h
                </span>
              </div>
              <p className="text-xs text-[var(--rf-app-text-secondary)] mt-1">
                Relevés mobiles ou fixes réalisés par des contributeurs indépendants.
              </p>
              {counts?.citizen !== undefined && (
                <div className="text-[11px] text-[var(--rf-app-muted)] mt-1.5 tabular-data">
                  {counts.citizen} point{counts.citizen > 1 ? 's' : ''}
                </div>
              )}
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
};
