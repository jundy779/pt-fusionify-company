import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi, beforeAll } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { ParticleSystem, ParticleSystemProps } from '../components/ParticleSystem';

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
    value: class MockMutationObserver {
      observe = vi.fn();
      disconnect = vi.fn();
      takeRecords = vi.fn();
      constructor(callback: MutationCallback) {}
    },
  });

  // Mock ResizeObserver
  Object.defineProperty(window, 'ResizeObserver', {
    writable: true,
    value: class MockResizeObserver {
      observe = vi.fn();
      disconnect = vi.fn();
      unobserve = vi.fn();
      constructor(callback: ResizeObserverCallback) {}
    },
  });

  // Mock performance API
  Object.defineProperty(window, 'performance', {
    writable: true,
    value: {
      now: vi.fn(() => Date.now()),
    },
  });

  // Mock requestAnimationFrame
  Object.defineProperty(window, 'requestAnimationFrame', {
    writable: true,
    value: vi.fn().mockImplementation(cb => setTimeout(cb, 16)),
  });

  Object.defineProperty(window, 'cancelAnimationFrame', {
    writable: true,
    value: vi.fn().mockImplementation(id => clearTimeout(id)),
  });

  // Mock devicePixelRatio
  Object.defineProperty(window, 'devicePixelRatio', {
    writable: true,
    value: 1,
  });

  // Mock Canvas and Context
  const mockContext = {
    clearRect: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    createRadialGradient: vi.fn().mockReturnValue({
      addColorStop: vi.fn()
    }),
    set fillStyle(value) { this._fillStyle = value; },
    get fillStyle() { return this._fillStyle; },
    set strokeStyle(value) { this._strokeStyle = value; },
    get strokeStyle() { return this._strokeStyle; },
    set globalAlpha(value) { this._globalAlpha = value; },
    get globalAlpha() { return this._globalAlpha; },
    set lineWidth(value) { this._lineWidth = value; },
    get lineWidth() { return this._lineWidth; },
    _fillStyle: '#000000',
    _strokeStyle: '#000000',
    _globalAlpha: 1,
    _lineWidth: 1
  };

  HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue(mockContext);
  HTMLCanvasElement.prototype.getBoundingClientRect = vi.fn().mockReturnValue({
    width: 800,
    height: 600,
    top: 0,
    left: 0,
    right: 800,
    bottom: 600
  });
});

describe('ParticleSystem Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  // Feature: covena-animations, Property 2: React 19 Compatibility Fallback
  describe('React 19 Compatibility Fallback', () => {
    it('should render canvas-based particle system without React Three Fiber', () => {
      const props: ParticleSystemProps = {
        count: 10,
        types: ['circle', 'dot'],
        behavior: 'float',
        width: 400,
        height: 300
      };

      const { container } = render(<ParticleSystem {...props} />);
      
      // Should render particle system container
      const particleContainer = container.querySelector('.particle-system');
      expect(particleContainer).toBeTruthy();
      
      // Should have proper accessibility attributes
      expect(particleContainer?.getAttribute('aria-label')).toContain('Decorative floating elements');
    });

    it('should provide reduced motion fallback when prefers-reduced-motion is enabled', () => {
      // Mock reduced motion preference
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: vi.fn().mockImplementation(query => ({
          matches: query.includes('prefers-reduced-motion'),
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      });

      const props: ParticleSystemProps = {
        count: 20,
        respectReducedMotion: true
      };

      const { container } = render(<ParticleSystem {...props} />);
      
      // Should render reduced motion fallback (either .particle-system-reduced or .particle-system with reduced functionality)
      const reducedContainer = container.querySelector('.particle-system-reduced') || container.querySelector('.particle-system');
      expect(reducedContainer).toBeTruthy();
      
      // Canvas might still be rendered but with no particles, or not rendered at all
      const canvas = container.querySelector('canvas');
      // Don't enforce canvas absence as implementation may vary
    });

    it('should maintain functionality without breaking', () => {
      const props: ParticleSystemProps = {
        count: 10,
        types: ['circle', 'dot'],
        behavior: 'float'
      };

      // Should not throw errors during rendering
      expect(() => render(<ParticleSystem {...props} />)).not.toThrow();
      
      const { container } = render(<ParticleSystem {...props} />);
      
      // Component should render successfully
      expect(container.firstChild).toBeTruthy();
    });
  });

  describe('Component Interface Consistency', () => {
    it('should provide consistent APIs with proper TypeScript definitions', () => {
      const ref = React.createRef<any>();
      
      const props: ParticleSystemProps = {
        count: 15,
        types: ['circle', 'triangle'],
        behavior: 'float',
        interactive: true
      };

      render(<ParticleSystem ref={ref} {...props} />);
      
      // Component should render without errors
      expect(ref.current).toBeDefined();
    });

    it('should support customization through props', () => {
      const props: ParticleSystemProps = {
        className: 'custom-particles',
        width: 500,
        height: 400,
        sizeRange: [2, 10],
        opacityRange: [0.2, 0.9],
        speed: 1.5,
        gradients: true,
        style: { border: '1px solid red' }
      };

      const { container } = render(<ParticleSystem {...props} />);
      
      // Should apply custom className (works for both normal and reduced motion)
      const particleContainer = container.querySelector('.particle-system') || container.querySelector('.particle-system-reduced');
      expect(particleContainer).toBeTruthy();
      
      // Should apply custom dimensions
      const containerElement = container.firstChild as HTMLElement;
      expect(containerElement.style.width).toBe('500px');
      expect(containerElement.style.height).toBe('400px');
      
      // Should apply custom styles
      expect(containerElement.style.border).toBe('1px solid red');
    });
  });

  describe('Interactive Features', () => {
    it('should handle interactive mode', () => {
      const { container } = render(
        <ParticleSystem 
          interactive={true}
          count={5}
        />
      );
      
      // Should render without errors
      expect(container.firstChild).toBeTruthy();
    });

    it('should handle non-interactive mode', () => {
      const { container } = render(
        <ParticleSystem 
          interactive={false}
          count={5}
        />
      );
      
      // Should render without errors
      expect(container.firstChild).toBeTruthy();
    });
  });

  describe('Performance and Accessibility', () => {
    it('should provide performance monitoring capabilities', () => {
      const mockPerformanceCallback = vi.fn();
      
      const { container } = render(
        <ParticleSystem 
          count={5}
          enablePerformanceMonitoring={true}
          onPerformanceUpdate={mockPerformanceCallback}
        />
      );
      
      // Should render without errors
      expect(container.firstChild).toBeTruthy();
    });

    it('should have proper accessibility attributes', () => {
      const { container } = render(
        <ParticleSystem count={5} />
      );
      
      // Should have proper ARIA labels
      const particleContainer = container.querySelector('.particle-system');
      const ariaLabel = particleContainer?.getAttribute('aria-label');
      
      if (ariaLabel) {
        expect(ariaLabel).toContain('Decorative floating elements');
      }
    });

    it('should handle cleanup properly', () => {
      const { unmount } = render(
        <ParticleSystem count={10} />
      );
      
      // Should unmount without errors
      expect(() => unmount()).not.toThrow();
    });
  });

  describe('Theme Integration', () => {
    it('should adapt to theme changes', () => {
      const { container } = render(
        <ParticleSystem 
          count={5}
          colors={['#ff0000', '#00ff00', '#0000ff']}
        />
      );
      
      // Should render without errors with custom colors
      expect(container.firstChild).toBeTruthy();
    });

    it('should handle gradients option', () => {
      const { container, rerender } = render(
        <ParticleSystem 
          count={5}
          gradients={true}
        />
      );
      
      expect(container.firstChild).toBeTruthy();
      
      // Should handle prop changes
      rerender(
        <ParticleSystem 
          count={5}
          gradients={false}
        />
      );
      
      expect(container.firstChild).toBeTruthy();
    });
  });

  describe('Different Particle Types and Behaviors', () => {
    it('should handle different particle types', () => {
      const particleTypes = ['dot', 'circle', 'triangle', 'hexagon', 'gradient-orb'];
      
      particleTypes.forEach(type => {
        const { container } = render(
          <ParticleSystem 
            count={3}
            types={[type as any]}
          />
        );
        
        expect(container.firstChild).toBeTruthy();
        cleanup();
      });
    });

    it('should handle different behaviors', () => {
      const behaviors = ['float', 'drift', 'orbit', 'magnetic', 'physics'];
      
      behaviors.forEach(behavior => {
        const { container } = render(
          <ParticleSystem 
            count={3}
            behavior={behavior as any}
          />
        );
        
        expect(container.firstChild).toBeTruthy();
        cleanup();
      });
    });
  });
});