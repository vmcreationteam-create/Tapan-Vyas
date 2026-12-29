// src/components/ui/VideoPlaceholder.jsx
// ============================================================
//  VideoPlaceholder — a film poster in a fixed-ratio frame.
//  The whole poster always shows; a blurred copy fills the rest.
//
//  Props:
//    thumbnailUrl {string}   — poster to show
//    title        {string}   — alt text
//    aspectRatio  {string}   — frame ratio, default "16/9"
//    showPlay     {bool}     — play button on hover (default true)
//    accentColor  {string}   — CSS color for play ring (default saffron)
//    className    {string}
//    style        {object}
// ============================================================

import React, { useState } from 'react';
import LazyImage from '../../utils/lazyImage';

// ── Mandala-ring play button ─────────────────────────────────
function PlayButton({ accent = 'var(--saffron)', hovered }) {
  return (
    <div
      style={{
        position: 'relative',
        width: '64px',
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'transform 300ms var(--ease-circ)',
        transform: hovered ? 'scale(1.12)' : 'scale(1)',
      }}
    >
      {/* Outer decorative ring */}
      <svg
        width="64"
        height="64"
        viewBox="0 0 64 64"
        fill="none"
        style={{
          position: 'absolute',
          inset: 0,
          transition: 'opacity 300ms ease',
          opacity: hovered ? 1 : 0.6,
        }}
        aria-hidden="true"
      >
        {/* Dashed ring */}
        <circle
          cx="32" cy="32" r="29"
          stroke={accent}
          strokeWidth="0.8"
          strokeDasharray="5 3"
          opacity="0.6"
        />
        {/* Solid inner ring */}
        <circle
          cx="32" cy="32" r="22"
          stroke={accent}
          strokeWidth="1"
          opacity="0.4"
        />
        {/* Rangoli dots at cardinal points */}
        {[0, 90, 180, 270].map((angle) => {
          const rad = (angle * Math.PI) / 180;
          const cx = 32 + 29 * Math.cos(rad);
          const cy = 32 + 29 * Math.sin(rad);
          return (
            <circle key={angle} cx={cx} cy={cy} r="2" fill={accent} opacity="0.8" />
          );
        })}
        {/* Diagonal dots */}
        {[45, 135, 225, 315].map((angle) => {
          const rad = (angle * Math.PI) / 180;
          const cx = 32 + 29 * Math.cos(rad);
          const cy = 32 + 29 * Math.sin(rad);
          return (
            <circle key={angle} cx={cx} cy={cy} r="1.2" fill="var(--crimson)" opacity="0.6" />
          );
        })}
      </svg>

      {/* Centre circle + play triangle */}
      <div
        style={{
          position: 'relative',
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          background: hovered
            ? `rgba(232,132,26,0.18)`
            : 'rgba(247,240,230,0.08)',
          border: `1.5px solid ${accent}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'background 300ms ease, border-color 300ms ease',
        }}
      >
        {/* Play triangle */}
        <svg width="14" height="16" viewBox="0 0 14 16" fill="none" aria-hidden="true">
          <path
            d="M1 1.5L13 8L1 14.5V1.5Z"
            fill={hovered ? accent : 'rgba(247,240,230,0.7)'}
            stroke={hovered ? accent : 'rgba(247,240,230,0.5)'}
            strokeWidth="0.8"
            style={{ transition: 'fill 300ms ease' }}
          />
        </svg>
      </div>
    </div>
  );
}

// ── Main component ───────────────────────────────────────────
export default function VideoPlaceholder({
  thumbnailUrl,
  title,
  aspectRatio = '16/9',
  showPlay = true,
  accentColor = 'var(--saffron)',
  className = '',
  style: styleProp = {},
  imgStyle = {},
  eager = false,
  sizes,
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className={className}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio,
        background: 'var(--black)',
        overflow: 'hidden',
        ...styleProp,
      }}
    >
      {/* ── Blurred copy behind, whole poster in front ── */}
      {thumbnailUrl && (
        <>
          <LazyImage
            src={thumbnailUrl}
            alt=""
            aspectRatio="auto"
            style={{ position: 'absolute', inset: 0, height: '100%' }}
            imgStyle={{ filter: 'blur(24px) brightness(0.8)', transform: 'scale(1.2)' }}
            eager={eager}
            sizes={sizes}
          />
          <LazyImage
            src={thumbnailUrl}
            alt={title ? `${title} poster` : ''}
            aspectRatio="auto"
            style={{ position: 'absolute', inset: 0, height: '100%', background: 'none' }}
            imgStyle={{ objectFit: 'contain', ...imgStyle }}
            eager={eager}
            sizes={sizes}
          />
        </>
      )}

      {/* ── Shimmer sweep (fallback/loading state) ── */}
      {!thumbnailUrl && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(90deg, var(--gray-dark) 0%, var(--gray-mid) 50%, var(--gray-dark) 100%)',
            backgroundSize: '200% 100%',
            animation: 'shimmer 2.2s ease-in-out infinite',
          }}
        />
      )}

      {/* ── Hover overlay darken ── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(6,5,10,0.3)',
          opacity: hovered ? 1 : 0,
          transition: 'opacity 300ms ease',
          pointerEvents: 'none',
        }}
      />

      {/* ── Play button (centred, on hover so it never covers a face) ── */}
      {showPlay && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: hovered ? 1 : 0,
            transition: 'opacity 300ms ease',
          }}
        >
          <PlayButton accent={accentColor} hovered={hovered} />
        </div>
      )}

    </div>
  );
}