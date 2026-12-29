// src/pages/Portfolio.jsx
// ============================================================
//  Portfolio / Work Page
//  - Category filter bar with smooth fade/reorder
//  - Full masonry-style grid of all reels
//  - All from /data/reels.js
// ============================================================

import React, { useEffect, useState, useMemo, useRef } from 'react';

import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import SectionHeading from '../components/ui/SectionHeading';
import ReelCard from '../components/reel/ReelCard';
import { reels, reelCategories } from '../data/reels';
import { mediaSrc } from '../utils/media';

// Filter and view of each history entry, so Back shows the same list.
const remembered = new Map();

// ── Filter pill ───────────────────────────────────────────────
function FilterPill({ label, active, onClick }) {
    return (
        <button
            onClick={onClick}
            aria-pressed={active}
            style={{
                fontFamily: 'var(--font-body)',
                fontSize: 'var(--text-xs)',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                padding: '0.4rem 1.1rem',
                borderRadius: '2px',
                border: active
                    ? '1px solid var(--saffron)'
                    : '1px solid rgba(200,169,110,0.2)',
                background: active
                    ? 'rgba(232,132,26,0.12)'
                    : 'transparent',
                color: active ? 'var(--saffron-light)' : 'var(--white-muted)',
                cursor: 'none',
                transition: 'all 220ms ease',
                whiteSpace: 'nowrap',
            }}
            onMouseEnter={(e) => {
                if (!active) {
                    e.currentTarget.style.borderColor = 'rgba(200,169,110,0.5)';
                    e.currentTarget.style.color = 'var(--white-dim)';
                }
            }}
            onMouseLeave={(e) => {
                if (!active) {
                    e.currentTarget.style.borderColor = 'rgba(200,169,110,0.2)';
                    e.currentTarget.style.color = 'var(--white-muted)';
                }
            }}
        >
            {label}
        </button>
    );
}

// ── List view: one row per title, poster beside the pointer ───
function ReelList({ reels }) {
    const [active, setActive] = useState(null);
    const posterRef = useRef(null);
    const pointer = useRef({ x: 0, y: 0 });

    const place = () => {
        const el = posterRef.current;
        if (!el) return;
        const { x, y } = pointer.current;
        const gap = 28;
        const left = x + gap + el.offsetWidth > window.innerWidth ? x - gap - el.offsetWidth : x + gap;
        const top = Math.min(Math.max(y - el.offsetHeight / 2, 90), window.innerHeight - el.offsetHeight - 16);
        el.style.transform = `translate(${left}px, ${top}px)`;
    };
    const point = (x, y) => {
        pointer.current = { x, y };
        place();
    };

    return (
        <>
        <ul
            className="reel-list"
            onMouseMove={(e) => point(e.clientX, e.clientY)}
            onMouseLeave={() => setActive(null)}
            onBlur={() => setActive(null)}
        >
            {reels.map((reel) => (
                <li key={reel.slug}>
                    <Link
                        to={`/portfolio/${reel.slug}`}
                        onMouseEnter={() => setActive(reel)}
                        onFocus={(e) => {
                            const row = e.currentTarget.getBoundingClientRect();
                            point(row.left + row.width / 2, row.top + row.height / 2);
                            setActive(reel);
                        }}
                    >
                        <span className="reel-list-title">{reel.title}</span>
                        <span>Directed by {reel.credits.director}</span>
                        <span className="reel-list-category">{reel.category}</span>
                        <span>{reel.year}</span>
                    </Link>
                </li>
            ))}
        </ul>
        {active && (
            <img
                key={active.slug}
                ref={posterRef}
                className="reel-list-poster"
                src={mediaSrc(active.thumbnailUrl, 480)}
                alt=""
                onLoad={place}
            />
        )}
        </>
    );
}

export default function Portfolio() {
    const { key } = useLocation();
    const [activeCategory, setActiveCategory] = useState(() => remembered.get(key)?.activeCategory ?? 'All');
    const [view, setView] = useState(() => remembered.get(key)?.view ?? 'Grid');
    useEffect(() => { remembered.set(key, { activeCategory, view }); }, [key, activeCategory, view]);

    const filtered = useMemo(
        () =>
            activeCategory === 'All'
                ? reels
                : reels.filter((r) => r.category === activeCategory),
        [activeCategory]
    );

    return (
        <div
            style={{
                paddingTop: '6rem',  // clear fixed navbar
                paddingBottom: 'var(--space-32)',
                background: 'var(--black)',
                minHeight: '100dvh',
            }}
        >
            <div className="container">

                {/* ── Page heading ── */}
                <SectionHeading
                    eyebrow="Portfolio"
                    heading="Work"
                    sub="Feature films and web series photographed, and in three cases directed, by Tapan Vyas."
                    accentColor="var(--teal-light)"
                    level="h1"
                    animate={false}
                    style={{ marginBottom: 'var(--space-8)' }}
                />

                {/* ── Filter bar + view switch ── */}
                <div className="portfolio-controls">
                <div className="pill-group" role="group" aria-label="Filter by category">
                    {reelCategories.map((cat) => (
                        <FilterPill
                            key={cat}
                            label={cat}
                            active={activeCategory === cat}
                            onClick={() => setActiveCategory(cat)}
                        />
                    ))}
                </div>
                <div className="pill-group" role="group" aria-label="View">
                    {['Grid', 'List'].map((name) => (
                        <FilterPill key={name} label={name} active={view === name} onClick={() => setView(name)} />
                    ))}
                </div>
                </div>

                {view === 'List' ? <ReelList reels={filtered} /> : (
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: '2.5rem 1.5rem',
                    }}
                    className="portfolio-grid"
                >
                    <AnimatePresence initial={false}>
                        {filtered.map((reel, i) => (
                            <motion.div
                                key={reel.slug || reel.title}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{
                                    duration: 0.3,
                                    delay: Math.min(i, 8) * 0.04,
                                    ease: "easeOut",
                                }}
                            >
                                <ReelCard reel={reel} index={i} />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
                )}

                {/* Empty state */}
                {filtered.length === 0 && (
                    <div
                        style={{
                            textAlign: 'center',
                            padding: 'var(--space-24) 0',
                        }}
                    >
                        <p
                            style={{
                                color: 'var(--white-muted)',
                                marginTop: '0.5rem',
                                fontSize: 'var(--text-sm)',
                            }}
                        >
                            No projects found in this category.
                        </p>
                    </div>
                )}
            </div>

            <style>{`
        .portfolio-controls {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          gap: 1rem 2rem;
          margin-bottom: var(--space-12);
          padding-bottom: var(--space-8);
          border-bottom: var(--border-ornament);
        }
        .pill-group { display: flex; flex-wrap: wrap; gap: 0.6rem; }
        .reel-list { list-style: none; }
        .reel-list-poster {
          position: fixed;
          top: 0;
          left: 0;
          z-index: 50;
          width: auto;
          height: auto;
          max-width: 20rem;
          max-height: min(24rem, 60vh);
          border-radius: var(--radius-sm);
          box-shadow: 0 12px 40px rgba(26, 20, 12, 0.35);
          pointer-events: none;
          animation: poster-in 200ms ease-out;
        }
        @keyframes poster-in { from { opacity: 0; } }
        @media (hover: none) { .reel-list-poster { display: none; } }
        .reel-list a {
          display: grid;
          grid-template-columns: 2fr 2fr 1fr 4rem;
          gap: 0.25rem 1.5rem;
          align-items: baseline;
          padding: 1rem 0.5rem;
          border-bottom: var(--border-ornament);
          color: var(--white-muted);
          font-size: var(--text-sm);
          transition: background 200ms ease, padding 200ms ease;
        }
        .reel-list a > :last-child { text-align: right; }
        .reel-list a:hover, .reel-list a:focus-visible { background: var(--off-black); padding-inline: 1rem; }
        .reel-list-title { font-family: var(--font-display); font-size: var(--text-xl); line-height: 1.2; color: var(--white); }
        .reel-list a:hover .reel-list-title { color: var(--saffron); }
        @media (max-width: 680px) {
          .reel-list a { grid-template-columns: 1fr auto; }
          .reel-list a > :nth-child(2) { grid-area: 2 / 1; }
          .reel-list a > :last-child { grid-area: 1 / 2; }
          .reel-list-category { grid-area: 2 / 2; }
        }
        @media (max-width: 900px) { .portfolio-grid { grid-template-columns: repeat(2, 1fr) !important; } }
        @media (max-width: 540px) { .portfolio-grid { grid-template-columns: 1fr !important; } }
      `}</style>
        </div >
    );
}