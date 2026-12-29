// Google Analytics, loaded only after the visitor accepts it.
import { useSyncExternalStore } from 'react';

const ID = 'G-SK0W0K4HZC';
const KEY = 'analytics-choice';
const LIVE_HOST = 'www.tapanvyas.com';

let choice; // 'accepted', 'declined' or null when not asked yet
let asking = false;
let loaded = false;
const listeners = new Set();

function readChoice() {
  if (choice === undefined) {
    try {
      choice = localStorage.getItem(KEY);
    } catch {
      choice = null;
    }
  }
  return choice;
}

function update() {
  listeners.forEach((listener) => listener());
}

function gtag() {
  window.dataLayer.push(arguments);
}

// Test and preview copies of the site never send visits.
export function startAnalytics() {
  if (readChoice() !== 'accepted' || window.location.hostname !== LIVE_HOST) return;
  window[`ga-disable-${ID}`] = false;
  if (loaded) return;
  loaded = true;

  window.dataLayer = window.dataLayer || [];
  gtag('js', new Date());
  // Later page changes are counted by Analytics' own "browser history" setting.
  gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
  document.head.append(script);
}

function stopAnalytics() {
  window[`ga-disable-${ID}`] = true;
  for (const cookie of document.cookie.split('; ')) {
    const name = cookie.split('=')[0];
    if (name.startsWith('_ga')) document.cookie = `${name}=; Max-Age=0; path=/; domain=.tapanvyas.com`;
  }
}

export function track(event) {
  if (loaded && choice === 'accepted') gtag('event', event);
}

export function setChoice(value) {
  choice = value;
  asking = false;
  try {
    localStorage.setItem(KEY, value);
  } catch {
    // Storage is blocked, so the choice lasts until the page closes.
  }
  if (value === 'accepted') startAnalytics();
  else stopAnalytics();
  update();
}

export function askAgain() {
  asking = true;
  update();
}

export function useIsAsking() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => asking || readChoice() === null,
    () => false, // the prerendered page doesn't know the answer
  );
}
