import React, { useState } from 'react';
import type { Station, StationDetail } from '../types/radiation';
import { explainStationValue } from '../utils/stationExplainer';
import {
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Info,
  BookOpen,
  ArrowRight,
} from 'lucide-react';
import { HelpTooltip } from './HelpTooltip';
import { Card } from './ui/primitives';

interface WhyThisValuePanelProps {
  station: Station | StationDetail;
  currentValue?: number;
  onNavigateToMethodology?: () => void;
  defaultExpanded?: boolean;
}

export const WhyThisValuePanel: React.FC<WhyThisValuePanelProps> = ({
  station,
  currentValue,
  onNavigateToMethodology,
  defaultExpanded = false,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(defaultExpanded);
  const [selectedFactorId, setSelectedFactorId] = useState<string | null>(null);

  const explanation = explainStationValue(station, currentValue);
  const val = explanation.stationValue;
  const unit = explanation.unit;

  return (
    <Card className="space-y-4" data-demo-id="fiche-pourquoi">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--rf-app-border)] pb-3.5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-[#174A68] dark:text-[#62B8E4] mt-0.5">
            <HelpCircle className="w-4 h-4" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-[var(--rf-app-text)]">
                Pourquoi cette valeur ?
              </h3>
              <HelpTooltip
                title="Facteurs explicatifs d’une mesure"
                position="bottom"
                align="start"
                content="Une mesure ambiante combine la géologie locale, la météo (effet de la pluie sur le radon), le rayonnement cosmique lié à l’altitude et les caractéristiques du capteur. Cette analyse pédagogique ne remplace pas une expertise officielle."
              />
            </div>
            <p className="text-xs text-[var(--rf-app-muted)] mt-0.5">
              5 composantes naturelles qui influencent une mesure de{' '}
              <strong className="tabular-data text-[var(--rf-app-text)]">
                {val > 0 ? `${val.toFixed(1)} ${unit}` : `référence (${unit})`}
              </strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {val > 0 && (
            <div className="px-3 py-1.5 rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-right tabular-data">
              <div className="text-[11px] text-[var(--rf-app-muted)]">Valeur analysée</div>
              <div className="text-sm font-bold text-[#174A68] dark:text-[#62B8E4]">
                {val.toFixed(1)} <span className="text-xs font-normal">{unit}</span>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsExpanded(prev => !prev)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-border)]/40 border border-[var(--rf-app-border)] text-xs font-semibold text-[var(--rf-app-text)] transition cursor-pointer"
            aria-expanded={isExpanded}
          >
            <span>{isExpanded ? 'Masquer' : 'Déplier'}</span>
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Level 1 Plain Synthesis */}
      <div
        style={{
          backgroundColor: 'var(--rf-status-info-bg)',
          borderColor: 'var(--rf-status-info-border)',
          color: 'var(--rf-status-info-text)',
        }}
        className="rounded-xl border p-3.5 flex items-start gap-2.5 text-xs"
      >
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold text-sm">{explanation.evaluationLabel}</div>
          <p className="opacity-95 leading-relaxed">{explanation.scientificSynthesis}</p>
        </div>
      </div>

      {/* Level 2 Collapsible 5 Factors */}
      {isExpanded && (
        <div className="space-y-4 pt-1">
          <div className="text-xs font-medium text-[var(--rf-app-muted)] flex flex-wrap items-center justify-between gap-2">
            <span>Décomposition des 5 composantes physiques :</span>
            <span>Cliquez sur un facteur pour afficher les détails</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {explanation.factors.map(factor => {
              const isSelected = selectedFactorId === factor.id;
              return (
                <button
                  key={factor.id}
                  type="button"
                  onClick={() => setSelectedFactorId(isSelected ? null : factor.id)}
                  className={`rounded-xl border p-3.5 transition cursor-pointer text-left ${
                    isSelected
                      ? 'border-[#287CA5] bg-[var(--rf-app-surface-2)]'
                      : 'border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/50 hover:bg-[var(--rf-app-surface-2)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-sm text-[var(--rf-app-text)]">
                        {factor.title}
                      </div>
                      <div className="text-xs text-[#174A68] dark:text-[#62B8E4] font-medium mt-0.5">
                        {factor.estimatedContribution}
                      </div>
                    </div>

                    <span className="text-xs text-[var(--rf-app-muted)] shrink-0">
                      {isSelected ? 'Réduire' : 'Détail'}
                    </span>
                  </div>

                  <p className="text-xs text-[var(--rf-app-text-secondary)] mt-2 leading-relaxed">
                    {factor.shortSummary}
                  </p>

                  {isSelected && (
                    <div className="mt-3 pt-3 border-t border-[var(--rf-app-border)] text-xs text-[var(--rf-app-text-secondary)] space-y-2">
                      <p className="leading-relaxed">{factor.detailedExplanation}</p>

                      <ul className="space-y-1 list-disc list-inside pl-1">
                        {factor.keyPoints.map((point, idx) => (
                          <li key={idx}>{point}</li>
                        ))}
                      </ul>

                      <div className="p-2.5 rounded-lg bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-xs">
                        <strong className="text-[var(--rf-app-text)]">Cause de variation :</strong>{' '}
                        {factor.variabilityCause}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/60 p-3.5 text-xs text-[var(--rf-app-text-secondary)] space-y-1.5">
            <div className="font-semibold text-[var(--rf-app-text)]">
              Repère d’interprétation (ASNR)
            </div>
            <p className="leading-relaxed">
              Une variation ponctuelle sur une station isolée ne suffit jamais à caractériser une situation radiologique. Seule la confirmation durable sur plusieurs stations et une communication officielle des autorités font foi.
            </p>
          </div>

          {onNavigateToMethodology && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onNavigateToMethodology}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-border)]/40 border border-[var(--rf-app-border)] text-xs font-semibold text-[var(--rf-app-text)] transition cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#174A68] dark:text-[#62B8E4]" />
                <span>Approfondir dans la méthodologie</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </Card>
  );
};
