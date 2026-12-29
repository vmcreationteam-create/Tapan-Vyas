// src/components/sections/StorytellingSection.jsx
// ============================================================
//  StorytellingSection — GSAP ScrollTrigger pinned container
//  Three panels scrub in as user scrolls:
//    1. "हर फ्रेम एक कहानी है" — Every frame tells a story
//    2. "रोशनी में भावना"       — Emotion through lighting
//    3. "सिनेमा में गति"       — Movement through cinema
//
//  Degrades gracefully on prefers-reduced-motion (static layout)
// ============================================================

import React, { useEffect, useRef } from 'react';
import { gsap } from '../../utils/scrollTrigger';
import { mediaSrc, mediaSrcSet } from '../../utils/media';

const PANELS = [
  {
    id: 'p1',

    english: 'Every frame\ntells a story.',
    sub: 'The foundation of engineering brings precision; Film and Television Institute of India, Pune training instills cinematic soul. Every frame is a deliberately structured narrative.',
    accent: 'var(--saffron)',
    imageUrl: '/assets/every_frame_story.webp',
    imageAlt: 'Tapan Vyas operating a cinema camera rig on a film set',
  },
  {
    id: 'p2',
    english: 'Emotion through\nlighting.',
    sub: 'Light doesn\'t just illuminate—it speaks. Whether it\'s the golden warmth in Love Ni Bhavai or the stark contrasts of Mijaaj, lighting shapes the psychological landscape of the scene.',
    accent: 'var(--crimson)',
    imageUrl: '/assets/tpanvyas panel 3.jpeg',
    imageAlt: 'Black-and-white behind-the-scenes photo of Tapan Vyas checking a shot on set',
  },
  {
    id: 'p3',
    english: 'Movement through\ncinema.',
    sub: 'The camera is not an observer — it is a participant. Transitioning smoothly between raw realism and stylized elegance, every move has intention.',
    accent: 'var(--teal-light)',
    imageUrl: '/assets/tapanvyas panel2.jpeg',
    imageAlt: 'Tapan Vyas adjusting a camera monitor while operating a cinema rig',
  },
];

export default function StorytellingSection() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const panelRefs = useRef([]);

  useEffect(() => {
    // Phones, short screens and reduced motion get the stacked layout from the CSS below.
    const mm = gsap.matchMedia();
    mm.add('(min-width: 769px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)', () => {
      const panels = panelRefs.current;
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: () => `+=${window.innerHeight * 2}`,
          scrub: true,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Each panel holds still to be read, then the next one slides in.
      panels.slice(1).forEach((panel, i) => {
        tl.to(trackRef.current, { x: () => -(i + 1) * window.innerWidth, duration: 1, ease: 'power1.inOut' }, '+=0.5')
          .fromTo(panel.children, { opacity: 0 }, { opacity: 1, duration: 0.5 }, '<0.35');
      });
      tl.to({}, { duration: 0.4 });
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="story-section"
      style={{
        height: '100dvh',
        overflow: 'hidden',
        background: 'var(--black)',
        position: 'relative',
      }}
      aria-label="Cinematic philosophy"
    >
      {/* Title above the film strip */}
      <div className="story-intro">
        <p className="story-scene">A story in three scenes</p>
        <h2>Behind the camera</h2>
      </div>

      {/* Scrolling track */}
      <div
        ref={trackRef}
        className="story-track"
        style={{
          display: 'flex',
          height: '100%',
          width: 'max-content',
          willChange: 'transform',
        }}
      >
        {PANELS.map((panel, i) => (
          <div
            key={panel.id}
            ref={(el) => (panelRefs.current[i] = el)}
            style={{
              width: '100vw',
              height: '100%',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              alignItems: 'center',
              padding: '0 clamp(1.5rem, 6vw, 5rem)',
              gap: '3rem',
              position: 'relative',
            }}
            className="story-panel"
          >
            {/* Left: text */}
            <div className="panel-text">
              <p className="story-scene" style={{ color: panel.accent }}>
                Scene {i + 1} of {PANELS.length}
              </p>

              {/* English heading */}
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(2.4rem, 5vw, 4rem)',
                  fontWeight: 300,
                  letterSpacing: '0.04em',
                  lineHeight: 1.1,
                  color: 'var(--white)',
                  whiteSpace: 'pre-line',
                  marginBottom: '1.5rem',
                }}
              >
                {panel.english}
              </h2>

              {/* Ornament line */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '1.5rem',
                }}
                aria-hidden="true"
              >
                <div
                  style={{
                    width: '32px',
                    height: '1px',
                    background: `linear-gradient(90deg, transparent, ${panel.accent})`,
                  }}
                />
                <svg width="8" height="8" viewBox="0 0 8 8">
                  <polygon points="4,0 8,4 4,8 0,4" fill={panel.accent} opacity="0.8" />
                </svg>
                <div
                  style={{
                    width: '60px',
                    height: '1px',
                    background: `linear-gradient(90deg, ${panel.accent}, transparent)`,
                  }}
                />
              </div>

              {/* Sub text */}
              <p
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: 'clamp(0.9rem, 1.4vw, 1rem)',
                  fontWeight: 300,
                  color: 'var(--white)',
                  lineHeight: 1.7,
                  maxWidth: '42ch',
                }}
              >
                {panel.sub}
              </p>


            </div>

            {/* Right: video or images */}
            <div
              className="panel-media"
              style={{ height: '70vh', minHeight: '400px', width: '100%' }}
            >
              {panel.imageUrl && (
                <div style={{ display: 'flex', width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
                  <img
                    src={mediaSrc(panel.imageUrl)}
                    srcSet={mediaSrcSet(panel.imageUrl)}
                    sizes="(max-width: 768px) 90vw, 45vw"
                    alt={panel.imageAlt}
                    loading="lazy"
                    style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '4px' }}
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ── Scroll indicator ── */}
      <div style={{
        position: 'absolute', bottom: '2rem', left: '50%', transform: 'translateX(-50%)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', zIndex: 10,
      }} className="story-hint" aria-hidden="true">
        <span style={{
          fontFamily: 'var(--font-body)', fontSize: 'var(--text-xs)',
          letterSpacing: '0.16em', textTransform: 'uppercase',
          color: 'var(--white-dim)', opacity: 0.65,
        }}>Scroll down</span>
        <svg width="9" height="22" viewBox="0 0 9 22" fill="none">
          <path d="M4.5 0v20M1 16l3.5 4 3.5-4" stroke="var(--saffron)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <style>{`
        /* A strip of film: a tan band with punched holes, one frame per scene. */
        .story-section { --film: #e6dbc6; }
        .story-scene {
          max-width: none;
          margin-bottom: 0.9rem;
          font-size: var(--text-xs);
          letter-spacing: 0.18em;
          text-transform: uppercase;
        }
        .story-intro .story-scene { color: var(--saffron-dim); }
        .story-intro h2 { font-family: var(--font-display); font-weight: 300; line-height: 1.05; color: var(--white); }
        .story-track { position: relative; background: var(--film); }
        .story-track::before, .story-track::after { content: ''; position: absolute; }
        .story-panel { background: var(--black); border-radius: 6px; }

        /* Wide screens: the film runs sideways and its holes travel with it. */
        @media (min-width: 769px) and (min-height: 560px) and (prefers-reduced-motion: no-preference) {
          .story-section { display: flex; flex-direction: column; padding-top: 4rem; padding-bottom: 4.6rem; }
          .story-intro {
            display: flex;
            align-items: baseline;
            justify-content: space-between;
            padding: 1.1rem clamp(1.5rem, 6vw, 5rem) 0.9rem;
          }
          .story-intro h2 { order: -1; font-size: var(--text-2xl); }
          .story-intro .story-scene { margin: 0; }
          .story-track { flex: 1; min-height: 0; height: auto !important; padding-block: 40px; }
          .story-track::before, .story-track::after {
            left: 0;
            right: 0;
            height: 18px;
            background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='36' height='18'%3E%3Crect x='6' y='1' width='24' height='16' rx='3' fill='%23faf6f0' stroke='%23c9b998'/%3E%3C/svg%3E") repeat-x;
          }
          .story-track::before { top: 11px; }
          .story-track::after { bottom: 11px; }
          .story-panel { width: calc(100vw - 20px) !important; margin-inline: 10px; }
          .panel-media { height: 100% !important; min-height: 0 !important; padding-block: 1.5rem; }
          .story-hint { bottom: 0.7rem !important; gap: 0.25rem !important; }
        }

        /* Phones, short screens and reduced motion: the same film runs downwards. */
        @media (max-width: 768px), (max-height: 559.98px), (prefers-reduced-motion: reduce) {
          .story-section { height: auto !important; }
          .story-intro { padding: 3.5rem 1.5rem 1.6rem; }
          .story-intro h2 { font-size: var(--text-4xl); }
          .story-track { flex-direction: column; gap: 14px; width: 100% !important; height: auto !important; padding: 14px 34px; }
          .story-track::before, .story-track::after {
            top: 0;
            bottom: 0;
            width: 16px;
            background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='30'%3E%3Crect x='1' y='5' width='14' height='20' rx='3' fill='%23faf6f0' stroke='%23c9b998'/%3E%3C/svg%3E") repeat-y;
          }
          .story-track::before { left: 9px; }
          .story-track::after { right: 9px; }
          .story-panel { width: 100% !important; height: auto !important; padding: 0.8rem !important; }
          .story-hint { display: none !important; }
        }
        @media (max-width: 768px) {
          .story-panel { grid-template-columns: 1fr !important; gap: 1.2rem !important; padding-bottom: 1.8rem !important; }
          .panel-text { padding-inline: 0.4rem; }
          .panel-media { order: -1; height: auto !important; min-height: 0 !important; }
          .panel-media img {
            height: auto !important;
            aspect-ratio: 4 / 3;
            object-fit: cover !important;
            object-position: 40% 50%;
          }
        }
        /* Each frame lights up as it reaches the screen, like a projector. */
        @supports (animation-timeline: view()) {
          @media (max-width: 768px) and (prefers-reduced-motion: no-preference) {
            .panel-media img {
              animation: story-light linear both;
              animation-timeline: view();
              animation-range: entry 20% cover 38%;
            }
          }
        }
        @keyframes story-light { from { filter: brightness(0.35); } }
      `}</style>
    </section>
  );
}