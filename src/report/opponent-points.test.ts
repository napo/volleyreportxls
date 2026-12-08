// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest';
import { opponentPointsOf } from './tabellino';

const set = (opponent: number | null, lost: number) => ({ score: opponent === null ? null : { team: 25, opponent }, team: { summary: { pointsLost: lost } } });

describe('opponentPointsOf', () => {
  it('is the opponent score minus our errors, set by set', () => {
    expect(opponentPointsOf([set(18, 10), set(20, 12)])).toBe(16);
  });
  it('never goes below zero in a set and skips sets without a score', () => {
    expect(opponentPointsOf([set(5, 9), set(null, 3), set(20, 12)])).toBe(8);
  });
  it('is null when no set has a score', () => {
    expect(opponentPointsOf([set(null, 3)])).toBeNull();
  });
});
