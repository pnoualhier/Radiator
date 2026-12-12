// Desktop entry point: runs the Radiator server locally and opens the app in the
// default browser. Compiled into standalone executables with `bun build --compile`
// (see scripts/build-desktop.sh). The built frontend (dist/) ships next to the binary.
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';

const exeDir = path.dirname(process.execPath);
const candidates = [
  process.env.RADIATOR_DIST_DIR,
  path.join(exeDir, 'dist'),
  path.join(exeDir, '..', 'share', 'radiator', 'dist'),
  path.join(exeDir, '..', 'Resources', 'dist'),
].filter(Boolean) as string[];
const distDir = candidates.find(d => fs.existsSync(path.join(d, 'index.html')));
if (!distDir) {
  console.error('Radiator : dossier "dist" introuvable. Cherché dans :\n  ' + candidates.join('\n  '));
  process.exit(1);
}

process.env.NODE_ENV = 'production';
process.env.RADIATOR_DIST_DIR = distDir;
process.env.HOST ||= '127.0.0.1';
process.env.PORT ||= '3000';

const url = `http://localhost:${process.env.PORT}/app`;

function openBrowser(target: string) {
  if (process.env.RADIATOR_NO_BROWSER) return;
  const [cmd, args] =
    process.platform === 'win32' ? ['cmd', ['/c', 'start', '""', target]] :
    process.platform === 'darwin' ? ['open', [target]] :
    ['xdg-open', [target]];
  try {
    const child = spawn(cmd as string, args as string[], { stdio: 'ignore', detached: true });
    // A missing launcher (e.g. no xdg-open) is reported asynchronously: ignore it.
    child.on('error', () => {});
    child.unref();
  } catch {
    // No browser launcher available: the URL is printed below.
  }
}

async function waitAndOpen() {
  for (let i = 0; i < 100; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${process.env.PORT}/app`);
      if (res.ok) break;
    } catch {
      // server not up yet
    }
    await new Promise(r => setTimeout(r, 200));
  }
  console.log(`\nRadiator est prêt : ${url}`);
  console.log('Laissez cette fenêtre ouverte ; fermez-la (ou Ctrl+C) pour arrêter Radiator.\n');
  openBrowser(url);
}

await import('../server');
waitAndOpen();
