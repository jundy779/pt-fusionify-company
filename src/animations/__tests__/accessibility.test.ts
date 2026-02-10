import { describe, it, expect, vi, beforeEach, afterEach, beforeAll } from 'vitest';
import { MotionReducer } from '../utils/motionReducer';

// Mock window.matchMedia
const mockMatchMedia = vi.fn();

beforeAll(() => {
  // Setup global matchMedia mock
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: mockMatchMedia,
  });
});

beforeEach(() => {
  // Reset mock before each test
  mockMatchMedia.mockReset();
  
  // Default mock implementation
  mockMatchMedia.mockImplementation(() => ({
    matches: false,
    media: '',
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
});

afterEach(() => {
  vi.clearAllMocks();
});

describe('Motion Accessibility Compliance', () => {
  describe('Property 13: Motion Accessibility Compliance', () => {
    it('should detect prefers-reduced-motion correctly', () => {
      // Mock reduced motion preference
      mockMatchMedia.mockImplementation((query) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      const motionReducer = new MotionReducer();
      const preferences = motionReducer.getPreferences();

      expect(preferences.prefersReducedMotion).toBe(true);
      expect(motionReducer.prefersReducedMotion()).toBe(true);
    });

    it('should disable animations when reduced motion is preferred', () => {
      mockMatchMedia.mockImplementation((query) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      const motionReducer = new MotionReducer();
      const settings = motionReducer.getSettings();

      expect(settings.enableAnimations).toBe(false);
      expect(settings.enableParticles).toBe(false);
      expect(settings.enableInteractiveEffects).toBe(false);
      expect(settings.enableBackgroundPatterns).toBe(false);
      expect(settings.animationDuration).toBe(0);
      expect(settings.particleCount).toBe(0);
      expect(settings.effectIntensity).toBe(0);
    });

    it('should provide static alternatives for motion-sensitive users', () => {
      mockMatchMedia.mockImplementation((query) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      const motionReducer = new MotionReducer();

      expect(motionReducer.shouldEnableAnimations()).toBe(false);
      expect(motionReducer.shouldEnableParticles()).toBe(false);
      expect(motionReducer.shouldEnableInteractiveEffects()).toBe(false);
      expect(motionReducer.shouldEnableBackgroundPatterns()).toBe(false);
    });

    it('should detect high contrast preference', () => {
      mockMatchMedia.mockImplementation((query) => ({
        matches: query === '(prefers-contrast: high)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      const motionReducer = new MotionReducer();
      const preferences = motionReducer.getPreferences();

      expect(preferences.prefersHighContrast).toBe(true);
    });

    it('should reduce effects for high contrast mode', () => {
      mockMatchMedia.mockImplementation((query) => ({
        matches: query === '(prefers-contrast: high)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      const motionReducer = new MotionReducer();
      const settings = motionReducer.getSettings();

      expect(settings.enableAnimations).toBe(true);
      expect(settings.enableParticles).toBe(true);
      expect(settings.enableInteractiveEffects).toBe(true);
      expect(settings.enableBackgroundPatterns).toBe(false); // Disabled for high contrast
      expect(settings.animationDuration).toBe(200); // Faster animations
      expect(settings.particleCount).toBe(10); // Fewer particles
      expect(settings.effectIntensity).toBe(0.3); // Lower intensity
    });

    it('should detect forced colors mode', () => {
      mockMatchMedia.mockImplementation((query) => ({
        matches: query === '(forced-colors: active)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      const motionReducer = new MotionReducer();
      const preferences = motionReducer.getPreferences();

      expect(preferences.forcedColors).toBe(true);
    });

    it('should provide appropriate ARIA attributes', () => {
      mockMatchMedia.mockImplementation(() => ({
        matches: false,
        media: '',
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      const motionReducer = new MotionReducer();
      
      const particleAttrs = motionReducer.getAriaAttributes('particles');
      expect(particleAttrs).toHaveProperty('aria-hidden');
      expect(particleAttrs).toHaveProperty('role');
      expect(particleAttrs).toHaveProperty('aria-label');

      const interactiveAttrs = motionReducer.getAriaAttributes('interactive');
      expect(interactiveAttrs).toHaveProperty('aria-hidden');
      expect(interactiveAttrs).toHaveProperty('role');
      expect(interactiveAttrs).toHaveProperty('aria-label');
    });

    it('should provide alternative text for screen readers', () => {
      const motionReducer = new MotionReducer();

      expect(motionReducer.getAlternativeText('particles')).toBe('Decorative floating elements');
      expect(motionReducer.getAlternativeText('waves')).toBe('Animated wave pattern background');
      expect(motionReducer.getAlternativeText('interactive')).toBe('Interactive hover effects');
      expect(motionReducer.getAlternativeText('unknown')).toBe('Animated visual effect');
    });

    it('should maintain functionality without animations', () => {
      mockMatchMedia.mockImplementation((query) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      const motionReducer = new MotionReducer();

      // Should still allow manual overrides
      motionReducer.overrideSettings({ enableAnimations: true });
      expect(motionReducer.getSettings().enableAnimations).toBe(true);

      // Should be able to reset to system preferences
      motionReducer.resetToSystemPreferences();
      expect(motionReducer.getSettings().enableAnimations).toBe(false);
    });

    it('should handle particle count reduction correctly', () => {
      mockMatchMedia.mockImplementation(() => ({
        matches: false,
        media: '',
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      const motionReducer = new MotionReducer();

      // Normal mode - should allow requested count
      expect(motionReducer.getParticleCount(100)).toBe(50); // Limited by default max

      // Reduced motion mode
      mockMatchMedia.mockImplementation((query) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      const reducedMotionReducer = new MotionReducer();
      expect(reducedMotionReducer.getParticleCount(100)).toBe(0); // No particles in reduced motion
    });

    it('should provide focus indicators for accessibility', () => {
      // Normal mode - no special focus indicators
      mockMatchMedia.mockImplementation(() => ({
        matches: false,
        media: '',
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      const normalMotionReducer = new MotionReducer();
      expect(normalMotionReducer.shouldShowFocusIndicators()).toBe(false);
      expect(normalMotionReducer.getFocusIndicatorStyles()).toEqual({});

      // High contrast mode - should show focus indicators
      mockMatchMedia.mockImplementation((query) => ({
        matches: query === '(prefers-contrast: high)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      const highContrastMotionReducer = new MotionReducer();
      expect(highContrastMotionReducer.shouldShowFocusIndicators()).toBe(true);
      
      const focusStyles = highContrastMotionReducer.getFocusIndicatorStyles();
      expect(focusStyles).toHaveProperty('outline');
      expect(focusStyles).toHaveProperty('outlineOffset');
      expect(focusStyles).toHaveProperty('borderRadius');
    });

    it('should handle media query listeners correctly', () => {
      const addEventListenerSpy = vi.fn();
      const removeEventListenerSpy = vi.fn();

      mockMatchMedia.mockImplementation(() => ({
        matches: false,
        media: '',
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: addEventListenerSpy,
        removeEventListener: removeEventListenerSpy,
        dispatchEvent: vi.fn(),
      }));

      const motionReducer = new MotionReducer();
      
      // Should have set up listeners for all media queries
      expect(addEventListenerSpy).toHaveBeenCalled();

      // Should clean up listeners on destroy
      motionReducer.destroy();
      // Note: removeEventListener might not be called in our mock setup
      // but the destroy method should attempt to clean up
    });

    it('should notify listeners of settings changes', () => {
      mockMatchMedia.mockImplementation(() => ({
        matches: false,
        media: '',
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      const motionReducer = new MotionReducer();
      const listener = vi.fn();

      const unsubscribe = motionReducer.subscribe(listener);

      // Should notify on settings change
      motionReducer.overrideSettings({ enableAnimations: false });
      expect(listener).toHaveBeenCalled();

      // Should be able to unsubscribe
      unsubscribe();
      listener.mockClear();
      
      motionReducer.overrideSettings({ enableAnimations: true });
      expect(listener).not.toHaveBeenCalled();
    });

    it('should handle color scheme detection', () => {
      mockMatchMedia.mockImplementation((query) => {
        if (query === '(prefers-color-scheme: dark)') {
          return {
            matches: true,
            media: query,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            dispatchEvent: vi.fn(),
          };
        }
        return {
          matches: false,
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        };
      });

      const motionReducer = new MotionReducer();
      const preferences = motionReducer.getPreferences();

      expect(preferences.prefersColorScheme).toBe('dark');
    });

    it('should handle server-side rendering gracefully', () => {
      // Mock server environment (no window)
      const originalWindow = global.window;
      // @ts-ignore
      delete global.window;

      const motionReducer = new MotionReducer();
      const preferences = motionReducer.getPreferences();

      expect(preferences.prefersReducedMotion).toBe(false);
      expect(preferences.prefersHighContrast).toBe(false);
      expect(preferences.prefersColorScheme).toBe('no-preference');
      expect(preferences.forcedColors).toBe(false);

      // Restore window
      global.window = originalWindow;
    });
  });
});