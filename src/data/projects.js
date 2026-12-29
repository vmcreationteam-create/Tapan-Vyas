// src/data/projects.js
// ============================================================
//  Selected Projects — shown on Home page "Selected Projects"
//  section and as large-card highlights. Separate from the
//  full reel list in reels.js.
// ============================================================

import portfolioData from './portfolio.json';
import { getReelBySlug } from './reels';

export const projects = portfolioData.projects.map((project) => ({
  ...project,
  year: getReelBySlug(project.slug).year,
  description: getReelBySlug(project.slug).description,
}));
