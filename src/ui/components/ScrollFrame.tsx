// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

/** A table that may be wider than the screen: while there are columns out of sight on the right, it says so. */
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useI18n } from '../../i18n';

export function ScrollFrame({ children }: { children: ReactNode }) {
  const { m } = useI18n();
  const box = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  const [more, setMore] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      setWide(el.scrollWidth > el.clientWidth + 1);
      setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    };
    measure();
    el.addEventListener('scroll', measure, { passive: true });
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(el);
    if (el.firstElementChild) observer?.observe(el.firstElementChild);
    return () => {
      el.removeEventListener('scroll', measure);
      observer?.disconnect();
    };
  }, []);

  return (
    <>
      {wide && <p className="vr-scroll-hint">{m.common.scrollTable}</p>}
      <div className={`vr-scroll-frame${more ? ' more' : ''}`}>
        <div className="vr-scroll" ref={box}>
          {children}
        </div>
      </div>
    </>
  );
}
