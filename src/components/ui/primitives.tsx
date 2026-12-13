import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Info,
  MinusCircle,
  FlaskConical,
  Sun,
  Moon,
  Monitor,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { useTheme, type AppTheme } from '../../context/ThemeContext';

/* ============================================================
 * Card
 * ============================================================ */
export type CardVariant = 'default' | 'subtle' | 'elevated';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({
  variant = 'default',
  padding = 'md',
  className = '',
  children,
  ...rest
}) => {
  const variantClasses: Record<CardVariant, string> = {
    default: 'bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] shadow-xs',
    subtle: 'bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)]',
    elevated: 'bg-[var(--rf-app-surface-elevated)] border border-[var(--rf-app-border-strong)] shadow-sm',
  };

  const padClasses = {
    none: '',
    sm: 'p-3 sm:p-4',
    md: 'p-4 sm:p-5',
    lg: 'p-5 sm:p-6',
  }[padding];

  return (
    <div
      className={`rounded-2xl text-[var(--rf-app-text)] ${variantClasses[variant]} ${padClasses} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};

/* ============================================================
 * PageHeader
 * ============================================================ */
interface PageHeaderProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  meta?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  eyebrow,
  icon,
  actions,
  meta,
  className = '',
}) => {
  return (
    <section
      className={`rounded-2xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] p-5 sm:p-6 shadow-xs ${className}`}
    >
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          {eyebrow && (
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174A68] dark:text-[#62B8E4]">
              {icon}
              <span>{eyebrow}</span>
            </div>
          )}
          <div className="flex items-start gap-3">
            {!eyebrow && icon && (
              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-[#174A68] dark:text-[#62B8E4]">
                {icon}
              </div>
            )}
            <div className="space-y-1">
              <h1 className="text-xl sm:text-2xl font-bold text-[var(--rf-app-text)] leading-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="text-sm text-[var(--rf-app-text-secondary)] leading-relaxed">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          {meta && <div className="pt-1 flex flex-wrap items-center gap-2">{meta}</div>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
      </div>
    </section>
  );
};

/* ============================================================
 * SectionHeader
 * ============================================================ */
interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  icon,
  action,
  className = '',
}) => {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${className}`}>
      <div className="flex items-start gap-2.5">
        {icon && (
          <span className="mt-0.5 text-[#174A68] dark:text-[#62B8E4] shrink-0">{icon}</span>
        )}
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[var(--rf-app-text)]">{title}</h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[var(--rf-app-muted)] mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};

/* ============================================================
 * StatusPill (Icon + Label + Semantic Colors — never color alone)
 * ============================================================ */
export type SemanticTone = 'ok' | 'warn' | 'alert' | 'info' | 'neutral' | 'demo';

interface StatusPillProps {
  tone: SemanticTone;
  label: string;
  icon?: React.ReactNode;
  title?: string;
  className?: string;
}

export const StatusPill: React.FC<StatusPillProps> = ({
  tone,
  label,
  icon,
  title,
  className = '',
}) => {
  const toneStyles: Record<SemanticTone, { style: React.CSSProperties; defaultIcon: React.ReactNode }> = {
    ok: {
      style: {
        backgroundColor: 'var(--rf-status-ok-bg)',
        borderColor: 'var(--rf-status-ok-border)',
        color: 'var(--rf-status-ok-text)',
      },
      defaultIcon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
    },
    warn: {
      style: {
        backgroundColor: 'var(--rf-status-warn-bg)',
        borderColor: 'var(--rf-status-warn-border)',
        color: 'var(--rf-status-warn-text)',
      },
      defaultIcon: <AlertTriangle className="w-3.5 h-3.5 shrink-0" />,
    },
    alert: {
      style: {
        backgroundColor: 'var(--rf-status-alert-bg)',
        borderColor: 'var(--rf-status-alert-border)',
        color: 'var(--rf-status-alert-text)',
      },
      defaultIcon: <AlertOctagon className="w-3.5 h-3.5 shrink-0" />,
    },
    info: {
      style: {
        backgroundColor: 'var(--rf-status-info-bg)',
        borderColor: 'var(--rf-status-info-border)',
        color: 'var(--rf-status-info-text)',
      },
      defaultIcon: <Info className="w-3.5 h-3.5 shrink-0" />,
    },
    neutral: {
      style: {
        backgroundColor: 'var(--rf-status-neutral-bg)',
        borderColor: 'var(--rf-status-neutral-border)',
        color: 'var(--rf-status-neutral-text)',
      },
      defaultIcon: <MinusCircle className="w-3.5 h-3.5 shrink-0" />,
    },
    demo: {
      style: {
        backgroundColor: 'var(--rf-status-demo-bg)',
        borderColor: 'var(--rf-status-demo-border)',
        color: 'var(--rf-status-demo-text)',
      },
      defaultIcon: <FlaskConical className="w-3.5 h-3.5 shrink-0" />,
    },
  };

  const current = toneStyles[tone];

  return (
    <span
      style={current.style}
      title={title}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${className}`}
    >
      {icon ?? current.defaultIcon}
      <span>{label}</span>
    </span>
  );
};

/* ============================================================
 * MetricCard
 * ============================================================ */
interface MetricCardProps {
  label: string;
  value: string | number;
  unit?: string;
  hint?: string;
  tone?: SemanticTone;
  statusLabel?: string;
  icon?: React.ReactNode;
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  unit,
  hint,
  tone,
  statusLabel,
  icon,
  className = '',
}) => {
  return (
    <Card padding="sm" className={`flex flex-col justify-between gap-2 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--rf-app-muted)]">{label}</span>
        {icon && <span className="text-[#287CA5] dark:text-[#62B8E4] shrink-0">{icon}</span>}
      </div>

      <div className="flex items-baseline gap-1.5 flex-wrap">
        <span className="text-2xl font-bold tabular-data text-[var(--rf-app-text)]">
          {value}
        </span>
        {unit && (
          <span className="text-xs font-medium text-[var(--rf-app-muted)]">{unit}</span>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 flex-wrap">
        {hint && <span className="text-xs text-[var(--rf-app-text-secondary)]">{hint}</span>}
        {tone && statusLabel && (
          <StatusPill tone={tone} label={statusLabel} className="text-[11px] py-0.5 px-2" />
        )}
      </div>
    </Card>
  );
};

/* ============================================================
 * ScientificDisclosure (Level 2 Collapsible Technical Panel)
 * ============================================================ */
interface ScientificDisclosureProps {
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  badge?: string;
  children: React.ReactNode;
  className?: string;
}

export const ScientificDisclosure: React.FC<ScientificDisclosureProps> = ({
  title,
  subtitle = 'Valeurs exactes, horodatages, incertitudes et méthode de mesure',
  defaultOpen = false,
  badge = 'Niveau 2 · Données scientifiques',
  children,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div
      className={`rounded-2xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] overflow-hidden ${className}`}
    >
      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 text-left hover:bg-[var(--rf-app-surface-2)]/70 transition cursor-pointer"
      >
        <div className="space-y-0.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-[var(--rf-app-text)]">{title}</span>
            {badge && (
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-[var(--rf-app-muted)]">
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs text-[var(--rf-app-muted)] truncate">{subtitle}</p>
          )}
        </div>
        <span className="flex items-center gap-1 text-xs font-semibold text-[#174A68] dark:text-[#62B8E4] shrink-0">
          <span className="hidden sm:inline">{isOpen ? 'Masquer' : 'Afficher'}</span>
          {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </span>
      </button>

      {isOpen && (
        <div className="border-t border-[var(--rf-app-border)] p-4 sm:p-5 bg-[var(--rf-app-surface-2)]/35">
          {children}
        </div>
      )}
    </div>
  );
};

/* ============================================================
 * StateNotice (Loading / Empty / Error consistent states)
 * ============================================================ */
interface StateNoticeProps {
  mode: 'loading' | 'empty' | 'error';
  title: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  action?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export const StateNotice: React.FC<StateNoticeProps> = ({
  mode,
  title,
  description,
  onRetry,
  retryLabel = 'Réessayer',
  action,
  children,
  className = '',
}) => {
  return (
    <Card className={`text-center py-8 px-5 ${className}`}>
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)]">
        {mode === 'loading' && (
          <Loader2 className="w-5 h-5 animate-spin text-[#287CA5] dark:text-[#62B8E4]" />
        )}
        {mode === 'empty' && (
          <Info className="w-5 h-5 text-[var(--rf-app-muted)]" />
        )}
        {mode === 'error' && (
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
        )}
      </div>
      <h3 className="text-base font-bold text-[var(--rf-app-text)]">{title}</h3>
      {description && (
        <p className="mt-1.5 text-sm text-[var(--rf-app-text-secondary)] max-w-lg mx-auto leading-relaxed">
          {description}
        </p>
      )}
      {(onRetry || action) && (
        <div className="mt-4 flex items-center justify-center gap-2">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] text-white dark:text-[#0D1824] px-4 py-2 text-xs font-semibold transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{retryLabel}</span>
            </button>
          )}
          {action}
        </div>
      )}
      {children && <div className="mt-6 text-left">{children}</div>}
    </Card>
  );
};

/* ============================================================
 * ThemeSwitcher (Light / Dark / System 3-way control)
 * ============================================================ */
export const ThemeSwitcher: React.FC<{ compact?: boolean; className?: string }> = ({
  compact = false,
  className = '',
}) => {
  const { theme, setTheme } = useTheme();

  const options: { id: AppTheme; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'light', label: 'Clair', icon: Sun },
    { id: 'dark', label: 'Sombre', icon: Moon },
    { id: 'system', label: 'Système', icon: Monitor },
  ];

  return (
    <div
      role="group"
      aria-label="Choix du thème d’affichage"
      className={`inline-grid grid-cols-3 rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] p-1 gap-1 ${className}`}
    >
      {options.map(opt => {
        const Icon = opt.icon;
        const active = theme === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setTheme(opt.id)}
            data-demo-id={`theme-${opt.id}`}
            aria-pressed={active}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg ${
              compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-xs'
            } font-semibold transition cursor-pointer ${
              active
                ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824] shadow-xs'
                : 'text-[var(--rf-app-text-secondary)] hover:text-[var(--rf-app-text)] hover:bg-[var(--rf-app-surface)]/70'
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
};
