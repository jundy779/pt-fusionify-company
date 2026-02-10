import { Instagram, Linkedin, Mail, MapPin, Phone, Facebook } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../contexts/ThemeContext';
import { env } from '../config/env';
import logo from '../assets/logo.png';

const Footer = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const footerStyles = {
    bg: theme === 'dark' ? 'rgb(17, 24, 39)' : 'rgb(241, 245, 249)',
    text: theme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(15, 23, 42)', // Pure white for dark mode
    muted: theme === 'dark' ? 'rgb(203, 213, 225)' : 'rgb(71, 85, 105)', // Much lighter gray for dark mode
    border: theme === 'dark' ? 'rgb(51, 65, 85)' : 'rgb(229, 231, 235)',
    primary: theme === 'dark' ? 'rgb(59, 130, 246)' : 'rgb(0, 98, 204)'
  };

  return (
    <footer 
      className="pt-16 pb-8 border-t"
      style={{ 
        backgroundColor: footerStyles.bg,
        borderColor: footerStyles.border
      }}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <img src={logo} alt="Fusionify Logo" className="h-8 w-auto" />
              <h3 className="text-2xl font-bold" style={{ color: footerStyles.primary }}>Fusionify</h3>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: footerStyles.muted }}>
              {t('hero.description')}
            </p>
            <div className="flex space-x-4 pt-2">
              <a href={env.SOCIAL.FACEBOOK} target="_blank" rel="noopener noreferrer" className="transition-colors" style={{ color: footerStyles.muted }} 
                 onMouseEnter={(e) => e.currentTarget.style.color = footerStyles.primary}
                 onMouseLeave={(e) => e.currentTarget.style.color = footerStyles.muted} aria-label="Facebook">
                <Facebook size={20} />
              </a>
              <a href={env.SOCIAL.INSTAGRAM} target="_blank" rel="noopener noreferrer" className="transition-colors" style={{ color: footerStyles.muted }}
                 onMouseEnter={(e) => e.currentTarget.style.color = footerStyles.primary}
                 onMouseLeave={(e) => e.currentTarget.style.color = footerStyles.muted} aria-label="Instagram">
                <Instagram size={20} />
              </a>
              <a href={env.SOCIAL.LINKEDIN} target="_blank" rel="noopener noreferrer" className="transition-colors" style={{ color: footerStyles.muted }}
                 onMouseEnter={(e) => e.currentTarget.style.color = footerStyles.primary}
                 onMouseLeave={(e) => e.currentTarget.style.color = footerStyles.muted} aria-label="LinkedIn">
                <Linkedin size={20} />
              </a>
              <a href={env.SOCIAL.TIKTOK} target="_blank" rel="noopener noreferrer" className="transition-colors" style={{ color: footerStyles.muted }}
                 onMouseEnter={(e) => e.currentTarget.style.color = footerStyles.primary}
                 onMouseLeave={(e) => e.currentTarget.style.color = footerStyles.muted} aria-label="TikTok">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                </svg>
              </a>
            </div>
          </div>

          {/* Links Column */}
          <div>
            <h4 className="font-semibold mb-4" style={{ color: footerStyles.text }}>{t('footer.company')}</h4>
            <ul className="space-y-3 text-sm" style={{ color: footerStyles.muted }}>
              <li><a href="#about" className="transition-colors" style={{ color: footerStyles.muted }}
                     onMouseEnter={(e) => e.currentTarget.style.color = footerStyles.primary}
                     onMouseLeave={(e) => e.currentTarget.style.color = footerStyles.muted}>{t('navbar.about')}</a></li>
              <li><a href="#team" className="transition-colors" style={{ color: footerStyles.muted }}
                     onMouseEnter={(e) => e.currentTarget.style.color = footerStyles.primary}
                     onMouseLeave={(e) => e.currentTarget.style.color = footerStyles.muted}>{t('navbar.team')}</a></li>
              <li><a href="/privacy-policy" className="transition-colors" style={{ color: footerStyles.muted }}
                     onMouseEnter={(e) => e.currentTarget.style.color = footerStyles.primary}
                     onMouseLeave={(e) => e.currentTarget.style.color = footerStyles.muted}>Privacy Policy</a></li>
              <li><a href="/terms-of-service" className="transition-colors" style={{ color: footerStyles.muted }}
                     onMouseEnter={(e) => e.currentTarget.style.color = footerStyles.primary}
                     onMouseLeave={(e) => e.currentTarget.style.color = footerStyles.muted}>Terms of Service</a></li>
            </ul>
          </div>

          {/* Services Column */}
          <div>
            <h4 className="font-semibold mb-4" style={{ color: footerStyles.text }}>{t('footer.services')}</h4>
            <ul className="space-y-3 text-sm" style={{ color: footerStyles.muted }}>
              <li><a href="#services" className="transition-colors" style={{ color: footerStyles.muted }}
                     onMouseEnter={(e) => e.currentTarget.style.color = footerStyles.primary}
                     onMouseLeave={(e) => e.currentTarget.style.color = footerStyles.muted}>{t('services.items.web.title')}</a></li>
              <li><a href="#services" className="transition-colors" style={{ color: footerStyles.muted }}
                     onMouseEnter={(e) => e.currentTarget.style.color = footerStyles.primary}
                     onMouseLeave={(e) => e.currentTarget.style.color = footerStyles.muted}>{t('services.items.mobile.title')}</a></li>
              <li><a href="#services" className="transition-colors" style={{ color: footerStyles.muted }}
                     onMouseEnter={(e) => e.currentTarget.style.color = footerStyles.primary}
                     onMouseLeave={(e) => e.currentTarget.style.color = footerStyles.muted}>IT Consulting</a></li>
              <li><a href="#services" className="transition-colors" style={{ color: footerStyles.muted }}
                     onMouseEnter={(e) => e.currentTarget.style.color = footerStyles.primary}
                     onMouseLeave={(e) => e.currentTarget.style.color = footerStyles.muted}>Digital Transformation</a></li>
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h4 className="font-semibold mb-4" style={{ color: footerStyles.text }}>{t('footer.contact')}</h4>
            <ul className="space-y-4 text-sm" style={{ color: footerStyles.muted }}>
              <li className="flex items-start">
                <MapPin size={18} className="mr-2 mt-0.5 shrink-0" style={{ color: footerStyles.primary }} />
                <a href={env.MAPS_URL} target="_blank" rel="noopener noreferrer" className="transition-colors text-left" style={{ color: footerStyles.muted }}
                   onMouseEnter={(e) => e.currentTarget.style.color = footerStyles.primary}
                   onMouseLeave={(e) => e.currentTarget.style.color = footerStyles.muted}>
                  {env.CONTACT.ADDRESS}
                </a>
              </li>
              <li className="flex items-center">
                <Mail size={18} className="mr-2 shrink-0" style={{ color: footerStyles.primary }} />
                <a href={`mailto:${env.CONTACT.EMAIL}`} className="transition-colors" style={{ color: footerStyles.muted }}
                   onMouseEnter={(e) => e.currentTarget.style.color = footerStyles.primary}
                   onMouseLeave={(e) => e.currentTarget.style.color = footerStyles.muted}>
                  {env.CONTACT.EMAIL}
                </a>
              </li>
              <li className="flex items-center">
                <Phone size={18} className="mr-2 shrink-0" style={{ color: footerStyles.primary }} />
                <a href={env.WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="transition-colors" style={{ color: footerStyles.muted }}
                   onMouseEnter={(e) => e.currentTarget.style.color = footerStyles.primary}
                   onMouseLeave={(e) => e.currentTarget.style.color = footerStyles.muted}>
                  {env.CONTACT.PHONE} (WhatsApp)
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t pt-8 text-center" style={{ borderColor: footerStyles.border }}>
          <p className="text-sm" style={{ color: footerStyles.muted }}>
            &copy; {new Date().getFullYear()} {env.SITE_NAME}. {t('footer.rights')}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
