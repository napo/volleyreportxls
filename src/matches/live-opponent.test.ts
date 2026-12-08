// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest';
import { bump, bumpOpponent } from './live';
import { liveScore } from './live-situation';
import { newMatchRecord } from './record';

describe('opponent recorded with the keypad', () => {
  const start = newMatchRecord();
  const set = () => start.sets[0]!;

  it('counts points and errors of the opponent, never below zero', () => {
    const one = bumpOpponent(start, 1, 'points', 1)!;
    expect(one.sets[0]!.opponent).toEqual({ points: 1, errors: 0 });
    const two = bumpOpponent(one, 1, 'errors', 1)!;
    expect(two.sets[0]!.opponent).toEqual({ points: 1, errors: 1 });
    expect(bumpOpponent(start, 1, 'points', -1)).toBeNull();
    expect(bumpOpponent(two, 1, 'points', -1)!.sets[0]!.opponent).toEqual({ points: 0, errors: 1 });
  });

  it('the score adds the opponent errors to our points and our errors to the opponent points', () => {
    let record = bumpOpponent(start, 1, 'points', 1)!;
    record = bumpOpponent(record, 1, 'points', 1)!;
    record = bumpOpponent(record, 1, 'errors', 1)!;
    const row = set().rows[0]!;
    record = bump(record, 1, row.id, 'A#', 1)!.record; // our point
    record = bump(record, 1, row.id, 'A=', 1)!.record; // our error
    expect(liveScore(record.sets[0]!)).toEqual({ team: 2, opponent: 3 });
  });

  it('is 0–0 without anything recorded', () => {
    expect(liveScore(set())).toEqual({ team: 0, opponent: 0 });
  });
});
