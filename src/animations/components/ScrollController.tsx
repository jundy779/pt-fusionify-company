import React, { useRef, useEffect, useCallback, useState } from 'react';

export interface ScrollControllerProps {
  /** Child elements to animate on scroll */
  children: React.ReactNode;
  /** Animation trigger offset from viewport (0-1) */
  triggerOffset?: number;
  /** Animation type */
  animation?: 'fadeIn' | 'slideUp' | 'slideDown' | 'slideLeft' | 'slideRight' | 'scale' | 'custom' | 'none';
  /** Animation duration in milliseconds */
  duration?: number;
  /** Animation delay in milliseconds */
  delay?: number;
  /** Animation easing function */
  easing?: string;
  /** Enable parallax scrolling */
  enableParallax?: boolean;
  /** Parallax speed ratio (-1 to 1) */
  parallaxSpeed?: number;
  /** Enable stagger effect for multiple elements */
  enableStagger?: boolean;
  /** Stagger delay between elements in milliseconds */
  staggerDelay?: number;
  /** Custom CSS class */
  className?: string;
  /** Custom styles */
  style?: React.CSSProperties;
  /** Callback when element enters viewport */
  onEnter?: (entry: IntersectionObserverEntry) => void;
  /** Callback when element exits viewport */
  onExit?: (entry: IntersectionObserverEntry) => void;
  /** Callback for scroll progress updates */
  onScrollProgress?: (progress: number) => void;
  /** Only animate once (don't re-animate on re-enter) */
  once?: boolean;
  /** Custom transform function for parallax */
  customTransform?: (progress: number) => string;
  /** Disable animations completely (just show content) */
  disableAnimations?: boolean;
}

interface ScrollState {
  isVisible: boolean;
  hasAnimated: boolean;
  scrollProgress: number;
  parallaxOffset: number;
}

export const ScrollController: React.FC<ScrollControllerProps> = ({
  children,
  triggerOffset = 0.1,
  animation = 'fadeIn',
  duration = 600,
  delay = 0,
  easing = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  enableParallax = false,
  parallaxSpeed = 0.5,
  enableStagger = false,
  staggerDelay = 100,
  className = '',
  style = {},
  onEnter,
  onExit,
  onScrollProgress,
  once = true,
  customTransform,
  disableAnimations = false
}) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const rafRef = useRef<number | null>(null);
  const childrenRefs = useRef<HTMLElement[]>([]);

  // Early return if animations are disabled
  if (disableAnimations) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }

  const [scrollState, setScrollState] = useState<ScrollState>({
    isVisible: false,
    hasAnimated: false,
    scrollProgress: 0,
    parallaxOffset: 0
  });

  // Check for reduced motion preference
  const shouldReduceMotion = useCallback(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  }, []);

  // Get animation styles based on type
  const getAnimationStyles = useCallback((isVisible: boolean, progress: number = 0) => {
    if (shouldReduceMotion()) {
      return {
        opacity: isVisible ? 1 : 0.3,
        transform: 'none'
      };
    }

    const baseStyles: React.CSSProperties = {
      transition: `all ${duration}ms ${easing}`,
      transitionDelay: `${delay}ms`
    };

    if (!isVisible && !scrollState.hasAnimated) {
      switch (animation) {
        case 'fadeIn':
          return {
            ...baseStyles,
            opacity: 0,
            transform: 'translateY(0px)'
          };
        case 'slideUp':
          return {
            ...baseStyles,
            opacity: 0,
            transform: 'translateY(0px)'
          };
        case 'slideDown':
          return {
            ...baseStyles,
            opacity: 0,
            transform: 'translateY(0px)'
          };
        case 'slideLeft':
          return {
            ...baseStyles,
            opacity: 0,
            transform: 'translateX(0px)'
          };
        case 'slideRight':
          return {
            ...baseStyles,
            opacity: 0,
            transform: 'translateX(0px)'
          };
        case 'scale':
          return {
            ...baseStyles,
            opacity: 0,
            transform: 'scale(0.8)'
          };
        case 'custom':
          return {
            ...baseStyles,
            opacity: 0,
            transform: customTransform ? customTransform(0) : 'translateY(20px)'
          };
        default:
          return {
            ...baseStyles,
            opacity: 0
          };
      }
    }

    // Visible state or already animated
    let transform = 'translateY(0) translateX(0) scale(1)';
    
    if (enableParallax && scrollState.parallaxOffset !== 0) {
      transform = `translateY(${scrollState.parallaxOffset}px) translateX(0) scale(1)`;
    }
    
    if (animation === 'custom' && customTransform) {
      transform = customTransform(progress);
    }

    return {
      ...baseStyles,
      opacity: 1,
      transform
    };
  }, [animation, duration, delay, easing, enableParallax, scrollState.parallaxOffset, scrollState.hasAnimated, customTransform, shouldReduceMotion]);

  // Calculate parallax offset
  const calculateParallaxOffset = useCallback(() => {
    if (!enableParallax || !elementRef.current) return 0;

    const rect = elementRef.current.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    const elementTop = rect.top;
    const elementHeight = rect.height;
    
    // Calculate scroll progress (0 = element at bottom of viewport, 1 = element at top)
    const scrollProgress = Math.max(0, Math.min(1, 
      (windowHeight - elementTop) / (windowHeight + elementHeight)
    ));
    
    // Apply parallax speed
    const offset = (scrollProgress - 0.5) * windowHeight * parallaxSpeed;
    
    return offset;
  }, [enableParallax, parallaxSpeed]);

  // Update parallax on scroll
  const updateParallax = useCallback(() => {
    if (!enableParallax) return;

    const offset = calculateParallaxOffset();
    const rect = elementRef.current?.getBoundingClientRect();
    
    if (rect) {
      const windowHeight = window.innerHeight;
      const progress = Math.max(0, Math.min(1, 
        (windowHeight - rect.top) / (windowHeight + rect.height)
      ));
      
      setScrollState(prev => ({
        ...prev,
        parallaxOffset: offset,
        scrollProgress: progress
      }));
      
      onScrollProgress?.(progress);
    }
  }, [enableParallax, calculateParallaxOffset, onScrollProgress]);

  // Scroll handler with RAF
  const handleScroll = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }
    
    rafRef.current = requestAnimationFrame(updateParallax);
  }, [updateParallax]);

  // Intersection Observer callback
  const handleIntersection = useCallback((entries: IntersectionObserverEntry[]) => {
    entries.forEach(entry => {
      const isVisible = entry.isIntersecting;
      
      setScrollState(prev => ({
        ...prev,
        isVisible,
        hasAnimated: prev.hasAnimated || isVisible
      }));

      if (isVisible) {
        onEnter?.(entry);
        
        // Apply stagger effect to children
        if (enableStagger && childrenRefs.current.length > 0) {
          childrenRefs.current.forEach((child, index) => {
            if (child) {
              const staggeredDelay = delay + (index * staggerDelay);
              child.style.transitionDelay = `${staggeredDelay}ms`;
            }
          });
        }
      } else {
        onExit?.(entry);
        
        // Reset animation if not 'once' mode
        if (!once) {
          setScrollState(prev => ({
            ...prev,
            hasAnimated: false
          }));
        }
      }
    });
  }, [onEnter, onExit, once, enableStagger, delay, staggerDelay]);

  // Setup Intersection Observer
  useEffect(() => {
    if (!elementRef.current) return;

    // Check if IntersectionObserver is available
    if (typeof IntersectionObserver === 'undefined') {
      // Fallback for environments without IntersectionObserver
      setScrollState(prev => ({
        ...prev,
        isVisible: true,
        hasAnimated: true
      }));
      onEnter?.({
        isIntersecting: true,
        intersectionRatio: 1,
        target: elementRef.current,
        time: performance.now()
      } as IntersectionObserverEntry);
      return;
    }

    const options: IntersectionObserverInit = {
      root: null,
      rootMargin: `${-triggerOffset * 100}% 0px`,
      threshold: 0
    };

    observerRef.current = new IntersectionObserver(handleIntersection, options);
    observerRef.current.observe(elementRef.current);

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [handleIntersection, triggerOffset, onEnter]);

  // Setup scroll listener for parallax
  useEffect(() => {
    if (!enableParallax) return;

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    
    // Initial calculation
    updateParallax();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [enableParallax, handleScroll, updateParallax]);

  // Collect children refs for stagger effect
  useEffect(() => {
    if (!enableStagger || !elementRef.current) return;

    const children = Array.from(elementRef.current.children) as HTMLElement[];
    childrenRefs.current = children;
  }, [enableStagger, children]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  // Generate dynamic styles
  const dynamicStyles: React.CSSProperties = {
    ...getAnimationStyles(scrollState.isVisible, scrollState.scrollProgress),
    ...style
  };

  return (
    <div
      ref={elementRef}
      className={`scroll-controller ${className}`}
      style={dynamicStyles}
      data-scroll-animation={animation}
      data-scroll-visible={scrollState.isVisible}
      data-scroll-animated={scrollState.hasAnimated}
    >
      {children}
    </div>
  );
};

export default ScrollController;