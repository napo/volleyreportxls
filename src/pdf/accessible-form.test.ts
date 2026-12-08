// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

import { readFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { SCALE_COLORS, SCALE_COLORS_COLORBLIND, evaluationTint } from '../report/evaluation-colors';
import { renderScoutingFormPdf } from './scouting-form-pdf';
import { TEST_FONTS } from './test-fonts';

const asset = (path: string) => new Uint8Array(readFileSync(new URL(`../assets/fonts/${path}`, import.meta.url)));

describe('the form with the choices of Accessibility', () => {
  it('is made with Atkinson Hyperlegible, as narrow as Roboto', async () => {
    const fonts = { regular: asset('AtkinsonHyperlegibleNext-400.woff'), bold: asset('AtkinsonHyperlegibleNext-700.woff'), heading: asset('AtkinsonHyperlegibleNext-700.woff') };
    const bytes = await renderScoutingFormPdf({ sets: [1], fonts });
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
  });

  it('uses blue and orange for the evaluations when asked, and the same layout', async () => {
    const plain = await renderScoutingFormPdf({ sets: [1], fonts: TEST_FONTS });
    const blind = await renderScoutingFormPdf({ sets: [1], fonts: TEST_FONTS, colorblind: true });
    expect(Buffer.from(blind).equals(Buffer.from(plain))).toBe(false);
    expect((await PDFDocument.load(blind)).getPageCount()).toBe(1);
  });

  it('has a colour-blind scale of the same length, blue for the best and orange for the worst', () => {
    expect(SCALE_COLORS_COLORBLIND).toHaveLength(SCALE_COLORS.length);
    const [r, , b] = evaluationTint('A', '#', 1, true);
    expect(b).toBeGreaterThan(r);
    const [r2, , b2] = evaluationTint('A', '=', 1, true);
    expect(r2).toBeGreaterThan(b2);
  });
});
