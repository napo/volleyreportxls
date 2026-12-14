// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * A match as the user records it: the data of the game and, for every set, the
 * final score and the tally table (one row per player, one count per code),
 * with the same structure as the paper form. This is what the archive stores
 * and what the editor changes; statistics come from `toMatch()`, which turns
 * it into the domain model.
 */

import { SHEET_SKILLS, type ScoutCodeString, skillEvaluations } from '../domain/codes';
import { type Match, type OpponentTally, type Player, type SetNumber, type SetScore, SET_NUMBERS } from '../domain/model';
import { tallyLine } from '../domain/tally';
import type { PhaseStats } from '../domain/phases';

export type RowKind = 'player' | 'libero';

export interface TallyRowRecord {
  readonly id: string;
  readonly kind: RowKind;
  readonly playerNumber: number | null;
  readonly counts: Readonly<Partial<Record<ScoutCodeString, number>>>;
}

export interface SetRecord {
  readonly number: SetNumber;
  readonly score: SetScore | null;
  readonly rows: readonly TallyRowRecord[];
  /** Who starts the set, for the keypad of the live sheet; absent when not given. */
  readonly lineup?: Lineup;
  /** The substitutions of the set, in order (keypad of the live sheet); liberos are not substitutions. */
  readonly subs?: readonly Substitution[];
  /** Where the rotation is and whether the opponent served since our last serve (keypad of the live sheet). */
  readonly serve?: ServeState;
  /** Attack on reception, counter-attack, side-outs and break points of the touches entered with the keypad. */
  readonly phases?: PhaseStats;
  /**
   * The opponent's points (#) and errors (=) of the set, read from the strip of the paper form and accepted
   * by the user. Absent when the strip was not used or the user kept the difference with the score.
   */
  readonly opponent?: OpponentTally;
  /** The opponent's points and errors entered with the keypad, in order with their time: what the DVW file places in the rallies. */
  readonly opponentLog?: readonly OpponentEvent[];
  /** The touches entered on the screen (keypad or grid), in order, each with its time: what a video can be matched to. */
  readonly log?: readonly LoggedTouch[];
  /** Who sets at the start of the set, when the user said so (for the file that goes to the video analysis); otherwise it is worked out. */
  readonly setter?: number;
}

/** A point (#) or an error (=) of the opponent, entered with the keypad at a given time. */
export interface OpponentEvent {
  readonly at: number;
  readonly kind: 'points' | 'errors';
}

/** A touch entered on the screen: when (milliseconds since the epoch), on which row, with which code. */
export interface LoggedTouch {
  readonly at: number;
  readonly row: string;
  readonly code: ScoutCodeString;
}

/**
 * The rally being played, as the keypad follows it: how it started (our serve
 * or our reception), whether its outcome is still to be known, and what the
 * first attack after a reception needs.
 */
export interface Rally {
  readonly phase: 'serve' | 'reception';
  /** False once a touch decided it (a point, an error): the next rally tells nothing more about it. */
  readonly open: boolean;
  /** Serve: who served (the same server again means the break point was won). */
  readonly server?: number;
  /** Reception: positive ("#", "+") or negative ("!", "-"), until the first attack is entered. */
  readonly quality?: 'positive' | 'negative';
}

/**
 * The rotation of the six on court, as the keypad follows it: how many places
 * the lineup has turned since the start of the set (0–5: the one who started
 * in zone `rotation + 1` is now in zone 1), and whether the opponent served
 * since our last serve (a reception was recorded, or our serve was missed:
 * our next serve rotates).
 */
export interface ServeState {
  readonly rotation: number;
  readonly received: boolean;
  readonly rally?: Rally;
}

/** A substitution: the shirt number leaving the court and the one entering in its place. */
export interface Substitution {
  readonly out: number;
  readonly in: number;
}

/** The six shirt numbers on court at the start of a set, and the liberos (up to two). */
export interface Lineup {
  readonly court: readonly number[];
  readonly liberos: readonly number[];
}

export interface PlayerRecord {
  readonly number: number;
  readonly name: string;
  /** The athlete of the archive this player is (see athletes/matching). */
  readonly athleteId?: string;
}

export interface MatchRecord {
  readonly id: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly teamName: string;
  readonly opponentName: string;
  /** Campionato / competizione. */
  readonly competition: string;
  /** ISO date (YYYY-MM-DD). */
  readonly date: string;
  readonly venue: string;
  /** Names known for the shirt numbers of the team. */
  readonly players: readonly PlayerRecord[];
  readonly sets: readonly SetRecord[];
  /** Only in a shared history, whose touches are put together by match: see Match.opponentErrors. */
  readonly opponentErrors?: number;
  /**
   * Codes not recorded in this match (columns hidden in the live sheet): among
   * OPTIONAL_CODES only. Absent: every column was recorded.
   */
  readonly untracked?: readonly ScoutCodeString[];
  /** The keypad of the live sheet also records the opponent's points and errors (option of the sheet, off by default). */
  readonly trackOpponent?: boolean;
  /** Sets needed to win: 2 for a best-of-three (tournaments), absent for the usual best-of-five (3). */
  readonly setsToWin?: 2 | 3;
}

/**
 * The columns that can be left out of a match: "!" and "/" of every skill of
 * the sheet that has them. "#", "+", "-" and "=" are always recorded.
 */
export const OPTIONAL_CODES: readonly ScoutCodeString[] = SHEET_SKILLS.flatMap((skill) =>
  skillEvaluations(skill)
    .filter((e) => e === '!' || e === '/')
    .map((e) => `${skill}${e}` as ScoutCodeString),
);

/** Rows of a new set: as on the paper form. */
export const PLAYER_ROWS = 12;
export const LIBERO_ROWS = 2;
/** Fewest and most player rows a sheet can have (the paper form and the live sheet); the libero rows are always two. */
export const MIN_PLAYER_ROWS = 6;
export const MAX_PLAYER_ROWS = 13;

const ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789';

/** Short random id (also used in URLs). */
export function newId(length = 10): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
}

export function emptyRow(kind: RowKind): TallyRowRecord {
  return { id: newId(8), kind, playerNumber: null, counts: {} };
}

export function emptySet(number: SetNumber): SetRecord {
  return {
    number,
    score: null,
    rows: [...Array.from({ length: PLAYER_ROWS }, () => emptyRow('player')), ...Array.from({ length: LIBERO_ROWS }, () => emptyRow('libero'))],
  };
}

export function newMatchRecord(now = new Date()): MatchRecord {
  const iso = now.toISOString();
  return {
    id: newId(),
    createdAt: iso,
    updatedAt: iso,
    teamName: '',
    opponentName: '',
    competition: '',
    date: iso.slice(0, 10),
    venue: '',
    players: [],
    sets: SET_NUMBERS.map(emptySet),
  };
}

const rowHasCounts = (row: TallyRowRecord) => Object.values(row.counts).some((n) => (n ?? 0) > 0);

/** A row that carries something: a shirt number or at least one touch. */
export const rowIsUsed = (row: TallyRowRecord) => row.playerNumber !== null || rowHasCounts(row);

/** A set that was played: it has a score or some counts. */
export const setIsPlayed = (set: SetRecord) => set.score !== null || set.rows.some(rowHasCounts);

/**
 * When a set is opened for the first time, its rows get the shirt numbers of
 * the nearest earlier set that has them (counts stay empty). A set that already
 * has a score, a number or a touch is left alone; so is the record when no
 * earlier set has numbers.
 */
export function withNumbersFromPreviousSet(record: MatchRecord, number: SetNumber): MatchRecord {
  const target = record.sets.find((s) => s.number === number);
  if (!target || target.score !== null || target.rows.some(rowIsUsed)) return record;
  const source = record.sets
    .filter((s) => s.number < number && s.rows.some((r) => r.playerNumber !== null))
    .at(-1);
  if (!source) return record;
  const rows = source.rows.map((r) => ({ ...emptyRow(r.kind), playerNumber: r.playerNumber }));
  return { ...record, sets: record.sets.map((s) => (s.number === number ? { ...s, rows } : s)) };
}

/** Sets needed to win a match, when the match does not say otherwise (best of five). */
export const SETS_TO_WIN = 3;

/** Sets needed to win this match. */
export const setsToWinOf = (record: Pick<MatchRecord, 'setsToWin'>): 2 | 3 => record.setsToWin ?? SETS_TO_WIN;

/** The set that is played to 15: the last one possible (the 3rd of a best of three, the 5th of a best of five). */
export const decidingSet = (setsToWin: number = SETS_TO_WIN): number => 2 * setsToWin - 1;

/** Points a set is played to. */
export const setTarget = (number: number, setsToWin: number = SETS_TO_WIN): 15 | 25 => (number === decidingSet(setsToWin) ? 15 : 25);

/**
 * A final set score that the rules allow: 25 points (15 in the deciding set)
 * with two points of margin, or beyond 25 (15) with exactly two points of margin.
 */
export function setScoreIsFinal(score: SetScore, number: SetNumber, setsToWin: number = SETS_TO_WIN): boolean {
  const target = setTarget(number, setsToWin);
  const [won, lost] = [Math.max(score.team, score.opponent), Math.min(score.team, score.opponent)];
  return won === target ? won - lost >= 2 : won > target && won - lost === 2;
}

/** The side that won the sets needed (three, or two in a best of three) with final scores; null while the match is not over. */
export function matchWinner(record: MatchRecord): 'team' | 'opponent' | null {
  const toWin = setsToWinOf(record);
  const final = record.sets.flatMap((s) => (s.score && setScoreIsFinal(s.score, s.number, toWin) ? [s.score] : []));
  if (final.filter((s) => s.team > s.opponent).length >= toWin) return 'team';
  if (final.filter((s) => s.opponent > s.team).length >= toWin) return 'opponent';
  return null;
}

/** Shirt numbers appearing in the sets, in order of first appearance. */
export function shirtNumbers(record: MatchRecord): number[] {
  const seen: number[] = [];
  for (const set of record.sets) {
    for (const row of set.rows) if (row.playerNumber !== null && !seen.includes(row.playerNumber)) seen.push(row.playerNumber);
  }
  return seen;
}

/** Numbers used in libero rows. */
export function liberoNumbers(record: MatchRecord): Set<number> {
  return new Set(record.sets.flatMap((s) => s.rows.filter((r) => r.kind === 'libero' && r.playerNumber !== null).map((r) => r.playerNumber!)));
}

/** The domain match: roster from the numbers found in the sets, lines from the tally rows. */
export function toMatch(record: MatchRecord): Match {
  const liberos = liberoNumbers(record);
  const players: Player[] = shirtNumbers(record).map((number) => {
    const name = record.players.find((p) => p.number === number)?.name ?? '';
    return { id: `n${number}`, number, name, ...(liberos.has(number) ? { role: 'L' as const } : {}) };
  });
  return {
    id: record.id,
    competition: record.competition,
    date: record.date,
    venue: record.venue,
    opponentName: record.opponentName,
    team: { id: 'team', name: record.teamName, players },
    sets: record.sets.filter(setIsPlayed).map((set) => ({
      number: set.number,
      score: set.score,
      lines: set.rows.filter((row) => (set.lineup ? rowHasCounts(row) || enteredInSet(set, row) : rowIsUsed(row))).map((row) => tallyLine({ id: row.id, playerNumber: row.playerNumber, counts: row.counts })),
      ...(set.phases && { phases: set.phases }),
      ...(set.opponent && { opponent: set.opponent }),
    })),
    ...(record.opponentErrors !== undefined && { opponentErrors: record.opponentErrors }),
  };
}

/** Archive key of a team in a competition: names compared without case, accents or extra spaces. */
export function teamKey(teamName: string, competition: string): string {
  const norm = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();
  return `${norm(teamName)}|${norm(competition)}`;
}

/** The same match apart from the times of creation and change. */
export function sameContent(a: MatchRecord, b: MatchRecord): boolean {
  const strip = ({ createdAt: _c, updatedAt: _u, ...rest }: MatchRecord) => JSON.stringify(rest);
  return strip(a) === strip(b);
}

/** Given in the lineup of the set (starters, liberos) or brought in by a substitution with the keypad. */
function enteredInSet(set: SetRecord, row: TallyRowRecord): boolean {
  const n = row.playerNumber;
  if (n === null || !set.lineup) return false;
  return set.lineup.court.includes(n) || set.lineup.liberos.includes(n) || (set.subs ?? []).some((s) => s.in === n);
}
