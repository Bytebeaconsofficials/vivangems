import { Fragment, type ReactNode } from 'react';
import { Line } from './Split';

/** `*J*ewellery` → <i>J</i>ewellery. Text between asterisks is italic; everything else is plain text (no HTML). */
export function rich(text: string): ReactNode {
  return text.split('*').map((part, i) => (i % 2 ? <i key={i}>{part}</i> : <Fragment key={i}>{part}</Fragment>));
}

/** Each line of the text becomes one named heading line, staggered from `from`. */
export function Lines({ text, from = 0 }: { text: string; from?: number }) {
  return <>{text.split('\n').map((l, i) => <Line key={i} i={from + i}>{rich(l)}</Line>)}</>;
}

/** Plain multi-line text with <br>s. */
export function Breaks({ text }: { text: string }) {
  return <>{text.split('\n').map((l, i) => <Fragment key={i}>{i > 0 && <br />}{l}</Fragment>)}</>;
}
