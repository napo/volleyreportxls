// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Vite plugin: writes sw.js (from scripts/sw-template.js) into the build of the web version,
 * with the list of the files of the app shell and a cache name that changes with them.
 * Not in the installed apps (Tauri sets TAURI_ENV_PLATFORM): they carry their files and
 * have their own updater.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import type { Plugin } from 'vite';

/** Shell files cached at install; everything else is kept when first used. */
export const isShell = (file: string) =>
  file === 'index.html' ||
  file === 'manifest.webmanifest' ||
  /^(favicon|icon-[\w-]+)\.png$/.test(file) ||
  /^assets\/.+\.(js|css|woff2?)$/.test(file);

function listFiles(dir: string, root = dir): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? listFiles(join(dir, e.name), root) : [relative(root, join(dir, e.name)).split('\\').join('/')],
  );
}

export function serviceWorker(version: string): Plugin {
  let outDir = 'dist';
  return {
    name: 'volleyreport-service-worker',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    closeBundle() {
      if (process.env.TAURI_ENV_PLATFORM) return;
      const files = listFiles(outDir).filter(isShell).sort();
      const hash = createHash('sha256');
      hash.update(version);
      // Hashed file names change with their content; index.html and the others are read.
      for (const f of files) hash.update(f).update(readFileSync(join(outDir, f)));
      const template = readFileSync(new URL('./sw-template.js', import.meta.url), 'utf8');
      const sw = template
        .replace('__CACHE_VERSION__', `${version}-${hash.digest('hex').slice(0, 10)}`)
        .replace('__PRECACHE__', JSON.stringify(files, null, 2));
      writeFileSync(join(outDir, 'sw.js'), sw);
    },
  };
}
