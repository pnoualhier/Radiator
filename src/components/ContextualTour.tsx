import React, { useState } from 'react';
import {
  Compass,
  X,
  ChevronRight,
  ChevronLeft,
  Check,
  Radio,
  Map,
  HelpCircle,
  WifiOff,
} from 'lucide-react';

interface ContextualTourProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToTab?: (tab: string) => void;
}

interface TourStep {
  title: string;
  badge: string;
  icon: React.ReactNode;
  content: string;
  tip: string;
  targetTab?: string;
}

export const ContextualTour: React.FC<ContextualTourProps> = ({
  isOpen,
  onClose,
  onNavigateToTab,
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  if (!isOpen) return null;

  const steps: TourStep[] = [
    {
      title: 'Comprendre le débit de dose ambiant',
      badge: 'Grandeur physique',
      icon: <Radio className="w-6 h-6 text-[#287CA5] dark:text-[#62B8E4]" />,
      content:
        "L'unité de mesure principale pour l'air ambiant est le nanosievert par heure (nSv/h). En France, le bruit de fond naturel se situe généralement entre 50 et 150 nSv/h en plaine et peut atteindre 200 à 300 nSv/h sur socle granitique ou en altitude.",
      tip: "Repère : 1 µSv/h équivaut à 1 000 nSv/h. L'ASNR utilise 200 nSv/h au-dessus du fond local comme repère technique de vérification.",
      targetTab: 'home',
    },
    {
      title: 'La carte interactive des réseaux',
      badge: 'Cartographie',
      icon: <Map className="w-6 h-6 text-[#16A6A0]" />,
      content:
        'La carte localise les stations des réseaux institutionnels (Téléray / ASNR, EURDEP) ainsi que des réseaux citoyens (OpenRadiation, Safecast), avec filtrage par réseau, compartiment (air, eau, poussières) et mode de consultation.',
      tip: 'Astuce : cliquez sur un marqueur pour voir la valeur, sa fraîcheur et accéder à la fiche complète de la station.',
      targetTab: 'map',
    },
    {
      title: "L'explication « Pourquoi cette valeur ? »",
      badge: 'Pédagogie',
      icon: <HelpCircle className="w-6 h-6 text-[var(--rf-status-ok-text)]" />,
      content:
        'Sur chaque fiche station, les facteurs courants de variation sont rappelés en clair : géologie du sous-sol, lessivage du radon par la pluie, rayonnement cosmique lié à l’altitude et variabilité statistique du capteur.',
      tip: "Astuce : gardez la distinction entre données officielles, mesures citoyennes, données anciennes en cache et données d'illustration.",
      targetTab: 'stations',
    },
    {
      title: 'Consultation hors connexion (PWA)',
      badge: 'Continuité',
      icon: <WifiOff className="w-6 h-6 text-[#174A68] dark:text-[#62B8E4]" />,
      content:
        'Les stations et séries déjà consultées sont conservées localement dans votre navigateur via IndexedDB. En cas de perte de réseau, l’application indique clairement que les données affichées proviennent du cache et précise leur ancienneté.',
      tip: 'Astuce : ouvrez le Centre hors connexion ou les Paramètres pour installer l’application et suivre l’âge du cache.',
      targetTab: 'home',
    },
  ];

  const currentStep = steps[currentStepIndex];
  const isLast = currentStepIndex === steps.length - 1;

  const handleComplete = () => {
    try {
      localStorage.setItem('radiation_france_tour_completed', 'true');
    } catch {
      // ignore storage errors
    }
    onClose();
  };

  const handleNext = () => {
    if (isLast) {
      handleComplete();
    } else {
      const nextIdx = currentStepIndex + 1;
      setCurrentStepIndex(nextIdx);
      if (steps[nextIdx].targetTab && onNavigateToTab) {
        onNavigateToTab(steps[nextIdx].targetTab!);
      }
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      const prevIdx = currentStepIndex - 1;
      setCurrentStepIndex(prevIdx);
      if (steps[prevIdx].targetTab && onNavigateToTab) {
        onNavigateToTab(steps[prevIdx].targetTab!);
      }
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contextual-tour-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in"
    >
      <div className="w-full max-w-md rounded-2xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border-strong)] shadow-2xl overflow-hidden text-[var(--rf-app-text)] flex flex-col text-xs">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
            <span id="contextual-tour-title" className="font-bold text-[var(--rf-app-text)] text-sm">
              Découvrir Radiation France
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-medium text-[var(--rf-app-muted)] bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] px-2 py-0.5 rounded-md tabular-data">
              Étape {currentStepIndex + 1} / {steps.length}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[var(--rf-app-muted)] hover:text-[var(--rf-app-text)] hover:bg-[var(--rf-app-surface)] transition cursor-pointer"
              aria-label="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)]">
              {currentStep.icon}
            </div>
            <span className="px-2.5 py-0.5 rounded-md bg-[var(--rf-status-info-bg)] border border-[var(--rf-status-info-border)] text-[var(--rf-status-info-text)] text-[11px] font-semibold">
              {currentStep.badge}
            </span>
          </div>

          <div>
            <h3 className="text-base font-bold text-[var(--rf-app-text)] mt-1">{currentStep.title}</h3>
            <p className="mt-2 text-[var(--rf-app-text-secondary)] text-sm leading-relaxed">
              {currentStep.content}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] p-3 text-xs text-[var(--rf-app-text-secondary)] leading-relaxed">
            {currentStep.tip}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1 bg-[var(--rf-app-surface-2)] w-full">
          <div
            className="h-full bg-[#16A6A0] transition-all duration-300"
            style={{ width: `${((currentStepIndex + 1) / steps.length) * 100}%` }}
          />
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] flex items-center justify-between">
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentStepIndex === 0}
            className="px-3 py-1.5 rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] text-[var(--rf-app-text-secondary)] hover:text-[var(--rf-app-text)] disabled:opacity-35 disabled:pointer-events-none transition flex items-center gap-1 font-semibold cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Précédent</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleComplete}
              className="px-3 py-1.5 rounded-xl text-[var(--rf-app-muted)] hover:text-[var(--rf-app-text)] transition text-xs font-medium cursor-pointer"
            >
              Passer
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="px-4 py-2 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] text-white dark:text-[#0D1824] font-semibold transition flex items-center gap-1 cursor-pointer"
            >
              <span>{isLast ? 'Terminer' : 'Suivant'}</span>
              {isLast ? <Check className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
