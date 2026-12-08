// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Loads the PDF assets bundled with the app (fonts and logo); nothing is fetched from the network. */
import type { PdfFontFiles } from '../pdf/fonts';
import logoUrl from '../assets/volleyreportxls-logo.png';
import headingUrl from '../assets/fonts/Montserrat-ExtraBold.ttf?url';
import boldUrl from '../assets/fonts/Roboto-Bold.ttf?url';
import legibleBoldUrl from '../assets/fonts/AtkinsonHyperlegibleNext-700.woff?url';
import legibleRegularUrl from '../assets/fonts/AtkinsonHyperlegibleNext-400.woff?url';
import regularUrl from '../assets/fonts/Roboto-Regular.ttf?url';
import { a11y } from './a11y';

const bytes = async (url: string) => new Uint8Array(await (await fetch(url)).arrayBuffer());

const cache = new Map<string, Promise<PdfFontFiles>>();

/** Whether the PDFs use the highly legible typeface: chosen for low vision or for dyslexia (OpenDyslexic is too wide for the printed cells). */
export const legiblePdf = () => a11y().legible || a11y().dyslexic;

/** The fonts of the PDFs: the app's own, or Atkinson Hyperlegible Next (text and titles) when chosen in Accessibility. */
export function loadPdfFonts(legible = legiblePdf()): Promise<PdfFontFiles> {
  const key = legible ? 'legible' : 'standard';
  if (!cache.has(key)) {
    const urls = legible ? [legibleRegularUrl, legibleBoldUrl, legibleBoldUrl] : [regularUrl, boldUrl, headingUrl];
    cache.set(key, Promise.all(urls.map(bytes)).then(([regular, bold, heading]) => ({ regular: regular!, bold: bold!, heading: heading! })));
  }
  return cache.get(key)!;
}

export function loadLogoPng(): Promise<Uint8Array> {
  return bytes(logoUrl);
}
