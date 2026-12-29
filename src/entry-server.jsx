import React from 'react';
import { prerenderToNodeStream } from 'react-dom/static';
import { StaticRouter } from 'react-router-dom';
import { text } from 'node:stream/consumers';
import App from './App.jsx';

export { ROUTES, SITE_URL, getSeo } from './data/seo';

export async function render(url) {
  const { prelude } = await prerenderToNodeStream(
    <React.StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </React.StrictMode>,
    {
      // Keep every section inline, not in hidden blocks a script moves later.
      progressiveChunkSize: Infinity,
      onError(error) {
        throw error;
      },
    }
  );
  return text(prelude);
}
