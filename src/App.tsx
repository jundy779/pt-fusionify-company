import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import Blog from './pages/Blog';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import ParticleDemo from './pages/ParticleDemo';
import LenisDemo from './pages/LenisDemo';
import ErrorBoundary from './components/ErrorBoundary';
import { ThemeProvider } from './contexts/ThemeContext';
import { usePerformance, useBundleAnalyzer } from './hooks/usePerformance';
import './i18n';

function App() {
  // Performance monitoring (development only)
  usePerformance();
  useBundleAnalyzer();

  return (
    <ThemeProvider>
      <ErrorBoundary>
        <Router>
          <MainLayout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms-of-service" element={<TermsOfService />} />
              <Route path="/particle-demo" element={<ParticleDemo />} />
              <Route path="/lenis-demo" element={<LenisDemo />} />
            </Routes>
          </MainLayout>
        </Router>
      </ErrorBoundary>
    </ThemeProvider>
  );
}

export default App;
