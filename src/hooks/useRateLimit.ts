import { useState, useCallback } from 'react';
import { rateLimiter } from '../utils/security';

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
  keyPrefix?: string;
}

interface RateLimitResult {
  isAllowed: boolean;
  remainingRequests: number;
  resetTime: number;
}

export const useRateLimit = (config: RateLimitConfig) => {
  const [lastReset, setLastReset] = useState<number>(Date.now());
  
  const checkRateLimit = useCallback((identifier: string = 'default'): RateLimitResult => {
    const key = `${config.keyPrefix || 'api'}-${identifier}`;
    const now = Date.now();
    
    // Reset if window has passed
    if (now - lastReset > config.windowMs) {
      rateLimiter.reset(key);
      setLastReset(now);
    }
    
    const isAllowed = rateLimiter.isAllowed(key, config.maxRequests, config.windowMs);
    
    return {
      isAllowed,
      remainingRequests: isAllowed ? config.maxRequests - 1 : 0,
      resetTime: lastReset + config.windowMs,
    };
  }, [config, lastReset]);
  
  return { checkRateLimit };
};

// Pre-configured rate limiters for common use cases
export const useAPIRateLimit = () => {
  return useRateLimit({
    maxRequests: 10,
    windowMs: 60000, // 1 minute
    keyPrefix: 'api',
  });
};

export const useContactFormRateLimit = () => {
  return useRateLimit({
    maxRequests: 3,
    windowMs: 300000, // 5 minutes
    keyPrefix: 'contact',
  });
};

export const useBlogRateLimit = () => {
  return useRateLimit({
    maxRequests: 20,
    windowMs: 60000, // 1 minute
    keyPrefix: 'blog',
  });
};