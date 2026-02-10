import { useState, useEffect } from 'react';
import { Menu, X, Globe } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../contexts/ThemeContext';
import { safeNavigate } from '../utils/redirectSecurity';
import ThemeToggle from './ThemeToggle';
import logo from '../assets/logo.png';

const Navbar = () => {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
      
      // Update active section based on scroll position
      if (location.pathname === '/') {
        const sections = ['about', 'ecosystem', 'team', 'contact'];
        const scrollPosition = window.scrollY + 100; // Offset for navbar
        
        for (const section of sections) {
          const element = document.getElementById(section);
          if (element) {
            const { offsetTop, offsetHeight } = element;
            if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
              setActiveSection(section);
              break;
            }
          }
        }
        
        // If at top of page, set home as active
        if (window.scrollY < 100) {
          setActiveSection('home');
        }
      }
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'id' : 'en';
    i18n.changeLanguage(newLang);
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    setIsOpen(false);

    // Use secure navigation
    if (path.startsWith('/#')) {
      const id = path.substring(2);
      if (location.pathname === '/') {
        // Already on home page, just scroll
        const element = document.getElementById(id);
        if (element) {
          const navbarHeight = 80; // Height of fixed navbar
          const elementPosition = element.offsetTop - navbarHeight;
          window.scrollTo({
            top: elementPosition,
            behavior: 'smooth'
          });
        }
      } else {
        // Navigate to home page first, then scroll
        navigate('/');
        setTimeout(() => {
          const element = document.getElementById(id);
          if (element) {
            const navbarHeight = 80;
            const elementPosition = element.offsetTop - navbarHeight;
            window.scrollTo({
              top: elementPosition,
              behavior: 'smooth'
            });
          }
        }, 100);
      }
    } else {
      // Use secure navigation for external/other routes
      safeNavigate(path);
    }
  };

  const navLinks = [
    { name: t('navbar.home'), path: '/' },
    { name: t('navbar.about'), path: '/#about' },
    { name: t('navbar.services'), path: '/#ecosystem' },
    { name: t('navbar.team'), path: '/#team' },
    { name: t('navbar.blog'), path: '/blog' },
    { name: 'Lenis Demo', path: '/lenis-demo' },
    { name: t('navbar.contact'), path: '/#contact' },
  ];

  // Theme-aware navbar styling
  const isHomePage = location.pathname === '/';
  const shouldBeTransparent = isHomePage && !scrolled;
  
  // Dynamic styling based on theme and page
  const navClasses = shouldBeTransparent 
    ? 'bg-transparent' 
    : theme === 'dark'
      ? 'bg-gray-800/90 backdrop-blur-md border-b border-gray-700 shadow-lg'
      : 'bg-white/90 backdrop-blur-md border-b border-gray-200 shadow-sm';
    
  const textClasses = shouldBeTransparent
    ? 'text-white/90 hover:text-white' // Both themes use white text on transparent hero
    : theme === 'dark'
      ? 'text-gray-200 hover:text-blue-400'
      : 'text-gray-700 hover:text-blue-600';

  const logoClasses = 'text-blue-600';

  return (
    <nav 
      className={`fixed w-full z-50 transition-all duration-300 ${navClasses}`}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="flex items-center gap-3 group" onClick={() => window.scrollTo(0, 0)}>
              <img src={logo} alt="Fusionify Logo" className="h-10 w-auto transition-transform duration-300 group-hover:scale-105" />
              <span className={`text-2xl font-bold tracking-tight transition-colors ${logoClasses}`}>
                Fusionify
              </span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            {navLinks.map((link) => {
              const isActive = location.pathname === '/blog' && link.path === '/blog' ||
                              location.pathname === '/lenis-demo' && link.path === '/lenis-demo' ||
                              location.pathname === '/' && link.path === '/' && activeSection === 'home' ||
                              location.pathname === '/' && link.path.includes(`#${activeSection}`);
              
              return (
                <a
                  key={link.name}
                  href={link.path}
                  onClick={(e) => handleNavClick(e, link.path)}
                  className={`font-medium transition-colors text-sm lg:text-base cursor-pointer ${
                    isActive 
                      ? 'text-brand-primary' 
                      : textClasses
                  }`}
                >
                  {link.name}
                </a>
              );
            })}
            
            <ThemeToggle />
            
            {/* Debug indicator - remove in production */}
            <div className={`hidden md:flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono border ${
              theme === 'dark'
                ? 'bg-gray-800/50 border-gray-600 text-gray-200'
                : 'bg-blue-50 border-blue-200 text-gray-800'
            }`}>
              <div className={`w-2 h-2 rounded-full ${theme === 'dark' ? 'bg-yellow-400' : 'bg-blue-400'}`}></div>
              <span>{theme.toUpperCase()}</span>
            </div>
            
            <button 
              onClick={toggleLanguage}
              className={`flex items-center gap-1 font-medium transition-colors ${textClasses}`}
            >
              <Globe size={18} />
              <span className="uppercase">{i18n.language}</span>
            </button>

            <a
              href="/#contact"
              onClick={(e) => handleNavClick(e, '/#contact')}
              className="btn btn-primary py-2.5 px-5 text-sm cursor-pointer"
            >
              {t('navbar.contact')}
            </a>
          </div>

          {/* Mobile Menu */}
          <div className="md:hidden flex items-center gap-4">
            <button 
              onClick={toggleLanguage}
              className={`flex items-center gap-1 font-medium transition-colors ${textClasses}`}
            >
              <Globe size={18} />
              <span className="uppercase">{i18n.language}</span>
            </button>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`${textClasses} hover:text-brand-primary focus:outline-none transition-colors`}
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden absolute w-full border-b shadow-lg bg-brand-surface/95 backdrop-blur-md border-brand-border">
          <div className="px-4 pt-2 pb-6 space-y-2">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.path}
                onClick={(e) => handleNavClick(e, link.path)}
                className="block px-3 py-2 rounded-md text-base font-medium cursor-pointer transition-colors text-brand-text hover:text-brand-primary hover:bg-brand-bg"
              >
                {link.name}
              </a>
            ))}
            
            <a
              href="/#contact"
              onClick={(e) => handleNavClick(e, '/#contact')}
              className="block w-full text-center mt-4 btn btn-primary py-3 cursor-pointer"
            >
              {t('navbar.contact')}
            </a>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
