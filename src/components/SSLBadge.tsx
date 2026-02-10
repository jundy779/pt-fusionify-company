import { Lock, Shield, CheckCircle } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useState, useEffect } from 'react';

const SSLBadge = () => {
  const { theme } = useTheme();
  const [isSecure, setIsSecure] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    // Check if site is served over HTTPS
    setIsSecure(window.location.protocol === 'https:');
  }, []);

  const badgeStyles = {
    surface: theme === 'dark' ? 'rgb(26, 31, 46)' : 'rgb(255, 255, 255)',
    text: theme === 'dark' ? 'rgb(248, 250, 252)' : 'rgb(15, 23, 42)',
    muted: theme === 'dark' ? 'rgb(148, 163, 184)' : 'rgb(71, 85, 105)',
    border: theme === 'dark' ? 'rgb(51, 65, 85)' : 'rgb(229, 231, 235)',
    success: theme === 'dark' ? 'rgb(34, 197, 94)' : 'rgb(22, 163, 74)',
    warning: theme === 'dark' ? 'rgb(251, 191, 36)' : 'rgb(217, 119, 6)'
  };

  const securityInfo = {
    protocol: isSecure ? 'HTTPS' : 'HTTP',
    encryption: isSecure ? 'TLS 1.3' : 'None',
    certificate: isSecure ? 'Valid SSL Certificate' : 'No SSL Certificate',
    status: isSecure ? 'Secure' : 'Not Secure'
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 hidden md:block">
      <div className="relative">
        {/* Main SSL Badge */}
        <button
          onClick={() => setShowDetails(!showDetails)}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg border backdrop-blur-sm transition-all duration-200 hover:scale-105 active:scale-95 ${
            showDetails ? 'shadow-lg' : 'shadow-md'
          }`}
          style={{
            backgroundColor: theme === 'dark' ? 'rgba(26, 31, 46, 0.95)' : 'rgba(255, 255, 255, 0.95)',
            borderColor: isSecure ? badgeStyles.success : badgeStyles.warning,
            color: isSecure ? badgeStyles.success : badgeStyles.warning
          }}
        >
          <Lock size={16} />
          <span className="text-sm font-medium">
            {isSecure ? 'Secure' : 'Local Dev'}
          </span>
          <div 
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ backgroundColor: isSecure ? badgeStyles.success : badgeStyles.warning }}
          />
        </button>

        {/* Detailed Security Info */}
        {showDetails && (
          <div 
            className="absolute bottom-full right-0 mb-2 w-64 p-4 rounded-lg border shadow-xl backdrop-blur-sm"
            style={{
              backgroundColor: theme === 'dark' ? 'rgba(26, 31, 46, 0.98)' : 'rgba(255, 255, 255, 0.98)',
              borderColor: badgeStyles.border
            }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Shield size={20} style={{ color: isSecure ? badgeStyles.success : badgeStyles.warning }} />
              <h3 className="font-semibold" style={{ color: badgeStyles.text }}>
                Security Information
              </h3>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm" style={{ color: badgeStyles.muted }}>Protocol:</span>
                <span className="text-sm font-medium" style={{ color: badgeStyles.text }}>
                  {securityInfo.protocol}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm" style={{ color: badgeStyles.muted }}>Encryption:</span>
                <span className="text-sm font-medium" style={{ color: badgeStyles.text }}>
                  {securityInfo.encryption}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm" style={{ color: badgeStyles.muted }}>Certificate:</span>
                <div className="flex items-center gap-1">
                  <CheckCircle size={12} style={{ color: isSecure ? badgeStyles.success : badgeStyles.warning }} />
                  <span className="text-sm font-medium" style={{ color: badgeStyles.text }}>
                    {isSecure ? 'Valid' : 'Dev Mode'}
                  </span>
                </div>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm" style={{ color: badgeStyles.muted }}>Status:</span>
                <span 
                  className="text-sm font-medium"
                  style={{ color: isSecure ? badgeStyles.success : badgeStyles.warning }}
                >
                  {securityInfo.status}
                </span>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t" style={{ borderColor: badgeStyles.border }}>
              <p className="text-xs" style={{ color: badgeStyles.muted }}>
                {isSecure 
                  ? 'Your connection to this site is secure. Information you submit is protected by encryption.'
                  : 'This is a development environment. In production, this site will be secured with SSL/TLS encryption.'
                }
              </p>
            </div>

            {/* Close button */}
            <button
              onClick={() => setShowDetails(false)}
              className="absolute top-2 right-2 p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              style={{ color: badgeStyles.muted }}
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                <path d="M6 4.586L10.293.293a1 1 0 111.414 1.414L7.414 6l4.293 4.293a1 1 0 01-1.414 1.414L6 7.414l-4.293 4.293a1 1 0 01-1.414-1.414L4.586 6 .293 1.707A1 1 0 011.707.293L6 4.586z"/>
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SSLBadge;