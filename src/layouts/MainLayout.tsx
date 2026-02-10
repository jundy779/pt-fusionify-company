import { ReactNode, useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import MobileNavigation from '../components/MobileNavigation';
import SSLBadge from '../components/SSLBadge';
import GDPRBanner from '../components/GDPRBanner';
import { useTheme } from '../contexts/ThemeContext';

interface MainLayoutProps {
  children: ReactNode;
}

const MainLayout = ({ children }: MainLayoutProps) => {
  const { theme } = useTheme();
  const [activeSection, setActiveSection] = useState('hero');
  
  // Track active section for mobile navigation
  useEffect(() => {
    const handleScroll = () => {
      const sections = ['hero', 'about', 'services', 'team', 'contact'];
      const scrollPosition = window.scrollY + 100;
      
      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const offsetTop = element.offsetTop;
          const offsetHeight = element.offsetHeight;
          
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial check
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  // Debug log
  console.log('MainLayout theme:', theme);
  console.log('Document has dark class:', document.documentElement.classList.contains('dark'));
  
  return (
    <div 
      className="min-h-screen flex flex-col transition-colors duration-200 max-w-full overflow-x-hidden"
      style={{
        backgroundColor: theme === 'dark' ? 'rgb(11, 15, 25)' : 'rgb(249, 250, 251)',
        color: theme === 'dark' ? 'rgb(248, 250, 252)' : 'rgb(15, 23, 42)',
        margin: 0,
        padding: 0,
        maxWidth: '100vw'
      }}
    >
      <Navbar />
      <main className="flex-grow max-w-full overflow-x-hidden" style={{ paddingTop: '80px', margin: 0, paddingBottom: '80px' }}>
        {children}
      </main>
      <Footer />
      
      {/* Mobile Navigation */}
      <MobileNavigation activeSection={activeSection} />
      
      {/* Security Components */}
      <SSLBadge />
      <GDPRBanner />
    </div>
  );
};

export default MainLayout;
