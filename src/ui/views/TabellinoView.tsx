// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useMemo, useState } from 'react';
import type { SetNumber } from '../../domain/model';
import { Scoreboard } from '../components/Scoreboard';
import { TabellinoPhases, TabellinoSetTable, TabellinoTable } from '../components/TabellinoTable';
import { type SavedFile, saveFile } from '../../platform/save-file';
import { SavedFileLink } from '../components/SavedFileLink';
import { loadLogoPng, loadPdfFonts } from '../pdf-assets';
import { messagesFor, useI18n } from '../../i18n';
import type { MatchReport } from '../match-report';
import { href } from '../routes';
import { formatDate } from '../../report/format';
import { buildSetTabellino } from '../../report/tabellino';
import { type ShareSection, forSharing } from '../../share/payload';
import type { Archive } from '../../storage/archive';
import { useArchive } from '../archive-context';
import { ShareBox, ShareButton } from '../components/ShareDialog';
import { DvwButton, DvwLink } from '../components/DvwButton';

/** The match as a link carries it: names only if the user wants them. */
export async function sharedMatch(archive: Archive | null, recordId: string, names: boolean, numbers: readonly number[] = []) {
  const record = await archive?.getMatch(recordId);
  if (!record) throw new Error('match not found');
  return { ...forSharing([record], [], names), title: '', numbers };
}

interface Props {
  readonly report: MatchReport;
  /** In a shared report: the sections left out. */
  readonly shared?: { readonly hidden: readonly ShareSection[] };
}

export function TabellinoView({ report, shared }: Props) {
  const { m, lang } = useI18n();
  const { archive } = useArchive();
  const shown = (section: ShareSection) => !shared?.hidden.includes(section);
  const subject = `${report.tabellino.teamName} – ${report.tabellino.opponentName}`;
  const t = m.scoresheet;
  // The whole match, or the set chosen on the scoreboard; the PDF follows.
  const [setShown, setSetShown] = useState<SetNumber | null>(null);
  const tabellino = useMemo(
    () => (setShown === null ? report.tabellino : buildSetTabellino(report.match, report.tabellino, setShown)),
    [report, setShown],
  );
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [saved, setSaved] = useState<SavedFile | null>(null);

  async function exportPdf() {
    setBusy(true);
    setFailed(false);
    setSaved(null);
    try {
      // The PDF library is loaded only when needed.
      const { renderTabellinoPdf, tabellinoFileName } = await import('../../pdf/tabellino-pdf');
      setSaved(await saveFile(tabellinoFileName(tabellino), async () => {
        const [fonts, logoPng] = await Promise.all([loadPdfFonts(), loadLogoPng()]);
        return renderTabellinoPdf(tabellino, { fonts, logoPng, texts: messagesFor(lang).scoresheet });
      }));
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  const date = formatDate(tabellino.date);
  return (
    <>
      {/* A shared report opens on the summary, which has the title. */}
      {!shared && (
        <header className="vr-hero">
          <p className="vr-eyebrow">
            {t.eyebrow} · {report.recordId ? m.common.match : m.common.example}
            {tabellino.set && ` · ${t.set} ${tabellino.set}`}
          </p>
          <h1>
            {tabellino.teamName} – {tabellino.opponentName}
          </h1>
          <ul className="vr-meta">
            {[tabellino.competition, tabellino.venue, date]
              .filter((text) => text.trim() !== '')
              .map((text) => (
                <li key={text}>{text}</li>
              ))}
          </ul>
        </header>
      )}

      {report.recordId && (
        <section className={`vr-card${report.anomalies.length ? ' vr-warning' : ''}`}>
          {report.anomalies.length > 0 ? (
            <>
              <p>
                <strong>{t.toCheck}</strong>
              </p>
              <ul className="vr-list">
                {report.anomalies.map((a, i) => (
                  <li key={i}>{m.anomaly(a)}</li>
                ))}
              </ul>
            </>
          ) : (
            <p>{t.complete}</p>
          )}
          <div className="vr-actions start">
            <a className="vr-btn vr-btn-secondary vr-btn-small" href={href('partita', report.recordId)}>
              {t.editMatch}
            </a>
            <ShareButton kind="match" subject={subject} build={(names) => sharedMatch(archive, report.recordId!, names)} />
          </div>
        </section>
      )}

      {shown('tabellino') && (
        <section className="vr-card">
          <div className="vr-card-head">
            <div>
              <Scoreboard tabellino={tabellino} onSelect={setSetShown} />
              <p className="vr-note">
                {tabellino.set ? t.seeingSet(tabellino.set) : t.tapSet}
              </p>
            </div>
            <div className="vr-actions start">
              <button type="button" className="vr-btn vr-btn-primary" onClick={exportPdf} disabled={busy}>
                {busy ? m.common.preparing : m.common.downloadPdf}
              </button>
              {report.recordId && !shared && <DvwLink recordId={report.recordId} />}
            </div>
          </div>
          {failed && <p className="vr-message warning">{m.common.pdfError}</p>}
          <SavedFileLink file={saved} />
          <TabellinoTable tabellino={tabellino} />
          <p className="vr-note">{t.legend}</p>
        </section>
      )}

      {shown('sets') && (
        <section className="vr-card">
          <div className="vr-card-head">
            <div>
              <h2>{tabellino.set ? t.oneSetStats : t.setStats}</h2>
              <p>
                {tabellino.set ? t.opponentErrorsSet(tabellino.opponentErrors) : t.opponentErrorsMatch(tabellino.opponentErrors)}
                {tabellino.opponentPoints !== null && ` · ${t.opponentPoints(tabellino.opponentPoints)}`}
              </p>
            </div>
          </div>
          <TabellinoSetTable tabellino={tabellino} />
        </section>
      )}

      {shown('sets') && tabellino.phases && (
        <section className="vr-card">
          <div className="vr-card-head">
            <div>
              <h2>{t.phases.title}</h2>
              <p>{t.phases.text}</p>
            </div>
          </div>
          <TabellinoPhases phases={tabellino.phases} />
        </section>
      )}

      {report.recordId && !shared && <DvwButton recordId={report.recordId} />}

      {report.recordId && !shared && (
        <ShareBox>
          <ShareButton kind="match" subject={subject} primary build={(names) => sharedMatch(archive, report.recordId!, names)} />
        </ShareBox>
      )}
    </>
  );
}
