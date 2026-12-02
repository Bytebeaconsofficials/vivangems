'use client';
import { useState, type FormEvent } from 'react';

export function Newsletter({ label, text }: { label: string; text: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'err'>('idle');
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem('email') as HTMLInputElement;
    const ok = input.checkValidity();
    setState(ok ? 'ok' : 'err');
    if (ok) input.value = ''; // ponytail: no list provider yet; wire to the API route when there is one
  };
  const msg = { idle: text, ok: 'Thank you. The next letter leaves the studio on the 1st.',
    err: 'That address doesn’t look complete. Check the part after the @.' }[state];
  return (
    <form className="form" onSubmit={submit} noValidate>
      <label className="cap" htmlFor="email">{label}</label>
      <div className="field">
        <input id="email" name="email" type="email" required placeholder="you@domain.com" autoComplete="email" aria-describedby="news-msg" aria-invalid={state === 'err'} />
        <button className="cap" type="submit">Join</button>
      </div>
      <p className={`msg${state === 'err' ? ' err' : ''}`} id="news-msg" aria-live="polite">{msg}</p>
    </form>
  );
}
