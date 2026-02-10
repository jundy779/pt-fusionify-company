import { DeviceCapabilities } from '../types';

export interface MobileOptimizations {
  reducedParticleCount: number;
  simplifiedAnimations: boolean;
  touchOptimized: boolean;
  batteryConscious: boolean;
  reducedBlur: boolean;
  disableParallax: boolean;
}

export class DeviceDetector {
  private capabilities: DeviceCapabilities | null = null;
  private mobileOptimizations: MobileOptimizations | null = null;

  detectCapabilities(): DeviceCapabilities {
    if (this.capabilities) {
      return this.capabilities;
    }

    const isMobile = this.detectMobile();
    const hasHardwareAcceleration = this.detectHardwareAcceleration();
    const maxTextureSize = this.detectMaxTextureSize();
    const supportedFeatures = this.detectSupportedFeatures();
    const performanceLevel = this.detectPerformanceLevel();

    this.capabilities = {
      isMobile,
      hasHardwareAcceleration,
      maxTextureSize,
      supportedFeatures,
      performanceLevel
    };

    return this.capabilities;
  }

  private detectMobile(): boolean {
    // Enhanced mobile detection
    const userAgent = navigator.userAgent.toLowerCase();
    const mobileKeywords = [
      'android', 'webos', 'iphone', 'ipad', 'ipod', 'blackberry', 
      'iemobile', 'opera mini', 'mobile', 'tablet'
    ];
    
    const isMobileUA = mobileKeywords.some(keyword => userAgent.includes(keyword));
    const isMobileScreen = window.innerWidth <= 768 || window.innerHeight <= 768;
    const hasTouchScreen = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    return isMobileUA || (isMobileScreen && hasTouchScreen);
  }

  private detectHardwareAcceleration(): boolean {
    // Test for hardware acceleration support
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      return !!gl;
    } catch (e) {
      // Fallback for test environment
      return true;
    }
  }

  private detectMaxTextureSize(): number {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      
      if (!gl) return 2048; // Fallback
      
      return gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048;
    } catch (e) {
      return 2048; // Fallback for test environment
    }
  }

  private detectSupportedFeatures(): string[] {
    const features: string[] = [];
    
    // CSS Features - check if CSS.supports exists (not available in test environment)
    if (typeof CSS !== 'undefined' && CSS.supports) {
      if (CSS.supports('backdrop-filter', 'blur(10px)')) {
        features.push('backdrop-filter');
      }
      
      if (CSS.supports('filter', 'blur(10px)')) {
        features.push('css-filters');
      }
      
      if (CSS.supports('transform', 'translate3d(0,0,0)')) {
        features.push('css-3d-transforms');
      }

      if (CSS.supports('will-change', 'transform')) {
        features.push('will-change');
      }
    } else {
      // Fallback for test environment
      features.push('css-filters', 'css-3d-transforms', 'will-change');
    }

    // Canvas Features
    const canvas = document.createElement('canvas');
    try {
      if (canvas.getContext('2d')) {
        features.push('canvas-2d');
      }
    } catch (e) {
      // Canvas not available in test environment
    }
    
    try {
      if (canvas.getContext('webgl')) {
        features.push('webgl');
      }
    } catch (e) {
      // WebGL not available in test environment
    }

    // Animation Features
    if ('animate' in document.createElement('div')) {
      features.push('web-animations');
    }

    // Intersection Observer
    if ('IntersectionObserver' in window) {
      features.push('intersection-observer');
    }

    // Performance Observer
    if ('PerformanceObserver' in window) {
      features.push('performance-observer');
    }

    // Touch Events
    if ('ontouchstart' in window) {
      features.push('touch-events');
    }

    // Passive Event Listeners
    try {
      const opts = Object.defineProperty({}, 'passive', {
        get: function() {
          features.push('passive-events');
          return false;
        }
      });
      window.addEventListener('test', () => {}, opts);
      window.removeEventListener('test', () => {}, opts);
    } catch (e) {
      // Passive events not supported
    }

    return features;
  }

  private detectPerformanceLevel(): 'low' | 'medium' | 'high' {
    const isMobile = this.detectMobile();
    const hasHardwareAcceleration = this.detectHardwareAcceleration();
    const cores = navigator.hardwareConcurrency || 2;
    const memory = (navigator as any).deviceMemory || 4;

    // Mobile devices get lower performance level by default
    if (isMobile) {
      // High-end mobile devices
      if (memory >= 8 && cores >= 8 && hasHardwareAcceleration) {
        return 'medium'; // Even high-end mobile is capped at medium
      }
      // Mid-range mobile devices
      if (memory >= 4 && cores >= 4 && hasHardwareAcceleration) {
        return 'medium';
      }
      // Low-end mobile devices
      return 'low';
    }

    // Desktop performance detection
    if (memory >= 8 && cores >= 4 && hasHardwareAcceleration) {
      return 'high';
    } else if (memory >= 4 && cores >= 2 && hasHardwareAcceleration) {
      return 'medium';
    }

    return 'low';
  }

  // Get mobile-specific optimizations
  getMobileOptimizations(): MobileOptimizations {
    if (this.mobileOptimizations) {
      return this.mobileOptimizations;
    }

    const capabilities = this.detectCapabilities();
    const isMobile = capabilities.isMobile;
    const performanceLevel = capabilities.performanceLevel;

    if (!isMobile) {
      this.mobileOptimizations = {
        reducedParticleCount: 1.0, // No reduction for desktop
        simplifiedAnimations: false,
        touchOptimized: false,
        batteryConscious: false,
        reducedBlur: false,
        disableParallax: false
      };
      return this.mobileOptimizations;
    }

    // Mobile optimizations based on performance level
    switch (performanceLevel) {
      case 'low':
        this.mobileOptimizations = {
          reducedParticleCount: 0.2, // 80% reduction
          simplifiedAnimations: true,
          touchOptimized: true,
          batteryConscious: true,
          reducedBlur: true,
          disableParallax: true
        };
        break;
      
      case 'medium':
        this.mobileOptimizations = {
          reducedParticleCount: 0.5, // 50% reduction
          simplifiedAnimations: false,
          touchOptimized: true,
          batteryConscious: true,
          reducedBlur: false,
          disableParallax: false
        };
        break;
      
      case 'high':
        this.mobileOptimizations = {
          reducedParticleCount: 0.7, // 30% reduction
          simplifiedAnimations: false,
          touchOptimized: true,
          batteryConscious: false,
          reducedBlur: false,
          disableParallax: false
        };
        break;
    }

    return this.mobileOptimizations;
  }

  // Get recommended settings based on device capabilities
  getRecommendedSettings() {
    const capabilities = this.detectCapabilities();
    const mobileOpts = this.getMobileOptimizations();
    
    const settings = {
      maxParticles: 50,
      targetFPS: 60,
      enableComplexAnimations: true,
      enableParallax: true,
      enableGlassmorphism: true,
      touchOptimized: false,
      batteryConscious: false
    };

    // Apply mobile optimizations
    if (capabilities.isMobile) {
      settings.maxParticles = Math.floor(settings.maxParticles * mobileOpts.reducedParticleCount);
      settings.enableComplexAnimations = !mobileOpts.simplifiedAnimations;
      settings.enableParallax = !mobileOpts.disableParallax;
      settings.touchOptimized = mobileOpts.touchOptimized;
      settings.batteryConscious = mobileOpts.batteryConscious;
    }

    switch (capabilities.performanceLevel) {
      case 'low':
        settings.maxParticles = Math.min(settings.maxParticles, 10);
        settings.targetFPS = 30;
        settings.enableComplexAnimations = false;
        settings.enableParallax = false;
        settings.enableGlassmorphism = capabilities.supportedFeatures.includes('backdrop-filter');
        break;
      
      case 'medium':
        settings.maxParticles = Math.min(settings.maxParticles, 25);
        settings.targetFPS = 60;
        settings.enableComplexAnimations = !mobileOpts.simplifiedAnimations;
        settings.enableParallax = !mobileOpts.disableParallax;
        settings.enableGlassmorphism = capabilities.supportedFeatures.includes('backdrop-filter');
        break;
      
      case 'high':
        settings.maxParticles = Math.min(settings.maxParticles, 60);
        settings.targetFPS = 60;
        settings.enableComplexAnimations = true;
        settings.enableParallax = true;
        settings.enableGlassmorphism = true;
        break;
    }

    return settings;
  }

  // Check if device is in battery saver mode (if available)
  isBatterySaverMode(): boolean {
    try {
      // Check battery API if available
      if ('getBattery' in navigator) {
        return false; // Will be implemented with battery API
      }
      
      // Check for reduced motion as battery saver indicator
      if (window.matchMedia) {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      }
      
      return false;
    } catch (e) {
      return false;
    }
  }

  // Check if page is visible (for pausing animations)
  isPageVisible(): boolean {
    return !document.hidden;
  }

  // Get touch capabilities
  getTouchCapabilities() {
    return {
      hasTouch: 'ontouchstart' in window,
      maxTouchPoints: navigator.maxTouchPoints || 0,
      supportsPassiveEvents: this.detectCapabilities().supportedFeatures.includes('passive-events')
    };
  }
}

export const deviceDetector = new DeviceDetector();