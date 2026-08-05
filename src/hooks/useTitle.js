import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://tapanvyas.com';
const DEFAULT_TITLE = 'Tapan Vyas | Cinematographer & Director of Photography';
const DEFAULT_DESCRIPTION =
  "Tapan Vyas is an Indian cinematographer & Director of Photography based in Mumbai & Ahmedabad. FTII Pune alumnus with 20+ years' experience across 35+ feature films and 100+ commercials.";
const DEFAULT_IMAGE = `${SITE_URL}/image.webp`;

function upsertMeta(attr, key, value) {
  if (!value) return;
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
}

function upsertLink(rel, href) {
  if (!href) return;
  let el = document.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function toAbsoluteUrl(url) {
  if (!url) return undefined;
  return /^https?:\/\//i.test(url) ? url : `${SITE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

/**
 * Sets document.title plus per-route meta description, canonical link,
 * Open Graph, and Twitter Card tags. `title` is used verbatim (pass the
 * full "Page | Tapan Vyas — ..." string) — omit it to fall back to the
 * sitewide default, which is what Home does.
 *
 * Pass `noindex: true` for error/not-found states — without it, a bad
 * URL (typo'd slug, dead external link) would otherwise inherit the
 * previous page's indexable canonical, telling Google a broken page is
 * legitimate content.
 */
export function useTitle(title, { description, image, path, noindex = false } = {}) {
  const location = useLocation();

  useEffect(() => {
    const fullTitle = title || DEFAULT_TITLE;
    const fullDescription = description || DEFAULT_DESCRIPTION;
    const canonicalUrl = `${SITE_URL}${path ?? location.pathname}`;
    const imageUrl = toAbsoluteUrl(image) || DEFAULT_IMAGE;

    document.title = fullTitle;

    upsertMeta('name', 'description', fullDescription);
    upsertMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow');
    upsertLink('canonical', canonicalUrl);

    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', fullDescription);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', imageUrl);

    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', fullDescription);
    upsertMeta('name', 'twitter:image', imageUrl);
  }, [title, description, image, path, noindex, location.pathname]);
}
