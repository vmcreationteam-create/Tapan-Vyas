import React from 'react';
import { mediaSrc, mediaSrcSet } from './media';

// Fixed-ratio image that picks the right resized copy from /public/media.
// `src` is the original path; run `npm run images` after adding a new one.
export default function LazyImage({
  src,
  alt,
  aspectRatio = '16/9',
  sizes = '(max-width: 680px) 90vw, 600px',
  eager = false,
  className = '',
  style = {},
  imgStyle = {},
  haldi = false,
}) {
  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio,
        overflow: 'hidden',
        background: 'var(--gray-dark)',
        ...style,
      }}
    >
      <img
        src={mediaSrc(src)}
        srcSet={mediaSrcSet(src)}
        sizes={sizes}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          filter: haldi ? 'sepia(0.18) saturate(1.1) contrast(1.05)' : undefined,
          ...imgStyle,
        }}
      />
    </div>
  );
}
