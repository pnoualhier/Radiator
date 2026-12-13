import React from 'react';
import type { NavTab } from './Navigation';
import {
  X,
  Home,
  Map,
  Radio,
  GitCompare,
  History,
  Activity,
  Layers,
  AlertTriangle,
  Database,
  BookOpen,
  Settings,
  ShieldAlert,
  Compass,
  Wifi,
  WifiOff,
  ChevronRight,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { ThemeSwitcher } from './ui/primitives';

interface HamburgerMenuProps {
  isOpen: boolean;
  onClose: () => void;
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onOpenSettings: () => void;
  onOpenDisclaimer: () => void;
  onOpenTour: () => void;
  onOpenOfflineCenter?: () => void;
  alertCount?: number;
  knownStationsCount?: number;
  sourcesOnlineCount?: number;
  totalSourcesCount?: number;
}

interface NavCategory {
  title: string;
  items: {
    id?: NavTab;
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    action?: () => void;
    badge?: string | number;
    offlineSupported?: boolean;
  }[];
}

export const HamburgerMenu: React.FC<HamburgerMenuProps> = ({
  isOpen,
  onClose,
  currentTab,
  onTabChange,
  onOpenSettings,
  onOpenDisclaimer,
  onOpenTour,
  onOpenOfflineCenter,
  alertCount = 0,
  knownStationsCount,
  sourcesOnlineCount,
  totalSourcesCount,
}) => {
  const isOnline = useOnlineStatus();

  if (!isOpen) return null;

  const handleSelectTab = (tab: NavTab) => {
    onTabChange(tab);
    onClose();
  };

  const stationsDesc =
    typeof knownStationsCount === 'number' && knownStationsCount > 0
      ? `${knownStationsCount} balises et points de mesure référencés`
      : 'Carte interactive des points de mesure disponibles';

  const healthDesc =
    typeof sourcesOnlineCount === 'number' && typeof totalSourcesCount === 'number' && totalSourcesCount > 0
      ? `${sourcesOnlineCount} sur ${totalSourcesCount} sources actuellement joignables`
      : 'État de synchronisation et vérifications des flux';

  const categories: NavCategory[] = [
    {
      title: 'Surveillance et carte',
      items: [
        {
          id: 'home',
          label: 'Synthèse nationale',
          description: 'Lecture rapide de la situation et accès directs',
          icon: Home,
          offlineSupported: true,
        },
        {
          id: 'map',
          label: 'Carte interactive',
          description: stationsDesc,
          icon: Map,
          offlineSupported: true,
        },
        {
          id: 'stations',
          label: 'Annuaire des stations',
          description: 'Recherche, filtres par réseau et stations favorites',
          icon: Radio,
          offlineSupported: true,
        },
      ],
    },
    {
      title: 'Analyses comparatives',
      items: [
        {
          id: 'compare',
          label: 'Comparer des stations',
          description: 'Courbes comparables de même grandeur et même unité',
          icon: GitCompare,
          offlineSupported: true,
        },
        {
          id: 'types',
          label: 'Types de mesure',
          description: 'Débit de dose gamma, aérosols atmosphériques, eaux',
          icon: Layers,
          offlineSupported: true,
        },
        {
          id: 'timeline',
          label: 'Chronologie des événements',
          description: 'Repères documentés et contexte météorologique',
          icon: History,
          offlineSupported: true,
        },
      ],
    },
    {
      title: 'Réseau, alertes et provenance',
      items: [
        {
          id: 'alerts',
          label: 'Alertes officielles',
          description: 'Registre des alertes et statut du connecteur officiel',
          icon: AlertTriangle,
          badge: alertCount > 0 ? alertCount : undefined,
          offlineSupported: false,
        },
        {
          id: 'health',
          label: 'Fiabilité du réseau',
          description: healthDesc,
          icon: Activity,
          offlineSupported: false,
        },
        {
          id: 'sources',
          label: 'Sources et licences',
          description: 'Téléray, HydroTéléray, OPERA-Air, EURDEP, citoyens',
          icon: Database,
          offlineSupported: true,
        },
      ],
    },
    {
      title: 'Pédagogie et mentions',
      items: [
        {
          id: 'info',
          label: 'Comprendre & Méthodologie',
          description: 'Unités, valeurs habituelles, radon, pluie et limites',
          icon: BookOpen,
          offlineSupported: true,
        },
        {
          label: 'Visite guidée',
          description: 'Découvrir les repères essentiels de l’interface',
          icon: Compass,
          offlineSupported: true,
          action: () => {
            onClose();
            onOpenTour();
          },
        },
        {
          label: 'Mentions légales et avertissement',
          description: 'Portée informative et limites d’interprétation',
          icon: ShieldAlert,
          offlineSupported: true,
          action: () => {
            onClose();
            onOpenDisclaimer();
          },
        },
      ],
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex bg-black/55 backdrop-blur-xs">
      <aside
        aria-label="Menu de navigation latéral"
        data-demo-id="menu-lateral"
        className="w-full max-w-sm bg-[var(--rf-app-surface)] border-r border-[var(--rf-app-border)] flex flex-col h-full shadow-2xl text-[var(--rf-app-text)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[var(--rf-app-border)]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#174A68] text-white dark:bg-[#287CA5]">
              <Radio className="w-4 h-4" />
            </div>
            <div>
              <div className="font-display font-bold text-sm text-[var(--rf-app-text)]">
                Radiation France
              </div>
              <p className="text-xs text-[var(--rf-app-muted)]">Navigation complète</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--rf-app-muted)] hover:text-[var(--rf-app-text)] hover:bg-[var(--rf-app-surface-2)] transition cursor-pointer"
            aria-label="Fermer le menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Theme + Quick Actions */}
        <div className="p-4 border-b border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/50 space-y-3">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-[var(--rf-app-muted)]">Apparence</span>
            <ThemeSwitcher className="w-full" compact />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSettings();
              }}
              className="flex items-center justify-center gap-1.5 p-2 rounded-xl bg-[var(--rf-app-surface)] hover:bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-xs font-semibold text-[var(--rf-app-text)] transition cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5 text-[#174A68] dark:text-[#62B8E4]" />
              <span>Paramètres</span>
            </button>

            {onOpenOfflineCenter && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenOfflineCenter();
                }}
                data-demo-id="menu-horsligne"
                className="flex items-center justify-center gap-1.5 p-2 rounded-xl bg-[var(--rf-app-surface)] hover:bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-xs font-semibold text-[var(--rf-app-text)] transition cursor-pointer"
              >
                <WifiOff className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Hors ligne</span>
              </button>
            )}
          </div>
        </div>

        {/* Categories */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {categories.map((cat, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="text-xs font-semibold text-[var(--rf-app-muted)] px-2">
                {cat.title}
              </div>

              <div className="space-y-1">
                {cat.items.map((item, itemIdx) => {
                  const Icon = item.icon;
                  const isActive = item.id && currentTab === item.id;

                  return (
                    <button
                      key={itemIdx}
                      type="button"
                      onClick={() => {
                        if (item.action) item.action();
                        else if (item.id) handleSelectTab(item.id);
                      }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl transition text-left cursor-pointer ${
                        isActive
                          ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824]'
                          : 'hover:bg-[var(--rf-app-surface-2)] text-[var(--rf-app-text)]'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0 pr-2">
                        <Icon
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            isActive ? '' : 'text-[#287CA5] dark:text-[#62B8E4]'
                          }`}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-semibold">{item.label}</span>
                            {item.offlineSupported !== undefined && (
                              <span
                                className={`text-[10px] font-medium px-1.5 py-0.5 rounded-md ${
                                  isActive
                                    ? 'bg-white/20 text-current'
                                    : item.offlineSupported
                                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                                    : 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                                }`}
                              >
                                {item.offlineSupported ? 'Hors ligne' : 'Réseau requis'}
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-xs truncate mt-0.5 ${
                              isActive ? 'opacity-85' : 'text-[var(--rf-app-muted)]'
                            }`}
                          >
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {item.badge !== undefined && (
                          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white tabular-data">
                            {item.badge}
                          </span>
                        )}
                        <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="pt-2 border-t border-[var(--rf-app-border)] space-y-2">
            <div className="text-xs font-semibold text-[var(--rf-app-muted)] px-1">
              Application installable
            </div>
            <PWAInstallButton className="w-full justify-center py-2.5" />
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/50 flex items-center justify-between text-xs text-[var(--rf-app-muted)]">
          <div className="flex items-center gap-1.5">
            {isOnline ? (
              <>
                <Wifi className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="font-medium text-[var(--rf-app-text)]">Connecté</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span className="font-medium text-[var(--rf-app-text)]">Hors ligne</span>
              </>
            )}
          </div>
          <span className="tabular-data">Radiation France</span>
        </div>
      </aside>

      <div className="flex-1" onClick={onClose} />
    </div>
  );
};
