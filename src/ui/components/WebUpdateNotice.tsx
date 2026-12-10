// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Notice of a new version of the web version (service worker): the user decides when to update. */
import { useState } from 'react';
import { applyWebUpdate, useWebUpdateReady } from '../../platform/service-worker';
import { useI18n } from '../../i18n';

export function WebUpdateNotice() {
  const t = useI18n().m.update;
  const ready = useWebUpdateReady();
  const [dismissed, setDismissed] = useState(false);
  if (!ready || dismissed) return null;
  return (
    <div className="vr-update" role="status" aria-live="polite">
      <button type="button" className="vr-update-close" aria-label={t.closeNotice} title={t.closeNotice} onClick={() => setDismissed(true)}>
        ×
      </button>
      <p>
        <strong>{t.webAvailable}</strong>
      </p>
      <div className="vr-actions start">
        <button type="button" className="vr-btn vr-btn-primary vr-btn-small" onClick={applyWebUpdate}>
          {t.updateNow}
        </button>
        <button type="button" className="vr-btn vr-btn-secondary vr-btn-small" onClick={() => setDismissed(true)}>
          {t.later}
        </button>
      </div>
    </div>
  );
}
