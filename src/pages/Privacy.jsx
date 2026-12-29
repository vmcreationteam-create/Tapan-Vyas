import React from 'react';
import { contactInfo } from '../data/socialLinks';

const SECTIONS = [
  {
    title: 'Contact form',
    text: 'When you send a message, your name, email address, subject and message are stored in a private Google Sheet and emailed to us. They are used only to reply to you. The site is run for Tapan Vyas by VNM Creations, who look after the form.',
  },
  {
    title: 'Counting visits',
    text: 'If you choose Accept, Google Analytics uses cookies to count visits and show which pages are viewed, roughly where visitors are and what kind of device they use. It does not load if you choose Decline. You can change your mind with "Cookie settings" at the bottom of any page.',
  },
  {
    title: 'Trailers',
    text: 'Trailers are played by YouTube. When you play one, YouTube may collect data and set cookies under its own privacy policy.',
  },
  {
    title: 'Hosting',
    text: 'The site is hosted by Vercel, which processes technical details such as your IP address to deliver pages and keep them secure.',
  },
];

export default function Privacy() {
  return (
    <div className="container privacy">
      <h1>Privacy</h1>
      {SECTIONS.map(({ title, text }) => (
        <section key={title}>
          <h2>{title}</h2>
          <p>{text}</p>
        </section>
      ))}
      <section>
        <h2>Your data</h2>
        <p>
          To see, correct or delete a message you sent, write to{' '}
          <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>.
        </p>
      </section>
      <p className="privacy-date">Last updated 29 December 2026</p>
      <style>{`
        .privacy { max-width: 46rem; min-height: 100dvh; padding-top: 9rem; padding-bottom: 6rem; }
        .privacy h1 { margin-bottom: 2.5rem; font-family: var(--font-display); font-size: var(--text-4xl); font-weight: 300; color: var(--white); }
        .privacy section { margin-bottom: 2rem; }
        .privacy h2 { margin-bottom: 0.5rem; font-family: var(--font-display); font-size: var(--text-xl); font-weight: 400; color: var(--white); }
        .privacy p { max-width: none; line-height: 1.8; color: var(--white-dim); }
        .privacy a { color: var(--saffron); text-decoration: underline; text-underline-offset: 3px; }
        .privacy .privacy-date { font-size: var(--text-xs); color: var(--white-muted); }
      `}</style>
    </div>
  );
}
