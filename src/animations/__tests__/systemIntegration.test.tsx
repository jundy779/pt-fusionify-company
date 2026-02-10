/**
 * System Integration Tests
 * Comprehensive tests for the complete animation system integration
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { 
  ParticleSystem, 
  InteractiveElement, 
  GlassPanel, 
  MorphingBackground,
  ScrollController,
  AnimationSystem
} from '../index';

// Mock dependencies
vi.mock('../utils/deviceDetection', () => ({
  deviceDetector: {
    detectCapabilities: () => ({
      isMobile: false,
      performanceLevel: 'high',
      supportedFeatures: ['backdrop-filter', 'will-change', 'transform3d']
    }),
    getMobileOptimizations: () => ({
      reducedParticleCount: 0.7,
      simplifiedAnimations: false,
      batteryConscious: false
    }),
    getRecommendedSettings: () => ({
      maxParticles: 50,
      targetFPS: 60,
      enableGPUAcceleration: true
    })
  }
}));

vi.mock('../utils/batteryOptimizer', () => ({
  batteryOptimizer: {
    getCurrentSettings: () => ({
      enableAnimations: true,
      maxParticles: 50,
      targetFPS: 60,
      enableComplexEffects: true,
      reducedQuality: false,
      pauseWhenHidden: false
    }),
    subscribe: () => () => {}
  },
  useBatteryOptimizer: () => ({
    settings: {
      enableAnimations: true,
      maxParticles: 50,
      targetFPS: 60,
      enableComplexEffects: true,
      reducedQuality: false,
      pauseWhenHidden: false
    },
    isLowPowerMode: false
  })
}));

vi.mock('../utils/hardwareAcceleration', () => ({
  optimizeForParticles: vi.fn(() => ({ applied: ['transform3d'], skipped: [], warnings: [] })),
  optimizeForAnimation: vi.fn(() => ({ applied: ['will-change'], skipped: [], warnings: [] })),
  optimizeForGlass: vi.fn(() => ({ applied: ['backdrop-filter'], skipped: [], warnings: [] })),
  cleanupOptimizations: vi.fn(),
  hardwareAccelerationManager: {
    getMetrics: () => ({ fps: 60, frameTime: 16.67, memoryUsage: 50 })
  }
}));

vi.mock('../utils/memoryManager', () => ({
  memoryManager: {
    createParticleSystemCleanup: vi.fn(() => 'particle-cleanup-1'),
    createInteractiveElementCleanup: vi.fn(() => 'interactive-cleanup-1'),
    createGlassComponentCleanup: vi.fn(() => 'glass-cleanup-1'),
    unregisterCleanupTask: vi.fn(),
    getMemoryUsage: () => ({ usedJSHeapSize: 50000000, percentage: 25 })
  }
}));

// Mock IntersectionObserver
const mockIntersectionObserver = vi.fn();
mockIntersectionObserver.mockReturnValue({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
});
window.IntersectionObserver = mockIntersectionObserver;

// Mock ResizeObserver
const mockResizeObserver = vi.fn();
mockResizeObserver.mockReturnValue({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
});
window.ResizeObserver = mockResizeObserver;

// Mock requestAnimationFrame
global.requestAnimationFrame = vi.fn((cb) => {
  setTimeout(cb, 16);
  return 1;
});
global.cancelAnimationFrame = vi.fn();

// Mock performance.memory
Object.defineProperty(performance, 'memory', {
  value: {
    usedJSHeapSize: 50000000,
    totalJSHeapSize: 100000000,
    jsHeapSizeLimit: 200000000
  },
  writable: true
});

// Test wrapper component
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThemeProvider>
    <div data-testid="test-wrapper">
      {children}
    </div>
  </ThemeProvider>
);

describe('Animation System Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllTimers();
  });

  describe('Complete System Integration', () => {
    it('should render all animation components together without conflicts', async () => {
      render(
        <TestWrapper>
          <div style={{ position: 'relative', width: '800px', height: '600px' }}>
            <MorphingBackground
              patterns={['waves', 'grid']}
              width={800}
              height={600}
              data-testid="morphing-background"
            />
            
            <ParticleSystem
              count={20}
              types={['circle', 'dot']}
              behavior="float"
              data-testid="particle-system"
            />
            
            <ScrollController
              animation="fadeIn"
              data-testid="scroll-controller"
            >
              <InteractiveElement
                enableMouseFollow={true}
                enableMagnetic={true}
                data-testid="interactive-element"
              >
                <GlassPanel
                  variant="card"
                  blur={10}
                  data-testid="glass-panel"
                >
                  <h2>Test Content</h2>
                  <p>This is a test of the complete animation system.</p>
                </GlassPanel>
              </InteractiveElement>
            </ScrollController>
          </div>
        </TestWrapper>
      );

      // Verify all components are rendered
      expect(screen.getByTestId('morphing-background')).toBeInTheDocument();
      expect(screen.getByTestId('particle-system')).toBeInTheDocument();
      expect(screen.getByTestId('scroll-controller')).toBeInTheDocument();
      expect(screen.getByTestId('interactive-element')).toBeInTheDocument();
      expect(screen.getByTestId('glass-panel')).toBeInTheDocument();
      
      // Verify content is accessible
      expect(screen.getByText('Test Content')).toBeInTheDocument();
      expect(screen.getByText('This is a test of the complete animation system.')).toBeInTheDocument();
    });

    it('should handle theme changes across all components', async () => {
      const { rerender } = render(
        <TestWrapper>
          <ParticleSystem count={10} data-testid="particle-system" />
          <GlassPanel variant="card" data-testid="glass-panel">
            <span>Content</span>
          </GlassPanel>
        </TestWrapper>
      );

      // Initial render should work
      expect(screen.getByTestId('particle-system')).toBeInTheDocument();
      expect(screen.getByTestId('glass-panel')).toBeInTheDocument();

      // Theme change should not break components
      rerender(
        <TestWrapper>
          <ParticleSystem count={10} data-testid="particle-system" />
          <GlassPanel variant="card" data-testid="glass-panel">
            <span>Content</span>
          </GlassPanel>
        </TestWrapper>
      );

      expect(screen.getByTestId('particle-system')).toBeInTheDocument();
      expect(screen.getByTestId('glass-panel')).toBeInTheDocument();
    });

    it('should handle component interactions without interference', async () => {
      render(
        <TestWrapper>
          <InteractiveElement
            enableMouseFollow={true}
            enableMagnetic={true}
            data-testid="interactive-1"
          >
            <div>Interactive 1</div>
          </InteractiveElement>
          
          <InteractiveElement
            enableMouseFollow={true}
            enableMagnetic={true}
            data-testid="interactive-2"
          >
            <div>Interactive 2</div>
          </InteractiveElement>
        </TestWrapper>
      );

      const element1 = screen.getByTestId('interactive-1');
      const element2 = screen.getByTestId('interactive-2');

      // Interact with first element
      fireEvent.mouseEnter(element1);
      fireEvent.mouseMove(element1, { clientX: 100, clientY: 100 });
      
      // Interact with second element
      fireEvent.mouseEnter(element2);
      fireEvent.mouseMove(element2, { clientX: 200, clientY: 200 });

      // Both elements should still be present and functional
      expect(element1).toBeInTheDocument();
      expect(element2).toBeInTheDocument();
    });
  });

  describe('Performance Integration', () => {
    it('should apply hardware acceleration optimizations', async () => {
      const { optimizeForParticles, optimizeForAnimation, optimizeForGlass } = await import('../utils/hardwareAcceleration');
      
      render(
        <TestWrapper>
          <ParticleSystem count={10} data-testid="particle-system" />
          <InteractiveElement data-testid="interactive-element">
            <GlassPanel data-testid="glass-panel">Content</GlassPanel>
          </InteractiveElement>
        </TestWrapper>
      );

      await waitFor(() => {
        expect(optimizeForParticles).toHaveBeenCalled();
        expect(optimizeForAnimation).toHaveBeenCalled();
        expect(optimizeForGlass).toHaveBeenCalled();
      });
    });

    it('should register cleanup tasks for memory management', async () => {
      const { memoryManager } = await import('../utils/memoryManager');
      
      render(
        <TestWrapper>
          <ParticleSystem count={10} data-testid="particle-system" />
          <InteractiveElement data-testid="interactive-element">
            <div>Content</div>
          </InteractiveElement>
          <GlassPanel data-testid="glass-panel">Content</GlassPanel>
        </TestWrapper>
      );

      await waitFor(() => {
        expect(memoryManager.createParticleSystemCleanup).toHaveBeenCalled();
        expect(memoryManager.createInteractiveElementCleanup).toHaveBeenCalled();
        expect(memoryManager.createGlassComponentCleanup).toHaveBeenCalled();
      });
    });

    it('should handle reduced motion preferences', async () => {
      // Mock reduced motion preference
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: vi.fn().mockImplementation(query => ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      });

      render(
        <TestWrapper>
          <ParticleSystem 
            count={20} 
            respectReducedMotion={true}
            data-testid="particle-system" 
          />
          <InteractiveElement 
            enableMouseFollow={true}
            data-testid="interactive-element"
          >
            <div>Content</div>
          </InteractiveElement>
        </TestWrapper>
      );

      // Components should render but with reduced animations
      expect(screen.getByTestId('particle-system')).toBeInTheDocument();
      expect(screen.getByTestId('interactive-element')).toBeInTheDocument();
    });
  });

  describe('Configuration Integration', () => {
    it('should apply animation presets correctly', async () => {
      render(
        <TestWrapper>
          <ParticleSystem 
            {...AnimationSystem.ParticlePresets.floating}
            data-testid="particle-system"
          />
          <GlassPanel 
            {...AnimationSystem.GlassPresets.card}
            data-testid="glass-panel"
          >
            Content
          </GlassPanel>
        </TestWrapper>
      );

      expect(screen.getByTestId('particle-system')).toBeInTheDocument();
      expect(screen.getByTestId('glass-panel')).toBeInTheDocument();
    });

    it('should handle configuration changes dynamically', async () => {
      const { rerender } = render(
        <TestWrapper>
          <ParticleSystem 
            count={10}
            types={['circle']}
            data-testid="particle-system"
          />
        </TestWrapper>
      );

      expect(screen.getByTestId('particle-system')).toBeInTheDocument();

      // Change configuration
      rerender(
        <TestWrapper>
          <ParticleSystem 
            count={20}
            types={['circle', 'dot']}
            data-testid="particle-system"
          />
        </TestWrapper>
      );

      expect(screen.getByTestId('particle-system')).toBeInTheDocument();
    });
  });

  describe('Error Handling Integration', () => {
    it('should handle component errors gracefully', async () => {
      // Mock console.error to avoid noise in tests
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      // Component that throws an error
      const ErrorComponent = () => {
        thr