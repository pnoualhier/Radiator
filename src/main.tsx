import { createRoot } from 'react-dom/client';
import { lazy, Suspense } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ThemeProvider } from './context/ThemeContext';
import LandingPage from './pages/LandingPage';
import './index.css';

const App = lazy(() => import('./App.tsx'));
const isLandingPage = window.location.pathname === '/';

window.addEventListener('error', (event) => {
  console.error('[RadiationFrance:GlobalError]', event.error || event.message);
  displayFatalErrorInUI(event.error?.message || event.message || 'Erreur inconnue');
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('[RadiationFrance:UnhandledRejection]', event.reason);
  const msg = event.reason instanceof Error ? event.reason.message : String(event.reason);
  displayFatalErrorInUI(msg);
});

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function displayFatalErrorInUI(errorMessage: string) {
  const root = document.getElementById('root');
  if (root && root.children.length <= 1) {
    root.innerHTML = `
      <div style="min-height: 100vh; background-color: var(--rf-app-bg, #F5F8FA); color: var(--rf-app-text, #193044); display: flex; align-items: center; justify-content: center; padding: 24px; font-family: 'DM Sans', system-ui, sans-serif;">
        <div style="max-width: 460px; width: 100%; background-color: var(--rf-app-surface, #FFFFFF); border: 1px solid var(--rf-app-border, #D7E2EA); border-radius: 18px; padding: 24px; text-align: center; box-shadow: 0 12px 30px rgba(16, 29, 43, 0.12);">
          <h2 style="font-size: 18px; font-weight: 700; margin: 0 0 8px;">Incident d’initialisation détecté</h2>
          <p style="font-size: 13px; color: var(--rf-app-muted, #627487); margin: 0 0 16px; line-height: 1.5;">
            L’application a intercepté une exception lors du démarrage. Vous pouvez recharger la page.
          </p>
          <div style="background-color: var(--rf-app-surface-2, #EDF3F7); border: 1px solid var(--rf-app-border, #D7E2EA); border-radius: 10px; padding: 12px; font-size: 12px; font-family: monospace; text-align: left; max-height: 120px; overflow-y: auto; margin-bottom: 20px; word-break: break-word;">
            ${escapeHtml(errorMessage)}
          </div>
          <button onclick="window.location.reload()" style="background-color: var(--rf-brand-primary, #174A68); color: var(--rf-brand-primary-fg, #FFFFFF); font-weight: 600; border: none; padding: 10px 20px; border-radius: 10px; cursor: pointer; font-size: 13px;">
            Recharger l’application
          </button>
        </div>
      </div>
    `;
  }
}

const rootElement = document.getElementById('root');

if (!rootElement) {
  const fallbackDiv = document.createElement('div');
  fallbackDiv.id = 'root';
  document.body.appendChild(fallbackDiv);
}

try {
  const target = document.getElementById('root')!;
  const root = createRoot(target);
  root.render(
    <ErrorBoundary>
      {isLandingPage ? (
        <LandingPage />
      ) : (
        <ThemeProvider>
          <Suspense
            fallback={
              <div className="rf-boot-loader" aria-label="Chargement de l’application">
                <div className="rf-boot-spinner" />
                <div className="rf-boot-title">Radiation France</div>
                <div className="rf-boot-subtitle">Préparation de l’interface...</div>
              </div>
            }
          >
            <App />
          </Suspense>
        </ThemeProvider>
      )}
    </ErrorBoundary>
  );
} catch (err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  displayFatalErrorInUI(message);
}
