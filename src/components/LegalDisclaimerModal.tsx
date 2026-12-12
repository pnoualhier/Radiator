import React from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  X,
  FileText,
  Scale,
  Radio,
} from 'lucide-react';
import { HelpTooltip } from './HelpTooltip';
import { StatusPill } from './ui/primitives';

interface LegalDisclaimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept?: () => void;
  isFirstVisit?: boolean;
}

export const LegalDisclaimerModal: React.FC<LegalDisclaimerModalProps> = ({
  isOpen,
  onClose,
  onAccept,
  isFirstVisit = false,
}) => {
  if (!isOpen) return null;

  const handleAccept = () => {
    try {
      localStorage.setItem('radiation_france_disclaimer_accepted', 'true');
    } catch {
      // ignore storage errors
    }
    if (onAccept) onAccept();
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-disclaimer-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-in fade-in"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border-strong)] shadow-2xl overflow-hidden text-[var(--rf-app-text)] flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--rf-status-warn-bg)] border border-[var(--rf-status-warn-border)] text-[var(--rf-status-warn-text)]">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="legal-disclaimer-title" className="text-base font-bold text-[var(--rf-app-text)]">
                  Mentions légales et non-responsabilité
                </h2>
                <StatusPill tone="warn" label="Information obligatoire" className="text-[11px] py-0.5 px-2" />
                <HelpTooltip
                  title="Cadre juridique"
                  position="bottom"
                  align="start"
                  content="Application citoyenne indépendante à vocation informative. Les mesures officielles et consignes de sécurité civile restent publiées par les autorités compétentes."
                />
              </div>
              <p className="text-xs text-[var(--rf-app-muted)] mt-0.5">
                Conditions d'utilisation et portée informative des données
              </p>
            </div>
          </div>

          {!isFirstVisit && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-[var(--rf-app-muted)] hover:text-[var(--rf-app-text)] hover:bg-[var(--rf-app-surface)] transition cursor-pointer"
              aria-label="Fermer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 text-xs text-[var(--rf-app-text-secondary)] leading-relaxed">
          {/* Important Highlight Banner */}
          <div className="rounded-2xl border border-[var(--rf-status-warn-border)] bg-[var(--rf-status-warn-bg)] p-4 space-y-2 text-[var(--rf-status-warn-text)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm">
                <ShieldAlert className="w-5 h-5 shrink-0" />
                <span>Avertissement d'utilisation</span>
              </div>
              <HelpTooltip
                title="Portée des télémesures"
                position="left"
                content="En cas d'incident, seuls les communiqués de l'ASNR, de la Préfecture et de la Sécurité civile font foi."
              />
            </div>
            <p className="leading-relaxed">
              En utilisant cette application, vous reconnaissez que <strong>son auteur indépendant ne saurait être tenu responsable des données fournies par des réseaux tiers</strong>, de leur disponibilité, de leur actualité ou de l'interprétation qui en est faite.
            </p>
          </div>

          {/* Section 1 */}
          <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/60 p-4 space-y-2">
            <h3 className="text-[var(--rf-app-text)] font-bold text-sm flex items-center gap-2">
              <Radio className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
              <span>1. Objet de l'application et indépendance</span>
            </h3>
            <p>
              « Radiation France » (Radiator) est une interface indépendante destinée à rendre lisibles les données publiques de surveillance radiologique environnementale (Téléray / ASNR-IRSN, HydroTéléray, OPERA-Air, EURDEP, OpenRadiation, Safecast). Elle n'est affiliée à aucun organisme d'État ni à aucun exploitant.
            </p>
          </div>

          {/* Section 2 */}
          <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/60 p-4 space-y-2">
            <h3 className="text-[var(--rf-app-text)] font-bold text-sm flex items-center gap-2">
              <Scale className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
              <span>2. Limites techniques et exonération de responsabilité</span>
            </h3>
            <ul className="space-y-1.5 list-disc list-inside pl-1">
              <li>
                <strong>Fiabilité des télémesures :</strong> les mesures proviennent d'API tierces soumises à des aléas matériels (maintenance de sonde, coupure de transmission, phénomènes météorologiques).
              </li>
              <li>
                <strong>Délais de rafraîchissement :</strong> chaque réseau publie à son rythme propre ; une donnée ancienne ou en cache ne constitue jamais une mesure en direct.
              </li>
              <li>
                <strong>Interprétation :</strong> une variation entre deux stations (par exemple granit vs calcaire) ou une mesure isolée ne permet pas de diagnostiquer une situation sanitaire.
              </li>
            </ul>
          </div>

          {/* Section 3 */}
          <div className="rounded-xl border border-[var(--rf-status-alert-border)] bg-[var(--rf-status-alert-bg)] p-4 space-y-2 text-[var(--rf-status-alert-text)]">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>3. Absence de substitution aux canaux d'alerte officiels</span>
            </h3>
            <p className="leading-relaxed">
              Cette application n'est pas un système officiel d'alerte aux populations. <strong>Elle ne remplace ni FR-Alert, ni les sirènes SAIP, ni les consignes de l'ASNR et des Préfectures.</strong>
            </p>
          </div>

          {/* Section 4 */}
          <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/60 p-4 space-y-3">
            <h3 className="text-[var(--rf-app-text)] font-bold text-sm flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#16A6A0]" />
              <span>4. Licences et attributions des producteurs</span>
            </h3>
            <div className="space-y-2">
              <div className="border-l-2 border-[#16A6A0] pl-3 py-0.5">
                <span className="text-[var(--rf-app-text)] font-bold block">Téléray, HydroTéléray et OPERA-Air (ASNR / IRSN)</span>
                <span>
                  Licence Ouverte v2.0 (Etalab) — Mention : <em>« Source : ASNR - Réseau Téléray / HydroTéléray / OPERA-Air »</em>.
                </span>
              </div>
              <div className="border-l-2 border-[#287CA5] pl-3 py-0.5">
                <span className="text-[var(--rf-app-text)] font-bold block">EURDEP (Commission Européenne — DG JRC)</span>
                <span>
                  Décision 2011/833/UE — Mention : <em>« Source : Union Européenne, DG JRC - Plateforme EURDEP »</em>.
                </span>
              </div>
              <div className="border-l-2 border-[#174A68] pl-3 py-0.5">
                <span className="text-[var(--rf-app-text)] font-bold block">OpenRadiation</span>
                <span>ODbL v1.0 — Partage à l'identique avec mention et lien vers openradiation.org.</span>
              </div>
              <div className="border-l-2 border-amber-500 pl-3 py-0.5">
                <span className="text-[var(--rf-app-text)] font-bold block">Safecast</span>
                <span>CC0 1.0 Universal — Domaine public avec citation recommandée (safecast.org).</span>
              </div>
              <div className="border-l-2 border-[var(--rf-app-border-strong)] pl-3 py-0.5">
                <span className="text-[var(--rf-app-text)] font-bold block">Cartographie (OpenStreetMap)</span>
                <span>ODbL — © Contributeurs OpenStreetMap.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-[var(--rf-app-muted)]">
            {isFirstVisit
              ? "Confirmez avoir pris connaissance de ces conditions pour continuer."
              : 'Conditions applicables à la consultation des données.'}
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            {!isFirstVisit && (
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl bg-[var(--rf-app-surface)] hover:bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-[var(--rf-app-text-secondary)] text-xs font-semibold transition cursor-pointer"
              >
                Fermer
              </button>
            )}

            <button
              type="button"
              onClick={handleAccept}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] text-white dark:text-[#0D1824] text-xs font-semibold transition cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>J'ai compris et j'accepte</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
