import React from 'react';
import {
  Home,
  Map,
  Radio,
  AlertTriangle,
  BookOpen,
  Database,
  Layers,
  Activity,
  GitCompare,
  History,
} from 'lucide-react';

export type NavTab =
  | 'home'
  | 'map'
  | 'stations'
  | 'compare'
  | 'timeline'
  | 'health'
  | 'types'
  | 'alerts'
  | 'sources'
  | 'info';

interface NavigationProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  alertCount?: number;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentTab,
  onTabChange,
  alertCount = 0,
}) => {
  const tabs = [
    { id: 'home' as NavTab, label: 'Synthèse', mobileLabel: 'Accueil', icon: Home },
    { id: 'map' as NavTab, label: 'Carte', mobileLabel: 'Carte', icon: Map },
    { id: 'stations' as NavTab, label: 'Stations', mobileLabel: 'Stations', icon: Radio },
    { id: 'compare' as NavTab, label: 'Comparer', mobileLabel: 'Comparer', icon: GitCompare },
    { id: 'timeline' as NavTab, label: 'Chronologie', mobileLabel: 'Chrono', icon: History },
    { id: 'health' as NavTab, label: 'Fiabilité réseau', mobileLabel: 'Fiabilité', icon: Activity },
    { id: 'types' as NavTab, label: 'Types de mesure', mobileLabel: 'Mesures', icon: Layers },
    {
      id: 'alerts' as NavTab,
      label: 'Alertes',
      mobileLabel: 'Alertes',
      icon: AlertTriangle,
      badge: alertCount > 0 ? alertCount : undefined,
    },
    { id: 'sources' as NavTab, label: 'Sources', mobileLabel: 'Sources', icon: Database },
    { id: 'info' as NavTab, label: 'Comprendre', mobileLabel: 'Guide', icon: BookOpen },
  ];

  return (
    <>
      {/* Desktop Horizontal Navigation */}
      <nav
        aria-label="Navigation principale"
        className="hidden md:block border-b border-[var(--rf-app-border)] bg-[var(--rf-app-surface)]/80"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-2">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const isActive = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824] shadow-xs'
                      : 'text-[var(--rf-app-text-secondary)] hover:text-[var(--rf-app-text)] hover:bg-[var(--rf-app-surface-2)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && (
                    <span className="inline-flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white tabular-data">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navigation mobile"
        className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t border-[var(--rf-app-border)] bg-[var(--rf-app-surface)]/95 backdrop-blur-lg px-2 py-1.5 safe-area-inset-bottom"
      >
        <div className="flex items-center justify-between overflow-x-auto no-scrollbar gap-1">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                data-demo-id={`nav-${tab.id}`}
                type="button"
                onClick={() => onTabChange(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center py-1 px-2 min-w-[58px] rounded-xl transition relative shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#174A68] dark:text-[#62B8E4] font-bold bg-[var(--rf-app-surface-2)]'
                    : 'text-[var(--rf-app-muted)] hover:text-[var(--rf-app-text)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] mt-0.5 truncate max-w-[64px]">{tab.mobileLabel}</span>
                {tab.badge !== undefined && (
                  <span className="absolute top-0.5 right-1 flex h-3.5 min-w-3.5 px-1 items-center justify-center rounded-full bg-red-600 text-[9px] font-bold text-white tabular-data">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
