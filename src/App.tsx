import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './components/AppContext';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Overlays } from './components/Overlays';
import { ContactPage } from './pages/ContactPage';
import { FeasibilityPage } from './pages/FeasibilityPage';
import { LecturePage } from './pages/LecturePage';
import { ResourcesPage } from './pages/ResourcesPage';
import { TeamPage } from './pages/TeamPage';

const TITLES: Record<string, string> = {
  '/': 'How “Robotic” is RPA? — FEAA Guest Lecture',
  '/team': 'Team & Delivery — FEAA RPA Lecture',
  '/feasibility': 'Feasibility Matrix — FEAA RPA Lecture',
  '/resources': 'Platforms & Start — FEAA RPA Lecture',
  '/contact': 'Contact — FEAA RPA Lecture',
};

function RouteEffects() {
  const { pathname } = useLocation();
  const { closeModals } = useApp();
  useEffect(() => {
    window.scrollTo(0, 0);
    closeModals();
    document.title = TITLES[pathname] ?? TITLES['/'];
  }, [pathname, closeModals]);
  return null;
}

export default function App() {
  return (
    <AppProvider>
      <RouteEffects />
      <a href="#main" className="skip">Skip to content</a>
      <Header />
      <Routes>
        <Route path="/" element={<LecturePage />} />
        <Route path="/team" element={<TeamPage />} />
        <Route path="/feasibility" element={<FeasibilityPage />} />
        <Route path="/resources" element={<ResourcesPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
      <Overlays />
    </AppProvider>
  );
}
