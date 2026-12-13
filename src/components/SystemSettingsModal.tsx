import React from 'react';
import { useAppUpdate } from '../hooks/useAppUpdate';
import { useTheme } from '../context/ThemeContext';
import { safeFormatDateTime } from '../utils/dateUtils';
import {
  Settings,
  X,
  RefreshCw,
  DownloadCloud,
  CheckCircle2,
  Calendar,
  Clock,
  Sun,
  Moon,
  Monitor,
  ShieldAlert,
  Download,
  Cpu,
  Zap,
  ShieldCheck,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { HelpTooltip } from './HelpTooltip';
import { StatusPill, ThemeSwitcher } from './ui/primitives';

interface SystemSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenDisclaimer?: () => void;
}

export const SystemSettingsModal: React.FC<SystemSettingsModalProps> = ({
  isOpen,
  onClose,
  onOpenDisclaimer,
}) => {
  const {
    appVersion,
    releaseDate,
    buildCommit,
    lastCheckedAt,
    isChecking,
    updateAvailable,
    statusMessage,
    autoUpdateEnabled,
    platformInfo,
    toggleAutoUpdate,
    checkForUpdate,
    controlledUpdate,
  } = useAppUpdate();

  const { theme, resolvedTheme } = useTheme();

  if (!isOpen) return null;

  const themeBadgeLabel =
    theme === 'system'
      ? `Système (${resolvedTheme === 'light' ? 'Clair' : 'Sombre'})`
      : theme === 'light'
      ? 'Clair'
      : 'Sombre';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="system-settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border-strong)] shadow-2xl overflow-hidden text-[var(--rf-app-text)] flex flex-col max-h-[90vh]" data-demo-id="parametres-modale">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--rf-status-info-bg)] border border-[var(--rf-status-info-border)] text-[var(--rf-status-info-text)]">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="system-settings-title" className="text-base font-bold text-[var(--rf-app-text)]">
                  Paramètres du système
                </h2>
                <HelpTooltip
                  title="Centre de configuration"
                  position="bottom"
                  align="start"
                  content="Paramétrez les fonctionnalités globales de l'application : gestion des versions logicielles, système de mises à jour opportunistes, thème clair/sombre/système et installation PWA."
                />
              </div>
              <p className="text-xs text-[var(--rf-app-muted)]">Version, mises à jour et affichage</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            data-demo-id="parametres-fermer"
            className="p-2 rounded-xl text-[var(--rf-app-muted)] hover:text-[var(--rf-app-text)] hover:bg-[var(--rf-app-surface)] border border-transparent hover:border-[var(--rf-app-border)] transition cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 text-xs">
          {/* SECTION 1: Version & Release Information */}
          <div className="rounded-2xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/60 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--rf-app-border)] pb-2.5">
              <div className="flex items-center gap-2 text-[var(--rf-app-text)] font-bold text-sm">
                <Cpu className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
                <span>Version du logiciel</span>
                <HelpTooltip
                  title="Traçabilité du logiciel"
                  position="bottom"
                  align="start"
                  content="Indique le numéro de version déployée, la date de compilation et l'identifiant du build assurant l'intégrité du code exécuté."
                />
              </div>
              <span className="px-2.5 py-0.5 rounded-lg bg-[var(--rf-status-info-bg)] text-[var(--rf-status-info-text)] border border-[var(--rf-status-info-border)] font-bold text-xs tabular-data">
                {appVersion}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-start gap-2.5 bg-[var(--rf-app-surface)] p-3 rounded-xl border border-[var(--rf-app-border)]">
                <Calendar className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4] mt-0.5 shrink-0" />
                <div>
                  <div className="text-[11px] font-medium text-[var(--rf-app-muted)]">Date de publication</div>
                  <div className="font-bold text-[var(--rf-app-text)] mt-0.5 tabular-data">{releaseDate}</div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 bg-[var(--rf-app-surface)] p-3 rounded-xl border border-[var(--rf-app-border)]">
                <Clock className="w-4 h-4 text-[#16A6A0] mt-0.5 shrink-0" />
                <div>
                  <div className="text-[11px] font-medium text-[var(--rf-app-muted)]">Dernière vérification</div>
                  <div className="font-semibold text-[var(--rf-app-text)] mt-0.5 tabular-data">
                    {lastCheckedAt ? safeFormatDateTime(lastCheckedAt, 'Non disponible') : 'Non vérifiée'}
                  </div>
                </div>
              </div>
            </div>

            <div className="text-[11px] text-[var(--rf-app-muted)] flex items-center justify-between pt-1">
              <span>
                Build : <code className="font-mono text-[var(--rf-app-text-secondary)]">{buildCommit}</code>
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-[var(--rf-status-ok-text)]">
                <CheckCircle2 className="w-3.5 h-3.5" /> Mode PWA actif
              </span>
            </div>
          </div>

          {/* SECTION 2: Update Management & Real Platform Behavior */}
          <div className="rounded-2xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rf-app-border)] pb-2.5">
              <div className="flex items-center gap-2 text-[var(--rf-app-text)] font-bold text-sm">
                <RefreshCw className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
                <span>Mises à jour et comportement PWA</span>
                <HelpTooltip
                  title="Cycle de vie PWA et cache"
                  position="bottom"
                  align="start"
                  content="Les navigateurs suspendant les onglets en arrière-plan, les contrôles s'exécutent au réveil et au premier plan. La mise à jour contrôlée préserve vos données hors ligne."
                />
              </div>
              <StatusPill
                tone={updateAvailable ? 'warn' : 'ok'}
                label={updateAvailable ? 'Mise à jour prête' : 'À jour'}
                className="text-[11px] py-0.5 px-2"
              />
            </div>

            {/* Platform Constraints Reality Panel */}
            <div className="p-3 rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] space-y-1.5">
              <div className="flex items-center justify-between font-semibold text-[var(--rf-app-text)]">
                <span>{platformInfo.platformName}</span>
                <span className="text-[11px] text-[var(--rf-app-muted)] font-normal">Contraintes navigateur</span>
              </div>
              <p className="text-[var(--rf-app-text-secondary)] leading-relaxed text-xs">
                {platformInfo.suspensionNotice}
              </p>
            </div>

            {/* Status message */}
            <div className="p-3 rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] flex items-center justify-between gap-2">
              <span className="text-xs text-[var(--rf-app-text-secondary)]">{statusMessage}</span>
              {isChecking && <RefreshCw className="w-3.5 h-3.5 text-[#287CA5] animate-spin shrink-0" />}
            </div>

            {/* Auto-update Background Switch */}
            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)]">
              <div>
                <div className="font-semibold text-[var(--rf-app-text)] text-xs flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-[#287CA5] dark:text-[#62B8E4]" />
                  <span>Vérification opportuniste au premier plan</span>
                </div>
                <div className="text-[11px] text-[var(--rf-app-muted)] mt-0.5">
                  Contrôle au réveil de l'application et lors du retour de connexion
                </div>
              </div>

              <button
                type="button"
                onClick={toggleAutoUpdate}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  autoUpdateEnabled ? 'bg-[#174A68] dark:bg-[#4BA3D0]' : 'bg-[var(--rf-app-border-strong)]'
                }`}
                role="switch"
                aria-checked={autoUpdateEnabled}
                aria-label="Activer la vérification opportuniste au premier plan"
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    autoUpdateEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Controlled Update Action Buttons */}
            <div className="space-y-2 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => checkForUpdate()}
                  disabled={isChecking}
                  className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[var(--rf-app-surface)] hover:bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-[var(--rf-app-text)] font-semibold transition disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
                  <span>Vérifier maintenant</span>
                </button>

                <button
                  type="button"
                  onClick={controlledUpdate}
                  className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[var(--rf-status-ok-bg)] hover:opacity-90 border border-[var(--rf-status-ok-border)] text-[var(--rf-status-ok-text)] font-semibold transition cursor-pointer"
                  title="Applique la nouvelle version tout en conservant strictement votre base IndexedDB hors ligne et vos favoris"
                >
                  <DownloadCloud className="w-3.5 h-3.5" />
                  <span>Mise à jour contrôlée</span>
                </button>
              </div>

              <div className="p-2.5 rounded-xl bg-[var(--rf-status-ok-bg)] border border-[var(--rf-status-ok-border)] text-[11px] text-[var(--rf-status-ok-text)] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  La mise à jour contrôlée préserve vos stations favorites et votre historique local IndexedDB.
                </span>
              </div>
            </div>
          </div>

          {/* SECTION 3: Theme Appearance Toggle (3-way) */}
          <div data-demo-id="parametres-theme" className="rounded-2xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/60 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--rf-app-border)] pb-2.5">
              <div className="flex items-center gap-2 text-[var(--rf-app-text)] font-bold text-sm">
                {theme === 'system' ? (
                  <Monitor className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
                ) : resolvedTheme === 'light' ? (
                  <Sun className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-[#62B8E4]" />
                )}
                <span>Apparence et thème</span>
                <HelpTooltip
                  title="Confort visuel et thèmes"
                  position="bottom"
                  align="start"
                  content="Choisissez entre le mode Clair, le mode Sombre ou le suivi automatique des préférences de votre système d'exploitation."
                />
              </div>
              <span className="text-[11px] text-[var(--rf-app-muted)] font-semibold">
                {themeBadgeLabel}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-[var(--rf-app-text)] text-xs">Mode d'affichage</div>
                <div className="text-[11px] text-[var(--rf-app-muted)] mt-0.5">
                  Appliqué immédiatement sur l'ensemble de l'application
                </div>
              </div>

              <ThemeSwitcher compact />
            </div>
          </div>

          {/* SECTION 4: Install PWA Application */}
          <div data-demo-id="parametres-pwa" className="rounded-2xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/60 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-[var(--rf-app-text)] font-bold text-sm">
              <Download className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
              <span>Installer l'application sur l'appareil</span>
              <HelpTooltip
                title="Application Web Progressive (PWA)"
                position="bottom"
                align="start"
                content="Ajoute un raccourci direct sur votre bureau ou votre écran d'accueil avec consultation des données mémorisées hors ligne."
              />
            </div>
            <p className="text-xs text-[var(--rf-app-text-secondary)] leading-relaxed">
              Ajoute Radiation France sur votre écran d'accueil (mobile ou ordinateur) pour un accès rapide et une consultation hors connexion.
            </p>
            <div className="pt-1">
              <PWAInstallButton className="w-full justify-center py-2" />
            </div>
          </div>

          {/* SECTION 5: Legal Mentions & Disclaimer */}
          {onOpenDisclaimer && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDisclaimer();
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-[var(--rf-app-text)] text-xs font-semibold transition cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
              <span>Consulter les mentions légales et limites d'usage</span>
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] flex items-center justify-between">
          <span className="text-xs text-[var(--rf-app-muted)]">Radiation France • Open Data</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] text-white dark:text-[#0D1824] text-xs font-semibold transition cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
