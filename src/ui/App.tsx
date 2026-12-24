// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import logo from '../assets/volleyreportxls-logo.png';
import { LICENSE_URL, PRIVACY_URL, SOURCE_REPOSITORY_URL, VOLLEYREPORTXLS_URL, WEB_APP_URL, releaseUrl } from '../config';
import { sharedPart } from '../share/payload';
import { scrollBehavior } from './a11y';
import { ExternalLink } from '../platform/ExternalLink';
import { APP_VERSION } from '../version';
import { ArchiveProvider, useSync } from './archive-context';
import { GuideDialog } from './components/GuideDialog';
import { ScoutModeDialog } from './components/ScoutModeDialog';
import { UpdateNotice } from './components/UpdateNotice';
import { WebUpdateNotice } from './components/WebUpdateNotice';
import { useMatchReport } from './match-report';
import { type Route, SAMPLE_ID, TABS, type Tab, href, isSectionPage, parseRoute, tabOf, NEW_MATCH_ID, mayLeave } from './routes';
import { HomeView } from './views/HomeView';
import { LANGUAGES, setLang, useI18n } from '../i18n';
import { LanguageFlag } from './components/LanguageFlag';
import { AccessibilityMenu } from './components/AccessibilityMenu';
import { TabellinoView } from './views/TabellinoView';

// Charts (ECharts) and the heavy views are loaded only when their page is opened.
const AthletesView = lazy(() => import('./views/AthletesView').then((x) => ({ default: x.AthletesView })));
const FaqView = lazy(() => import('./views/FaqView').then((x) => ({ default: x.FaqView })));
const InfoView = lazy(() => import('./views/InfoView').then((x) => ({ default: x.InfoView })));
const LiveSheetView = lazy(() => import('./views/LiveSheetView').then((x) => ({ default: x.LiveSheetView })));
const MatchEditorView = lazy(() => import('./views/MatchEditorView').then((x) => ({ default: x.MatchEditorView })));
const AcquisitionView = lazy(() => import('./acquisition/AcquisitionView').then((x) => ({ default: x.AcquisitionView })));
const GraficiView = lazy(() => import('./views/GraficiView'));
const AthleteView = lazy(() => import('./views/AthleteView'));
const SharedView = lazy(() => import('./views/SharedView'));

/** Tabellino and Grafici of the match in the route (the example when none). */
function ReportPage({ route }: { route: Route }) {
  const { m } = useI18n();
  const { report, missing } = useMatchReport(route.param);
  if (missing) {
    return (
      <section className="vr-card">
        <p>{m.common.matchNotFound}</p>
        <a className="vr-btn vr-btn-secondary" href={href('partite')}>
          {m.common.backToMatches}
        </a>
      </section>
    );
  }
  if (!report) return <p className="vr-note">{m.common.loading}</p>;
  if (route.name === 'tabellino') return <TabellinoView report={report} />;
  return (
    <Suspense fallback={<p className="vr-note">{m.common.loadingCharts}</p>}>
      <GraficiView report={report} />
    </Suspense>
  );
}

// Per-viewer convenience only: storage may be unavailable (private mode).
const LAST_MATCH_KEY = 'volleyreport.lastMatch';

function readLastMatch(): string | null {
  try {
    return window.localStorage.getItem(LAST_MATCH_KEY);
  } catch {
    return null;
  }
}

function writeLastMatch(id: string) {
  try {
    window.localStorage.setItem(LAST_MATCH_KEY, id);
  } catch {
    // Ignored: the tabs fall back to the example match.
  }
}

function AthleteRoute({ id }: { id: string }) {
  const { m } = useI18n();
  return (
    <Suspense fallback={<p className="vr-note">{m.common.loadingCharts}</p>}>
      <AthleteView id={id} />
    </Suspense>
  );
}

function Page({ route }: { route: Route }) {
  const { m } = useI18n();
  return (
    <Suspense fallback={<p className="vr-note">{m.common.loading}</p>}>
      <PageContent route={route} />
    </Suspense>
  );
}

function PageContent({ route }: { route: Route }) {
  switch (route.name) {
    case 'foto':
      return <AcquisitionView key={route.param ?? 'nuova'} matchId={route.param} />;
    case 'partita':
      return route.param ? <MatchEditorView key={route.param} id={route.param} /> : <HomeView />;
    case 'tabellino':
    case 'grafici':
      return <ReportPage route={route} />;
    case 'storico':
      return <AthletesView squadId={route.param} />;
    case 'atleta':
      return route.param ? <AthleteRoute key={route.param} id={route.param} /> : <AthletesView squadId={null} />;
    case 'informazioni':
    case 'modulo':
    case 'download':
      return <InfoView />;
    case 'faq':
      return <FaqView />;
    default:
      return <HomeView />;
  }
}

/** Where the data are: on the device, and on the user's cloud service once it is connected. */
function DataPlace() {
  const { m } = useI18n();
  const { status } = useSync();
  return <p>{status && status.state !== 'off' ? m.sync.localAnd(m.sync.services[status.provider].name) : m.footer.local}</p>;
}

/** Drop-down of the languages, each with its flag; it closes on a choice, on Esc and on a click elsewhere. */
function LanguageMenu() {
  const { lang, m } = useI18n();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const current = LANGUAGES.find((l) => l.lang === lang);
  return (
    <div className="vr-lang" ref={root}>
      <button type="button" aria-haspopup="true" aria-expanded={open} aria-label={`${m.language.label}: ${current?.name ?? ''}`} onClick={() => setOpen(!open)}>
        <LanguageFlag lang={lang} />
        {lang.toUpperCase()}
      </button>
      {open && (
        <ul role="menu" aria-label={m.language.label}>
          {LANGUAGES.map((l) => (
            <li key={l.lang} role="none">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={l.lang === lang}
                lang={l.lang}
                title={l.name}
                onClick={() => {
                  setLang(l.lang);
                  setOpen(false);
                }}
              >
                <LanguageFlag lang={l.lang} />
                {l.lang.toUpperCase()}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Credits, licence and version; a shared report does not say where the data are (they are in its link). */
function Footer({ shared = false }: { shared?: boolean }) {
  const { m } = useI18n();
  return (
    <footer className="vr-footer">
      <div>
        <p>
          <strong>VolleyReport</strong> · {m.footer.tagline}
        </p>
        <p>
          {m.footer.idea} <ExternalLink href={VOLLEYREPORTXLS_URL}>VolleyReportXLS</ExternalLink>.
        </p>
      </div>
      <div className="right">
        {!shared && <DataPlace />}
        <p>
          <ExternalLink href={LICENSE_URL}>{m.footer.license}</ExternalLink> ·{' '}
          <ExternalLink href={SOURCE_REPOSITORY_URL}>{m.footer.source}</ExternalLink> ·{' '}
          <ExternalLink href={PRIVACY_URL}>{m.footer.privacy}</ExternalLink>
        </p>
        <p>
          <ExternalLink href={releaseUrl(APP_VERSION)}>
            {m.footer.version} {APP_VERSION}
          </ExternalLink>
        </p>
      </div>
    </footer>
  );
}

/** A shared report: only the page it carries, with the brand and the language, no menus of the app. */
function SharedApp({ encoded }: { encoded: string }) {
  const { m } = useI18n();
  return (
    <>
      <nav className="vr-navbar" aria-label={m.nav.label}>
        <div className="vr-navbar-inner">
          <ExternalLink className="vr-brand" href={WEB_APP_URL}>
            <img src={logo} alt="" />
            VolleyReport
          </ExternalLink>
          <div className="vr-nav-tools">
            <AccessibilityMenu />
            <LanguageMenu />
          </div>
        </div>
      </nav>
      <main className="vr-shell">
        <Suspense fallback={<p className="vr-note">{m.common.loading}</p>}>
          <SharedView encoded={encoded} />
        </Suspense>
      </main>
      <Footer shared />
    </>
  );
}

export function App() {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash));
  // The match the user worked on last: the Tabellino and Grafici tabs open it.
  const [lastMatch, setLastMatch] = useState<string | null>(() => readLastMatch());

  useEffect(() => {
    let current = window.location.hash;
    const onHash = () => {
      // The hash has already changed (a link, the back button): put it back if the user stays.
      if (window.location.hash !== current && !mayLeave()) {
        window.history.pushState(null, '', current || '#');
        return;
      }
      current = window.location.hash;
      setRoute(parseRoute(current));
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (route.param && route.param !== NEW_MATCH_ID && ['partita', 'rileva', 'tabellino', 'grafici'].includes(route.name)) {
      setLastMatch(route.param);
      writeLastMatch(route.param);
    }
  }, [route]);

  // Scroll to the linked section, or to the top when changing page.
  useEffect(() => {
    const section = document.getElementById(route.name);
    if (section && isSectionPage(route)) section.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    else window.scrollTo({ top: 0 });
  }, [route]);

  const { m } = useI18n();
  const tab = tabOf(route);
  const encoded = sharedPart(window.location.hash);
  const tabHref = (key: Tab) => (key === 'tabellino' || key === 'grafici' ? href(key, lastMatch ?? SAMPLE_ID) : href(key));

  if (encoded !== null) return <SharedApp encoded={encoded} />;

  // Live scouting takes the whole screen: no navigation bar, no footer.
  if (route.name === 'rileva' && route.param) {
    return (
      <ArchiveProvider>
        <Suspense fallback={<p className="vr-note">{m.common.loading}</p>}>
          <LiveSheetView key={route.param} id={route.param} />
        </Suspense>
        <ScoutModeDialog />
      </ArchiveProvider>
    );
  }

  return (
    <ArchiveProvider>
      <nav className="vr-navbar" aria-label={m.nav.label}>
        <div className="vr-navbar-inner">
          <a className="vr-brand" href={href('partite')}>
            <img src={logo} alt="" />
            VolleyReport
          </a>
          <ul className="vr-nav-tabs">
            {TABS.map((key) => (
              <li key={key}>
                <a className={`vr-nav-item${tab === key ? ' active' : ''}`} aria-current={tab === key ? 'page' : undefined} href={tabHref(key)}>
                  {m.nav[key]}
                </a>
              </li>
            ))}
          </ul>
          <div className="vr-nav-tools">
            <AccessibilityMenu />
            <LanguageMenu />
          </div>
        </div>
      </nav>

      <UpdateNotice />
      <WebUpdateNotice />
      <GuideDialog />
      <ScoutModeDialog />

      <main className="vr-shell">
        <Page route={route} />
      </main>

      <Footer />
    </ArchiveProvider>
  );
}
