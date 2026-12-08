// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Saving matches to a .vrp file and reading them back. */
import { buildDvw } from '../matches/dvw';
import type { MatchRecord } from '../matches/record';
import { VRP_EXTENSION, VRP_MEDIA_TYPE, exportVrp, importVrp, vrpFileName } from '../matches/vrp';
import { type FileKind, saveFile } from '../platform/save-file';
import type { Archive, ImportResult } from '../storage/archive';
import { APP_VERSION } from '../version';

/** The matches, with the athletes their players are linked to and the squads of their teams. */
export function exportMatches(archive: Archive | null, records: readonly MatchRecord[], description: string) {
  const kind: FileKind = { description, type: VRP_MEDIA_TYPE, extension: VRP_EXTENSION };
  return saveFile(
    vrpFileName(records),
    async () => exportVrp(records, APP_VERSION, new Date(), (await archive?.listAthletes()) ?? [], (await archive?.listSquads()) ?? []),
    kind,
  );
}

/** Throws VrpError when the file is not a valid .vrp. */
export async function importMatchFile(archive: Archive, file: File): Promise<ImportResult> {
  const { matches, athletes, squads } = importVrp(new Uint8Array(await file.arrayBuffer()));
  await archive.importAthletes(athletes);
  await archive.importSquads(squads);
  return archive.importMatches(matches);
}

export const DVW: FileKind = { description: 'DataVolley', type: 'application/octet-stream', extension: 'dvw' };

export const dvwFileName = (record: MatchRecord) => {
  const teams = [record.teamName, record.opponentName].map((n) => n.trim()).filter(Boolean).join(' - ') || 'VolleyReport';
  return `${[record.date, teams].filter(Boolean).join(' ').replace(/[\\/:*?"<>|]/g, '_')}.dvw`;
};

/** The match as a DataVolley file, with the setter deduced from the touches. */
export function exportDvw(record: MatchRecord) {
  return saveFile(dvwFileName(record), async () => new TextEncoder().encode(buildDvw(record).text), DVW);
}
