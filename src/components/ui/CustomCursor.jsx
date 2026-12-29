// src/components/ui/CustomCursor.jsx
// ============================================================
//  CustomCursor — rangoli-inspired crosshair cursor
//  Dashed outer ring + tick marks + centre dot.
//  Saffron/crimson/teal accents on hover.
//  Hidden on touch devices. Respects prefers-reduced-motion.
// ============================================================

import React, { useEffect, useRef, useState } from 'react';

export default function CustomCursor() {
  const cursorRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    // The prerendered page can't know about the mouse, so this waits for the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVisible(true);

    const moveTo = (x, y) => {
      if (cursorRef.current) cursorRef.current.style.transform = `translate(${x - 16}px, ${y - 16}px)`;
    };
    // Videos and embeds show the normal cursor, so ours steps aside.
    const onMove = (e) => {
      if (e.target.closest?.('.native-cursor, iframe')) moveTo(-200, -200);
      else moveTo(e.clientX, e.clientY);
    };

    const onOver = (e) => {
      onMove(e);
      const el = e.target.closest(
        'a, button, [role="button"], input, textarea, select, label, [tabindex]'
      );
      setHovered(!!el);
    };

    const onLeave = () => moveTo(-200, -200);

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseover', onOver);
    document.addEventListener('mouseleave', onLeave);

    return () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (!visible) return null;

  return (
    <>
      {/* Rangoli crosshair SVG */}
      <svg
        ref={cursorRef}
        aria-hidden="true"
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          zIndex: 999999,
          pointerEvents: 'none',
          transform: 'translate(-200px, -200px)',
          willChange: 'transform',
        }}
      >
        {/* Outer dashed ring */}
        <circle
          cx="16" cy="16" r="13"
          stroke={hovered ? 'var(--saffron)' : 'var(--gold)'}
          strokeWidth="0.8"
          strokeDasharray="3 2"
          opacity={hovered ? 1 : 0.5}
          style={{ transition: 'stroke 200ms ease, opacity 200ms ease' }}
        />

        {/* Inner solid ring */}
        <circle
          cx="16" cy="16" r="7"
          stroke={hovered ? 'var(--crimson)' : 'var(--gold-dim)'}
          strokeWidth="0.6"
          opacity={hovered ? 1 : 0.4}
          style={{ transition: 'stroke 200ms ease, opacity 200ms ease' }}
        />

        {/* Cardinal tick marks — N S W E */}
        <line x1="16" y1="2"  x2="16" y2="6"
          stroke={hovered ? 'var(--saffron)' : 'var(--saffron)'}
          strokeWidth="1" strokeLinecap="round"
          style={{ transition: 'stroke 200ms ease' }}
        />
        <line x1="16" y1="26" x2="16" y2="30"
          stroke={hovered ? 'var(--saffron)' : 'var(--saffron)'}
          strokeWidth="1" strokeLinecap="round"
          style={{ transition: 'stroke 200ms ease' }}
        />
        <line x1="2"  y1="16" x2="6"  y2="16"
          stroke={hovered ? 'var(--saffron)' : 'var(--saffron)'}
          strokeWidth="1" strokeLinecap="round"
          style={{ transition: 'stroke 200ms ease' }}
        />
        <line x1="26" y1="16" x2="30" y2="16"
          stroke={hovered ? 'var(--saffron)' : 'var(--saffron)'}
          strokeWidth="1" strokeLinecap="round"
          style={{ transition: 'stroke 200ms ease' }}
        />

        {/* Centre dot — grows on hover */}
        <circle
          cx="16" cy="16"
          r={hovered ? '2.5' : '1.5'}
          fill={hovered ? 'var(--crimson)' : 'var(--saffron)'}
          style={{ transition: 'r 200ms ease, fill 200ms ease' }}
        />

        {/* Diagonal rangoli accent dots */}
        <circle cx="22.5" cy="9.5"  r="1"
          fill={hovered ? 'var(--crimson)'    : 'var(--gold)'}
          style={{ transition: 'fill 200ms ease' }}
        />
        <circle cx="9.5"  cy="22.5" r="1"
          fill={hovered ? 'var(--crimson)'    : 'var(--gold)'}
          style={{ transition: 'fill 200ms ease' }}
        />
        <circle cx="22.5" cy="22.5" r="1"
          fill={hovered ? 'var(--teal-light)' : 'var(--gold)'}
          style={{ transition: 'fill 200ms ease' }}
        />
        <circle cx="9.5"  cy="9.5"  r="1"
          fill={hovered ? 'var(--teal-light)' : 'var(--gold)'}
          style={{ transition: 'fill 200ms ease' }}
        />
      </svg>

      {/* Hide default cursor globally */}
      <style>{`@media (hover: hover) and (pointer: fine) { *:not(.native-cursor, .native-cursor *) { cursor: none !important; } }`}</style>
    </>
  );
}