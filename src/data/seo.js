// Title, description, canonical and structured data for every route.
// Read by SeoHead (client navigation) and scripts/prerender.mjs (static HTML).
import { reels, getReelBySlug } from './reels';
import { socialLinks, contactInfo } from './socialLinks';
import { shareImage } from '../utils/media';

export const SITE_URL = 'https://www.tapanvyas.com';

const PERSON_ID = `${SITE_URL}/#person`;
const absolute = (path) => SITE_URL + encodeURI(path);

const PAGES = {
  '/': {
    title: 'Tapan Vyas | Cinematographer & Director of Photography',
    description:
      'Tapan Vyas is an Indian cinematographer and Director of Photography based in Mumbai & Ahmedabad. FTII Pune alumnus, 35+ feature films, 100+ commercials.',
  },
  '/portfolio': {
    title: 'Portfolio | Tapan Vyas — Cinematographer & Director of Photography',
    description:
      'Feature films and web series shot by cinematographer Tapan Vyas, including Love Ni Bhavai, Mijaaj, Lakiro, Ittaa Kittaa and Vitthal Teedi.',
    crumb: 'Work',
  },
  '/about': {
    title: 'About Tapan Vyas | Cinematographer & FTII Pune Alumnus',
    description:
      'Tapan Vyas trained in cinematography at the Film and Television Institute of India (FTII), Pune, and has shot 35+ feature films over 20+ years.',
    crumb: 'About',
  },
  '/services': {
    title: 'Cinematography, Film Direction & Production | Tapan Vyas',
    description:
      'Cinematography, film direction and film production by Tapan Vyas for feature films, web series, commercials, music videos and short films across India.',
    crumb: 'Services',
  },
  '/contact': {
    title: 'Contact Tapan Vyas | Cinematographer & Director of Photography',
    description:
      'Contact Tapan Vyas for cinematography and Director of Photography work on feature films, commercials, music videos and documentaries across India.',
    crumb: 'Contact',
  },
  '/privacy': {
    title: 'Privacy | Tapan Vyas',
    description: 'How tapanvyas.com handles contact form messages, visit counts and cookies.',
    crumb: 'Privacy',
  },
};

const NOT_FOUND = {
  title: 'Page Not Found | Tapan Vyas',
  description: 'This page does not exist.',
  image: absolute(shareImage('/image.webp')),
  noindex: true,
  jsonLd: [],
};

export const ROUTES = [...Object.keys(PAGES), ...reels.map((r) => `/portfolio/${r.slug}`)];

const person = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Tapan Vyas',
  jobTitle: ['Cinematographer', 'Director of Photography', 'Film Director', 'Film Producer'],
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/profile_picture.webp`,
  email: `mailto:${contactInfo.email}`,
  nationality: { '@type': 'Country', name: 'India' },
  workLocation: ['Mumbai', 'Ahmedabad'].map((name) => ({
    '@type': 'City',
    name,
    containedInPlace: { '@type': 'Country', name: 'India' },
  })),
  alumniOf: {
    '@type': 'CollegeOrUniversity',
    name: 'Film and Television Institute of India, Pune',
  },
  knowsAbout: ['Cinematography', 'Lighting', 'Commercial Filmmaking', 'Music Videos', 'Gujarati cinema'],
  sameAs: socialLinks.map((s) => s.url),
};

const website = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  url: `${SITE_URL}/`,
  name: 'Tapan Vyas',
  publisher: { '@id': PERSON_ID },
  inLanguage: 'en',
};

function breadcrumbs(trail) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: SITE_URL + path,
    })),
  };
}

function people(names) {
  return names.split(', ').map((name) => ({ '@type': 'Person', name }));
}

function filmSchema(reel, description) {
  const { credits } = reel;
  const videoId = reel.videoUrl?.match(/(?:v=|be\/)([\w-]+)/)?.[1];
  return {
    '@type': reel.category === 'Web Series' ? 'TVSeries' : 'Movie',
    name: reel.title,
    description: reel.description,
    url: `${SITE_URL}/portfolio/${reel.slug}`,
    image: absolute(reel.thumbnailUrl),
    // Vahali credits its production company as director; schema.org wants a Person.
    ...(credits.director !== credits.production && { director: people(credits.director) }),
    actor: people(credits.cast),
    ...(credits.production && {
      productionCompany: credits.production.split(', ').map((name) => ({ '@type': 'Organization', name })),
    }),
    contributor: { '@type': 'Role', roleName: 'Director of Photography', contributor: { '@id': PERSON_ID } },
    ...(videoId &&
      reel.trailerDate && {
        trailer: {
          '@type': 'VideoObject',
          name: `${reel.title} trailer`,
          description,
          thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          uploadDate: reel.trailerDate,
          embedUrl: `https://www.youtube.com/embed/${videoId}`,
        },
      }),
  };
}

export function getSeo(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/';
  const canonical = SITE_URL + path;

  const page = PAGES[path];
  if (page) {
    const jsonLd = [person, website];
    if (page.crumb) jsonLd.push(breadcrumbs([['Home', '/'], [page.crumb, path]]));
    if (path === '/portfolio') {
      jsonLd.push({
        '@type': 'ItemList',
        itemListElement: reels.map((r, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: r.title,
          url: `${SITE_URL}/portfolio/${r.slug}`,
        })),
      });
    }
    return { ...page, canonical, image: absolute(shareImage('/image.webp')), jsonLd };
  }

  const reel = path.startsWith('/portfolio/') && getReelBySlug(path.slice('/portfolio/'.length));
  if (!reel) return NOT_FOUND;

  const description = `${reel.title} (${reel.year}), a ${reel.category.toLowerCase()} with cinematography by Tapan Vyas. Directed by ${reel.credits.director}, starring ${reel.credits.cast}.`;
  return {
    title: `${reel.title} (${reel.year}) | Tapan Vyas — Director of Photography`,
    description,
    canonical,
    image: absolute(shareImage(reel.thumbnailUrl)),
    jsonLd: [
      person,
      filmSchema(reel, description),
      breadcrumbs([['Home', '/'], ['Work', '/portfolio'], [reel.title, path]]),
    ],
  };
}
