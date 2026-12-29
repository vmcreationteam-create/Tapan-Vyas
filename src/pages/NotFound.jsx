import React from 'react';
import { Link } from 'react-router-dom';

// A film-leader countdown that ends on "404". CSS only, plays once.
export default function NotFound() {
  return (
    <div className="nf">
      <div className="nf-leader" aria-hidden="true">
        <svg viewBox="0 0 200 200">
          <circle className="nf-sweep" cx="100" cy="100" r="45" pathLength="100" />
          <circle cx="100" cy="100" r="90" />
          <circle cx="100" cy="100" r="80" />
          <path d="M0 100H200M100 0V200" />
        </svg>
        {[3, 2, 1].map((n, i) => (
          <span key={n} className="nf-count" style={{ animationDelay: `${i * 0.8}s` }}>{n}</span>
        ))}
        <span className="nf-end">404</span>
      </div>
      <h1><span className="sr-only">404: </span>This frame doesn&rsquo;t exist.</h1>
      <nav aria-label="Page not found">
        <Link to="/">Return Home</Link>
        <Link to="/portfolio">See the Work</Link>
      </nav>

      <style>{`
        .nf {
          min-height: 100dvh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2rem;
          padding: 6rem 1.5rem 3rem;
          text-align: center;
        }
        .nf-leader {
          position: relative;
          width: min(18rem, 70vw);
          aspect-ratio: 1;
          display: grid;
          place-items: center;
          font-family: var(--font-display);
          font-size: clamp(5rem, 20vw, 7rem);
          line-height: 1;
        }
        .nf-leader > * { grid-area: 1 / 1; }
        .nf-leader svg { width: 100%; fill: none; stroke: var(--gold); stroke-width: 1; }
        .nf-leader .nf-sweep {
          stroke: var(--gray-dark);
          stroke-width: 90;
          stroke-dasharray: 0 100;
          transform: rotate(-90deg);
          transform-origin: center;
          animation: nf-sweep 0.8s linear 3;
        }
        .nf-count { opacity: 0; animation: nf-count 0.8s step-end; }
        .nf-end { animation: nf-end 0.3s 2.4s ease-out both; }
        .nf h1 { font-size: var(--text-2xl); font-weight: 300; }
        .nf nav { display: flex; flex-wrap: wrap; justify-content: center; gap: 2rem; }
        .nf nav a {
          color: var(--saffron);
          font-size: var(--text-sm);
          letter-spacing: 0.12em;
          text-transform: uppercase;
          border-bottom: 1px solid currentColor;
        }
        @keyframes nf-sweep { to { stroke-dasharray: 100 100; } }
        @keyframes nf-count { from { opacity: 1; } to { opacity: 0; } }
        @keyframes nf-end { from { opacity: 0; } }
        @media (prefers-reduced-motion: reduce) {
          .nf-count { display: none; }
          .nf-end, .nf-sweep { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
