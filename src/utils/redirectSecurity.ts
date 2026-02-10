/**
 * Security utilities for preventing open redirect vulnerabilities
 */

// Allowed domains for external redirects
const ALLOWED_DOMAINS = [
  'fusionify.biz.id',
  'www.fusionify.biz.id',
  'fusionifydigital.blogspot.com',
  'localhost',
  '127.0.0.1'
];

// Allowed protocols
const ALLOWED_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:'];

/**
 * Validates if a URL is safe for redirection
 * @param url - The URL to validate
 * @returns boolean - True if safe, false otherwise
 */
export const isValidRedirectUrl = (url: string): boolean => {
  try {
    // Handle relative URLs (internal navigation)
    if (url.startsWith('/') || url.startsWith('#')) {
      return true;
    }

    // Handle anchor links
    if (url.startsWith('#')) {
      return true;
    }

    // Parse the URL
    const parsedUrl = new URL(url);
    
    // Check protocol
    if (!ALLOWED_PROTOCOLS.includes(parsedUrl.protocol)) {
      if (import.meta.env.DEV) {
        console.warn(`Blocked redirect to disallowed protocol: ${parsedUrl.protocol}`);
      }
      return false;
    }

    // Allow mailto and tel protocols
    if (parsedUrl.protocol === 'mailto:' || parsedUrl.protocol === 'tel:') {
      return true;
    }

    // Check domain for http/https
    if (parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:') {
      const hostname = parsedUrl.hostname.toLowerCase();
      
      // Allow localhost for development
      if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return true;
      }

      // Check against allowed domains
      const isAllowed = ALLOWED_DOMAINS.some(domain => {
        return hostname === domain || hostname.endsWith('.' + domain);
      });

      if (!isAllowed) {
        if (import.meta.env.DEV) {
          console.warn(`Blocked redirect to disallowed domain: ${hostname}`);
        }
        return false;
      }
    }

    return true;
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('Invalid URL format:', url, error);
    }
    return false;
  }
};

/**
 * Safely navigates to a URL, preventing open redirect attacks
 * @param url - The URL to navigate to
 * @param fallbackUrl - Fallback URL if the original is invalid (default: '/')
 */
export const safeNavigate = (url: string, fallbackUrl: string = '/'): void => {
  if (!isValidRedirectUrl(url)) {
    if (import.meta.env.DEV) {
      console.warn(`Blocked potentially malicious redirect to: ${url}`);
    }
    window.location.href = fallbackUrl;
    return;
  }

  // Handle internal navigation with hash
  if (url.startsWith('/#')) {
    const targetId = url.substring(2);
    const element = document.getElementById(targetId);
    if (element) {
      const offsetTop = element.offsetTop - 80;
      window.scrollTo({
        top: offsetTop,
        behavior: 'smooth'
      });
      return;
    }
  }

  // Handle relative URLs
  if (url.startsWith('/')) {
    window.location.href = url;
    return;
  }

  // Handle external URLs
  window.location.href = url;
};

/**
 * Safely opens a URL in a new tab/window
 * @param url - The URL to open
 * @param windowName - Optional window name
 */
export const safeOpenWindow = (url: string, windowName?: string): void => {
  if (!isValidRedirectUrl(url)) {
    if (import.meta.env.DEV) {
      console.warn(`Blocked potentially malicious window.open to: ${url}`);
    }
    return;
  }

  window.open(url, windowName, 'noopener,noreferrer');
};

/**
 * Sanitizes URL parameters to prevent injection attacks
 * @param params - URLSearchParams object
 * @returns Sanitized parameters
 */
export const sanitizeUrlParams = (params: URLSearchParams): URLSearchParams => {
  const sanitized = new URLSearchParams();
  
  for (const [key, value] of params.entries()) {
    // Remove potentially dangerous characters
    const cleanKey = key.replace(/[<>'"&]/g, '');
    const cleanValue = value.replace(/[<>'"&]/g, '');
    
    // Only add if both key and value are clean
    if (cleanKey && cleanValue) {
      sanitized.append(cleanKey, cleanValue);
    }
  }
  
  return sanitized;
};

/**
 * Gets safe return URL from query parameters
 * @param defaultUrl - Default URL to return if no valid return URL found
 * @returns Safe return URL
 */
export const getSafeReturnUrl = (defaultUrl: string = '/'): string => {
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const returnUrl = urlParams.get('returnUrl') || urlParams.get('return_url') || urlParams.get('redirect');
    
    if (returnUrl && isValidRedirectUrl(returnUrl)) {
      return returnUrl;
    }
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('Error parsing return URL:', error);
    }
  }
  
  return defaultUrl;
};