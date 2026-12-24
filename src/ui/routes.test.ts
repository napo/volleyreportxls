// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

import { href, mayLeave, parseRoute, setLeaveGuard, tabOf } from './routes';

test('hash routes with an optional parameter', () => {
  expect(parseRoute('#partita/abc123')).toEqual({ name: 'partita', param: 'abc123' });
  expect(tabOf(parseRoute('#partita/abc123'))).toBe('partite');
  expect(parseRoute('#tabellino')).toEqual({ name: 'tabellino', param: null });
  expect(tabOf(parseRoute('#modulo'))).toBe('informazioni');
  expect(tabOf(parseRoute('#faq'))).toBe('faq');
  expect(parseRoute('#qualcosa')).toEqual({ name: 'partite', param: null });
  expect(parseRoute('')).toEqual({ name: 'partite', param: null });
  expect(tabOf(parseRoute('#atleta/a1'))).toBe('storico');
  expect(href('grafici', 'x1')).toBe('#grafici/x1');
});

test('a page with unsaved work is left only if the user agrees; then its guard is gone', () => {
  let answer = false;
  let asked = 0;
  expect(mayLeave()).toBe(true);
  setLeaveGuard(() => (asked++, answer));
  expect(mayLeave()).toBe(false);
  answer = true;
  expect(mayLeave()).toBe(true);
  expect(mayLeave()).toBe(true);
  expect(asked).toBe(2);
});
