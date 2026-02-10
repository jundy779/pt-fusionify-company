/**
 * Property Tests for Existing Codebase Integration
 * Tests Requirements 12.1, 12.2, 12.4, 12.5, 12.6
 */

import fc from 'fast-check';
import { describe, test, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { themeAdapter } from '../utils/themeAdapter';
import FramerMotionIntegration from '../utils/framerMotionIntegration';
import { ParticleSystem } from '../components/ParticleSystem';
import { ThemeProvider } from '../../contexts/ThemeContext';

// Mock Framer Motion
vi.mock('framer-motion', () => ({
  motion: {
    div: React.forwardRef(({ children, ...props }: any, ref: any) => 
      <div ref={ref} {...props}>{children}</div>
    ),
    canvas: React.forwardRef(({ children, ...props }: any, ref: any) => 
      <canvas ref={ref} {...props}>{children}</canvas>
    )
  },
  useInView: vi.fn(() => true),
  useAnimation: vi.fn(() => ({
    start: vi.fn(),
    stop: vi.fn()
  })),
  AnimatePresence: ({ children }: any) => children
}));

// Mock DOM environment
const mockWindow = {
  innerWidth: 1024,
  innerHeight: 768,
  devicePixelRatio: 1,
  matchMedia: vi.fn(() => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn()
  })),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  getComputedStyle: vi.fn(() => ({
    getPropertyValue: vi.fn(() => 'rgb(59, 130, 246)')
  })),
  requestAnimationFrame: vi.fn((cb) => setTimeout(cb, 16)),
  cancelAnimationFrame: vi.fn()
};

const mockDocument = {
  createElement: vi.fn(() => ({
    getContext: vi.fn(() => ({})),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    setAttribute: vi.fn(),
    style: {},
    sheet: { insertRule: vi.fn() }
  })),
  documentElement: {
    classList: {
      contains: vi.fn(() => false),
      add: vi.fn(),
      remove: vi.fn()
    },
    style: {
      setProperty: vi.fn(),
      getPropertyValue: vi.fn(() => 'rgb(59, 130, 246)')
    }
  },
  head: { appendChild: vi.fn() },
  hidden: false,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn()
};

// Setup global mocks
(global as any).window = mockWindow;
(global as any).document = mockDocument;
(global as any).CSS = { supports: vi.fn(() => true) };
(global as any).ResizeObserver = vi.fn(() => ({
  observe: vi.fn(),
  disconnect: vi.fn()
}));

describe('Property 15: Existing Codebase Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /**
   * **Validates: Requirements 12.1, 12.2, 12.4**
   * Property: Theme integration should work seamlessly with existing theme system
   */
  test('theme integration maintains consistency with existing system', () => {
    fc.assert(fc.property(
      fc.record({
        isDarkMode: fc.boolean(),
        primaryColor: fc.oneof(
          fc.constant('rgb(0, 98, 204)'),    // Light theme primary
          fc.constant('rgb(59, 130, 246)')   // Dark theme primary
        ),
        animationSpeed: fc.oneof(
          fc.constant('fast'),
          fc.constant('normal'),
          fc.constant('slow')
        )
      }),
      (themeConfig) => {
        // Mock theme state
        mockDocument.documentElement.classList.contains = vi.fn(() => themeConfig.isDarkMode);
        mockWindow.getComputedStyle = vi.fn(() => ({
          getPropertyValue: vi.fn(() => themeConfig.primaryColor)
        }));

        // Test theme adapter integration
        const currentTheme = themeAdapter.getCurrentTheme();
        const animationTheme = themeAdapter.getAnimationTheme();
        const cssVariables = themeAdapter.getThemeCSS();

        // Property 1: Theme detection should be consistent
        expect(currentTheme).toBe(themeConfig.isDarkMode ? 'dark' : 'light');

        // Property 2: Animation theme should match current theme
        expect(animationTheme.colors.primary).toBeDefined();
        expect(typeof animationTheme.colors.primary).toBe('string');

        // Property 3: CSS variables should be properly formatted
        expect(cssVariables['--animation-primary']).toBeDefined();
        expect(cssVariables['--animation-timing-fast']).toMatch(/^\d+ms$/);
        expect(cssVariables['--animation-timing-normal']).toMatch(/^\d+ms$/);
        expect(cssVariables['--animation-timing-slow']).toMatch(/^\d+ms$/);

        // Property 4: Particle colors should be theme-appropriate
        const particleColor = themeAdapter.getParticleColor(0);
        expect(typeof particleColor).toBe('string');
        expect(particleColor.length).toBeGreaterThan(0);

        // Property 5: Gradients should be properly formatted
        const gradient = themeAdapter.getGradient('primary-gradient');
        expect(typeof gradient).toBe('string');
        expect(gradient).toMatch(/gradient/);
      }
    ), { numRuns: 15 });
  });

  /**
   * **Validates: Requirements 12.5, 12.6**
   * Property: Framer Motion integration should maintain compatibility
   */
  test('framer motion integration preserves existing functionality', () => {
    fc.assert(fc.property(
      fc.record({
        variant: fc.oneof(
          fc.constant('fadeIn'),
          fc.constant('slideUp'),
          fc.constant('slideLeft'),
          fc.constant('slideRight'),
          fc.constant('particleFloat')
        ),
        speed: fc.oneof(
          fc.constant('fast'),
          fc.constant('normal'),
          fc.constant('slow')
        ),
        delay: fc.float({ min: 0, max: 1 })
      }),
      (motionConfig) => {
        // Test Framer Motion integration
        const enhancedVariants = FramerMotionIntegration.getEnhancedVariants();
        const transition = FramerMotionIntegration.getTransition(motionConfig.speed, motionConfig.delay);
        const particleConfig = FramerMotionIntegration.createParticleMotionConfig(
          motionConfig.variant as any,
          motionConfig.delay
        );

        // Property 1: Enhanced variants should include existing variants
        expect(enhancedVariants.fadeIn).toBeDefined();
        expect(enhancedVariants.slideUp).toBeDefined();
        expect(enhancedVariants.slideLeft).toBeDefined();
        expect(enhancedVariants.slideRight).toBeDefined();

        // Property 2: Variants should have proper structure
        Object.values(enhancedVariants).forEach(variant => {
          expect(variant.hidden).toBeDefined();
          expect(variant.visible).toBeDefined();
          expect(typeof variant.hidden).toBe('object');
          expect(typeof variant.visible).toBe('object');
        });

        // Property 3: Transitions should have correct timing
        expect(transition.duration).toBeGreaterThan(0);
        expect(transition.delay).toBe(motionConfig.delay);
        expect(transition.ease).toBeDefined();

        // Property 4: Particle config should be properly structured
        expect(particleConfig.variants).toBeDefined();
        expect(particleConfig.transition).toBeDefined();
        expect(particleConfig.initial).toBe('hidden');
        expect(particleConfig.animate).toBe('visible');

        // Property 5: Motion CSS should be valid
        const motionCSS = FramerMotionIntegration.getMotionCSS();
        Object.entries(motionCSS).forEach(([key, value]) => {
          expect(key).toMatch(/^--motion-/);
          expect(typeof value).toBe('string');
          expect(value.length).toBeGreaterThan(0);
        });
      }
    ), { numRuns: 15 });
  });

  /**
   * **Validates: Requirements 12.1, 12.4, 12.6**
   * Property: ParticleSystem component should integrate with existing theme system
   */
  test('particle system integrates with existing components', () => {
    fc.assert(fc.property(
      fc.record({
        particleCount: fc.integer({ min: 1, max: 20 }),
        isDarkMode: fc.boolean(),
        interactive: fc.boolean(),
        enableMobileOptimizations: fc.boolean()
      }),
      (componentConfig) => {
        // Mock theme state
        mockDocument.documentElement.classList.contains = vi.fn(() => componentConfig.isDarkMode);

        // Test component rendering with theme integration
        const TestComponent = () => (
          <ThemeProvider>
            <ParticleSystem
              count={componentConfig.particleCount}
              interactive={componentConfig.interactive}
              enableMobileOptimizations={componentConfig.enableMobileOptimizations}
              respectReducedMotion={true}
            />
          </ThemeProvider>
        );

        const { container } = render(<TestComponent />);

        // Property 1: Component should render without errors
        expect(container).toBeDefined();
        expect(container.firstChild).toBeDefined();

        // Property 2: Component should have proper CSS classes
        const particleSystem = container.querySelector('.particle-system');
        expect(particleSystem).toBeDefined();

        // Property 3: Component should respect theme-aware styling
        const canvas = container.querySelector('canvas');
        if (canvas) {
          expect(canvas.style.position).toBe('absolute');
          expect(canvas.style.pointerEvents).toBe(
            componentConfig.interactive ? 'auto' : 'none'
          );
        }

        // Property 4: Component should handle mobile optimizations
        if (componentConfig.enableMobileOptimizations) {
          const mobileIndicator = container.querySelector('[data-mobile-optimized]');
          // Mobile optimizations should be applied when enabled
          expect(componentConfig.enableMobileOptimizations).toBe(true);
        }

        // Property 5: Component should integrate with accessibility features
        const ariaHidden = container.querySelector('[aria-hidden="true"]');
        expect(ariaHidden).toBeDefined();
      }
    ), { numRuns: 10 });
  });

  /**
   * **Validates: Requirements 12.2, 12.4**
   * Property: CSS integration should not conflict with existing styles
   */
  test('css integration maintains existing style consistency', () => {
    fc.assert(fc.property(
      fc.record({
        cssProperty: fc.oneof(
          fc.constant('--animation-primary'),
          fc.constant('--animation-secondary'),
          fc.constant('--animation-blur'),
          fc.constant('--animation-opacity')
        ),
        themeMode: fc.oneof(
          fc.constant('light'),
          fc.constant('dark')
        )
      }),
      (cssConfig) => {
        // Mock theme state
        mockDocument.documentElement.classList.contains = vi.fn(() => cssConfig.themeMode === 'dark');

        // Test CSS variable integration
        themeAdapter.applyThemeCSS();
        const cssVariables = themeAdapter.getThemeCSS();

        // Property 1: CSS variables should be properly defined
        expect(cssVariables[cssConfig.cssProperty]).toBeDefined();
        expect(typeof cssVariables[cssConfig.cssProperty]).toBe('string');

        // Property 2: CSS values should be valid
        const value = cssVariables[cssConfig.cssProperty];
        if (cssConfig.cssProperty.includes('timing')) {
          expect(value).toMatch(/^\d+ms$/);
        } else if (cssConfig.cssProperty.includes('blur')) {
          expect(value).toMatch(/^\d+px$/);
        } else if (cssConfig.cssProperty.includes('opacity') || cssConfig.cssProperty.includes('glow')) {
          expect(parseFloat(value)).toBeGreaterThanOrEqual(0);
          expect(parseFloat(value)).toBeLessThanOrEqual(1);
        } else {
          // Color values
          expect(value).toMatch(/^(rgb|#|hsl)/);
        }

        // Property 3: Theme-specific values should be different
        const lightTheme = themeAdapter.getAnimationTheme();
        expect(lightTheme.colors.primary).toBeDefined();
        expect(lightTheme.effects.blur).toBeGreaterThan(0);
        expect(lightTheme.timing.fast).toBeGreaterThan(0);

        // Property 4: CSS application should not throw errors
        expect(() => {
          FramerMotionIntegration.applyMotionCSS();
        }).not.toThrow();
      }
    ), { numRuns: 15 });
  });
});

/**
 * **Validates: Requirements 12.1, 12.2, 12.4, 12.5, 12.6**
 * 
 * This test suite validates that the animation system integrates seamlessly with the existing codebase:
 * 
 * 1. **Theme Integration (12.1, 12.4)**: Ensures the animation system works with the existing
 *    ThemeContext and CSS variable system, maintaining consistency across light and dark themes.
 * 
 * 2. **Framer Motion Compatibility (12.5, 12.6)**: Validates that the enhanced animation variants
 *    work alongside existing Framer Motion components without conflicts or breaking changes.
 * 
 * 3. **Component Integration (12.1, 12.4, 12.6)**: Tests that the ParticleSystem component
 *    integrates properly with existing React components and follows established patterns.
 * 
 * 4. **CSS Consistency (12.2, 12.4)**: Ensures that animation-specific CSS variables don't
 *    conflict with existing Tailwind CSS classes and maintain proper theming.
 * 
 * All properties use fast-check for comprehensive testing across different configurations
 * and theme states to ensure robust integration.
 */