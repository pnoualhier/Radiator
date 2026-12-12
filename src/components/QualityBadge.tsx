import React from 'react';
import { evaluateMeasurementQuality, type QualityStatus } from '../utils/quality';
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  MinusCircle,
} from 'lucide-react';

interface QualityBadgeProps {
  measuredAt?: string | null;
  qualityStatus?: QualityStatus | string;
  sourceCode?: string;
  measurementType?: string;
  dataNature?: string;
  variant?: 'full' | 'compact' | 'pill' | 'minimal';
  showTimestamp?: boolean;
  align?: 'left' | 'center' | 'right';
  className?: string;
}

function getStatusIcon(status: QualityStatus) {
  switch (status) {
    case 'VALID':
      return <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />;
    case 'STALE':
      return <Clock className="w-3.5 h-3.5 shrink-0" />;
    case 'SUSPECT':
      return <AlertTriangle className="w-3.5 h-3.5 shrink-0" />;
    case 'INVALID':
      return <AlertOctagon className="w-3.5 h-3.5 shrink-0" />;
    default:
      return <MinusCircle className="w-3.5 h-3.5 shrink-0" />;
  }
}

export const QualityBadge: React.FC<QualityBadgeProps> = ({
  measuredAt,
  qualityStatus,
  sourceCode,
  measurementType,
  dataNature,
  variant = 'full',
  showTimestamp = true,
  align = 'right',
  className = '',
}) => {
  const q = evaluateMeasurementQuality(
    measuredAt,
    qualityStatus,
    sourceCode,
    measurementType,
    dataNature
  );

  const icon = getStatusIcon(q.status);

  const alignClasses =
    align === 'left'
      ? 'items-start text-left'
      : align === 'center'
      ? 'items-center text-center'
      : 'items-end text-right';

  if (variant === 'full') {
    return (
      <div className={`flex flex-col ${alignClasses} ${className}`}>
        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg border text-xs font-semibold ${q.badgeBg} ${q.badgeBorder} ${q.textColor}`}
          title={q.description}
        >
          {icon}
          <span>{q.badgeLabel}</span>
        </div>

        {showTimestamp && (
          <div className="flex items-center gap-1 text-xs text-[var(--rf-app-muted)] mt-1 tabular-data">
            <Clock className="w-3 h-3 shrink-0" />
            <span>{q.relativeTime}</span>
          </div>
        )}
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`inline-flex items-center gap-2 text-xs ${className}`}>
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-xs font-semibold ${q.badgeBg} ${q.badgeBorder} ${q.textColor}`}
          title={q.description}
        >
          {icon}
          <span>{q.badgeLabel}</span>
        </span>
        {showTimestamp && (
          <span className="text-xs text-[var(--rf-app-muted)] truncate tabular-data">
            {q.relativeTime}
          </span>
        )}
      </div>
    );
  }

  if (variant === 'pill') {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs ${q.badgeBg} ${q.badgeBorder} ${q.textColor} ${className}`}
        title={`${q.badgeLabel} — ${q.description}`}
      >
        {icon}
        <span className="font-semibold">{q.badgeLabel}</span>
        {showTimestamp && (
          <>
            <span aria-hidden="true">·</span>
            <span className="opacity-85 tabular-data">{q.relativeTime}</span>
          </>
        )}
      </div>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-semibold ${q.textColor} ${className}`}
      title={`${q.badgeLabel} : ${q.relativeTime}`}
    >
      {icon}
      <span>{q.badgeLabel}</span>
    </span>
  );
};
