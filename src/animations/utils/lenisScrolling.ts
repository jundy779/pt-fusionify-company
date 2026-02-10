/**
 * Lenis-Style Smooth Scrolling Implementation
 * Advanced smooth scrolling with momentum and physics-based easing
 */

export interface LenisScrollOptions {
  /** Scroll duration multiplier */
  duration?: number;
  /** Easing function */
  easing?: (t: number) => number;
  /** Scroll direction */
  direction?: 'vertical' | 'horizontal' | 'both';
  /** Enable momentum scrolling */
  momentum?: boolean;
  /** Smooth factor (0-1) */
  smooth?: number;
  /** Enable infinite scroll */
  infinite?: boolean;
  /** Touch multiplier for mobile */
  touchMultiplier?: number;
  /** Wheel multiplier */
  wheelMultiplier?: number;
  /** Enable smooth scrolling */
  enabled?: boolean;
}

export interface ScrollData {
  scroll: number;
  limit: number;
  velocity: number;
  direction: number;
  progress: number;
}

export class LenisScrollController {
  private element: HTMLElement;
  private options: Required<LenisScrollOptions>;
  private isScrolling = false;
  private animationFrame: number | null = null;
  private targetScroll = 0;
  private currentScroll = 0;
  private velocity = 0;
  private direction = 0;
  private lastTime = 0;
  private callbacks: Set<(data: ScrollData) => void> = new Set();
  private touchStartY = 0;
  private touchStartX = 0;
  private isTouch = false;

  constructor(element: HTMLElement = document.documentElement, options: LenisScrollOptions = {}) {
    this.element = element;
    this.options = {
      duration: 1.2,
      easing: this.easeOutQuart,
      direction: 'vertical',
      momentum: true,
      smooth: 0.1,
      infinite: false,
      touchMultiplier: 2,
      wheelMultiplier: 1,
      enabled: true,
      ...options
    };

    this.init();
  }

  private init() {
    if (!this.options.enabled) return;

    this.setupEventListeners();
    this.start();
  }

  private setupEventListeners() {
    // Wheel events
    this.element.addEventListener('wheel', this.onWheel.bind(this), { passive: false });
    
    // Touch events
    this.element.addEventListener('touchstart', this.onTouchStart.bind(this), { passive: true });
    this.element.addEventListener('touchmove', this.onTouchMove.bind(this), { passive: false });
    this.element.addEventListener('touchend', this.onTouchEnd.bind(this), { passive: true });
    
    // Keyboard events
    window.addEventListener('keydown', this.onKeyDown.bind(this));
    
    // Resize
    window.addEventListener('resize', this.onResize.bind(this));
  }

  private onWheel(event: WheelEvent) {
    if (!this.options.enabled) return;
    
    event.preventDefault();
    
    const delta = this.options.direction === 'horizontal' ? event.deltaX : event.deltaY;
    this.addVelocity(delta * this.options.wheelMultiplier);
  }

  private onTouchStart(event: TouchEvent) {
    this.isTouch = true;
    const touch = event.touches[0];
    this.touchStartY = touch.clientY;
    this.touchStartX = touch.clientX;
  }

  private onTouchMove(event: TouchEvent) {
    if (!this.isTouch || !this.options.enabled) return;
    
    event.preventDefault();
    
    const touch = event.touches[0];
    const deltaY = this.touchStartY - touch.clientY;
    const deltaX = this.touchStartX - touch.clientX;
    
    const delta = this.options.direction === 'horizontal' ? deltaX : deltaY;
    this.addVelocity(delta * this.options.touchMultiplier);
    
    this.touchStartY = touch.clientY;
    this.touchStartX = touch.clientX;
  }

  private onTouchEnd() {
    this.isTouch = false;
  }

  private onKeyDown(event: KeyboardEvent) {
    if (!this.options.enabled) return;
    
    const keyMap: Record<string, number> = {
      'ArrowDown': 100,
      'ArrowUp': -100,
      'PageDown': 500,
      'PageUp': -500,
      'Home': -this.getScrollLimit(),
      'End': this.getScrollLimit()
    };
    
    if (keyMap[event.code]) {
      event.preventDefault();
      this.addVelocity(keyMap[event.code]);
    }
  }

  private onResize() {
    this.updateScrollLimit();
  }

  private addVelocity(delta: number) {
    this.velocity += delta;
    this.direction = Math.sign(delta);
  }

  private getScrollLimit(): number {
    if (this.options.direction === 'horizontal') {
      return this.element.scrollWidth - this.element.clientWidth;
    }
    return this.element.scrollHeight - this.element.clientHeight;
  }

  private updateScrollLimit() {
    // Update scroll limits on resize
  }

  private easeOutQuart(t: number): number {
    return 1 - Math.pow(1 - t, 4);
  }

  private lerp(start: number, end: number, factor: number): number {
    return start + (end - start) * factor;
  }

  private clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
  }

  private animate = (time: number) => {
    if (!this.options.enabled) return;

    const deltaTime = time - this.lastTime;
    this.lastTime = time;

    // Apply momentum
    if (this.options.momentum) {
      this.velocity *= 0.95; // Friction
    }

    // Update target scroll
    this.targetScroll += this.velocity * (deltaTime / 16.67); // Normalize to 60fps
    
    // Clamp scroll within limits
    const limit = this.getScrollLimit();
    if (!this.options.infinite) {
      this.targetScroll = this.clamp(this.targetScroll, 0, limit);
    }

    // Smooth interpolation
    this.currentScroll = this.lerp(
      this.currentScroll,
      this.targetScroll,
      this.options.smooth
    );

    // Apply scroll
    if (this.options.direction === 'horizontal') {
      this.element.scrollLeft = this.currentScroll;
    } else {
      this.element.scrollTop = this.currentScroll;
    }

    // Calculate progress
    const progress = limit > 0 ? this.currentScroll / limit : 0;

    // Notify callbacks
    const scrollData: ScrollData = {
      scroll: this.currentScroll,
      limit,
      velocity: this.velocity,
      direction: this.direction,
      progress
    };

    this.callbacks.forEach(callback => callback(scrollData));

    // Continue animation if still scrolling
    if (Math.abs(this.velocity) > 0.1 || Math.abs(this.targetScroll - this.currentScroll) > 0.1) {
      this.animationFrame = requestAnimationFrame(this.animate);
    } else {
      this.isScrolling = false;
    }
  };

  public start() {
    if (this.isScrolling) return;
    
    this.isScrolling = true;
    this.lastTime = performance.now();
    this.animationFrame = requestAnimationFrame(this.animate);
  }

  public stop() {
    this.isScrolling = false;
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
  }

  public scrollTo(target: number, options: { duration?: number; easing?: (t: number) => number } = {}) {
    const duration = options.duration || this.options.duration * 1000;
    const easing = options.easing || this.options.easing;
    
    const startScroll = this.currentScroll;
    const targetScroll = this.clamp(target, 0, this.getScrollLimit());
    const startTime = performance.now();

    const animateScroll = (time: number) => {
      const elapsed = time - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easing(progress);
      
      this.currentScroll = startScroll + (targetScroll - startScroll) * easedProgress;
      this.targetScroll = this.currentScroll;
      
      if (this.options.direction === 'horizontal') {
        this.element.scrollLeft = this.currentScroll;
      } else {
        this.element.scrollTop = this.currentScroll;
      }

      if (progress < 1) {
        requestAnimationFrame(animateScroll);
      }
    };

    requestAnimationFrame(animateScroll);
  }

  public on(callback: (data: ScrollData) => void) {
    this.callbacks.add(callback);
    return () => this.callbacks.delete(callback);
  }

  public destroy() {
    this.stop();
    this.callbacks.clear();
    
    // Remove event listeners
    this.element.removeEventListener('wheel', this.onWheel.bind(this));
    this.element.removeEventListener('touchstart', this.onTouchStart.bind(this));
    this.element.removeEventListener('touchmove', this.onTouchMove.bind(this));
    this.element.removeEventListener('touchend', this.onTouchEnd.bind(this));
    window.removeEventListener('keydown', this.onKeyDown.bind(this));
    window.removeEventListener('resize', this.onResize.bind(this));
  }

  // Getters
  public get scroll() { return this.currentScroll; }
  public get limit() { return this.getScrollLimit(); }
  public get progress() { return this.limit > 0 ? this.currentScroll / this.limit : 0; }
}

// React Hook for Lenis Scrolling
export function useLenisScroll(options: LenisScrollOptions = {}) {
  const [scrollData, setScrollData] = React.useState<ScrollData>({
    scroll: 0,
    limit: 0,
    velocity: 0,
    direction: 0,
    progress: 0
  });

  React.useEffect(() => {
    const lenis = new LenisScrollController(document.documentElement, options);
    
    const unsubscribe = lenis.on((data) => {
      setScrollData(data);
    });

    return () => {
      unsubscribe();
      lenis.destroy();
    };
  }, []);

  return scrollData;
}

// Add React import
import React from 'react';