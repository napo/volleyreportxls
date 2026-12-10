// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Service worker of the web version (sw.js, made at build time by scripts/sw-plugin.ts): the app
 * works offline after the first visit. A new version waits until the user agrees (WebUpdateNotice),
 * then the page reloads once. Not registered in the installed apps (they have their own updater)
 * nor in the dev server.
 */
import { useSyncExternalStore } from 'react';
import { isTauriApp } from './updates';

let waiting: ServiceWorker | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

function watch(registration: ServiceWorkerRegistration) {
  const check = () => {
    // A waiting worker next to an active one is a new version (the first install has no controller).
    if (registration.waiting && navigator.serviceWorker.controller) {
      waiting = registration.waiting;
      notify();
    }
  };
  check();
  registration.addEventListener('updatefound', () => {
    registration.installing?.addEventListener('statechange', check);
  });
}

export function registerServiceWorker() {
  if (!import.meta.env.PROD || isTauriApp() || !('serviceWorker' in navigator)) return;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // After the first install the worker claims the page: no reload then, only after an update.
    if (reloading || !waiting) return;
    reloading = true;
    window.location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .then((registration) => {
        watch(registration);
        // Look for a new version when the app comes back in view.
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') registration.update().catch(() => {});
        });
      })
      .catch(() => {});
  });
}

/** The user agreed: the waiting worker takes over and the page reloads. */
export function applyWebUpdate() {
  waiting?.postMessage('SKIP_WAITING');
}

export function useWebUpdateReady(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => waiting !== null,
  );
}
