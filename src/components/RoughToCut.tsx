'use client';
import { useState } from 'react';
import Image from 'next/image';

/**
 * Before/after: the rough crystal on the left of the handle, the cut stone on the right.
 * The handle is a native range input (drag, touch and keyboard for free). Until someone moves it,
 * a slow CSS sweep moves it for them; the first touch hands control over.
 */
export function RoughToCut() {
  const [pos, setPos] = useState<number | null>(null);
  return (
    <div data-zoom className={pos === null ? 'rc is-auto' : 'rc'}style={pos === null ? undefined : ({ '--pos': `${pos}%` } as React.CSSProperties)}>
      <Image className="rc-rough" src="/raw/emerald.webp" alt="A rough emerald crystal" fill sizes="(max-width:900px) 100vw, 1200px" />
      <div className="rc-cut">
        <span className="rc-stone stone-float"><Image src="/gems/emerald-octagon-cut.webp" alt="A cut emerald" fill sizes="(max-width:900px) 60vw, 420px" /></span>
      </div>
      <span className="rc-tag">Rough</span>
      <span className="rc-tag right">Cut</span>
      <span className="rc-handle" aria-hidden="true"><i><svg viewBox="0 0 24 24" width="18" height="18"><path d="M9 6l-5 6 5 6M15 6l5 6-5 6" /></svg></i></span>
      <input className="rc-range" type="range" min={0} max={100} defaultValue={50} aria-label="Slide between the rough emerald and the cut emerald" onInput={e => setPos(+e.currentTarget.value)} />
    </div>
  );
}
