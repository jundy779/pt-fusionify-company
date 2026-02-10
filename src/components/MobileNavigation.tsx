import { useState, useEffect } from 'react';
import { Menu, X, Home, User, Briefcase, Users, MessageCircle, Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../contexts/ThemeContext';
import { safeNavigate } from '../utils/redirectSecurity';
import ThemeToggle from './ThemeToggle';

interface MobileNavigationProps {
  activeSection: string;
}

const MobileNavigation = ({ activeSection }: MobileNavigationProps) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  // Auto-hide navigation on scroll down, show on scroll up
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsVisible(false); // Hide when scrolling down
      } else {
        setIsVisible(true); // Show when scrolling up
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const navItems = [
    { name: t('navbar.home'), path: '/#hero', icon: <Home size={20} />, id: 'hero' },
    { name: t('navbar.about'), path: '/#about', icon: <User size={20} />, id: 'about' },
    { name: t('navbar.services'), path: '/#ecosystem', icon: <Briefcase size={20} />, id: 'ecosystem' },
    { name: t('navbar.team'), path: '/#team', icon: <Users size={20} />, id: 'team' },
    { name: t('navbar.blog'), path: '/blog', icon: <MessageCircle size={20} />, id: 'blog' },
    { name: t('navbar.contact'), path: '/#contact', icon: <Phone size={20} />, id: 'contact' },
  ];

  const handleNavClick = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setIsOpen(false);
    
    // Use secure navigation
    safeNavigate(path);
  };

  const navStyles = {
    bg: theme === 'dark' ? 'rgba(17, 24, 39, 0.95)' : 'rgba(255, 255, 255, 0.95)',
    text: theme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(15, 23, 42)',
    muted: theme === 'dark' ? 'rgb(156, 163, 175)' : 'rgb(71, 85, 105)',
    primary: theme === 'dark' ? 'rgb(59, 130, 246)' : 'rgb(0, 98, 204)',
    border: theme === 'dark' ? 'rgba(51, 65, 85, 0.3)' : 'rgba(229, 231, 235, 0.3)'
  };

  return (
    <>
      {/* Mobile Bottom Navigation */}
      <div 
        className={`fixed bottom-0 left-0 right-0 z-50 md:hidden transition-transform duration-300 max-w-full ${
          isVisible ? 'translate-y-0' : 'translate-y-full'
        }`}
        style={{
          backgroundColor: navStyles.bg,
          backdropFilter: 'blur(20px)',
          borderTop: `1px solid ${navStyles.border}`,
          maxWidth: '100vw',
          overflowX: 'hidden'
        }}
      >
        <div className="flex justify-around items-center py-2 px-1">
          {navItems.slice(0, 4).map((item) => (
            <button
              key={item.id}
              onClick={(e) => handleNavClick(e, item.path)}
              className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all duration-200 min-w-[60px] ${
                activeSection === item.id ? 'scale-110' : 'scale-100'
              }`}
              style={{
                color: activeSection === item.id ? navStyles.primary : navStyles.muted,
                backgroundColor: activeSection === item.id 
                  ? (theme === 'dark' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.05)')
                  : 'transparent'
              }}
            >
              {item.icon}
              <span className="text-xs mt-1 font-medium">{item.name}</span>
            </button>
          ))}
          
          {/* More Menu Button */}
          <button
            onClick={() => setIsOpen(true)}
            className="flex flex-col items-center justify-center p-2 rounded-lg transition-all duration-200 min-w-[60px]"
            style={{ color: navStyles.muted }}
          >
            <Menu size={20} />
            <span className="text-xs mt-1 font-medium">More</span>
          </button>
        </div>
      </div>

      {/* Full Screen Mobile Menu */}
      <div 
        className={`fixed inset-0 z-50 md:hidden transition-all duration-300 ${
          isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
        }`}
        style={{ backgroundColor: navStyles.bg }}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b" style={{ borderColor: navStyles.border }}>
            <h2 className="text-xl font-bold" style={{ color: navStyles.text }}>Menu</h2>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-lg transition-colors"
                style={{ 
                  color: navStyles.muted,
                  backgroundColor: theme === 'dark' ? 'rgba(55, 65, 81, 0.5)' : 'rgba(243, 244, 246, 0.5)'
                }}
              >
                <X size={24} />
              </button>
            </div>
          </div>

          {/* Navigation Items */}
          <div className="flex-1 overflow-y-auto py-6">
            <div className="space-y-2 px-6">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={(e) => handleNavClick(e, item.path)}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all duration-200 text-left ${
                    activeSection === item.id ? 'scale-[0.98]' : 'hover:scale-[0.98]'
                  }`}
                  style={{
                    color: activeSection === item.id ? navStyles.primary : navStyles.text,
                    backgroundColor: activeSection === item.id 
                      ? (theme === 'dark' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.05)')
                      : 'transparent'
                  }}
                  onMouseEnter={(e) => {
                    if (activeSection !== item.id) {
                      e.currentTarget.style.backgroundColor = theme === 'dark' 
                        ? 'rgba(55, 65, 81, 0.3)' 
                        : 'rgba(243, 244, 246, 0.5)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (activeSection !== item.id) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                  }}
                >
                  <div className="flex-shrink-0">
                    {item.icon}
                  </div>
                  <span className="text-lg font-medium">{item.name}</span>
                  {activeSection === item.id && (
                    <div className="ml-auto w-2 h-2 rounded-full" style={{ backgroundColor: navStyles.primary }} />
                  )}
                </button>
              ))}
            </div>

            {/* Contact Info */}
            <div className="mt-8 px-6">
              <div className="p-4 rounded-xl border" style={{ 
                borderColor: navStyles.border,
                backgroundColor: theme === 'dark' ? 'rgba(55, 65, 81, 0.2)' : 'rgba(243, 244, 246, 0.3)'
              }}>
                <h3 className="font-semibold mb-2" style={{ color: navStyles.text }}>Quick Contact</h3>
                <div className="space-y-2 text-sm" style={{ color: navStyles.muted }}>
                  <div>📧 support@fusionify.biz.id</div>
                  <div>📱 +62 831 1138 0628</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
};

export default MobileNavigation;