import { useState, useEffect } from 'react';
import { Shield, X, Settings, CheckCircle, Info } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import TouchButton from './TouchButton';

const GDPRBanner = () => {
  const { theme } = useTheme();
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState({
    necessary: true, // Always true, cannot be disabled
    analytics: false,
    marketing: false,
    functional: false
  });

  const bannerStyles = {
    surface: theme === 'dark' ? 'rgb(26, 31, 46)' : 'rgb(255, 255, 255)',
    bg: theme === 'dark' ? 'rgb(17, 24, 39)' : 'rgb(249, 250, 251)',
    text: theme === 'dark' ? 'rgb(248, 250, 252)' : 'rgb(15, 23, 42)',
    muted: theme === 'dark' ? 'rgb(148, 163, 184)' : 'rgb(71, 85, 105)',
    border: theme === 'dark' ? 'rgb(51, 65, 85)' : 'rgb(229, 231, 235)',
    primary: theme === 'dark' ? 'rgb(59, 130, 246)' : 'rgb(0, 98, 204)',
    success: theme === 'dark' ? 'rgb(34, 197, 94)' : 'rgb(22, 163, 74)'
  };

  useEffect(() => {
    // Check if user has already made a choice
    const gdprConsent = localStorage.getItem('gdpr-consent');
    if (!gdprConsent) {
      // Show banner after a short delay
      const timer = setTimeout(() => {
        setShowBanner(true);
      }, 2000);
      return () => clearTimeout(timer);
    } else {
      // Load saved preferences
      try {
        const savedPrefs = JSON.parse(gdprConsent);
        setPreferences(prev => ({ ...prev, ...savedPrefs }));
      } catch (error) {
        if (import.meta.env.DEV) {
          console.error('Error parsing GDPR preferences:', error);
        }
      }
    }
  }, []);

  const handleAcceptAll = () => {
    const allAccepted = {
      necessary: true,
      analytics: true,
      marketing: true,
      functional: true
    };
    setPreferences(allAccepted);
    localStorage.setItem('gdpr-consent', JSON.stringify(allAccepted));
    localStorage.setItem('gdpr-timestamp', new Date().toISOString());
    setShowBanner(false);
    setShowSettings(false);
  };

  const handleAcceptSelected = () => {
    localStorage.setItem('gdpr-consent', JSON.stringify(preferences));
    localStorage.setItem('gdpr-timestamp', new Date().toISOString());
    setShowBanner(false);
    setShowSettings(false);
  };

  const handleRejectAll = () => {
    const onlyNecessary = {
      necessary: true,
      analytics: false,
      marketing: false,
      functional: false
    };
    setPreferences(onlyNecessary);
    localStorage.setItem('gdpr-consent', JSON.stringify(onlyNecessary));
    localStorage.setItem('gdpr-timestamp', new Date().toISOString());
    setShowBanner(false);
    setShowSettings(false);
  };

  const togglePreference = (key: keyof typeof preferences) => {
    if (key === 'necessary') return; // Cannot disable necessary cookies
    setPreferences(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const cookieCategories = [
    {
      key: 'necessary' as const,
      title: 'Necessary Cookies',
      description: 'Essential for the website to function properly. Cannot be disabled.',
      required: true,
      examples: 'Authentication, security, language preferences'
    },
    {
      key: 'functional' as const,
      title: 'Functional Cookies',
      description: 'Enable enhanced functionality and personalization.',
      required: false,
      examples: 'Theme preferences, form data, user settings'
    },
    {
      key: 'analytics' as const,
      title: 'Analytics Cookies',
      description: 'Help us understand how visitors interact with our website.',
      required: false,
      examples: 'Google Analytics, page views, user behavior'
    },
    {
      key: 'marketing' as const,
      title: 'Marketing Cookies',
      description: 'Used to track visitors and display relevant advertisements.',
      required: false,
      examples: 'Social media pixels, advertising networks'
    }
  ];

  if (!showBanner) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50" />
      
      {/* GDPR Banner */}
      <div className="fixed bottom-0 left-0 right-0 z-50 p-2 md:p-3">
        <div 
          className="max-w-2xl mx-auto rounded-lg border shadow-lg backdrop-blur-md"
          style={{
            backgroundColor: theme === 'dark' ? 'rgba(26, 31, 46, 0.98)' : 'rgba(255, 255, 255, 0.98)',
            borderColor: bannerStyles.border
          }}
        >
          {!showSettings ? (
            // Main Banner - Compact Layout
            <div className="p-3">
              <div className="flex items-center gap-3">
                <div 
                  className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ 
                    backgroundColor: theme === 'dark' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                    color: bannerStyles.primary
                  }}
                >
                  <Shield size={14} />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-bold" style={{ color: bannerStyles.text }}>
                      🍪 We Value Your Privacy
                    </h3>
                    <button
                      onClick={() => setShowBanner(false)}
                      className="p-1 rounded transition-colors ml-2"
                      style={{ 
                        color: bannerStyles.muted,
                        backgroundColor: 'transparent'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(55, 65, 81, 0.5)' : 'rgba(243, 244, 246, 0.5)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                  
                  <p className="text-xs leading-tight mb-3" style={{ color: bannerStyles.muted }}>
                    We use cookies to enhance your experience. 
                    <a 
                      href="/privacy-policy" 
                      className="underline hover:no-underline ml-1"
                      style={{ color: bannerStyles.primary }}
                    >
                      Privacy Policy
                    </a>
                  </p>
                  
                  <div className="flex gap-2">
                    <TouchButton
                      onClick={handleAcceptAll}
                      variant="primary"
                      size="sm"
                      className="flex-1 text-xs py-1.5"
                    >
                      Accept All
                    </TouchButton>
                    
                    <TouchButton
                      onClick={() => setShowSettings(true)}
                      variant="outline"
                      size="sm"
                      className="text-xs py-1.5 px-3"
                      icon={<Settings size={12} />}
                    >
                      Settings
                    </TouchButton>
                    
                    <TouchButton
                      onClick={handleRejectAll}
                      variant="ghost"
                      size="sm"
                      className="text-xs py-1.5 px-3"
                    >
                      Reject
                    </TouchButton>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            // Settings Panel - Compact Layout
            <div className="p-3">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold" style={{ color: bannerStyles.text }}>
                  Cookie Settings
                </h3>
                <button
                  onClick={() => setShowSettings(false)}
                  className="p-1 rounded transition-colors"
                  style={{ color: bannerStyles.muted }}
                >
                  <X size={14} />
                </button>
              </div>
              
              <div className="space-y-2 mb-3 max-h-40 overflow-y-auto">
                {cookieCategories.map((category) => (
                  <div 
                    key={category.key}
                    className="flex items-center justify-between p-2 rounded border"
                    style={{ 
                      backgroundColor: bannerStyles.bg,
                      borderColor: bannerStyles.border
                    }}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <h4 className="text-xs font-medium" style={{ color: bannerStyles.text }}>
                          {category.title}
                        </h4>
                        {category.required && (
                          <span 
                            className="text-xs px-1 py-0.5 rounded text-xs"
                            style={{ 
                              backgroundColor: theme === 'dark' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.1)',
                              color: bannerStyles.success
                            }}
                          >
                            Required
                          </span>
                        )}
                      </div>
                      <p className="text-xs leading-tight" style={{ color: bannerStyles.muted }}>
                        {category.description}
                      </p>
                    </div>
                    
                    <div className="ml-2">
                      <button
                        onClick={() => togglePreference(category.key)}
                        disabled={category.required}
                        className={`relative w-8 h-4 rounded-full transition-colors ${
                          category.required ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
                        }`}
                        style={{
                          backgroundColor: preferences[category.key] 
                            ? bannerStyles.primary 
                            : (theme === 'dark' ? 'rgb(55, 65, 81)' : 'rgb(209, 213, 219)')
                        }}
                      >
                        <div 
                          className={`absolute top-0.5 w-3 h-3 rounded-full transition-transform ${
                            preferences[category.key] ? 'translate-x-4' : 'translate-x-0.5'
                          }`}
                          style={{ backgroundColor: 'white' }}
                        />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="flex gap-2">
                <TouchButton
                  onClick={handleAcceptSelected}
                  variant="primary"
                  size="sm"
                  className="flex-1 text-xs py-1.5"
                  icon={<CheckCircle size={12} />}
                >
                  Save
                </TouchButton>
                
                <TouchButton
                  onClick={handleAcceptAll}
                  variant="outline"
                  size="sm"
                  className="text-xs py-1.5 px-3"
                >
                  Accept All
                </TouchButton>
                
                <TouchButton
                  onClick={handleRejectAll}
                  variant="ghost"
                  size="sm"
                  className="text-xs py-1.5 px-3"
                >
                  Reject
                </TouchButton>
              </div>
              
              <div className="mt-2 p-2 rounded" style={{ backgroundColor: bannerStyles.bg }}>
                <p className="text-xs leading-tight" style={{ color: bannerStyles.muted }}>
                  <Info size={10} className="inline mr-1" style={{ color: bannerStyles.primary }} />
                  Read our{' '}
                  <a 
                    href="/privacy-policy" 
                    className="underline hover:no-underline"
                    style={{ color: bannerStyles.primary }}
                  >
                    Privacy Policy
                  </a>{' '}
                  for more details.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default GDPRBanner;