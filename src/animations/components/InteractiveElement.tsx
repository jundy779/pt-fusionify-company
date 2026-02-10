import React, { useRef, useEffect, useCallback, useState } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { useMotionReducer } from '../utils/motionReducer';
import { optimizeForAnimation, cleanupOptimizations } from '../utils/hardwareAcceleration';
import { memoryManager } from '../utils/memoryManager';

export interface InteractiveElementProps {
  /** Child elements to make interactive */
  children: React.ReactNode;
  /** Enable mouse following effect */
  enableMouseFollow?: boolean;
  /** Enable magnetic attraction */
  enableMagnetic?: boolean;
  /** Magnetic attraction strength (0-1) */
  magneticStrength?: number;
  /** Magnetic attraction radius in pixels */
  magneticRadius?: number;
  /** Enable hover glow effect */
  enableGlow?: boolean;
  /** Glow color (defaults to theme primary) */
  glowColor?: string;
  /** Enable scale on hover */
  enableScale?: boolean;
  /** Scale factor on hover */
  scaleFactor?: number;
  /** Animation duration in milliseconds */
  animationDuration?: number;
  /** Enable touch interactions on mobile */
  enableTouch?: boolean;
  /** Debounce delay for mouse events in milliseconds */
  debounceDelay?: number;
  /** Custom CSS class */
  className?: string;
  /** Custom styles */
  style?: React.CSSProperties;
  /** Callback when interaction starts */
  onInteractionStart?: (x: number, y: number) => void;
  /** Callback when interaction ends */
  onInteractionEnd?: () => void;
  /** Callback for mouse position updates */
  onMouseUpdate?: (x: number, y: number, elementRect: DOMRect) => void;
}

interface MousePosition {
  x: number;
  y: number;
}

interface ElementTransform {
  translateX: number;
  translateY: number;
  scale: number;
  glowIntensity: number;
}

export const InteractiveElement: React.FC<InteractiveElementProps> = ({
  children,
  enableMouseFollow = true,
  enableMagnetic = true,
  magneticStrength = 0.3,
  magneticRadius = 100,
  enableGlow = true,
  glowColor,
  enableScale = true,
  scaleFactor = 1.05,
  animationDuration = 300,
  enableTouch = true,
  debounceDelay = 16, // ~60fps
  className = '',
  style = {},
  onInteractionStart,
  onInteractionEnd,
  onMouseUpdate
}) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const debounceTimeoutRef = useRef<number | null>(null);
  const isInteractingRef = useRef(false);
  const cleanupTaskIdRef = useRef<string | null>(null);
  const hardwareOptimizedRef = useRef(false);
  const { theme } = useTheme();

  // Use motion reducer for accessibility
  const motionReducer = useMotionReducer();
  const shouldEnableInteractiveEffects = motionReducer.shouldEnableInteractiveEffects;
  const getAnimationDuration = motionReducer.getAnimationDuration;
  const getEffectIntensity = motionReducer.getEffectIntensity;
  const getAriaAttributes = motionReducer.getAriaAttributes;
  const getFocusIndicatorStyles = motionReducer.getFocusIndicatorStyles;

  const [mousePosition, setMousePosition] = useState<MousePosition>({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [transform, setTransform] = useState<ElementTransform>({
    translateX: 0,
    translateY: 0,
    scale: 1,
    glowIntensity: 0
  });

  // Check for reduced motion preference
  const shouldReduceMotion = useCallback(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  }, []);

  // Calculate magnetic attraction
  const calculateMagneticEffect = useCallback((
    mouseX: number,
    mouseY: number,
    elementRect: DOMRect
  ): { translateX: number; translateY: number; intensity: number } => {
    if (!enableMagnetic || shouldReduceMotion()) {
      return { translateX: 0, translateY: 0, intensity: 0 };
    }

    const centerX = elementRect.left + elementRect.width / 2;
    const centerY = elementRect.top + elementRect.height / 2;
    
    const deltaX = mouseX - centerX;
    const deltaY = mouseY - centerY;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    
    if (distance > magneticRadius) {
      return { translateX: 0, translateY: 0, intensity: 0 };
    }
    
    const intensity = Math.max(0, 1 - distance / magneticRadius);
    const strength = magneticStrength * intensity;
    
    return {
      translateX: deltaX * strength,
      translateY: deltaY * strength,
      intensity
    };
  }, [enableMagnetic, magneticStrength, magneticRadius, shouldReduceMotion]);

  // Update element transform
  const updateTransform = useCallback((
    mouseX: number,
    mouseY: number,
    elementRect: DOMRect,
    isHover: boolean
  ) => {
    const magnetic = calculateMagneticEffect(mouseX, mouseY, elementRect);
    
    const newTransform: ElementTransform = {
      translateX: magnetic.translateX,
      translateY: magnetic.translateY,
      scale: isHover && enableScale && !shouldReduceMotion() ? scaleFactor : 1,
      glowIntensity: isHover && enableGlow ? magnetic.intensity * 0.8 + 0.2 : 0
    };

    setTransform(newTransform);
    onMouseUpdate?.(mouseX, mouseY, elementRect);
  }, [calculateMagneticEffect, enableScale, enableGlow, scaleFactor, shouldReduceMotion, onMouseUpdate]);

  // Debounced mouse move handler
  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (!elementRef.current || !enableMouseFollow) return;

    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = window.setTimeout(() => {
      if (!elementRef.current) return;

      const rect = elementRef.current.getBoundingClientRect();
      const mouseX = event.clientX;
      const mouseY = event.clientY;

      setMousePosition({ x: mouseX, y: mouseY });
      updateTransform(mouseX, mouseY, rect, isHovering);
    }, debounceDelay);
  }, [enableMouseFollow, debounceDelay, updateTransform, isHovering]);

  // Touch move handler for mobile
  const handleTouchMove = useCallback((event: TouchEvent) => {
    if (!elementRef.current || !enableTouch || !enableMouseFollow) return;

    event.preventDefault();
    const touch = event.touches[0];
    if (!touch) return;

    const rect = elementRef.current.getBoundingClientRect();
    const touchX = touch.clientX;
    const touchY = touch.clientY;

    setMousePosition({ x: touchX, y: touchY });
    updateTransform(touchX, touchY, rect, isHovering);
  }, [enableTouch, enableMouseFollow, updateTransform, isHovering]);

  // Mouse enter handler
  const handleMouseEnter = useCallback((event: React.MouseEvent) => {
    if (!elementRef.current) return;

    setIsHovering(true);
    isInteractingRef.current = true;

    const rect = elementRef.current.getBoundingClientRect();
    const mouseX = event.clientX;
    const mouseY = event.clientY;

    setMousePosition({ x: mouseX, y: mouseY });
    updateTransform(mouseX, mouseY, rect, true);
    onInteractionStart?.(mouseX, mouseY);
  }, [updateTransform, onInteractionStart]);

  // Mouse leave handler
  const handleMouseLeave = useCallback(() => {
    setIsHovering(false);
    isInteractingRef.current = false;

    // Smooth return to default state
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    const startTransform = { ...transform };
    const targetTransform: ElementTransform = {
      translateX: 0,
      translateY: 0,
      scale: 1,
      glowIntensity: 0
    };

    const startTime = performance.now();
    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / animationDuration, 1);
      
      // Easing function (ease-out)
      const easeOut = 1 - Math.pow(1 - progress, 3);

      const currentTransform: ElementTransform = {
        translateX: startTransform.translateX + (targetTransform.translateX - startTransform.translateX) * easeOut,
        translateY: startTransform.translateY + (targetTransform.translateY - startTransform.translateY) * easeOut,
        scale: startTransform.scale + (targetTransform.scale - startTransform.scale) * easeOut,
        glowIntensity: startTransform.glowIntensity + (targetTransform.glowIntensity - startTransform.glowIntensity) * easeOut
      };

      setTransform(currentTransform);

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(animate);
      } else {
        animationFrameRef.current = null;
        onInteractionEnd?.();
      }
    };

    animationFrameRef.current = requestAnimationFrame(animate);
  }, [transform, animationDuration, onInteractionEnd]);

  // Touch handlers for mobile
  const handleTouchStart = useCallback((event: React.TouchEvent) => {
    if (!enableTouch) return;
    
    const touch = event.touches[0];
    if (touch) {
      handleMouseEnter({
        clientX: touch.clientX,
        clientY: touch.clientY
      } as React.MouseEvent);
    }
  }, [enableTouch, handleMouseEnter]);

  const handleTouchEnd = useCallback(() => {
    if (!enableTouch) return;
    handleMouseLeave();
  }, [enableTouch, handleMouseLeave]);

  // Setup global mouse move listener
  useEffect(() => {
    if (!enableMouseFollow) return;

    // Apply hardware acceleration when component mounts
    if (elementRef.current && !hardwareOptimizedRef.current) {
      const result = optimizeForAnimation(elementRef.current);
      hardwareOptimizedRef.current = result.applied.length > 0;
      
      // Register cleanup task
      cleanupTaskIdRef.current = memoryManager.createInteractiveElementCleanup(
        elementRef.current,
        animationFrameRef.current,
        debounceTimeoutRef.current
      );
    }

    document.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('touchmove', handleTouchMove);
    };
  }, [handleMouseMove, handleTouchMove, enableMouseFollow]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
      
      // Cleanup hardware optimizations
      if (elementRef.current && hardwareOptimizedRef.current) {
        cleanupOptimizations(elementRef.current);
      }
      
      // Unregister cleanup task
      if (cleanupTaskIdRef.current) {
        memoryManager.unregisterCleanupTask(cleanupTaskIdRef.current);
      }
    };
  }, []);

  // Generate dynamic styles
  const effectiveAnimationDuration = shouldEnableInteractiveEffects 
    ? getAnimationDuration() 
    : 0;
  const effectiveIntensity = getEffectIntensity();

  const dynamicStyles: React.CSSProperties = {
    transform: shouldEnableInteractiveEffects 
      ? `translate3d(${transform.translateX * effectiveIntensity}px, ${transform.translateY * effectiveIntensity}px, 0) scale(${1 + (transform.scale - 1) * effectiveIntensity})`
      : 'none',
    transition: isHovering ? 'none' : `transform ${effectiveAnimationDuration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`,
    willChange: isHovering && shouldEnableInteractiveEffects ? 'transform' : 'auto',
    ...getFocusIndicatorStyles(),
    ...style
  };

  // Add glow effect if enabled
  if (enableGlow && transform.glowIntensity > 0 && shouldEnableInteractiveEffects) {
    const effectiveGlowColor = glowColor || (theme === 'dark' ? '#3b82f6' : '#1d4ed8');
    const glowOpacity = transform.glowIntensity * 0.6 * effectiveIntensity;
    
    dynamicStyles.boxShadow = `0 0 ${20 * transform.glowIntensity * effectiveIntensity}px ${effectiveGlowColor}${Math.round(glowOpacity * 255).toString(16).padStart(2, '0')}`;
  }

  return (
    <div
      ref={elementRef}
      className={`interactive-element ${className}`}
      style={dynamicStyles}
      onMouseEnter={shouldEnableInteractiveEffects ? handleMouseEnter : undefined}
      onMouseLeave={shouldEnableInteractiveEffects ? handleMouseLeave : undefined}
      onTouchStart={shouldEnableInteractiveEffects && enableTouch ? handleTouchStart : undefined}
      onTouchEnd={shouldEnableInteractiveEffects && enableTouch ? handleTouchEnd : undefined}
      {...getAriaAttributes('interactive')}
    >
      {children}
    </div>
  );
};

export default InteractiveElement;