// Full-screen home hero. The set photo shows first; the muted showreel fades
// in over it only once it is really playing.
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, X } from 'lucide-react';

const PHOTO_WIDTHS = [800, 1200, 1920];

const FILMS = [
  { slug: 'love-ni-bhavai', title: 'Love Ni Bhavai' },
  { slug: 'o-taareee', title: 'O Taareee' },
  { slug: 'mara-pappa-superhero', title: 'Mara Pappa Superhero' },
  { slug: 'ittaa-kittaa', title: 'Ittaa Kittaa' },
];

// The reel opens with its own "Tapan Vyas" title card, up to this second.
const TITLES_END = 8.2;

function allowsAutoplay() {
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData;
}

// Muted loop behind the headline. Loads after the page so it never delays it.
function BackgroundReel({ paused, visible, onPlaying, onTitles }) {
  const ref = useRef(null);
  const [src, setSrc] = useState('');

  useEffect(() => {
    if (!allowsAutoplay()) return undefined;
    let timer;
    // Let the aperture intro finish first, so it doesn't cover the reel's opening.
    const delay = document.documentElement.classList.contains('intro') ? 2200 : 1500;
    const start = () => {
      timer = setTimeout(() => {
        // The tall version fits the whole picture above the name on upright screens.
        const tall = window.matchMedia('(max-aspect-ratio: 1/1)').matches;
        setSrc(tall ? '/media/reel-loop-tall.mp4' : '/media/reel-loop-wide.mp4');
      }, delay);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('load', start);
    };
  }, []);

  useEffect(() => {
    if (!src) return;
    if (paused) ref.current.pause();
    else ref.current.play().catch(() => {}); // blocked, so the photo stays
  }, [src, paused]);

  if (!src) return null;
  return (
    <video
      ref={ref}
      className="hero-video"
      src={src}
      muted
      loop
      playsInline
      disablePictureInPicture
      onPlaying={onPlaying}
      onTimeUpdate={(e) => onTitles(src.includes('wide') && e.target.currentTime < TITLES_END)}
      style={{ opacity: visible ? 1 : 0 }}
      aria-hidden="true"
      tabIndex={-1}
    />
  );
}

function ShowreelDialog({ open, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    ref.current.showModal();
    document.documentElement.style.overflow = 'hidden';
    return () => { document.documentElement.style.overflow = ''; };
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="showreel-dialog native-cursor"
      aria-label="Showreel"
      data-lenis-prevent
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}
    >
      {open && (
        <div className="showreel-inner">
          <button type="button" className="showreel-close" onClick={() => ref.current.close()}>
            <X size={18} aria-hidden="true" /> Close
          </button>
          <div className="showreel-frame">
            <video src="/media/showreel.mp4" controls autoPlay playsInline aria-label="Tapan Vyas showreel" />
          </div>
        </div>
      )}
    </dialog>
  );
}

export default function HeroSection() {
  const sectionRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [titles, setTitles] = useState(false);
  const showingTitles = playing && titles && !paused;
  const [offscreen, setOffscreen] = useState(false);
  const [watching, setWatching] = useState(false);
  const handlePlaying = React.useCallback(() => setPlaying(true), []);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOffscreen(!entry.isIntersecting));
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="hero-section" aria-label="Introduction">
      <img
        className="hero-photo"
        src="/media/hero-1200.webp"
        srcSet={PHOTO_WIDTHS.map((w) => `/media/hero-${w}.webp ${w}w`).join(', ')}
        sizes="(max-width: 768px) 110vw, 100vw"
        width="1920"
        height="1280"
        alt="Tapan Vyas directing on a film set, camera tripod in the background"
        fetchPriority="high"
        style={{ opacity: playing ? 0 : 1 }}
      />
      <BackgroundReel paused={paused || offscreen || watching} visible={playing} onPlaying={handlePlaying} onTitles={setTitles} />
      <div className={`hero-shade${showingTitles ? ' is-light' : ''}`} aria-hidden="true" />

      <div className="hero-content">
        <div className={`hero-name${showingTitles ? ' is-hidden' : ''}`}>
          <p className="hero-eyebrow">Cinematographer · Director · Producer</p>
          <h1 className="hero-title">Tapan Vyas</h1>
          <p className="hero-tagline">Crafting Stories Through Light and Motion.</p>
        </div>
        <div className="hero-buttons">
          <button type="button" className="hero-btn hero-btn-primary" onClick={() => setWatching(true)}>
            <Play size={14} fill="currentColor" aria-hidden="true" /> Watch Showreel
          </button>
          <Link to="/portfolio" className="hero-btn">View Work</Link>
        </div>
      </div>

      <div className="hero-strip">
        <ul>
          {FILMS.map(({ slug, title }) => (
            <li key={slug}><Link to={`/portfolio/${slug}`}>{title}</Link></li>
          ))}
        </ul>
        {playing && (
          <button
            type="button"
            className="hero-pause"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Play background video' : 'Pause background video'}
          >
            {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
          </button>
        )}
      </div>

      <ShowreelDialog open={watching} onClose={() => setWatching(false)} />

      <style>{`
        .hero-section {
          position: relative;
          min-height: 100svh;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          overflow: hidden;
          background: #14110c;
          color: #f7f0e6;
        }
        .hero-photo {
          position: absolute;
          top: 0;
          right: 0;
          width: 72%;
          height: 100%;
          object-fit: cover;
          object-position: 50% 30%;
          mask-image: linear-gradient(90deg, transparent, #000 45%);
          -webkit-mask-image: linear-gradient(90deg, transparent, #000 45%);
          transition: opacity 1.2s ease;
        }
        .hero-video {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          pointer-events: none;
          transition: opacity 1.2s ease;
        }
        .hero-shade {
          position: absolute;
          inset: 0;
          pointer-events: none;
          background:
            linear-gradient(0deg, rgba(20,17,12,0.92) 0%, rgba(20,17,12,0.35) 32%, transparent 60%),
            linear-gradient(90deg, rgba(20,17,12,0.78) 0%, rgba(20,17,12,0.45) 40%, transparent 72%);
        }
        .hero-content,
        .hero-strip {
          position: relative;
          padding-inline: clamp(1.5rem, 5vw, 5rem);
        }
        .hero-content { padding-top: 6rem; padding-bottom: clamp(2rem, 5vh, 3.5rem); }
        .hero-content > * { animation: hero-rise 0.8s cubic-bezier(0.16, 1, 0.3, 1) backwards; }
        .hero-content > :nth-child(n + 2) { animation-delay: 0.12s; }
        .hero-shade { transition: opacity 0.8s ease; }
        .hero-shade.is-light { opacity: 0.4; }
        .hero-name { transition: opacity 0.8s ease; }
        .hero-name.is-hidden { opacity: 0; }
        /* After the aperture intro, wait for the blades to clear. */
        .intro .hero-content > * { animation-delay: 1.45s; }
        @keyframes hero-rise {
          from { opacity: 0; transform: translateY(24px); }
        }
        .hero-eyebrow {
          max-width: none;
          margin-bottom: 1rem;
          font-size: var(--text-xs);
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #f5a94e;
          text-shadow: 0 1px 10px rgba(20,17,12,0.8);
        }
        .hero-title {
          font-family: var(--font-display);
          font-size: clamp(3.4rem, 11.5vw, 11rem);
          font-weight: 300;
          letter-spacing: 0.02em;
          line-height: 0.92;
          text-shadow: 0 2px 28px rgba(20,17,12,0.55);
          color: #f7f0e6;
          margin-left: -0.04em;
        }
        .hero-tagline {
          margin-top: clamp(1.4rem, 2.6vw, 2.6rem);
          font-size: var(--text-lg);
          font-weight: 300;
          letter-spacing: 0.03em;
          color: #f7f0e6;
        }
        .hero-buttons { display: flex; flex-wrap: wrap; gap: 0.9rem; margin-top: 2rem; }
        .hero-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          min-height: 46px;
          padding: 0 1.7rem;
          border: 1px solid rgba(247,240,230,0.55);
          background: transparent;
          color: #f7f0e6;
          font-family: var(--font-body);
          font-size: var(--text-sm);
          letter-spacing: 0.12em;
          text-transform: uppercase;
          text-decoration: none;
          transition: background 220ms ease, color 220ms ease, border-color 220ms ease;
        }
        .hero-btn:hover { background: #f7f0e6; border-color: #f7f0e6; color: #14110c; }
        .hero-btn-primary { background: #a65200; border-color: #a65200; }
        .hero-strip {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          min-height: 64px;
          border-top: 1px solid rgba(247,240,230,0.16);
        }
        .hero-strip ul { display: flex; flex-wrap: wrap; column-gap: clamp(1.4rem, 3.5vw, 3.2rem); margin: 0; padding: 0; list-style: none; }
        .hero-strip a {
          display: inline-block;
          padding-block: 0.6rem;
          font-family: var(--font-display);
          font-size: var(--text-md);
          color: rgba(247,240,230,0.82);
          text-decoration: none;
          transition: color 200ms ease;
        }
        .hero-strip a:hover { color: #f5a94e; }
        .hero-pause {
          flex: none;
          display: grid;
          place-items: center;
          width: 40px;
          height: 40px;
          border: 1px solid rgba(247,240,230,0.35);
          border-radius: 50%;
          background: transparent;
          color: #f7f0e6;
        }
        .hero-section :focus-visible { outline: 2px solid #f5a94e; outline-offset: 3px; }

        .showreel-dialog {
          width: 100vw;
          height: 100dvh;
          max-width: none;
          max-height: none;
          margin: 0;
          padding: 0;
          border: 0;
          background: rgba(10,8,6,0.95);
        }
        .showreel-dialog[open] { display: grid; place-items: center; }
        .showreel-inner { width: min(100vw, 150dvh); }
        .showreel-frame { position: relative; aspect-ratio: 16 / 9; background: #000; }
        .showreel-frame video { position: absolute; inset: 0; width: 100%; height: 100%; }
        .showreel-close {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          min-height: 44px;
          padding-inline: 1.1rem;
          margin-left: auto;
          border: 0;
          background: none;
          color: #f7f0e6;
          font-family: var(--font-body);
          font-size: var(--text-sm);
        }

        @media (max-width: 768px) {
          .hero-photo, .hero-video { inset: 4rem 0 auto; width: 100%; height: 62svh; }
          .hero-photo { object-position: 58% 0; mask-image: none; -webkit-mask-image: none; }
          .hero-shade { background: linear-gradient(0deg, #14110c 36%, rgba(20,17,12,0.68) 53%, transparent 76%); }
          .hero-content { padding-top: 42svh; padding-bottom: 1.6rem; }
          .hero-strip { padding-block: 0.6rem; }
        }
      `}</style>
    </section>
  );
}
