// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

/** The printed form as the PDF really draws it (colour blind palette, Atkinson), marked with a pen and read back. */

import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { printableLayout } from '../pdf/layout';
import { renderScoutingFormPdf } from '../pdf/scouting-form-pdf';
import { TEST_FONTS } from '../pdf/test-fonts';
import { readSheetImage } from './read-sheet';
import type { RgbaImage } from './synthetic';

const font = (p: string) => new Uint8Array(readFileSync(new URL(`../assets/fonts/${p}`, import.meta.url)));
const ATKINSON = { regular: font('AtkinsonHyperlegibleNext-400.woff'), bold: font('AtkinsonHyperlegibleNext-700.woff'), heading: font('AtkinsonHyperlegibleNext-700.woff') };
const DPI = 152; // ~6 px/mm
const PX = DPI / 25.4;

function raster(pdf: Uint8Array): RgbaImage {
  const dir = mkdtempSync(join(tmpdir(), 'vr-'));
  writeFileSync(join(dir, 'f.pdf'), pdf);
  const r = spawnSync('pdftoppm', ['-r', String(DPI), '-singlefile', join(dir, 'f.pdf'), join(dir, 'f')]);
  if (r.status !== 0) throw new Error('pdftoppm: ' + r.stderr?.toString() + String(r.error));
  const b = readFileSync(join(dir, 'f.ppm'));
  const m = /^P6\s+(\d+)\s+(\d+)\s+255\s/.exec(b.subarray(0, 40).toString('latin1'))!;
  const [w, h] = [Number(m[1]), Number(m[2])];
  const off = m[0].length;
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) { data[i * 4] = b[off + i * 3]!; data[i * 4 + 1] = b[off + i * 3 + 1]!; data[i * 4 + 2] = b[off + i * 3 + 2]!; data[i * 4 + 3] = 255; }
  return { width: w, height: h, data };
}

function pen(image: RgbaImage, cx: number, cy: number, r: number) {
  for (let y = Math.floor(cy - r); y <= cy + r; y++)
    for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r > 0.8) continue;
      const i = (y * image.width + x) * 4;
      image.data[i] = image.data[i + 1] = image.data[i + 2] = 25;
    }
}

const layout = printableLayout([], undefined, undefined, 15);
// expected: marks in the first four player rows, count = 1 + (cell index % 3); strip 7 points and 3 errors
const expected = (rowIndex: number, cell: number) => (rowIndex < 4 ? 1 + (cell % 3) : 0);

// Needs pdftoppm (poppler) to draw the PDF: skipped where it is not installed.
const hasPdftoppm = spawnSync('pdftoppm', ['-v']).error === undefined;

test.skipIf(!hasPdftoppm).each([
  ['standard (Roboto, green and red)', () => renderScoutingFormPdf({ layout, fonts: TEST_FONTS })],
  ['colour blind (blue and orange)', () => renderScoutingFormPdf({ layout, fonts: TEST_FONTS, colorblind: true })],
  ['colour blind and Atkinson', () => renderScoutingFormPdf({ layout, fonts: ATKINSON, colorblind: true })],
])('%s is read back as marked', async (_name, make) => {
  const image = raster(await make());
  expect(image.width).toBeGreaterThan(1500);
  layout.rows.slice(0, 4).forEach((row) =>
    row.cells.forEach((cell, c) => cell.bubbles.slice(0, expected(row.index, c)).forEach((b) => pen(image, (b.x + b.width / 2) * PX, (b.y + b.height / 2) * PX, (b.width / 2) * PX))),
  );
  layout.opponent!.rows.forEach((row, k) => row.bubbles.slice(0, k === 0 ? 7 : 3).forEach((b) => pen(image, (b.x + b.width / 2) * PX, (b.y + b.height / 2) * PX, (b.width / 2) * PX)));
  const result = readSheetImage(image);
  expect(result.ok).toBe(true);
  if (!result.ok) return;
  let wrong = 0;
  let total = 0;
  result.rows.forEach((row) => row.cells.forEach((cell, c) => { total++; if (cell.count !== expected(row.index, c)) wrong++; }));
  expect(total).toBeGreaterThan(100);
  expect(wrong).toBe(0);
  expect(result.opponent).toEqual({ points: 7, errors: 3 });
});
