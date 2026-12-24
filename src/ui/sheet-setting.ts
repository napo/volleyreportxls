// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Whether the live sheet was already set up on this device, and whether it
 * recorded the opponent's points and errors: the next match can start with
 * the same sheet, without going through its three steps again.
 */

const SHEET_SETTING = 'volleyreport.live.sheet';

export interface LastSheet {
  readonly opponent: boolean;
}

/** The sheet of the last match started on this device; null the first time. */
export function lastSheet(): LastSheet | null {
  try {
    const stored = localStorage.getItem(SHEET_SETTING);
    return stored === null ? null : { opponent: stored === 'opponent' };
  } catch {
    return null;
  }
}

export function rememberSheet(sheet: LastSheet) {
  try {
    localStorage.setItem(SHEET_SETTING, sheet.opponent ? 'opponent' : 'plain');
  } catch {
    // Not kept: the steps are shown again next time.
  }
}
