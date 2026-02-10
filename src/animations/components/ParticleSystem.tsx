import React, { useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from 'react';
import { ParticleEngine } from '../core/ParticleEngine';
import { ParticleSystemConfig } from '../types/particles';
import { ParticleType, ParticleBehavior } from '../types';
import { adaptiveQualityManager } from '../core/AdaptiveQualityManager';
import { animationConfig } from '../config/animationConfig';
import { useMotionReducer } from '../utils/motionReducer';
import { deviceDetector } from '../utils/deviceDetection';
import { createTouchHandler, TouchHandler } from '../utils/touchHandler';
import { batteryOptimizer, useBatteryOptimizer } from '../utils/batteryOptimizer';
import { cssAnimationFallbacks } from '../utils/cssAnimationFallbacks';
import { optimizeForParticles, cleanupOptimizations } from '../utils/hardwareAcceleration';
import { memoryManager } from '../utils/memoryManager';

export interface ParticleSystemProps {
  /** Number of particles to render */
  count?: number;
  /** Types of particles to use */
  types?: ParticleType[];
  /** Particle behavior pattern */
  behavior?: ParticleBehavior;
  /** Custom particle colors */
  colors?: string[];
  /** Enable/disable gradients */
  gradients?: boolean;
  /** Particle size range [min, max] */
  sizeRange?: [number, number];
  /** Particle opacity range [min, max] */
  opacityRange?: [number, number];
  /** Animation speed multiplier */
  speed?: number;
  /** Enable mouse interaction */
  interactive?: boolean;
  /** CSS class name for the canvas container */
  className?: string;
  /** Inline styles for the canvas container */
  style?: React.CSSProperties;
  /** Canvas width (defaults to container width) */
  width?: number;
  /** Canvas height (defaults to container height) */
  height?: number;
  /** Enable performance monitoring */
  enablePerformanceMonitoring?: boolean;
  /** Callback when particle system is ready */
  onReady?: () => void;
  /** Callback for performance updates */
  onPerformanceUpdate?: (fps: number, particleCount: number) => void;
  /** Enable reduced motion fallback */
  respectReducedMotion?: boolean;
  /** Enable mobile optimizations */
  enableMobileOptimizations?: boolean;
  /** Enable touch interactions for mobile */
  enableTouchInteractions?: boolean;
}

export interface ParticleSystemRef {
  /** Start the particle animation */
  start: () => void;
  /** Stop the particle animation */
  stop: () => void;
  /** Get current particle count */
  getParticleCount: () => number;
  /** Set mouse position for interaction */
  setMousePosition: (x: number, y: number) => void;
  /** Set wind effect */
  setWind: (x: number, y: number) => void;
  /** Update configuration */
  updateConfig: (config: Partial<ParticleSystemConfig>) => void;
  /** Get performance metrics */
  getPerformanceMetrics: () => { fps: number; particleCount: number };
}

export const ParticleSystem = forwardRef<ParticleSystemRef, ParticleSystemProps>(({
  count,
  types = ['circle', 'dot'],
  behavior = 'float',
  colors,
  gradients = true,
  sizeRange = [2, 8],
  opacityRange = [0.3, 0.8],
  speed = 1.0,
  interactive = false,
  className = '',
  style = {},
  width,
  height,
  enablePerformanceMonitoring = true,
  onReady,
  onPerformanceUpdate,
  respectReducedMotion = true,
  enableMobileOptimizations = true,
  enableTouchInteractions = true
}, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<ParticleEngine | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const performanceIntervalRef = useRef<number | null>(null);
  const isInitializedRef = useRef(false);
  const touchHandlerRef = useRef<TouchHandler | null>(null);
  const visibilityTimeoutRef = useRef<number | null>(null);
  const cssParticlesRef = useRef<HTMLElement[]>([]);
  const useCSSFallbackRef = useRef(false);
  const cleanupTaskIdRef = useRef<string | null>(null);
  const hardwareOptimizationRef = useRef<boolean>(false);

  // Use motion reducer for accessibility
  const motionReducer = useMotionReducer();
  const shouldEnableParticles = motionReducer.shouldEnableParticles;
  const getParticleCount = motionReducer.getParticleCount;
  const getAnimationDuration = motionReducer.getAnimationDuration;
  const getEffectIntensity = motionReducer.getEffectIntensity;
  const getAriaAttributes = motionReducer.getAriaAttributes;

  // Use battery optimizer for power management
  const batterySettings = useBatteryOptimizer();

  // Get device capabilities and mobile optimizations
  const deviceCapabilities = deviceDetector.detectCapabilities();
  const mobileOptimizations = deviceDetector.getMobileOptimizations();
  const recommendedSettings = deviceDetector.getRecommendedSettings();

  // Check for reduced motion preference (fallback)
  const shouldReduceMotion = useCallback(() => {
    if (!respectReducedMotion) return false;
    
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    
    return false;
  }, [respectReducedMotion]);

  // Create particle system configuration with mobile and battery optimizations
  const createConfig = useCallback((): Partial<ParticleSystemConfig> => {
    const config = animationConfig.getConfig();
    const quality = adaptiveQualityManager.getCurrentQuality();
    
    // Apply motion reducer settings
    let effectiveCount = shouldEnableParticles 
      ? getParticleCount(count || config.performance.maxParticles)
      : 0;

    // Apply battery optimizations
    if (!batterySettings.settings.enableAnimations) {
      effectiveCount = 0;
      useCSSFallbackRef.current = true;
    } else {
      effectiveCount = Math.min(effectiveCount, batterySettings.settings.maxParticles);
      useCSSFallbackRef.current = batterySettings.settings.reducedQuality;
    }

    // Apply mobile optimizations
    if (enableMobileOptimizations && deviceCapabilities.isMobile) {
      effectiveCount = Math.floor(effectiveCount * mobileOptimizations.reducedParticleCount);
      
      // Further reduce for battery saver mode
      if (mobileOptimizations.batteryConscious && batterySettings.isLowPowerMode) {
        effectiveCount = Math.floor(effectiveCount * 0.3);
        useCSSFallbackRef.current = true;
      }
    }

    const effectiveSpeed = speed * getEffectIntensity();
    const isMobileOptimized = enableMobileOptimizations && deviceCapabilities.isMobile;
    const isBatteryOptimized = batterySettings.settings.reducedQuality;

    return {
      count: effectiveCount,
      types: (isMobileOptimized && mobileOptimizations.simplifiedAnimations) || isBatteryOptimized
        ? ['circle', 'dot'] // Simplified particle types for mobile/battery
        : types,
      behavior: shouldEnableParticles ? behavior : 'float',
      bounds: {
        width: width || 800,
        height: height || 600
      },
      physics: {
        gravity: { x: 0, y: shouldEnableParticles ? 0.1 : 0 },
        friction: 0.99,
        bounce: 0.8,
        magnetism: interactive && !isMobileOptimized && !isBatteryOptimized ? 0.1 : 0
      },
      appearance: {
        sizeRange: isMobileOptimized 
          ? [Math.max(sizeRange[0], 3), Math.min(sizeRange[1], 6)] // Larger particles for mobile
          : sizeRange,
        opacityRange: !shouldEnableParticles 
          ? [opacityRange[0] * 0.5, opacityRange[1] * 0.5] 
          : opacityRange,
        colors: colors || [],
        gradients: gradients && quality.enableGlow && !mobileOptimizations.simplifiedAnimations && !isBatteryOptimized
      },
      animation: {
        speed: effectiveSpeed * (isMobileOptimized ? 0.8 : 1.0) * (isBatteryOptimized ? 0.6 : 1.0),
        rotationSpeed: shouldEnableParticles && !mobileOptimizations.simplifiedAnimations && !isBatteryOptimized ? 0.02 : 0,
        scaleVariation: shouldEnableParticles && !mobileOptimizations.simplifiedAnimations && !isBatteryOptimized ? 0.2 : 0,
        trailLength: quality.enableTrails && shouldEnableParticles && !isMobileOptimized && !isBatteryOptimized ? 10 : 0
      }
    };
  }, [
    count, types, behavior, colors, gradients, sizeRange, opacityRange, speed, interactive, 
    width, height, shouldReduceMotion, enableMobileOptimizations, deviceCapabilities, 
    mobileOptimizations, batterySettings
  ]);

  // Initialize particle engine with mobile and battery optimizations
  const initializeEngine = useCallback(() => {
    if (!canvasRef.current || isInitializedRef.current) return;

    const config = createConfig();
    
    // Use CSS fallback for low power mode or when animations are disabled
    if (useCSSFallbackRef.current || !batterySettings.settings.enableAnimations) {
      initializeCSSFallback();
      return;
    }

    // Apply hardware acceleration optimizations
    if (canvasRef.current && !hardwareOptimizationRef.current) {
      const result = optimizeForParticles(canvasRef.current);
      hardwareOptimizationRef.current = result.applied.length > 0;
      
      if (result.warnings.length > 0) {
        console.warn('Hardware acceleration warnings:', result.warnings);
      }
    }

    engineRef.current = new ParticleEngine(config);
    
    const success = engineRef.current.initialize(canvasRef.current);
    if (success) {
      isInitializedRef.current = true;
      
      // Register cleanup task for memory management
      if (canvasRef.current && engineRef.current) {
        cleanupTaskIdRef.current = memoryManager.createParticleSystemCleanup(
          canvasRef.current,
          canvasRef.current.getContext('2d')!,
          animationFrameRef.current || 0
        );
      }
      
      // Initialize touch handler for mobile devices
      if (enableTouchInteractions && deviceCapabilities.isMobile && containerRef.current) {
        touchHandlerRef.current = createTouchHandler(containerRef.current);
        setupTouchInteractions();
      }
      
      // Setup visibility change listener for battery optimization
      if (mobileOptimizations.batteryConscious || batterySettings.settings.pauseWhenHidden) {
        setupVisibilityOptimization();
      }
      
      onReady?.();
      
      // Start performance monitoring if enabled
      if (enablePerformanceMonitoring) {
        startPerformanceMonitoring();
      }
    }
  }, [createConfig, onReady, enablePerformanceMonitoring, enableTouchInteractions, deviceCapabilities, mobileOptimizations, batterySettings]);

  // Initialize CSS fallback for low power mode
  const initializeCSSFallback = useCallback(() => {
    if (!containerRef.current) return;

    // Clean up any existing CSS particles
    cssAnimationFallbacks.cleanupCSSParticles(cssParticlesRef.current);
    cssParticlesRef.current = [];

    // Create CSS-based particles if animations are still allowed
    if (batterySettings.settings.enableAnimations && count && count > 0) {
      const particleCount = Math.min(count, 10); // Limit CSS particles
      const cssConfig = cssAnimationFallbacks.getOptimalSettings(
        deviceCapabilities.isMobile,
        batterySettings.isLowPowerMode
      );

      cssParticlesRef.current = cssAnimationFallbacks.createCSSParticleSystem(
        containerRef.current,
        particleCount,
        cssConfig
      );
    }

    isInitializedRef.current = true;
    onReady?.();
  }, [count, deviceCapabilities, batterySettings, onReady]);

  // Setup touch interactions for mobile
  const setupTouchInteractions = useCallback(() => {
    if (!touchHandlerRef.current || !engineRef.current) return;

    // Handle tap gestures
    touchHandlerRef.current.onGesture('tap', (gesture) => {
      if (engineRef.current && interactive) {
        engineRef.current.addInteraction(gesture.currentPoint.x, gesture.currentPoint.y, 'tap');
      }
    });

    // Handle pan gestures for particle following
    touchHandlerRef.current.onGesture('pan', (gesture) => {
      if (engineRef.current && interactive) {
        engineRef.current.setMousePosition(gesture.currentPoint.x, gesture.currentPoint.y);
      }
    });

    // Handle pinch gestures for scaling effect
    touchHandlerRef.current.onGesture('pinch', (gesture) => {
      if (engineRef.current && interactive && gesture.scale) {
        const scaleEffect = Math.max(0.5, Math.min(2.0, gesture.scale));
        engineRef.current.setScale(scaleEffect);
      }
    });
  }, [interactive]);

  // Setup visibility optimization for battery saving
  const setupVisibilityOptimization = useCallback(() => {
    const handleVisibilityChange = () => {
      if (!engineRef.current) return;

      if (document.hidden) {
        // Page is hidden, pause or reduce animations
        if (visibilityTimeoutRef.current) {
          clearTimeout(visibilityTimeoutRef.current);
        }
        
        // Pause after 5 seconds of being hidden
        visibilityTimeoutRef.current = window.setTimeout(() => {
          if (engineRef.current && document.hidden) {
            engineRef.current.pause();
          }
        }, 5000);
      } else {
        // Page is visible, resume animations
        if (visibilityTimeoutRef.current) {
          clearTimeout(visibilityTimeoutRef.current);
          visibilityTimeoutRef.current = null;
        }
        
        if (engineRef.current) {
          engineRef.current.resume();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Cleanup function
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (visibilityTimeoutRef.current) {
        clearTimeout(visibilityTimeoutRef.current);
      }
    };
  }, []);

  // Start performance monitoring
  const startPerformanceMonitoring = useCallback(() => {
    if (performanceIntervalRef.current) return;

    performanceIntervalRef.current = window.setInterval(() => {
      if (engineRef.current && onPerformanceUpdate) {
        const particleCount = engineRef.current.getParticleCount();
        // Mock FPS calculation (in real implementation, this would come from performance monitor)
        const fps = 60; // Placeholder
        onPerformanceUpdate(fps, particleCount);
      }
    }, 1000);
  }, [onPerformanceUpdate]);

  // Stop performance monitoring
  const stopPerformanceMonitoring = useCallback(() => {
    if (performanceIntervalRef.current) {
      clearInterval(performanceIntervalRef.current);
      performanceIntervalRef.current = null;
    }
  }, []);

  // Handle canvas resize
  const handleResize = useCallback(() => {
    if (!canvasRef.current || !containerRef.current || !engineRef.current) return;

    const container = containerRef.current;
    const rect = container.getBoundingClientRect();
    
    // Update canvas size
    const canvas = canvasRef.current;
    const dpr = window.devicePixelRatio || 1;
    
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    
    // Update engine bounds
    engineRef.current.updateConfig({
      bounds: {
        width: rect.width,
        height: rect.height
      }
    });
  }, []);

  // Handle mouse interaction
  const handleMouseMove = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!interactive || !engineRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    engineRef.current.setMousePosition(x, y);
  }, [interactive]);

  // Handle touch interaction
  const handleTouchMove = useCallback((event: React.TouchEvent<HTMLCanvasElement>) => {
    if (!interactive || !engineRef.current || !canvasRef.current) return;
    
    event.preventDefault();
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const touch = event.touches[0];
    
    if (touch) {
      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;
      engineRef.current.setMousePosition(x, y);
    }
  }, [interactive]);

  // Expose methods via ref
  useImperativeHandle(ref, () => ({
    start: () => {
      engineRef.current?.start();
    },
    stop: () => {
      engineRef.current?.stop();
    },
    getParticleCount: () => {
      return engineRef.current?.getParticleCount() || 0;
    },
    setMousePosition: (x: number, y: number) => {
      engineRef.current?.setMousePosition(x, y);
    },
    setWind: (x: number, y: number) => {
      engineRef.current?.setWind(x, y);
    },
    updateConfig: (config: Partial<ParticleSystemConfig>) => {
      engineRef.current?.updateConfig(config);
    },
    getPerformanceMetrics: () => {
      const particleCount = engineRef.current?.getParticleCount() || 0;
      return { fps: 60, particleCount }; // Placeholder
    }
  }), []);

  // Initialize on mount
  useEffect(() => {
    initializeEngine();
    
    // Setup resize observer
    let resizeObserver: ResizeObserver | null = null;
    let visibilityCleanup: (() => void) | null = null;
    
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleResize);
      if (containerRef.current) {
        resizeObserver.observe(containerRef.current);
      }
    }

    // Setup visibility optimization if needed
    if (mobileOptimizations.batteryConscious) {
      visibilityCleanup = setupVisibilityOptimization();
    }

    return () => {
      resizeObserver?.disconnect();
      visibilityCleanup?.();
      
      // Cleanup touch handler
      if (touchHandlerRef.current) {
        touchHandlerRef.current.destroy();
        touchHandlerRef.current = null;
      }
      
      // Cleanup visibility timeout
      if (visibilityTimeoutRef.current) {
        clearTimeout(visibilityTimeoutRef.current);
        visibilityTimeoutRef.current = null;
      }
      
      // Cleanup CSS particles
      cssAnimationFallbacks.cleanupCSSParticles(cssParticlesRef.current);
      cssParticlesRef.current = [];
    };
  }, [initializeEngine, handleResize]);

  // Handle configuration changes
  useEffect(() => {
    if (engineRef.current && isInitializedRef.current) {
      const config = createConfig();
      engineRef.current.updateConfig(config);
    }
  }, [createConfig]);

  // Listen for quality changes
  useEffect(() => {
    const unsubscribe = adaptiveQualityManager.onQualityChange(() => {
      if (engineRef.current && isInitializedRef.current) {
        const config = createConfig();
        engineRef.current.updateConfig(config);
      }
    });

    return unsubscribe;
  }, [createConfig]);

  // Auto-start animation
  useEffect(() => {
    if (engineRef.current && isInitializedRef.current) {
      engineRef.current.start();
    }

    return () => {
      engineRef.current?.stop();
    };
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopPerformanceMonitoring();
      
      // Cleanup hardware optimizations
      if (canvasRef.current && hardwareOptimizationRef.current) {
        cleanupOptimizations(canvasRef.current);
      }
      
      // Unregister cleanup task
      if (cleanupTaskIdRef.current) {
        memoryManager.unregisterCleanupTask(cleanupTaskIdRef.current);
      }
      
      engineRef.current?.destroy();
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [stopPerformanceMonitoring]);

  // Container styles
  const containerStyles: React.CSSProperties = {
    position: 'relative',
    width: width ? `${width}px` : '100%',
    height: height ? `${height}px` : '100%',
    overflow: 'hidden',
    ...style
  };

  // Canvas styles with mobile optimizations
  const canvasStyles: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    pointerEvents: interactive ? 'auto' : 'none',
    zIndex: 0,
    // Hardware acceleration for mobile
    ...(deviceCapabilities.isMobile && {
      transform: 'translate3d(0, 0, 0)',
      willChange: 'transform',
      backfaceVisibility: 'hidden',
      WebkitBackfaceVisibility: 'hidden'
    })
  };

  // Touch event options for mobile
  const touchEventOptions = deviceCapabilities.supportedFeatures.includes('passive-events') 
    ? { passive: false } 
    : false;

  // Reduced motion fallback
  if (!shouldEnableParticles) {
    return (
      <div 
        ref={containerRef}
        className={`particle-system-reduced ${className}`}
        style={containerStyles}
        {...getAriaAttributes('particles')}
      >
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            backgroundColor: 'var(--animation-primary, #3b82f6)',
            opacity: 0.3
          }}
        />
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className={`particle-system ${className}`}
      style={containerStyles}
      {...getAriaAttributes('particles')}
    >
      <canvas
        ref={canvasRef}
        style={canvasStyles}
        onMouseMove={!deviceCapabilities.isMobile ? handleMouseMove : undefined}
        onTouchMove={deviceCapabilities.isMobile && interactive ? handleTouchMove : undefined}
        onTouchStart={deviceCapabilities.isMobile && interactive ? (e) => e.preventDefault() : undefined}
        aria-hidden="true"
        // Mobile-specific attributes
        {...(deviceCapabilities.isMobile && {
          'data-mobile-optimized': 'true',
          'data-touch-action': interactive ? 'manipulation' : 'none'
        })}
      />
      
      {/* Mobile performance indicator */}
      {deviceCapabilities.isMobile && enablePerformanceMonitoring && (
        <div
          style={{
            position: 'absolute',
            top: '8px',
            right: '8px',
            fontSize: '10px',
            color: 'rgba(255, 255, 255, 0.6)',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            padding: '2px 6px',
            borderRadius: '4px',
            pointerEvents: 'none',
            zIndex: 1
          }}
        >
          {batterySettings.isLowPowerMode ? '🔋 Low Power' : `📱 ${deviceCapabilities.performanceLevel}`}
          {useCSSFallbackRef.current && ' (CSS)'}
        </div>
      )}
    </div>
  );
});

ParticleSystem.displayName = 'ParticleSystem';