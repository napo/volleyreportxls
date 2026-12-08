// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * From the sheets read in photos (and checked by the user) to the sets of a
 * match: one set per sheet, one row per line used on the sheet.
 */
import type { ScoutCodeString } from '../domain/codes';
import type { SetNumber, SetScore } from '../domain/model';
import { type MatchRecord, type RowKind, type SetRecord, type TallyRowRecord, LIBERO_ROWS, PLAYER_ROWS, emptyRow, rowIsUsed, setIsPlayed } from './record';

export interface ReadRow {
  readonly kind: RowKind;
  readonly numberWritten: boolean;
  readonly cells: readonly { readonly code: ScoutCodeString | null; readonly count: number }[];
}

export interface CheckedSheet {
  readonly setNumber: SetNumber;
  readonly rows: readonly ReadRow[];
  /** Shirt number typed by the user, by row index. */
  readonly numbers: Readonly<Record<number, number | null>>;
  /** Counts corrected by the user, by `${row}:${code}`. */
  readonly corrections: Readonly<Record<string, number>>;
  readonly score: SetScore | null;
  /** The strip's points and errors, when the user took them instead of the difference with the score. */
  readonly opponent?: { readonly points: number; readonly errors: number };
}

export const correctionKey = (row: number, code: ScoutCodeString) => `${row}:${code}`;

/** Rows whose effective touches still need a shirt number entered by the user. */
export function missingSheetNumbers(sheet: Pick<CheckedSheet, 'rows' | 'numbers' | 'corrections'>): number {
  return sheet.rows.filter((row, index) =>
    sheet.numbers[index] == null && row.cells.some((cell) =>
      cell.code !== null && (sheet.corrections[correctionKey(index, cell.code)] ?? cell.count) > 0,
    ),
  ).length;
}

/** Touches marked in cells the app no longer records (v3 dig and graded sets). */
export const ignoredTouches = (rows: readonly ReadRow[]) =>
  rows.reduce((n, r) => n + r.cells.reduce((m, c) => m + (c.code === null ? c.count : 0), 0), 0);

export function setFromSheet(sheet: CheckedSheet): SetRecord {
  const used: TallyRowRecord[] = [];
  sheet.rows.forEach((row, index) => {
    const counts: Partial<Record<ScoutCodeString, number>> = {};
    for (const cell of row.cells) {
      if (!cell.code) continue;
      const n = sheet.corrections[correctionKey(index, cell.code)] ?? cell.count;
      if (n > 0) counts[cell.code] = n;
    }
    const playerNumber = sheet.numbers[index] ?? null;
    if (playerNumber === null && !row.numberWritten && Object.keys(counts).length === 0) return;
    used.push({ ...emptyRow(row.kind), playerNumber, counts });
  });
  return { number: sheet.setNumber, score: sheet.score, rows: padded(used), ...(sheet.opponent && { opponent: sheet.opponent }) };
}

/** As many rows as the paper form at least, players first. */
function padded(used: readonly TallyRowRecord[]): TallyRowRecord[] {
  const of = (kind: RowKind, min: number) => {
    const rows = used.filter((r) => r.kind === kind);
    return [...rows, ...Array.from({ length: Math.max(0, min - rows.length) }, () => emptyRow(kind))];
  };
  return [...of('player', PLAYER_ROWS), ...of('libero', LIBERO_ROWS)];
}

/** What to do with a set the match already has when a sheet of the same set is added. */
export type SetMerge = 'sum' | 'replace';

const pointsOf = (score: SetScore | null) => (score ? score.team + score.opponent : -1);

/**
 * Two sheets of the same set (a new sheet started during the set, or a set
 * recorded in two moments): the rows with the same kind and shirt number add up
 * their counts, the other rows are kept as they are. The final score is the one
 * with more points played.
 */
export function sumSets(a: SetRecord, b: SetRecord): SetRecord {
  const used = a.rows.filter(rowIsUsed);
  for (const row of b.rows.filter(rowIsUsed)) {
    const same = row.playerNumber === null ? -1 : used.findIndex((r) => r.kind === row.kind && r.playerNumber === row.playerNumber);
    if (same < 0) {
      used.push(row);
      continue;
    }
    const counts: Partial<Record<ScoutCodeString, number>> = { ...used[same]!.counts };
    for (const [code, n] of Object.entries(row.counts) as [ScoutCodeString, number][]) counts[code] = (counts[code] ?? 0) + n;
    used[same] = { ...used[same]!, counts };
  }
  // Two sheets of one set: the strips add up when both have one.
  const opponent = a.opponent && b.opponent ? { points: a.opponent.points + b.opponent.points, errors: a.opponent.errors + b.opponent.errors } : (a.opponent ?? b.opponent);
  return { number: a.number, score: pointsOf(b.score) >= pointsOf(a.score) ? b.score : a.score, rows: padded(used), ...(opponent && { opponent }) };
}

/** Shirt numbers written in some of the sets but not in all of them. */
export function numbersNotInAll(sets: readonly SetRecord[]): number[] {
  const numbers = sets.map((s) => new Set(s.rows.flatMap((r) => (r.playerNumber === null ? [] : [r.playerNumber]))));
  const all = [...new Set(numbers.flatMap((n) => [...n]))].sort((x, y) => x - y);
  return all.filter((n) => numbers.some((s) => !s.has(n)));
}

/**
 * The match with the sets read from the sheets: several sheets of the same set
 * are summed; they replace the set of the match with the same number, or are
 * added to it for the numbers in `sum`.
 */
export function withSets(record: MatchRecord, sets: readonly SetRecord[], sum: ReadonlySet<SetNumber> = new Set()): MatchRecord {
  return {
    ...record,
    sets: record.sets.map((s) => {
      const read = sets.filter((n) => n.number === s.number);
      if (read.length === 0) return s;
      return (sum.has(s.number) ? [s, ...read] : read).reduce(sumSets);
    }),
  };
}

/**
 * The columns not recorded in a match made of sheets: those left out of every
 * sheet (v9 forms); with sets already in the match, also left out of them.
 */
export function untrackedOf(sheets: readonly (readonly ScoutCodeString[])[], previous: MatchRecord | null): ScoutCodeString[] {
  const lists = [...sheets, ...(previous && previous.sets.some(setIsPlayed) ? [previous.untracked ?? []] : [])];
  if (lists.length === 0) return [];
  return lists[0]!.filter((code) => lists.every((list) => list.includes(code)));
}
