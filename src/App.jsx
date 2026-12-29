// src/App.jsx
// ============================================================
//  Root App — Router, Lazy Pages, Page Transitions
//  Indian Cinema Editorial Theme
// ============================================================

import React, { Suspense, lazy } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

import Navbar          from './components/layout/Navbar';
import Footer          from './components/layout/Footer';
import ConsentBar      from './components/layout/ConsentBar';
import PageTransition  from './components/layout/PageTransition';
import SeoHead         from './components/layout/SeoHead';
import NotFound        from './pages/NotFound';
import CustomCursor    from './components/ui/CustomCursor';
import SmoothScrollProvider from './components/layout/SmoothScrollProvider';
import { ThemeProvider } from './hooks/useTheme';

import './styles/globals.css';

// ── Lazy-loaded pages (route-based code splitting) ──────────
const Home      = lazy(() => import('./pages/Home'));
const Portfolio = lazy(() => import('./pages/Portfolio'));
const ReelPage  = lazy(() => import('./pages/ReelPage'));
const About     = lazy(() => import('./pages/About'));
const Services  = lazy(() => import('./pages/Services'));
const Contact   = lazy(() => import('./pages/Contact'));
const Privacy   = lazy(() => import('./pages/Privacy'));


// ── Page Fallback ────────────────────────────────────────────
function PageFallback() {
  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--black)',
      }}
    >
      {/* Minimal rangoli-dot loader */}
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
          <circle
            key={angle}
            cx={24 + 16 * Math.cos((angle * Math.PI) / 180)}
            cy={24 + 16 * Math.sin((angle * Math.PI) / 180)}
            r="3"
            fill="var(--saffron)"
            opacity={0.3 + i * 0.09}
            style={{
              animation: `pulse 1.2s ease-in-out ${i * 0.15}s infinite alternate`,
            }}
          />
        ))}
        <style>{`
          @keyframes pulse { to { opacity: 1; r: 4; } }
        `}</style>
      </svg>
    </div>
  );
}

// ── Animated Routes (needs access to location for AnimatePresence) ──
function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <PageTransition>
              <Suspense fallback={<PageFallback />}>
                <Home />
              </Suspense>
            </PageTransition>
          }
        />
        <Route
          path="/portfolio"
          element={
            <PageTransition>
              <Suspense fallback={<PageFallback />}>
                <Portfolio />
              </Suspense>
            </PageTransition>
          }
        />
        <Route
          path="/portfolio/:slug"
          element={
            <PageTransition>
              <Suspense fallback={<PageFallback />}>
                <ReelPage />
              </Suspense>
            </PageTransition>
          }
        />
        <Route
          path="/about"
          element={
            <PageTransition>
              <Suspense fallback={<PageFallback />}>
                <About />
              </Suspense>
            </PageTransition>
          }
        />
        <Route
          path="/services"
          element={
            <PageTransition>
              <Suspense fallback={<PageFallback />}>
                <Services />
              </Suspense>
            </PageTransition>
          }
        />
        <Route
          path="/contact"
          element={
            <PageTransition>
              <Suspense fallback={<PageFallback />}>
                <Contact />
              </Suspense>
            </PageTransition>
          }
        />

        <Route
          path="/privacy"
          element={
            <PageTransition>
              <Suspense fallback={<PageFallback />}>
                <Privacy />
              </Suspense>
            </PageTransition>
          }
        />

        {/* 404 fallback */}
        <Route
          path="*"
          element={
            <PageTransition>
              <NotFound />
            </PageTransition>
          }
        />
      </Routes>
    </AnimatePresence>
  );
}


// ── Root App ─────────────────────────────────────────────────
export default function App() {
  return (
    <ThemeProvider>
      <SeoHead />
      <SmoothScrollProvider>
        {/* Custom cursor — rendered outside page flow */}
        <CustomCursor />

        <Navbar />

        <main id="main-content">
          <AnimatedRoutes />
        </main>

        <Footer />
        <ConsentBar />
      </SmoothScrollProvider>
    </ThemeProvider>
  );
}