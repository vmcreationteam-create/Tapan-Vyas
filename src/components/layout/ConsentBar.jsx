import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { setChoice, startAnalytics, useIsAsking } from '../../utils/analytics';

export default function ConsentBar() {
  const isAsking = useIsAsking();

  // Returning visitors who accepted: wait for the page to finish loading first.
  useEffect(() => {
    if (document.readyState === 'complete') {
      startAnalytics();
      return undefined;
    }
    window.addEventListener('load', startAnalytics, { once: true });
    return () => window.removeEventListener('load', startAnalytics);
  }, []);

  if (!isAsking) return null;

  return (
    <section className="consent" aria-label="Cookie choice">
      <p>
        May we use cookies to count visits to this site? <Link to="/privacy">Privacy</Link>
      </p>
      <div className="consent-buttons">
        <button type="button" onClick={() => setChoice('declined')}>Decline</button>
        <button type="button" onClick={() => setChoice('accepted')}>Accept</button>
      </div>
      <style>{`
        .consent {
          position: fixed;
          right: 1rem;
          bottom: 1rem;
          left: 1rem;
          z-index: var(--z-nav);
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 0.8rem 1.5rem;
          max-width: 36rem;
          margin-left: auto;
          padding: 0.9rem 1.1rem;
          background: var(--black);
          border: var(--border-ornament);
          border-radius: 6px;
          box-shadow: 0 8px 30px rgba(21, 17, 12, 0.18);
          animation: consent-in 0.5s 0.6s ease-out backwards;
        }
        .consent p { flex: 1 1 14rem; font-size: var(--text-sm); line-height: 1.5; color: var(--white); }
        .consent a { color: var(--saffron); text-decoration: underline; text-underline-offset: 3px; }
        .consent-buttons { display: flex; gap: 0.6rem; }
        .consent button {
          min-height: 44px;
          padding: 0 1.2rem;
          background: transparent;
          border: 1px solid var(--saffron);
          color: var(--saffron);
          font-family: var(--font-body);
          font-size: var(--text-sm);
          transition: background 200ms ease, color 200ms ease;
        }
        .consent button:hover { background: var(--saffron); color: var(--black); }
        @keyframes consent-in { from { opacity: 0; transform: translateY(12px); } }
        @media (prefers-reduced-motion: reduce) { .consent { animation: none; } }
      `}</style>
    </section>
  );
}
