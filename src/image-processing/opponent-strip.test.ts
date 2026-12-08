// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

/** The opponent strip (v9 option) read from a synthetic photo, and the standard form read as before. */

import { describe, expect, it } from 'vitest';
import { type FormLayout, printableLayout } from '../pdf/layout';
import { formQrPayload } from '../pdf/scouting-form';
import { readSheetImage } from './read-sheet';
import { type RgbaImage, renderSyntheticForm } from './synthetic';

const PX = 6;

function photo(layout: FormLayout, points: number, errors: number): RgbaImage {
  const image = renderSyntheticForm(layout, formQrPayload({ layoutVersion: layout.version, setNumber: null, page: 1, hidden: layout.hidden, order: layout.order, rows: layout.playerRows, ...(layout.opponent && { opponent: layout.opponent.rows[0]!.bubbles.length }) }), PX);
  const set = (x: number, y: number, v: number) => {
    const i = (y * image.width + x) * 4;
    if (image.data[i]! > v) image.data[i] = image.data[i + 1] = image.data[i + 2] = v;
  };
  layout.opponent?.rows.forEach((row, k) =>
    row.bubbles.forEach((b, n) => {
      const [cx, cy, r] = [(b.x + b.width / 2) * PX, (b.y + b.height / 2) * PX, (b.width / 2) * PX];
      for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++)
        for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
          const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r;
          if (n < (k === 0 ? points : errors) && d <= 0.8) set(x, y, 20);
          else if (Math.abs(d - 1) * r < 0.6) set(x, y, 150);
        }
    }),
  );
  return image;
}

describe('opponent strip', () => {
  it('reads the points and errors marked, in the order of the form', () => {
    const layout = printableLayout([], undefined, undefined, 15);
    const result = readSheetImage(photo(layout, 7, 3));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.opponent).toEqual({ points: 7, errors: 3 });
  });

  it('reads strips of any size from 10 to 25 slots, the size coming from the QR', () => {
    for (const slots of [10, 25]) {
      const result = readSheetImage(photo(printableLayout([], undefined, undefined, slots), slots, 2));
      expect(result.ok && result.opponent).toEqual({ points: slots, errors: 2 });
    }
  });

  it('reads an empty strip as zero and a standard form as having none', () => {
    const strip = readSheetImage(photo(printableLayout([], undefined, undefined, 15), 0, 0));
    if (strip.ok) expect(strip.opponent).toEqual({ points: 0, errors: 0 });
    const standard = readSheetImage(photo(printableLayout([]), 0, 0));
    expect(standard.ok && standard.opponent).toBeNull();
  });
});
