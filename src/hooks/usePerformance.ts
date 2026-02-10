import { useEffect } from 'react';
import { isDevelopment } from '../config/env';

interface PerformanceMetrics {
  loadTime: number;
  domContentLoaded: number;
  firstContentfulPaint?: number;
  largestContentfulPaint?: number;
}

export const usePerformance = () => {
  useEffect(() => {
    if (!isDevelopment) return;

    const measurePerformance = () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      const paint = performance.getEntriesByType('paint');
      
      const metrics: PerformanceMetrics = {
        loadTime: navigation.loadEventEnd - navigation.loadEventStart,
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
      };

      // Get paint metrics if available
      paint.forEach((entry) => {
        if (entry.name === 'first-contentful-paint') {
          metrics.firstContentfulPaint = entry.startTime;
        }
      });

      // Get LCP if available
      if ('PerformanceObserver' in window) {
        try {
          const observer = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const lastEntry = entries[entries.length - 1];
            metrics.largestContentfulPaint = lastEntry.startTime;
          });
          observer.observe({ entryTypes: ['largest-contentful-paint'] });
        } catch (e) {
          // LCP not supported
        }
      }

      // In development, log to console. In production, send to analytics service
      if (isDevelopment) {
        console.group('🚀 Performance Metrics');
        console.log('Load Time:', `${metrics.loadTime.toFixed(2)}ms`);
        console.log('DOM Content Loaded:', `${metrics.domContentLoaded.toFixed(2)}ms`);
        if (metrics.firstContentfulPaint) {
          console.log('First Contentful Paint:', `${metrics.firstContentfulPaint.toFixed(2)}ms`);
        }
        if (metrics.largestContentfulPaint) {
          console.log('Largest Contentful Paint:', `${metrics.largestContentfulPaint.toFixed(2)}ms`);
        }
        console.groupEnd();
      }
    };

    // Wait for page to fully load
    if (document.readyState === 'complete') {
      measurePerformance();
    } else {
      window.addEventListener('load', measurePerformance);
      return () => window.removeEventListener('load', measurePerformance);
    }
  }, []);
};

// Bundle size analyzer (development only)
export const useBundleAnalyzer = () => {
  useEffect(() => {
    if (!isDevelopment) return;

    const analyzeBundle = () => {
      const scripts = Array.from(document.querySelectorAll('script[src]'));
      const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"]'));
      
      console.group('📦 Bundle Analysis');
      console.log('Script files:', scripts.length);
      console.log('Stylesheet files:', styles.length);
      
      scripts.forEach((script: any, index) => {
        console.log(`Script ${index + 1}:`, script.src);
      });
      
      styles.forEach((style: any, index) => {
        console.log(`Stylesheet ${index + 1}:`, style.href);
      });
      console.groupEnd();
    };

    window.addEventListener('load', analyzeBundle);
    return () => window.removeEventListener('load', analyzeBundle);
  }, []);
};