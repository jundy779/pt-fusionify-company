/**
 * Lenis-Style Scroll Trigger Component
 * Advanced scroll-triggered animations with smooth interpolation
 */

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useLenisScroll } from '../utils/lenisScrolling';

export interface LenisScrollTriggerProps {
  /** Child elements */
  children: React.ReactNode;
  /** Trigger start position (0-1) */
  start?: number;
  /** Trigger end position (0-1) */
  end?: number;
  /** Animation type */
  animation?: 'fade' | 'slide' | 'scale' | 'rotate' | 'parallax' | 'morphing' | 'custom';
  /** Animation direction for slide */
  direction?: 'up' | 'down' | 'left' | 'right';
  /** Parallax speed (-2 to 2) */
  parallaxSpeed?: number;
  /** Enable scrub (animation follows scroll) */
  scrub?: boolean;
  /** Animation duration when not scrubbing */
  duration?: number;
  /** Easing function */
  easing?: string;
  /** Enable pin (stick element during animation) */
  pin?: boolean;
  /** Pin spacer */
  pinSpacer?: boolean;
  /** Markers for debugging */
  markers?: boolean;
  /** Custom transform function */
  customTransform?: (progress: number) => React.CSSProperties;
  /** Callback when animation starts */
  onStart?: () => void;
  /** Callback when animation completes */
  onComplete?: () => void;
  /** Callback on progress update */
  onUpdate?: (progress: number) => void;
  /** CSS class */
  className?: string;
  /** Custom styles */
  style?: React.CSSProperties;
}

interface TriggerState {
  isActive: boolean;
  progress: number;
  direction: 'forward' | 'reverse';
  hasStarted: boolean;
  hasCompleted: boolean;
}

export const LenisScrollTrigger: React.FC<LenisScrollTriggerProps> = ({
  children,
  start = 0.1,
  end = 0.9,
  animation = 'fade',
  direction = 'up',
  parallaxSpeed = 0.5,
  scrub = true,
  duration = 1000,
  easing = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  pin = false,
  pinSpacer = true,
  markers = false,
  customTransform,
  onStart,
  onComplete,
  onUpdate,
  className = '',
  style = {}
}) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const animationRef = useRef<number | null>(null);
  const spacerRef = useRef<HTMLDivElement | null>(null);
  
  const [triggerState, setTriggerState] = useState<TriggerState>({
    isActive: false,
    progress: 0,
    direction: 'forward',
    hasStarted: false,
    hasCompleted: false
  });
  
  const [elementBounds, setElementBounds] = useState({ top: 0, height: 0 });
  const scrollData = useLenisScroll();

  // Calculate trigger progress based on scroll position
  const calculateProgress = useCallback(() => {
    if (!elementRef.current) return 0;
    
    const rect = elementRef.current.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    
    // Element position relative to viewport
    const elementTop = rect.top;
    const elementBottom = rect.bottom;
    const elementHeight = rect.height;
    
    // Trigger points
    const triggerStart = windowHeight * (1 - start);
    const triggerEnd = windowHeight * (1 - end);
    
    // Calculate progress
    let progress = 0;
    
    if (elementBottom > triggerEnd && elementTop < triggerStart) {
      // Element is in trigger zone
      const totalDistance = triggerStart - triggerEnd;
      const currentDistance = triggerStart - elementTop;
      progress = Math.max(0, Math.min(1, currentDistance / totalDistance));
    } else if (elementTop <= triggerEnd) {
      // Element has passed trigger zone
      progress = 1;
    }
    
    return progress;
  }, [start, end]);

  // Get animation styles based on progress
  const getAnimationStyles = useCallback((progress: number): React.CSSProperties => {
    if (customTransform) {
      return customTransform(progress);
    }
    
    const easeProgress = scrub ? progress : easeInOutCubic(progress);
    
    switch (animation) {
      case 'fade':
        return {
          opacity: easeProgress,
          transform: 'translateZ(0)' // Force hardware acceleration
        };
        
      case 'slide':
        const slideDistance = 100;
        let translateX = 0;
        let translateY = 0;
        
        switch (direction) {
          case 'up':
            translateY = (1 - easeProgress) * slideDistance;
            break;
          case 'down':
            translateY = -(1 - easeProgress) * slideDistance;
            break;
          case 'left':
            translateX = (1 - easeProgress) * slideDistance;
            break;
          case 'right':
            translateX = -(1 - easeProgress) * slideDistance;
            break;
        }
        
        return {
          opacity: easeProgress,
          transform: `translate3d(${translateX}px, ${translateY}px, 0)`
        };
        
      case 'scale':
        const scale = 0.8 + (easeProgress * 0.2);
        return {
          opacity: easeProgress,
          transform: `scale3d(${scale}, ${scale}, 1)`
        };
        
      case 'rotate':
        const rotation = (1 - easeProgress) * 180;
        return {
          opacity: easeProgress,
          transform: `rotate3d(0, 1, 0, ${rotation}deg)`
        };
        
      case 'parallax':
        const parallaxOffset = (progress - 0.5) * window.innerHeight * parallaxSpeed;
        return {
          transform: `translate3d(0, ${parallaxOffset}px, 0)`
        };
        
      case 'morphing':
        const morphScale = 0.5 + (easeProgress * 0.5);
        const morphRotate = (1 - easeProgress) * 45;
        const morphSkew = (1 - easeProgress) * 10;
        return {
          opacity: easeProgress,
          transform: `scale3d(${morphScale}, ${morphScale}, 1) rotate(${morphRotate}deg) skew(${morphSkew}deg)`
        };
        
      default:
        return {};
    }
  }, [animation, direction, parallaxSpeed, scrub, customTransform]);

  // Easing function
  const easeInOutCubic = (t: number): number => {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };

  // Update animation
  const updateAnimation = useCallback(() => {
    const progress = calculateProgress();
    const newDirection = progress > triggerState.progress ? 'forward' : 'reverse';
    
    const newState: TriggerState = {
      isActive: progress > 0 && progress < 1,
      progress,
      direction: newDirection,
      hasStarted: progress > 0 || triggerState.hasStarted,
      hasCompleted: progress >= 1 || triggerState.hasCompleted
    };
    
    // Trigger callbacks
    if (!triggerState.hasStarted && newState.hasStarted) {
      onStart?.();
    }
    
    if (!triggerState.hasCompleted && newState.hasCompleted) {
      onComplete?.();
    }
    
    onUpdate?.(progress);
    
    setTriggerState(newState);
  }, [calculateProgress, triggerState, onStart, onComplete, onUpdate]);

  // Handle scroll updates
  useEffect(() => {
    updateAnimation();
  }, [scrollData.scroll, updateAnimation]);

  // Setup intersection observer for performance
  useEffect(() => {
    if (!elementRef.current) return;
    
    const options: IntersectionObserverInit = {
      root: null,
      rootMargin: '50% 0px',
      threshold: 0
    };
    
    observerRef.current = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          // Element is near viewport, start monitoring
          updateAnimation();
        }
      });
    }, options);
    
    observerRef.current.observe(elementRef.current);
    
    return () => {
      observerRef.current?.disconnect();
    };
  }, [updateAnimation]);

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      if (elementRef.current) {
        const rect = elementRef.current.getBoundingClientRect();
        setElementBounds({
          top: rect.top + window.scrollY,
          height: rect.height
        });
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Pin functionality
  useEffect(() => {
    if (!pin || !elementRef.current) return;
    
    const element = elementRef.current;
    
    if (triggerState.isActive && triggerState.progress > 0) {
      // Pin element
      element.style.position = 'fixed';
      element.style.top = '0';
      element.style.left = '0';
      element.style.width = '100%';
      element.style.zIndex = '1000';
      
      // Create spacer if needed
      if (pinSpacer && !spacerRef.current) {
        const spacer = document.createElement('div');
        spacer.style.height = `${elementBounds.height}px`;
        spacer.style.width = '100%';
        spacerRef.current = spacer;
        element.parentNode?.insertBefore(spacer, element);
      }
    } else {
      // Unpin element
      element.style.position = '';
      element.style.top = '';
      element.style.left = '';
      element.style.width = '';
      element.style.zIndex = '';
      
      // Remove spacer
      if (spacerRef.current) {
        spacerRef.current.remove();
        spacerRef.current = null;
      }
    }
  }, [pin, pinSpacer, triggerState.isActive, triggerState.progress, elementBounds.height]);

  // Generate dynamic styles
  const dynamicStyles: React.CSSProperties = {
    ...getAnimationStyles(triggerState.progress),
    ...style
  };

  // Add transition when not scrubbing
  if (!scrub && !triggerState.isActive) {
    dynamicStyles.transition = `all ${duration}ms ${easing}`;
  }

  return (
    <>
      {/* Debug markers */}
      {markers && (
        <>
          <div
            style={{
              position: 'fixed',
              top: `${(1 - start) * 100}%`,
              left: 0,
              width: '100%',
              height: '2px',
              backgroundColor: 'green',
              zIndex: 10000,
              pointerEvents: 'none'
            }}
          />
          <div
            style={{
              position: 'fixed',
              top: `${(1 - end) * 100}%`,
              left: 0,
              width: '100%',
              height: '2px',
              backgroundColor: 'red',
              zIndex: 10000,
              pointerEvents: 'none'
            }}
          />
        </>
      )}
      
      <div
        ref={elementRef}
        className={`lenis-scroll-trigger ${className}`}
        style={dynamicStyles}
        data-scroll-progress={triggerState.progress}
        data-scroll-active={triggerState.isActive}
        data-scroll-direction={triggerState.direction}
      >
        {children}
      </div>
    </>
  );
};

export default LenisScrollTrigger;