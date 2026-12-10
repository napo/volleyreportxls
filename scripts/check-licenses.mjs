#!/usr/bin/env node
// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

// Fails when an installed npm package has a licence that is not on the allow-list of those
// compatible with AGPL-3.0-or-later, or none at all. SPDX expressions: "A OR B" passes when one
// side is allowed (the user picks), "A AND B" only when both are.
// Usage: node scripts/check-licenses.mjs   (after npm ci)
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ALLOWED = new Set([
  'MIT', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', '0BSD', 'Apache-2.0', 'Zlib', 'Unlicense', 'CC0-1.0',
  'BlueOak-1.0.0', 'Python-2.0',
  // Weak copyleft whose own text allows combining with the AGPL (MPL-2.0 section 3.3).
  'MPL-2.0',
  // Fonts (the licence text stays with them in public/licenses/).
  'OFL-1.1',
  'AGPL-3.0-or-later', 'AGPL-3.0-only', 'GPL-3.0-or-later', 'LGPL-3.0-or-later',
]);

/** Packages whose licence field is missing or unusual, checked by hand: name -> reason. */
export const EXCEPTIONS = {};

/** Whether an SPDX expression is covered by the allow-list. */
export function isAllowed(expression, allowed = ALLOWED) {
  const text = String(expression).trim();
  const ors = text.replace(/[()]/g, ' ').split(/\s+OR\s+/i);
  return ors.some((alt) => alt.split(/\s+AND\s+/i).every((id) => allowed.has(id.trim())));
}

function licenseOf(manifest) {
  const { license, licenses } = manifest;
  if (typeof license === 'string') return license;
  if (license && typeof license.type === 'string') return license.type;
  if (Array.isArray(licenses) && licenses.length) return licenses.map((l) => l.type ?? l).join(' OR ');
  return null;
}

/** Every package under a node_modules folder, nested ones included. */
export function* packages(dir) {
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.')) continue;
    const path = join(dir, name);
    if (name.startsWith('@')) {
      yield* packages(path);
      continue;
    }
    const file = join(path, 'package.json');
    if (!existsSync(file)) continue;
    yield JSON.parse(readFileSync(file, 'utf8'));
    if (existsSync(join(path, 'node_modules'))) yield* packages(join(path, 'node_modules'));
  }
}

function main() {
  const root = fileURLToPath(new URL('../node_modules', import.meta.url));
  if (!existsSync(root)) {
    console.error('node_modules not found: run npm ci first.');
    process.exit(1);
  }
  const bad = [];
  let count = 0;
  for (const manifest of packages(root)) {
    count++;
    const license = licenseOf(manifest);
    if (manifest.name in EXCEPTIONS) continue;
    if (license === null || !isAllowed(license)) bad.push(`${manifest.name}@${manifest.version}: ${license ?? 'no licence'}`);
  }
  if (bad.length) {
    console.error('Licences to review (not on the AGPL-3.0-or-later allow-list):');
    for (const line of new Set(bad)) console.error(`  ${line}`);
    process.exit(1);
  }
  console.log(`${count} packages, all licences on the allow-list.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
