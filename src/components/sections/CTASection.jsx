import React from 'react';
import { Link } from 'react-router-dom';
import useScrollReveal from '../../hooks/useScrollReveal';
import { reels } from '../../data/reels';
import { mediaSrc } from '../../utils/media';

const ROWS = [reels.filter((_, i) => i % 2 === 0), reels.filter((_, i) => i % 2 === 1)];

// Closing call to action over a slowly drifting wall of film posters.
export default function CTASection() {
  const ref = useScrollReveal({ delay: 100 });
  return (
    <section className="cta" aria-label="Call to action">
      <div className="cta-wall" aria-hidden="true">
        {ROWS.map((row, i) => (
          <div key={i} className="cta-row">
            {/* Two copies, so the loop has no visible seam */}
            {[...row, ...row].map((reel, j) => (
              <img key={j} src={mediaSrc(reel.thumbnailUrl, 480)} alt="" loading="lazy" decoding="async" />
            ))}
          </div>
        ))}
      </div>

      <div className="container cta-body" ref={ref}>
        <p className="cta-eyebrow">Cinematography · Direction · Production</p>
        <h2>Bring your story to the screen with award-winning vision.</h2>
        <div className="cta-links">
          <Link to="/contact" className="cta-primary">Get in Touch</Link>
          <Link to="/portfolio" className="cta-secondary">See All Work</Link>
        </div>
      </div>

      <style>{`
        .cta {
          position: relative;
          overflow: hidden;
          display: grid;
          align-items: center;
          min-height: min(46rem, 90vh);
          background: #14110c;
          color: #f7f0e6;
        }
        .cta-wall {
          position: absolute;
          inset: -4rem -10%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 1.25rem;
          transform: rotate(-4deg);
        }
        .cta-row {
          display: flex;
          width: max-content;
          animation: cta-drift 120s linear infinite;
        }
        .cta-row:nth-child(2) { animation-direction: reverse; }
        .cta-row img {
          height: clamp(15rem, 48vh, 25rem);
          width: auto;
          margin-right: 1.25rem;
          border-radius: var(--radius-sm);
        }
        @keyframes cta-drift { to { transform: translateX(-50%); } }
        .cta::after {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 60% 65% at center, rgba(20, 17, 12, 0.94) 30%, transparent 100%),
            rgba(20, 17, 12, 0.6);
        }
        .cta-body {
          position: relative;
          z-index: 1;
          padding-block: var(--space-24);
          text-align: center;
        }
        .cta-eyebrow {
          max-width: none;
          color: #f5a94e;
          font-size: var(--text-xs);
          letter-spacing: 0.2em;
          text-transform: uppercase;
          margin-bottom: 1.5rem;
        }
        .cta h2 {
          max-width: 20ch;
          margin: 0 auto 2.5rem;
          color: inherit;
          font-family: var(--font-display);
          font-size: clamp(2.25rem, 5.5vw, 4.25rem);
          font-weight: 300;
          letter-spacing: 0.02em;
          line-height: 1.12;
          text-wrap: balance;
        }
        .cta-links { display: flex; flex-wrap: wrap; justify-content: center; gap: 1rem; }
        .cta-links a {
          padding: 0.9rem 2.2rem;
          border: 1px solid #a65200;
          color: #fff;
          font-size: var(--text-sm);
          letter-spacing: 0.14em;
          text-transform: uppercase;
          transition: background 220ms ease, border-color 220ms ease;
        }
        .cta-primary { background: #a65200; }
        .cta-links .cta-secondary { border-color: rgba(247, 240, 230, 0.4); }
        .cta-primary:hover { background: #8b0a1e; border-color: #8b0a1e; }
        .cta-links .cta-secondary:hover { background: rgba(247, 240, 230, 0.12); border-color: #f7f0e6; }
      `}</style>
    </section>
  );
}
