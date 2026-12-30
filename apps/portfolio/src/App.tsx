import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { HelmetProvider } from 'react-helmet-async';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HeroSection from './sections/HeroSection';
import AboutSection from './sections/AboutSection';
import SkillsSection from './sections/SkillsSection';
import ProjectsSection from './sections/ProjectsSection';
import ExperienceSection from './sections/ExperienceSection';
import PublishedAppsSection from './sections/PublishedAppsSection';
import ContactSection from './sections/ContactSection';

const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'));

// Cursor glow effect
const CursorGlow: React.FC = () => {
  useEffect(() => {
    const el = document.querySelector('.cursor-glow') as HTMLElement;
    if (!el) return;
    const move = (e: MouseEvent) => {
      el.style.left = e.clientX + 'px';
      el.style.top = e.clientY + 'px';
    };
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, []);
  return <div className="cursor-glow hidden lg:block" />;
};

const HomePage: React.FC = () => (
  <>
    <HeroSection />
    <AboutSection />
    <SkillsSection />
    <ProjectsSection />
    <ExperienceSection />
    <PublishedAppsSection />
    <ContactSection />
  </>
);

const App: React.FC = () => {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <CursorGlow />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#13131f',
              color: '#f1f5f9',
              border: '1px solid rgba(99,102,241,0.3)',
              borderRadius: '12px',
              fontSize: '14px',
            },
          }}
        />

        <Navbar />

        <Routes>
          <Route
            path="/"
            element={
              <main>
                <HomePage />
                <Footer />
              </main>
            }
          />
          <Route
            path="/projects/:slug"
            element={
              <Suspense
                fallback={
                  <div className="min-h-screen bg-bg-primary flex items-center justify-center">
                    <div className="w-10 h-10 border-2 border-accent-indigo border-t-transparent rounded-full animate-spin" />
                  </div>
                }
              >
                <ProjectDetailPage />
                <Footer />
              </Suspense>
            }
          />
        </Routes>
      </BrowserRouter>
    </HelmetProvider>
  );
};

export default App;
