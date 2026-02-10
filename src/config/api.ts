/**
 * API Configuration
 * Handles different API endpoints for development and production
 */

// Determine API base URL based on environment
const getApiBaseUrl = (): string => {
  // Cloudflare Tunnel (temporary URLs)
  if (typeof window !== 'undefined' && window.location.hostname.includes('trycloudflare.com')) {
    // Use the backend tunnel URL
    return 'https://cream-packaging-taxes-actors.trycloudflare.com';
  }
  
  // Production (Vercel)
  if (typeof window !== 'undefined' && window.location.hostname.includes('vercel.app')) {
    return `${window.location.origin}/api`;
  }
  
  // Production (Custom domain)
  if (process.env.NODE_ENV === 'production' && typeof window !== 'undefined') {
    return `${window.location.origin}/api`;
  }
  
  // Development
  return 'http://localhost:3001/api';
};

export const API_BASE_URL = getApiBaseUrl();

// API Endpoints
export const API_ENDPOINTS = {
  // Contact
  CONTACT: `${API_BASE_URL}/contact`,
  
  // Health
  HEALTH: `${API_BASE_URL}/health`,
};

// HTTP Client configuration
export const httpConfig = {
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
};

// Helper function for API requests (no auth needed)
export const apiRequest = async (
  url: string, 
  options: RequestInit = {}
): Promise<any> => {
  const config = {
    ...httpConfig,
    ...options,
    headers: {
      ...httpConfig.headers,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('API request failed:', error);
    }
    throw error;
  }
};

export default {
  API_BASE_URL,
  API_ENDPOINTS,
  apiRequest,
};