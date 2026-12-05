'use client';
import { useEffect, useRef, useState } from 'react';

/** The 30s brand film. Plays muted while on screen (browsers block autoplay with sound); one tap restarts it with the voice.
 *  preload="none": nothing past the poster downloads until the section is reached. Reduced motion: poster only, until tapped. */
export function Film() {
  const ref = useRef<HTMLVideoElement>(null);
  const [sound, setSound] = useState(false);

  useEffect(() => {
    const v = ref.current!;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const withSound = () => {
    const v = ref.current!;
    v.muted = false; v.currentTime = 0; v.play().catch(() => {});
    setSound(true);
  };

  return (
    <section className="film" aria-labelledby="film-h">
      <div className="wrap">
        <header className="film-head">
          <p className="eyebrow"><span className="deva">रत्न</span> · The film</p>
          <h2 className="h2" id="film-h" data-chars>Seen <em>in the light</em></h2>
        </header>
        <figure className="film-frame">
          <video ref={ref} src="/film/vivan-gems-film.mp4" poster="/film/vivan-gems-film.jpg" muted={!sound} loop={!sound}
            playsInline preload="none" controls={sound} aria-label="Vivan Gems film: diamond, yellow sapphire, pitambari, red coral, Persian turquoise and emerald" />
          {!sound && (
            <button type="button" className="film-sound" onClick={withSound}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
              Watch with sound
            </button>
          )}
        </figure>
      </div>
    </section>
  );
}
