// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest';
import { isAllowed } from './check-licenses.mjs';

describe('isAllowed', () => {
  it('accepts permissive and listed licences', () => {
    expect(isAllowed('MIT')).toBe(true);
    expect(isAllowed('(MIT AND Zlib)')).toBe(true);
    expect(isAllowed('Apache-2.0 OR GPL-2.0-only')).toBe(true);
  });
  it('rejects the rest, and AND needs both sides', () => {
    expect(isAllowed('GPL-2.0-only')).toBe(false);
    expect(isAllowed('CC-BY-NC-4.0')).toBe(false);
    expect(isAllowed('MIT AND SSPL-1.0')).toBe(false);
  });
});
