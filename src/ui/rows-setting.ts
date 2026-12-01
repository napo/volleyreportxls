// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * The player rows last chosen on this device (twelve at first): the same for
 * the form to print and for the sheet on the screen.
 */
import { DEFAULT_FORM_ROWS, isFormRows } from '../pdf/layout';

const ROWS_SETTING = 'volleyreport.form.rows';

export function lastRows(): number {
  try {
    const stored = Number(localStorage.getItem(ROWS_SETTING));
    return isFormRows(stored) ? stored : DEFAULT_FORM_ROWS;
  } catch {
    return DEFAULT_FORM_ROWS;
  }
}

export function rememberRows(rows: number) {
  try {
    localStorage.setItem(ROWS_SETTING, String(rows));
  } catch {
    // Not kept: twelve next time.
  }
}
