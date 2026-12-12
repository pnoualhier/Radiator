import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Download, Share, PlusSquare, X } from 'lucide-react';

export const PWAInstallButton: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center gap-1.5 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] text-white dark:text-[#0D1824] px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${className}`}
        aria-label="Installer l’application sur votre appareil"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>Installer</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center gap-1.5 rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-border)]/40 px-2.5 py-1.5 text-xs font-semibold text-[var(--rf-app-text)] transition cursor-pointer ${className}`}
          aria-label="Installer sur iOS"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>Installer</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-2xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] p-6 shadow-2xl text-[var(--rf-app-text)]">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--rf-app-border)]">
                <h3 className="text-base font-bold flex items-center gap-2">
                  <Download className="w-4 h-4 text-[#174A68] dark:text-[#62B8E4]" />
                  Installer sur iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="rounded-lg p-1 text-[var(--rf-app-muted)] hover:text-[var(--rf-app-text)] hover:bg-[var(--rf-app-surface-2)]"
                  aria-label="Fermer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-xs text-[var(--rf-app-text-secondary)]">
                <div className="flex items-start gap-3">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--rf-app-surface-2)] text-[#174A68] dark:text-[#62B8E4] font-bold">
                    1
                  </div>
                  <p>
                    Appuyez sur le bouton <strong>Partager</strong>{' '}
                    <Share className="inline w-3.5 h-3.5 mx-0.5 text-[#287CA5]" /> dans Safari.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--rf-app-surface-2)] text-[#174A68] dark:text-[#62B8E4] font-bold">
                    2
                  </div>
                  <p>
                    Sélectionnez <strong>Sur l’écran d’accueil</strong>{' '}
                    <PlusSquare className="inline w-3.5 h-3.5 mx-0.5 text-[#16A6A0]" />.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--rf-app-surface-2)] text-[#174A68] dark:text-[#62B8E4] font-bold">
                    3
                  </div>
                  <p>
                    Touchez <strong>Ajouter</strong> pour accéder aux données mises en cache hors ligne.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] py-2.5 text-xs font-semibold text-white dark:text-[#0D1824] transition"
              >
                Compris
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
