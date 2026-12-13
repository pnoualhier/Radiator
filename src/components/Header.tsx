import React from 'react';
import {
  Radio,
  Search,
  RefreshCw,
  Wifi,
  WifiOff,
  Menu,
  Settings,
  Sun,
  Moon,
  Monitor,
  Compass,
  FlaskConical,
  ShieldCheck,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useTheme } from '../context/ThemeContext';
import { HelpTooltip } from './HelpTooltip';

interface HeaderProps {
  onOpenSearch?: () => void;
  onOpenAdminSync?: () => void;
  isRefreshing?: boolean;
  onRefresh?: () => void;
  onNavigateToHealth?: () => void;
  onOpenOfflineCenter?: () => void;
  onOpenMenu?: () => void;
  onOpenSettings?: () => void;
  onOpenTour?: () => void;
  isDemoMode?: boolean;
  onToggleDemoMode?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenSearch,
  isRefreshing,
  onRefresh,
  onNavigateToHealth,
  onOpenOfflineCenter,
  onOpenMenu,
  onOpenSettings,
  onOpenTour,
  isDemoMode,
  onToggleDemoMode,
}) => {
  const isOnline = useOnlineStatus();
  const { theme, isLight, toggleTheme } = useTheme();

  const handleConnectivityClick = () => {
    if (!isOnline && onOpenOfflineCenter) {
      onOpenOfflineCenter();
    } else if (onNavigateToHealth) {
      onNavigateToHealth();
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--rf-app-border)] bg-[var(--rf-app-surface)]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 py-2.5 sm:py-3">
        {/* Left: Menu trigger + Identity */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          {onOpenMenu && (
            <button
              type="button"
              onClick={onOpenMenu}
              data-demo-id="header-menu"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-[var(--rf-app-text)] hover:bg-[var(--rf-app-border)]/40 transition cursor-pointer"
              aria-label="Ouvrir le menu de navigation"
              title="Menu principal"
            >
              <Menu className="w-4 h-4 text-[#174A68] dark:text-[#62B8E4]" />
            </button>
          )}

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#174A68] text-white dark:bg-[#287CA5]">
            <Radio className="w-4 h-4" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-sm sm:text-base font-bold tracking-tight text-[var(--rf-app-text)] truncate">
                Radiation France
              </span>
              <HelpTooltip
                title="À propos de Radiation France"
                position="bottom"
                align="start"
                content="Observatoire indépendant de consultation des mesures radiologiques environnementales (réseaux institutionnels Téléray, HydroTéléray, OPERA-Air, EURDEP et réseaux citoyens OpenRadiation, Safecast), avec affichage systématique de la source et de l’ancienneté des relevés."
              />
            </div>
            <p className="text-xs text-[var(--rf-app-muted)] leading-none mt-0.5 hidden sm:block truncate">
              Surveillance radiologique environnementale · France
            </p>
          </div>
        </div>

        {/* Right: Clean utility actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Search button */}
          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              data-demo-id="header-recherche"
              className="flex items-center gap-1.5 rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] px-2.5 py-1.5 text-xs font-medium text-[var(--rf-app-text)] hover:bg-[var(--rf-app-border)]/40 transition cursor-pointer"
              aria-label="Rechercher une station ou une commune"
            >
              <Search className="w-3.5 h-3.5 text-[var(--rf-app-muted)]" />
              <span className="hidden md:inline">Rechercher</span>
            </button>
          )}

          {/* Connectivity pill */}
          <button
            type="button"
            onClick={handleConnectivityClick}
            title={
              isOnline
                ? 'Consulter la disponibilité réelle des réseaux'
                : 'Ouvrir le centre d’information hors connexion'
            }
            style={{
              backgroundColor: isOnline ? 'var(--rf-status-ok-bg)' : 'var(--rf-status-warn-bg)',
              borderColor: isOnline ? 'var(--rf-status-ok-border)' : 'var(--rf-status-warn-border)',
              color: isOnline ? 'var(--rf-status-ok-text)' : 'var(--rf-status-warn-text)',
            }}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold border transition cursor-pointer hover:opacity-90"
          >
            {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            <span>{isOnline ? 'Connecté' : 'Hors ligne'}</span>
          </button>

          {/* Demo / Real mode toggle */}
          {onToggleDemoMode && (
            <button
              type="button"
              onClick={onToggleDemoMode}
              style={
                isDemoMode
                  ? {
                      backgroundColor: 'var(--rf-status-demo-bg)',
                      borderColor: 'var(--rf-status-demo-border)',
                      color: 'var(--rf-status-demo-text)',
                    }
                  : undefined
              }
              title={
                isDemoMode
                  ? 'Mode démonstration actif (données d’essai). Cliquer pour revenir aux données réelles.'
                  : 'Basculer vers les données de démonstration pour test'
              }
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                isDemoMode
                  ? ''
                  : 'border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] text-[var(--rf-app-text-secondary)] hover:text-[var(--rf-app-text)]'
              }`}
            >
              {isDemoMode ? (
                <>
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>Démo</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-[#16A6A0]" />
                  <span className="hidden lg:inline">Données réelles</span>
                </>
              )}
            </button>
          )}

          {/* Tour trigger */}
          {onOpenTour && (
            <button
              type="button"
              onClick={onOpenTour}
              className="hidden xl:flex items-center gap-1.5 rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] px-2.5 py-1.5 text-xs font-medium text-[var(--rf-app-text-secondary)] hover:text-[var(--rf-app-text)] transition cursor-pointer"
              title="Guide de prise en main"
            >
              <Compass className="w-3.5 h-3.5 text-[#287CA5] dark:text-[#62B8E4]" />
              <span>Guide</span>
            </button>
          )}

          {/* Theme Quick Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            data-demo-id="header-theme"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] text-[var(--rf-app-text)] hover:bg-[var(--rf-app-border)]/40 transition cursor-pointer"
            title={
              theme === 'system'
                ? `Thème système (${isLight ? 'clair' : 'sombre'}) — cliquer pour inverser`
                : isLight
                ? 'Passer en thème sombre'
                : 'Passer en thème clair'
            }
            aria-label="Basculer le thème clair ou sombre"
          >
            {theme === 'system' ? (
              <Monitor className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
            ) : isLight ? (
              <Moon className="w-4 h-4 text-[#174A68]" />
            ) : (
              <Sun className="w-4 h-4 text-amber-400" />
            )}
          </button>

          {/* Refresh button */}
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] text-[var(--rf-app-text)] hover:bg-[var(--rf-app-border)]/40 transition disabled:opacity-50 cursor-pointer"
              title="Actualiser les mesures"
              aria-label="Actualiser les mesures"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#287CA5]' : ''}`} />
            </button>
          )}

          {/* Settings */}
          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              data-demo-id="header-parametres"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] text-[var(--rf-app-text)] hover:bg-[var(--rf-app-border)]/40 transition cursor-pointer"
              title="Paramètres, thème et mises à jour"
              aria-label="Paramètres"
            >
              <Settings className="w-4 h-4" />
            </button>
          )}

          <PWAInstallButton />
        </div>
      </div>
    </header>
  );
};
