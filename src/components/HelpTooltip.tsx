import React, { useState, useRef, useEffect } from 'react';
import { HelpCircle, Info, X } from 'lucide-react';

export interface HelpTooltipProps {
  content: React.ReactNode;
  title?: string;
  className?: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'center' | 'start' | 'end';
  iconSize?: 'sm' | 'md' | 'lg';
  variant?: 'amber' | 'sky' | 'emerald' | 'slate';
  children?: React.ReactNode;
}

export const HelpTooltip: React.FC<HelpTooltipProps> = ({
  content,
  title,
  className = '',
  position = 'top',
  align = 'center',
  iconSize = 'sm',
  variant = 'sky',
  children,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 220);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    };
  }, [isOpen]);

  let positionClass = '';

  if (position === 'bottom') {
    positionClass = 'top-full mt-2';
  } else if (position === 'left') {
    positionClass = 'right-full mr-2 top-1/2 -translate-y-1/2';
  } else if (position === 'right') {
    positionClass = 'left-full ml-2 top-1/2 -translate-y-1/2';
  } else {
    positionClass = 'bottom-full mb-2';
  }

  if (position === 'top' || position === 'bottom') {
    if (align === 'start') {
      positionClass += ' left-0';
    } else if (align === 'end') {
      positionClass += ' right-0';
    } else {
      positionClass += ' left-1/2 -translate-x-1/2';
    }
  }

  const iconDimensions =
    iconSize === 'lg' ? 'w-4 h-4' : iconSize === 'md' ? 'w-3.5 h-3.5' : 'w-3.5 h-3.5';

  const variantBtn = {
    amber:
      'text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700/60 hover:bg-amber-50 dark:hover:bg-amber-950/50',
    sky: 'text-[#174A68] dark:text-[#62B8E4] border-[var(--rf-app-border)] hover:bg-[var(--rf-app-surface-2)]',
    emerald:
      'text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700/60 hover:bg-emerald-50 dark:hover:bg-emerald-950/50',
    slate:
      'text-[var(--rf-app-muted)] border-[var(--rf-app-border)] hover:text-[var(--rf-app-text)] hover:bg-[var(--rf-app-surface-2)]',
  }[variant];

  return (
    <div
      className={`relative inline-flex items-center ${className}`}
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children ? (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen(!isOpen);
          }}
          className="cursor-help"
        >
          {children}
        </div>
      ) : (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen(!isOpen);
          }}
          className={`p-1 rounded-full border bg-[var(--rf-app-surface)] transition cursor-pointer ${variantBtn}`}
          aria-label={title || 'Information explicative'}
          aria-expanded={isOpen}
          title={title || 'Afficher l’explication'}
        >
          <HelpCircle className={iconDimensions} />
        </button>
      )}

      {isOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute z-[60] ${positionClass} w-72 sm:w-80 max-w-[calc(100vw-2rem)] rounded-2xl bg-[var(--rf-app-surface-elevated)] border border-[var(--rf-app-border-strong)] p-3.5 shadow-xl text-xs text-[var(--rf-app-text)] pointer-events-auto`}
          role="tooltip"
        >
          <div className="flex items-start justify-between gap-2 border-b border-[var(--rf-app-border)] pb-2 mb-2">
            <span className="font-semibold text-[#174A68] dark:text-[#62B8E4] text-xs flex items-center gap-1.5 leading-snug">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>{title || 'Explication'}</span>
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-md text-[var(--rf-app-muted)] hover:text-[var(--rf-app-text)] hover:bg-[var(--rf-app-surface-2)] transition shrink-0"
              aria-label="Fermer l’infobulle"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="text-xs text-[var(--rf-app-text-secondary)] leading-relaxed space-y-1.5">
            {content}
          </div>
        </div>
      )}
    </div>
  );
};
