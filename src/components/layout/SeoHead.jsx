import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getSeo } from '../../data/seo';

function setAttribute(selector, name, value) {
  document.head.querySelector(selector)?.setAttribute(name, value);
}

// The prerendered HTML already carries the right tags for the first page.
// This keeps them right as the visitor moves between routes.
export default function SeoHead() {
  const { pathname } = useLocation();

  useEffect(() => {
    const { title, description, canonical, image, noindex, jsonLd } = getSeo(pathname);
    document.title = title;
    setAttribute('meta[name="description"]', 'content', description);
    setAttribute('meta[name="robots"]', 'content', noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large');
    setAttribute('link[rel="canonical"]', 'href', canonical ?? window.location.href);
    setAttribute('meta[property="og:title"]', 'content', title);
    setAttribute('meta[property="og:description"]', 'content', description);
    setAttribute('meta[property="og:url"]', 'content', canonical ?? window.location.href);
    setAttribute('meta[property="og:image"]', 'content', image);
    const ld = document.getElementById('json-ld');
    if (ld) ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': jsonLd });
  }, [pathname]);

  return null;
}
