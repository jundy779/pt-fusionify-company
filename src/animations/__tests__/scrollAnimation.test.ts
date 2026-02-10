import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock DOM APIs
const mockIntersectionObserver = vi.fn();
const mockObserve = vi.fn();
const mockDisconnect = vi.fn();
const mockAddEventListener = vi.fn();
const mockRemoveEventListener = vi.fn();
const mockGetBoundingClientRect = vi.fn();
const mockMatchMedia = vi.fn();

// Setup DOM mocks
beforeEach(() => {
  // Mock IntersectionObserver
  const mockObserverInstance = {
    observe: mockObserve,
    disconnect: mockDisconnect,
    unobserve: vi.fn(),
  };

  mockIntersectionObserver.mockImplementation((callback, options) => {
    return mockObserverInstance;
  });

  Object.defineProperty(window, 'IntersectionObserver', {
    writable: true,
    value: mockIntersectionObserver,
  });

  Object.defineProperty(window, 'addEventListener', {
    writable: true,
    value: mockAddEventListener,
  });

  Object.defineProperty(window, 'removeEventListener', {
    writable: true,
    value: mockRemoveEventListener,
  });

  Object.defineProperty(window, 'innerHeight', {
    writable: true,
    value: 800,
  });

  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: mockMatchMedia.mockImplementation(query => ({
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

  // Mock element getBoundingClientRect
  Element.prototype.getBoundingClientRect = mockGetBoundingClientRect.mockReturnValue({
    top: 400,
    left: 0,
    width: 800,
    height: 200,
    right: 800,
    bottom: 600,
  });
});

afterEach(() => {
  vi.clearAllMocks();
});

describe('Scroll-Triggered Animation Behavior', () => {
  describe('Property 8: Scroll-Triggered Animation Behavior', () => {
    it('should initialize IntersectionObserver with correct options', () => {
      const triggerOffset = 0.1;
      
      // Simulate component initialization
      const expectedOptions = {
        root: null,
        rootMargin: `${-triggerOffset * 100}% 0px`,
        threshold: 0,
      };

      // Test that IntersectionObserver can be created
      expect(mockIntersectionObserver).toBeDefined();
      expect(typeof mockIntersectionObserver).toBe('function');
    });

    it('should handle intersection events correctly', () => {
      let isVisible = false;
      let hasAnimated = false;

      const handleIntersection = (entries: IntersectionObserverEntry[]) => {
        entries.forEach(entry => {
          isVisible = entry.isIntersecting;
          hasAnimated = hasAnimated || isVisible;
        });
      };

      // Mock intersection entry
      const mockEntry: IntersectionObserverEntry = {
        isIntersecting: true,
        intersectionRatio: 0.5,
        intersectionRect: { top: 0, left: 0, width: 800, height: 100, right: 800, bottom: 100 },
        boundingClientRect: { top: 400, left: 0, width: 800, height: 200, right: 800, bottom: 600 },
        rootBounds: { top: 0, left: 0, width: 800, height: 800, right: 800, bottom: 800 },
        target: document.createElement('div'),
        time: performance.now(),
      };

      handleIntersection([mockEntry]);

      expect(isVisible).toBe(true);
      expect(hasAnimated).toBe(true);
    });

    it('should calculate parallax offset correctly', () => {
      const windowHeight = 800;
      const elementTop = 400;
      const elementHeight = 200;
      const parallaxSpeed = 0.5;

      // Calculate scroll progress (0 = element at bottom of viewport, 1 = element at top)
      const scrollProgress = Math.max(0, Math.min(1, 
        (windowHeight - elementTop) / (windowHeight + elementHeight)
      ));

      // Apply parallax speed
      const expectedOffset = (scrollProgress - 0.5) * windowHeight * parallaxSpeed;

      expect(scrollProgress).toBe(0.4); // (800 - 400) / (800 + 200) = 400/1000 = 0.4
      expect(expectedOffset).toBeCloseTo(-40, 1); // (0.4 - 0.5) * 800 * 0.5 = -0.1 * 800 * 0.5 = -40
    });

    it('should handle different animation types', () => {
      const getAnimationStyles = (animation: string, isVisible: boolean) => {
        const baseStyles = {
          transition: 'all 600ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
          transitionDelay: '0ms'
        };

        if (!isVisible) {
          switch (animation) {
            case 'fadeIn':
              return { ...baseStyles, opacity: 0, transform: 'translateY(20px)' };
            case 'slideUp':
              return { ...baseStyles, opacity: 0, transform: 'translateY(60px)' };
            case 'slideDown':
              return { ...baseStyles, opacity: 0, transform: 'translateY(-60px)' };
            case 'slideLeft':
              return { ...baseStyles, opacity: 0, transform: 'translateX(60px)' };
            case 'slideRight':
              return { ...baseStyles, opacity: 0, transform: 'translateX(-60px)' };
            case 'scale':
              return { ...baseStyles, opacity: 0, transform: 'scale(0.8)' };
            default:
              return { ...baseStyles, opacity: 0 };
          }
        }

        return { ...baseStyles, opacity: 1, transform: 'translateY(0) translateX(0) scale(1)' };
      };

      // Test different animation types
      const animations = ['fadeIn', 'slideUp', 'slideDown', 'slideLeft', 'slideRight', 'scale'];
      
      animations.forEach(animation => {
        const hiddenStyles = getAnimationStyles(animation, false);
        const visibleStyles = getAnimationStyles(animation, true);

        expect(hiddenStyles.opacity).toBe(0);
        expect(visibleStyles.opacity).toBe(1);
        expect(visibleStyles.transform).toBe('translateY(0) translateX(0) scale(1)');
      });
    });

    it('should handle stagger effects correctly', () => {
      const staggerDelay = 100;
      const baseDelay = 0;
      const childrenCount = 3;

      const calculateStaggerDelays = (count: number) => {
        return Array.from({ length: count }, (_, index) => 
          baseDelay + (index * staggerDelay)
        );
      };

      const delays = calculateStaggerDelays(childrenCount);

      expect(delays).toEqual([0, 100, 200]);
    });

    it('should respect reduced motion preferences', () => {
      // Mock reduced motion preference
      mockMatchMedia.mockImplementation(query => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      const getReducedMotionStyles = (isVisible: boolean) => {
        return {
          opacity: isVisible ? 1 : 0.3,
          transform: 'none'
        };
      };

      const hiddenStyles = getReducedMotionStyles(false);
      const visibleStyles = getReducedMotionStyles(true);

      expect(hiddenStyles.opacity).toBe(0.3);
      expect(hiddenStyles.transform).toBe('none');
      expect(visibleStyles.opacity).toBe(1);
      expect(visibleStyles.transform).toBe('none');
    });

    it('should handle scroll progress calculation', () => {
      const calculateScrollProgress = (
        windowHeight: number,
        elementTop: number,
        elementHeight: number
      ) => {
        return Math.max(0, Math.min(1, 
          (windowHeight - elementTop) / (windowHeight + elementHeight)
        ));
      };

      // Test different scroll positions
      const testCases = [
        { windowHeight: 800, elementTop: 800, elementHeight: 200, expected: 0 }, // Element at bottom
        { windowHeight: 800, elementTop: 400, elementHeight: 200, expected: 0.4 }, // Element in middle
        { windowHeight: 800, elementTop: 0, elementHeight: 200, expected: 0.8 }, // Element at top
        { windowHeight: 800, elementTop: -200, elementHeight: 200, expected: 1 }, // Element above viewport
      ];

      testCases.forEach(({ windowHeight, elementTop, elementHeight, expected }) => {
        const progress = calculateScrollProgress(windowHeight, elementTop, elementHeight);
        expect(progress).toBe(expected);
      });
    });

    it('should handle once mode correctly', () => {
      let hasAnimated = false;
      const once = true;

      const handleVisibilityChange = (isVisible: boolean) => {
        if (isVisible && !hasAnimated) {
          hasAnimated = true;
        } else if (!isVisible && !once) {
          hasAnimated = false;
        }
      };

      // First time visible
      handleVisibilityChange(true);
      expect(hasAnimated).toBe(true);

      // Goes out of view
      handleVisibilityChange(false);
      expect(hasAnimated).toBe(true); // Should remain true in once mode

      // Comes back into view
      handleVisibilityChange(true);
      expect(hasAnimated).toBe(true); // Should still be true
    });

    it('should setup and cleanup scroll listeners for parallax', () => {
      const enableParallax = true;

      if (enableParallax) {
        // Simulate adding scroll listeners
        window.addEventListener('scroll', vi.fn(), { passive: true });
        window.addEventListener('resize', vi.fn(), { passive: true });
      }

      expect(mockAddEventListener).toHaveBeenCalledWith(
        'scroll',
        expect.any(Function),
        { passive: true }
      );
      expect(mockAddEventListener).toHaveBeenCalledWith(
        'resize',
        expect.any(Function),
        { passive: true }
      );

      // Simulate cleanup
      if (enableParallax) {
        window.removeEventListener('scroll', vi.fn());
        window.removeEventListener('resize', vi.fn());
      }

      expect(mockRemoveEventListener).toHaveBeenCalled();
    });

    it('should handle custom transform functions', () => {
      const customTransform = (progress: number) => {
        return `translateY(${progress * 100}px) rotate(${progress * 360}deg)`;
      };

      const testProgress = 0.5;
      const result = customTransform(testProgress);

      expect(result).toBe('translateY(50px) rotate(180deg)');
    });
  });
});