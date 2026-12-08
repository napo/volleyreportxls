// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

import { messagesFor, systemLang } from './index';

test('Italian or German when the first system language is, English otherwise', () => {
  expect(systemLang(['it-IT', 'en-US'])).toBe('it');
  expect(systemLang(['it'])).toBe('it');
  expect(systemLang(['en-GB', 'it-IT'])).toBe('en');
  expect(systemLang(['de-DE'])).toBe('de');
  expect(systemLang(['fr-FR'])).toBe('en');
});

test('every language describes every anomaly and every evaluation of the vocabulary', () => {
  for (const lang of ['it', 'en', 'de'] as const) {
    const m = messagesFor(lang);
    expect(m.anomaly({ kind: 'missing-score', set: 2 })).toContain('2');
    expect(m.codes.P['=']).toBeTruthy();
    expect(Object.keys(m.codes.B)).toEqual(['#', '+', '!', '-', '/', '=']);
  }
});

test('the languages have the same frequent questions, in the same order', () => {
  const ids = (lang: 'it' | 'en' | 'de') => messagesFor(lang).faq.groups.flatMap((group) => group.items.map((item) => item.id));
  expect(ids('en')).toEqual(ids('it'));
  expect(ids('de')).toEqual(ids('it'));
});
