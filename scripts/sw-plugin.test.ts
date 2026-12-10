// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest';
import { isShell } from './sw-plugin';

describe('isShell', () => {
  it('caches the shell and the code', () => {
    for (const f of ['index.html', 'manifest.webmanifest', 'icon-192.png', 'favicon.png', 'assets/index-abc.js', 'assets/x.css', 'assets/f.woff2']) expect(isShell(f)).toBe(true);
  });
  it('leaves the rest to first use, and the sign-in return page out', () => {
    for (const f of ['oauth-callback.html', 'privacy.html', 'forms/a.pdf', 'assets/pic.webp', 'CNAME', 'sw.js']) expect(isShell(f)).toBe(false);
  });
});
