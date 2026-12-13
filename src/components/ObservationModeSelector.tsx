import React from 'react';
import type { ObservationMode } from '../types/radiation';
import { Radio, Wind, Droplets, Users, Layers, Info, Filter } from 'lucide-react';
import { HelpTooltip } from './HelpTooltip';
import { Card } from './ui/primitives';

interface ObservationModeSelectorProps {
  selectedMode: ObservationMode;
  onSelectMode: (mode: ObservationMode) => void;
  selectedRadionuclide?: string;
  onSelectRadionuclide?: (nuclide: string) => void;
  selectedAerosolUnit?: 'ubqm3' | 'bqm3';
  onSelectAerosolUnit?: (unit: 'ubqm3' | 'bqm3') => void;
  counts?: {
    all: number;
    ambient: number;
    aerosols: number;
    water: number;
    citizen: number;
  };
  compact?: boolean;
}

export const ObservationModeSelector: React.FC<ObservationModeSelectorProps> = ({
  selectedMode,
  onSelectMode,
  selectedRadionuclide = 'ALL',
  onSelectRadionuclide,
  selectedAerosolUnit = 'ubqm3',
  onSelectAerosolUnit,
  counts,
  compact = false,
}) => {
  const modes: {
    id: ObservationMode;
    title: string;
    flow: string;
    badge: string;
    unit: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[] = [
    {
      id: 'AMBIENT_GAMMA',
      title: 'Rayonnement ambiant',
      flow: 'Téléray · Débit de dose externe',
      badge: 'Réseau institutionnel',
      unit: 'nSv/h',
      icon: Radio,
      count: counts?.ambient,
    },
    {
      id: 'ATMOSPHERIC_AEROSOLS',
      title: 'Particules dans l’air',
      flow: 'OPERA-Air · Aérosols atmosphériques',
      badge: 'Analyse de traces',
      unit: 'µBq/m³ ou Bq/m³',
      icon: Wind,
      count: counts?.aerosols,
    },
    {
      id: 'WATER_RADIOACTIVITY',
      title: 'Eaux des fleuves',
      flow: 'HydroTéléray · Bassins fluviaux',
      badge: 'Surveillance eaux',
      unit: 'Bq/L',
      icon: Droplets,
      count: counts?.water,
    },
    {
      id: 'CITIZEN_DATA',
      title: 'Mesures citoyennes',
      flow: 'OpenRadiation & Safecast',
      badge: 'Participatif',
      unit: 'µSv/h',
      icon: Users,
      count: counts?.citizen,
    },
  ];

  const radionuclides = [
    { id: 'ALL', label: 'Tous', badge: 'Multi-isotopes' },
    { id: 'Cs-137', label: 'Césium-137 (Cs-137)', badge: 'Traces historiques' },
    { id: 'Be-7', label: 'Béryllium-7 (Be-7)', badge: 'Origine naturelle' },
    { id: 'Pb-210', label: 'Plomb-210 (Pb-210)', badge: 'Origine radon' },
    { id: 'I-131', label: 'Iode-131 (I-131)', badge: 'Suivi ciblé' },
  ];

  if (compact) {
    return (
      <div className="space-y-2">
        <div className="text-xs font-semibold text-[var(--rf-app-muted)]">
          Type de surveillance à afficher
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {modes.map(m => {
            const Icon = m.icon;
            const isActive = selectedMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMode(m.id)}
                className={`flex items-center gap-2.5 p-2.5 rounded-xl text-left border transition text-xs cursor-pointer ${
                  isActive
                    ? 'border-[#174A68] bg-[#174A68]/10 dark:border-[#4BA3D0] dark:bg-[#4BA3D0]/15 text-[var(--rf-app-text)] font-semibold'
                    : 'border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] text-[var(--rf-app-text-secondary)] hover:bg-[var(--rf-app-surface-2)]'
                }`}
              >
                <div className="p-1.5 rounded-lg bg-[var(--rf-app-surface-2)] text-[#174A68] dark:text-[#62B8E4] shrink-0">
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{m.title}</div>
                  <div className="text-[11px] text-[var(--rf-app-muted)] truncate">{m.unit}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <Card padding="lg" className="space-y-5" data-demo-id="carte-milieux">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--rf-app-border)] pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#174A68] dark:text-[#62B8E4]">
            <span>Milieux et grandeurs mesurées</span>
            <HelpTooltip
              title="Pourquoi plusieurs grandeurs ?"
              position="bottom"
              align="start"
              content="On ne mesure pas la même chose dans l’air ambiant (nSv/h), sur un filtre à poussières (Bq/m³) ou dans l’eau d’un fleuve (Bq/L). Séparer les modes évite de comparer des unités incompatibles."
            />
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--rf-app-text)] mt-1">
            Que souhaitez-vous observer ?
          </h2>
          <p className="text-xs sm:text-sm text-[var(--rf-app-text-secondary)] mt-1 max-w-2xl">
            Sélectionnez un domaine pour filtrer la carte et les listes sans mélanger les unités.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectMode('ALL')}
          data-demo-id="milieu-tous"
          className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
            selectedMode === 'ALL'
              ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824] border-transparent'
              : 'border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] text-[var(--rf-app-text)] hover:bg-[var(--rf-app-border)]/40'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Tous les milieux {counts?.all !== undefined ? `(${counts.all})` : ''}</span>
        </button>
      </div>

      {/* 4 Modes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {modes.map(m => {
          const Icon = m.icon;
          const isActive = selectedMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectMode(m.id)}
              data-demo-id={`milieu-${m.id}`}
              className={`flex flex-col justify-between p-4 rounded-2xl border text-left transition cursor-pointer ${
                isActive
                  ? 'border-[#174A68] bg-[#174A68]/8 dark:border-[#4BA3D0] dark:bg-[#4BA3D0]/12 shadow-xs'
                  : 'border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/50 hover:bg-[var(--rf-app-surface-2)]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                      isActive
                        ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824]'
                        : 'bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-[#174A68] dark:text-[#62B8E4]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-[var(--rf-app-muted)]">
                    {m.badge}
                  </span>
                </div>

                <div className="text-sm font-bold text-[var(--rf-app-text)]">{m.title}</div>
                <div className="mt-1 text-xs text-[var(--rf-app-text-secondary)]">{m.flow}</div>
              </div>

              <div className="mt-4 pt-3 border-t border-[var(--rf-app-border)] flex items-center justify-between text-xs tabular-data">
                <span className="text-[var(--rf-app-muted)]">
                  Unité : <strong className="text-[var(--rf-app-text)]">{m.unit}</strong>
                </span>
                {m.count !== undefined && (
                  <span className="font-semibold text-[var(--rf-app-text)]">{m.count}</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Sub-Panel: OPERA-Air */}
      {selectedMode === 'ATMOSPHERIC_AEROSOLS' && (
        <div className="rounded-2xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/70 p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--rf-app-border)] pb-3">
            <div>
              <div className="text-sm font-bold text-[var(--rf-app-text)]">
                Aérosols atmosphériques (OPERA-Air)
              </div>
              <p className="text-xs text-[var(--rf-app-text-secondary)] mt-0.5">
                Prélèvements sur filtres analysés en laboratoire pour détecter des traces en microbecquerels par m³.
              </p>
            </div>

            {onSelectAerosolUnit && (
              <div className="flex items-center gap-1 bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] p-1 rounded-xl text-xs">
                <span className="text-[var(--rf-app-muted)] px-1.5">Unité :</span>
                <button
                  type="button"
                  onClick={() => onSelectAerosolUnit('ubqm3')}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                    selectedAerosolUnit === 'ubqm3'
                      ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824]'
                      : 'text-[var(--rf-app-text-secondary)]'
                  }`}
                >
                  µBq/m³
                </button>
                <button
                  type="button"
                  onClick={() => onSelectAerosolUnit('bqm3')}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                    selectedAerosolUnit === 'bqm3'
                      ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824]'
                      : 'text-[var(--rf-app-text-secondary)]'
                  }`}
                >
                  Bq/m³ (SI)
                </button>
              </div>
            )}
          </div>

          {onSelectRadionuclide && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[var(--rf-app-text-secondary)] flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5" />
                <span>Filtrer par radionucléide :</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {radionuclides.map(r => {
                  const isRActive = selectedRadionuclide === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => onSelectRadionuclide(r.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition cursor-pointer ${
                        isRActive
                          ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824] border-transparent font-semibold'
                          : 'bg-[var(--rf-app-surface)] border-[var(--rf-app-border)] text-[var(--rf-app-text-secondary)] hover:text-[var(--rf-app-text)]'
                      }`}
                    >
                      <span>{r.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sub-Panel: HydroTéléray */}
      {selectedMode === 'WATER_RADIOACTIVITY' && (
        <div className="rounded-2xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/70 p-4 space-y-3">
          <div>
            <div className="text-sm font-bold text-[var(--rf-app-text)]">
              Radioactivité dans les cours d’eau (HydroTéléray)
            </div>
            <p className="text-xs text-[var(--rf-app-text-secondary)] mt-0.5">
              Balises situées en aval des installations nucléaires mesurant principalement le tritium (³H) en Bq/L.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs tabular-data">
            <div className="p-3 rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)]">
              <div className="text-[var(--rf-app-muted)]">Plage courante observée</div>
              <div className="text-sm font-bold text-[var(--rf-app-text)] mt-0.5">1,5 à 4,0 Bq/L</div>
            </div>
            <div className="p-3 rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)]">
              <div className="text-[var(--rf-app-muted)]">Paramètre indicatif UE (2013/51)</div>
              <div className="text-sm font-bold text-[var(--rf-app-text)] mt-0.5">100 Bq/L</div>
            </div>
            <div className="p-3 rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)]">
              <div className="text-[var(--rf-app-muted)]">Valeur guide OMS eau potable</div>
              <div className="text-sm font-bold text-[var(--rf-app-text)] mt-0.5">10 000 Bq/L</div>
            </div>
          </div>
        </div>
      )}

      {/* Pedagogical note */}
      <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/50 p-3.5 flex items-start gap-2.5 text-xs text-[var(--rf-app-text-secondary)] leading-relaxed">
        <Info className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4] shrink-0 mt-0.5" />
        <p>
          Les balises gamma (<strong className="text-[var(--rf-app-text)]">nSv/h</strong>) mesurent le rayonnement ambiant en temps quasi réel, tandis que les prélèvements d’air (<strong className="text-[var(--rf-app-text)]">Bq/m³</strong>) ou d’eau (<strong className="text-[var(--rf-app-text)]">Bq/L</strong>) identifient la radioactivité présente dans un milieu précis.
        </p>
      </div>
    </Card>
  );
};
