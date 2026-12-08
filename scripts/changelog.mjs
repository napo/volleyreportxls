#!/usr/bin/env node
// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

// Writes CHANGELOG.md: every version, newest first, in plain English, for people who use the app.
// Each version takes the English part of its notes in docs/releases/vX.Y.Z.md; the early versions,
// released without notes, have a summary here. The version of package.json is included even before
// it is tagged, so this runs as part of `npm run release:version` (docs/builds.md).
// Usage: node scripts/changelog.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = (path) => join(root, path);
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();

/** Versions released without notes in docs/releases: what changed, written from their commits. */
const EARLY = {
  'v0.1.0': 'First release. Scout the match with pen on a printable A4 form, photograph it, and get the scoresheet and statistics, all processed on your device. Available as a web app and as apps for Windows, macOS, Linux, Android and iPhone/iPad (unsigned).',
  'v0.2.0': 'A five-step guide opens when the app starts (you can turn it off), with pictures in English when the app is in English. The form to download is easier to find on the home page. Links shared on social media show a preview.',
  'v0.2.1': 'On smartphones, a link to open the PDF when the download does not start by itself.',
  'v0.2.2': 'Clearer descriptions of the serve and reception ratings, in Italian and English.',
  'v0.2.3': 'On phones the form is downloaded as a plain file, without a save dialog that could leave it empty.',
  'v0.3.0': 'Several sheets of the same set are added up. History for each athlete across matches. Gender-neutral texts.',
  'v0.4.0': 'History by team: names from the same club are merged, athletes with the same name are told apart.',
  'v0.4.1': 'New pictures in the guide; "Against" shown next to the score.',
  'v0.5.0': 'Scouting on a tablet: the form on the screen as a sheet of counters, tap a cell to add one. Layout adapted to smartphones.',
  'v0.5.1': 'Android and iOS apps with the logo as icon.',
  'v0.6.0': 'Form v5: a single sheet for every set (mark the set at the top). The quick guide no longer opens at start unless you turn it on.',
  'v0.7.0': 'Form v6: bigger bubbles and room for the name. A filled-in sample sheet and an updated introduction guide. Photos taken in portrait are read the right way round.',
  'v0.7.1': 'Form v6: empty bubbles, without numbers inside.',
  'v0.10.3': 'Google Drive sync works in the Android app too.',
  'v0.11.0': 'Sync with Dropbox and OneDrive as well as Google Drive.',
  'v0.12.0': 'The match list can be filtered and sorted.',
  'v0.12.1': 'Language menu with flags (IT / EN).',
  'v0.12.2': 'Fixed: syncing no longer duplicates matches.',
  'v0.13.0': 'Team history, athlete profiles, sharing, and a PDF where you choose which blocks to include.',
  'v0.13.1': 'Clearer sharing, including WhatsApp, with a guided copy of the link.',
};

const byVersion = (a, b) => {
  const [x, y] = [a, b].map((v) => v.slice(1).split('.').map(Number));
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};

const current = `v${JSON.parse(readFileSync(file('package.json'), 'utf8')).version}`;
const tags = git('tag', '--list', 'v*').split('\n').filter((t) => /^v\d+\.\d+\.\d+$/.test(t));
const versions = [...new Set([...tags, current])].sort(byVersion).reverse();
const today = new Date().toISOString().slice(0, 10);
const dateOf = (version) => (tags.includes(version) ? git('log', '-1', '--format=%ad', '--date=short', version) : today);

function changes(version) {
  const notes = file(`docs/releases/${version}.md`);
  if (!existsSync(notes)) {
    if (EARLY[version]) return EARLY[version];
    throw Error(`no notes for ${version}: write docs/releases/${version}.md, with an "## English" part, first`);
  }
  const text = readFileSync(notes, 'utf8');
  const english = /^#+ English\s*$/m.exec(text);
  if (!english) throw Error(`docs/releases/${version}.md has no "## English" part`);
  // Headings of the notes go under the heading of the version.
  return text.slice(english.index + english[0].length).trim().replace(/^#{2,3}\s+/gm, '#### ');
}

// REUSE-IgnoreStart (header written into CHANGELOG.md, not this file's own licence)
const lines = [
  '<!--',
  'SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>',
  'SPDX-License-Identifier: CC-BY-4.0',
  '-->',
// REUSE-IgnoreEnd
  '',
  '# Changelog',
  '',
  'What changed in each version of VolleyReport, newest first, in plain words.',
  '',
  'VolleyReport turns a volleyball match scouted on paper, on a tablet or on a phone into a DataVolley-style scoresheet and charts for your own team. Everything is processed on your device. Try it at https://report.volleyserve.it or download the apps from the [releases](https://github.com/napo/volleyreportxls/releases).',
  '',
  'Version numbers: the middle number changes when something new arrives, the last one for fixes and small improvements. The installed apps tell you when a new version is out.',
  '',
  'Detailed notes in Italian and English for each version are in [docs/releases](docs/releases).',
  '',
];
for (const version of versions) lines.push(`## ${version.slice(1)} — ${dateOf(version)}`, '', changes(version), '');
writeFileSync(file('CHANGELOG.md'), `${lines.join('\n').trimEnd()}\n`);
console.log(`CHANGELOG.md: ${versions.length} versions, newest ${current}`);
