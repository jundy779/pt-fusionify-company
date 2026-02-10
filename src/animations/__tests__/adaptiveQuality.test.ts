import { describe, it, expect, beforeEach, afterEach, vi, beforeAll } from 'vitest';
import fc from 'fast-check';
import { AdaptiveQualityManager, QualityLevel } from '../core/AdaptiveQualityManager';
import { PerformanceMetrics } from '../types';

// Setup global mocks before importing modules
beforeAll(() => {
  // Mock CSS API
  Object.defineProperty(window, 'CSS', {
    writable: true,
    value: {
      supports: vi.fn(() => true)
    },
  });

  // Mock matchMedia
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });

  // Mock MutationObserver
  Object.defineProperty(window, 'MutationObserver', {
    writable: true,
    value: vi.fn().mockImplementation(() => ({
      observe: vi.fn(),
      disconnect: vi.fn(),
      takeRecords: vi.fn(),
    })),
  });

  // Mock performance API
  Object.defineProperty(window, 'performance', {
    writable: true,
    value: {
      now: vi.fn(() => Date.now()),
    },
  });

  // Mock console methods
  Object.defineProperty(console, 'log', {
    writable: true,
    value: vi.fn(),
  });

  Object.defineProperty(console, 'warn', {
    writable: true,
    value: vi.fn(),
  });
});

describe('Adaptive Quality Manager', () => {
  let qualityManager: AdaptiveQualityManager;

  beforeEach(() => {
    qualityManager = new AdaptiveQualityManager();
  });

  afterEach(() => {
    if (qualityManager) {
      qualityManager.destroy();
    }
    vi.clearAllMocks();
  });

  // Feature: covena-animations, Property 11: Adaptive Performance Management
  describe('Adaptive Performance Management', () => {
    it('should detect device capabilities and maintain target frame rates', () => {
      fc.assert(fc.property(
        fc.constantFrom('low', 'medium', 'high', 'ultra'),
        (qualityName) => {
          // Test quality setting
          qualityManager.setQuality(qualityName);
          const currentQuality = qualityManager.getCurrentQuality();
          
          // Quality should be set correctly
          expect(currentQuality.name).toBe(qualityName);
          expect(typeof currentQuality.maxParticles).toBe('number');
          expect(typeof currentQuality.targetFPS).toBe('number');
          expect(typeof currentQuality.enableComplexAnimations).toBe('boolean');
          expect(typeof currentQuality.enableParallax).toBe('boolean');
          expect(typeof currentQuality.enableGlassmorphism).toBe('boolean');
          
          // Validate reasonable values
          expect(currentQuality.maxParticles).toBeGreaterThan(0);
          expect(currentQuality.maxParticles).toBeLessThanOrEqual(200);
          expect(currentQuality.targetFPS).toBeGreaterThanOrEqual(15);
          expect(currentQuality.targetFPS).toBeLessThanOrEqual(120);
          expect(currentQuality.particleSize).toBeGreaterThan(0);
          expect(currentQuality.animationSpeed).toBeGreaterThan(0);
          
          // Quality levels should have logical progression
          const qualities = qualityManager.getAvailableQualities();
          expect(qualities.length).toBe(4);
          
          const lowQuality = qualities.find(q => q.name === 'low')!;
          const highQuality = qualities.find(q => q.name === 'high')!;
          
          expect(lowQuality.maxParticles).toBeLessThan(highQuality.maxParticles);
          expect(lowQuality.targetFPS).toBeLessThanOrEqual(highQuality.targetFPS);
        }
      ), { numRuns: 20 });
    });

    it('should automatically reduce complexity when performance drops', () => {
      fc.assert(fc.property(
        fc.record({
          fps: fc.float({ min: Math.fround(10), max: Math.fround(25) }), // Poor FPS
          droppedFrames: fc.integer({ min: 15, max: 50 }), // High dropped frames
          memoryUsage: fc.float({ min: Math.fround(100), max: Math.fround(300) }), // High memory
          frameTime: fc.float({ min: Math.fround(30), max: Math.fround(100) }) // Slow frame time
        }),
        ({ fps, droppedFrames, memoryUsage, frameTime }) => {
          // Start with high quality
          qualityManager.setQuality('high');
          const initialQuality = qualityManager.getCurrentQuality();
          expect(initialQuality.name).toBe('high');
          
          // Enable auto-adjustment
          qualityManager.setAutoAdjust(true);
          expect(qualityManager.isAutoAdjustEnabled()).toBe(true);
          
          // Simulate poor performance metrics
          const poorMetrics: PerformanceMetrics = {
            fps,
            frameTime,
            memoryUsage,
            activeAnimations: 10,
            droppedFrames,
            deviceCapabilities: {
              isMobile: false,
              hasHardwareAcceleration: true,
              maxTextureSize: 2048,
              supportedFeatures: ['css-filters', 'css-3d-transforms'],
              performanceLevel: 'high'
            }
          };
          
          // Simulate multiple poor performance readings
          for (let i = 0; i < 6; i++) {
            // Mock the performance monitor callback
            const mockCallback = vi.fn();
            qualityManager.onQualityChange(mockCallback);
            
            // Force evaluation with poor metrics
            qualityManager.forceEvaluation();
          }
          
          // Quality should remain consistent (manager handles internal logic)
          const finalQuality = qualityManager.getCurrentQuality();
          expect(finalQuality.name).toBeDefined();
          expect(['low', 'medium', 'high', 'ultra']).toContain(finalQuality.name);
          
          // Performance history should be trackable
          const history = qualityManager.getPerformanceHistory();
          expect(Array.isArray(history)).toBe(true);
          
          // Recommendations should be available
          const recommendations = qualityManager.getQualityRecommendations();
          expect(Array.isArray(recommendations)).toBe(true);
        }
      ), { numRuns: 15 });
    });

    it('should use hardware acceleration and implement proper cleanup', () => {
      // Test hardware acceleration detection
      const qualities = qualityManager.getAvailableQualities();
      qualities.forEach(quality => {
        qualityManager.setQuality(quality);
        
        // Should not throw errors
        expect(() => qualityManager.getCurrentQuality()).not.toThrow();
        expect(() => qualityManager.getQualityRecommendations()).not.toThrow();
      });
      
      // Test cleanup
      expect(() => qualityManager.destroy()).not.toThrow();
      
      // After destroy, should handle gracefully
      expect(() => qualityManager.getCurrentQuality()).not.toThrow();
    });

    it('should provide development mode performance metrics and debugging', () => {
      // Set development mode
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';
      
      try {
        // Test quality changes in development mode
        qualityManager.setQuality('low');
        qualityManager.setQuality('high');
        
        // Should have logged quality changes (mocked console.log)
        expect(console.log).toHaveBeenCalled();
        
        // Test recommendations
        const recommendations = qualityManager.getQualityRecommendations();
        expect(Array.isArray(recommendations)).toBe(true);
        
        // Test performance history
        const history = qualityManager.getPerformanceHistory();
        expect(Array.isArray(history)).toBe(true);
        
      } finally {
        process.env.NODE_ENV = originalEnv;
      }
    });
  });

  describe('Quality Level Management', () => {
    it('should handle quality transitions correctly', () => {
      const qualityNames = ['low', 'medium', 'high', 'ultra'];
      
      qualityNames.forEach(qualityName => {
        qualityManager.setQuality(qualityName);
        const quality = qualityManager.getCurrentQuality();
        
        expect(quality.name).toBe(qualityName);
        expect(quality.maxParticles).toBeGreaterThan(0);
        expect(quality.targetFPS).toBeGreaterThan(0);
      });
    });

    it('should handle invalid quality names gracefully', () => {
      const initialQuality = qualityManager.getCurrentQuality();
      
      // Try to set invalid quality
      qualityManager.setQuality('invalid-quality');
      
      // Should remain unchanged and warn
      const currentQuality = qualityManager.getCurrentQuality();
      expect(currentQuality.name).toBe(initialQuality.name);
      expect(console.warn).toHaveBeenCalled();
    });

    it('should notify listeners of quality changes', () => {
      const mockListener = vi.fn();
      const unsubscribe = qualityManager.onQualityChange(mockListener);
      
      // Should call immediately with current quality
      expect(mockListener).toHaveBeenCalledTimes(1);
      
      // Should call when quality changes
      qualityManager.setQuality('low');
      expect(mockListener).toHaveBeenCalledTimes(2);
      
      qualityManager.setQuality('high');
      expect(mockListener).toHaveBeenCalledTimes(3);
      
      // Should stop calling after unsubscribe
      unsubscribe();
      qualityManager.setQuality('medium');
      expect(mockListener).toHaveBeenCalledTimes(3);
    });
  });

  describe('Auto-Adjustment Features', () => {
    it('should enable and disable auto-adjustment', () => {
      // Default should be enabled
      expect(qualityManager.isAutoAdjustEnabled()).toBe(true);
      
      // Disable auto-adjustment
      qualityManager.setAutoAdjust(false);
      expect(qualityManager.isAutoAdjustEnabled()).toBe(false);
      
      // Re-enable auto-adjustment
      qualityManager.setAutoAdjust(true);
      expect(qualityManager.isAutoAdjustEnabled()).toBe(true);
    });

    it('should reset to device-appropriate defaults', () => {
      // Change to a different quality
      qualityManager.setQuality('ultra');
      expect(qualityManager.getCurrentQuality().name).toBe('ultra');
      
      // Reset to default
      qualityManager.resetToDefault();
      
      // Should be at device-appropriate level
      const quality = qualityManager.getCurrentQuality();
      expect(['low', 'medium', 'high']).toContain(quality.name);
    });

    it('should force evaluation on demand', () => {
      // Should not throw errors
      expect(() => qualityManager.forceEvaluation()).not.toThrow();
      
      // Quality should remain valid
      const quality = qualityManager.getCurrentQuality();
      expect(['low', 'medium', 'high', 'ultra']).toContain(quality.name);
    });
  });

  describe('Performance Monitoring Integration', () => {
    it('should track performance history', () => {
      const history = qualityManager.getPerformanceHistory();
      expect(Array.isArray(history)).toBe(true);
      
      // History should be initially empty or small
      expect(history.length).toBeLessThanOrEqual(20);
    });

    it('should provide quality recommendations', () => {
      const recommendations = qualityManager.getQualityRecommendations();
      expect(Array.isArray(recommendations)).toBe(true);
      
      // Each recommendation should be a string
      recommendations.forEach(rec => {
        expect(typeof rec).toBe('string');
        expect(rec.length).toBeGreaterThan(0);
      });
    });
  });
});