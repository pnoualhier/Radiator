import React, { useState } from 'react';
import { RefreshCw, Key, Shield, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { ApiService } from '../services/api';

interface SyncAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSyncComplete?: () => void;
}

export const SyncAdminModal: React.FC<SyncAdminModalProps> = ({
  isOpen,
  onClose,
  onSyncComplete,
}) => {
  const [adminKey, setAdminKey] = useState('');
  const [sourceCode, setSourceCode] = useState('TELERAY');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  if (!isOpen) return null;

  const handleSync = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminKey.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const res = await ApiService.triggerSync(sourceCode, adminKey.trim());
      setResult({
        success: true,
        message: `Synchronisation ${sourceCode} terminée (${res.message || 'Succès'}).`,
      });
      if (onSyncComplete) onSyncComplete();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : undefined;
      setResult({
        success: false,
        message: msg || 'Échec de synchronisation. Vérifiez la clé administrateur.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sync-admin-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-2xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border-strong)] shadow-2xl p-5 sm:p-6 text-[var(--rf-app-text)]">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--rf-app-border)]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[var(--rf-status-info-bg)] text-[var(--rf-status-info-text)] border border-[var(--rf-status-info-border)]">
              <Shield className="w-4 h-4" />
            </div>
            <h3 id="sync-admin-title" className="text-base font-bold text-[var(--rf-app-text)]">
              Administration — Synchronisation
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--rf-app-muted)] hover:text-[var(--rf-app-text)] hover:bg-[var(--rf-app-surface-2)] transition cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSync} className="mt-4 space-y-4">
          <div>
            <label htmlFor="sync-source-select" className="block text-xs font-semibold text-[var(--rf-app-text-secondary)] mb-1.5">
              Réseau source
            </label>
            <select
              id="sync-source-select"
              value={sourceCode}
              onChange={e => setSourceCode(e.target.value)}
              className="w-full rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] px-3 py-2 text-xs text-[var(--rf-app-text)] focus:outline-none focus:border-[#287CA5]"
            >
              <option value="TELERAY">Téléray / ASNR-IRSN</option>
              <option value="EURDEP">EURDEP (Europe)</option>
              <option value="OPENRADIATION">OpenRadiation (Citoyen)</option>
              <option value="SAFECAST">Safecast (Mondial)</option>
            </select>
          </div>

          <div>
            <label htmlFor="sync-admin-key" className="block text-xs font-semibold text-[var(--rf-app-text-secondary)] mb-1.5">
              Clé d'administration (ADMIN_API_KEY)
            </label>
            <div className="relative">
              <Key className="w-4 h-4 absolute left-3 top-2.5 text-[var(--rf-app-muted)]" />
              <input
                id="sync-admin-key"
                type="password"
                value={adminKey}
                onChange={e => setAdminKey(e.target.value)}
                placeholder="Entrez votre clé d'administration..."
                required
                className="w-full rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] pl-9 pr-3 py-2 text-xs text-[var(--rf-app-text)] placeholder:text-[var(--rf-app-muted)] focus:outline-none focus:border-[#287CA5]"
              />
            </div>
            <p className="text-[11px] text-[var(--rf-app-muted)] mt-1.5">
              Requiert le jeton configuré côté serveur pour déclencher l'ingestion manuelle.
            </p>
          </div>

          {result && (
            <div
              className="p-3 rounded-xl border text-xs flex items-start gap-2"
              style={{
                backgroundColor: result.success ? 'var(--rf-status-ok-bg)' : 'var(--rf-status-alert-bg)',
                borderColor: result.success ? 'var(--rf-status-ok-border)' : 'var(--rf-status-alert-border)',
                color: result.success ? 'var(--rf-status-ok-text)' : 'var(--rf-status-alert-text)',
              }}
            >
              {result.success ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{result.message}</span>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] py-2 text-xs font-semibold text-[var(--rf-app-text-secondary)] hover:text-[var(--rf-app-text)] transition cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] py-2 text-xs font-semibold text-white dark:text-[#0D1824] transition disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Synchronisation...' : 'Lancer la synchro'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
