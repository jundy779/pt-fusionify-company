/**
 * Touch Handler for Mobile Optimization
 * Handles touch interactions with performance optimizations
 */

export interface TouchPoint {
  id: number;
  x: number;
  y: number;
  force?: number;
  timestamp: number;
}

export interface TouchGesture {
  type: 'tap' | 'swipe' | 'pinch' | 'pan';
  startPoint: TouchPoint;
  currentPoint: TouchPoint;
  velocity?: { x: number; y: number };
  scale?: number;
  rotation?: number;
}

export class TouchHandler {
  private element: HTMLElement;
  private activeTouches: Map<number, TouchPoint> = new Map();
  private gestureCallbacks: Map<string, (gesture: TouchGesture) => void> = new Map();
  private lastTouchTime = 0;
  private touchThreshold = 10; // Minimum movement to register as gesture
  private tapTimeout = 300; // Maximum time for tap gesture
  private supportsPassive: boolean;

  constructor(element: HTMLElement) {
    this.element = element;
    this.supportsPassive = this.checkPassiveSupport();
    this.setupEventListeners();
  }

  private checkPassiveSupport(): boolean {
    let supportsPassive = false;
    try {
      const opts = Object.defineProperty({}, 'passive', {
        get: function() {
          supportsPassive = true;
          return false;
        }
      });
      window.addEventListener('test', () => {}, opts);
      window.removeEventListener('test', () => {}, opts);
    } catch (e) {
      supportsPassive = false;
    }
    return supportsPassive;
  }

  private setupEventListeners(): void {
    const options = this.supportsPassive ? { passive: false } : false;

    this.element.addEventListener('touchstart', this.handleTouchStart.bind(this), options);
    this.element.addEventListener('touchmove', this.handleTouchMove.bind(this), options);
    this.element.addEventListener('touchend', this.handleTouchEnd.bind(this), options);
    this.element.addEventListener('touchcancel', this.handleTouchCancel.bind(this), options);

    // Prevent default touch behaviors that might interfere
    this.element.addEventListener('touchstart', (e) => {
      if (this.gestureCallbacks.size > 0) {
        e.preventDefault();
      }
    }, options);
  }

  private handleTouchStart(event: TouchEvent): void {
    const now = performance.now();
    this.lastTouchTime = now;

    for (let i = 0; i < event.changedTouches.length; i++) {
      const touch = event.changedTouches[i];
      const touchPoint: TouchPoint = {
        id: touch.identifier,
        x: touch.clientX,
        y: touch.clientY,
        force: (touch as any).force || 1,
        timestamp: now
      };

      this.activeTouches.set(touch.identifier, touchPoint);
    }

    // Single touch - potential tap or pan
    if (this.activeTouches.size === 1) {
      const touchPoint = Array.from(this.activeTouches.values())[0];
      this.triggerGesture('tap', touchPoint, touchPoint);
    }
  }

  private handleTouchMove(event: TouchEvent): void {
    const now = performance.now();

    for (let i = 0; i < event.changedTouches.length; i++) {
      const touch = event.changedTouches[i];
      const existingTouch = this.activeTouches.get(touch.identifier);

      if (existingTouch) {
        const currentPoint: TouchPoint = {
          id: touch.identifier,
          x: touch.clientX,
          y: touch.clientY,
          force: (touch as any).force || 1,
          timestamp: now
        };

        // Calculate movement distance
        const deltaX = currentPoint.x - existingTouch.x;
        const deltaY = currentPoint.y - existingTouch.y;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

        // Update touch point
        this.activeTouches.set(touch.identifier, currentPoint);

        // Trigger pan gesture if movement exceeds threshold
        if (distance > this.touchThreshold) {
          const deltaTime = now - existingTouch.timestamp;
          const velocity = {
            x: deltaX / deltaTime,
            y: deltaY / deltaTime
          };

          this.triggerGesture('pan', existingTouch, currentPoint, { velocity });
        }
      }
    }

    // Handle multi-touch gestures
    if (this.activeTouches.size === 2) {
      this.handleMultiTouch();
    }
  }

  private handleTouchEnd(event: TouchEvent): void {
    const now = performance.now();

    for (let i = 0; i < event.changedTouches.length; i++) {
      const touch = event.changedTouches[i];
      const existingTouch = this.activeTouches.get(touch.identifier);

      if (existingTouch) {
        const endPoint: TouchPoint = {
          id: touch.identifier,
          x: touch.clientX,
          y: touch.clientY,
          force: (touch as any).force || 1,
          timestamp: now
        };

        // Check for tap gesture
        const deltaTime = now - existingTouch.timestamp;
        const deltaX = endPoint.x - existingTouch.x;
        const deltaY = endPoint.y - existingTouch.y;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

        if (deltaTime < this.tapTimeout && distance < this.touchThreshold) {
          this.triggerGesture('tap', existingTouch, endPoint);
        } else if (distance > this.touchThreshold) {
          // Swipe gesture
          const velocity = {
            x: deltaX / deltaTime,
            y: deltaY / deltaTime
          };
          this.triggerGesture('swipe', existingTouch, endPoint, { velocity });
        }

        this.activeTouches.delete(touch.identifier);
      }
    }
  }

  private handleTouchCancel(event: TouchEvent): void {
    for (let i = 0; i < event.changedTouches.length; i++) {
      const touch = event.changedTouches[i];
      this.activeTouches.delete(touch.identifier);
    }
  }

  private handleMultiTouch(): void {
    if (this.activeTouches.size !== 2) return;

    const touches = Array.from(this.activeTouches.values());
    const [touch1, touch2] = touches;

    // Calculate distance for pinch gesture
    const distance = Math.sqrt(
      Math.pow(touch2.x - touch1.x, 2) + Math.pow(touch2.y - touch1.y, 2)
    );

    // Calculate center point
    const centerX = (touch1.x + touch2.x) / 2;
    const centerY = (touch1.y + touch2.y) / 2;

    const centerPoint: TouchPoint = {
      id: -1, // Special ID for center point
      x: centerX,
      y: centerY,
      timestamp: performance.now()
    };

    // Trigger pinch gesture with scale information
    this.triggerGesture('pinch', centerPoint, centerPoint, { scale: distance / 100 });
  }

  private triggerGesture(
    type: TouchGesture['type'],
    startPoint: TouchPoint,
    currentPoint: TouchPoint,
    extra?: { velocity?: { x: number; y: number }; scale?: number }
  ): void {
    const gesture: TouchGesture = {
      type,
      startPoint,
      currentPoint,
      ...extra
    };

    const callback = this.gestureCallbacks.get(type);
    if (callback) {
      // Use requestAnimationFrame for smooth gesture handling
      requestAnimationFrame(() => callback(gesture));
    }
  }

  // Public API
  public onGesture(type: TouchGesture['type'], callback: (gesture: TouchGesture) => void): void {
    this.gestureCallbacks.set(type, callback);
  }

  public offGesture(type: TouchGesture['type']): void {
    this.gestureCallbacks.delete(type);
  }

  public destroy(): void {
    this.gestureCallbacks.clear();
    this.activeTouches.clear();
    
    // Remove event listeners
    this.element.removeEventListener('touchstart', this.handleTouchStart.bind(this));
    this.element.removeEventListener('touchmove', this.handleTouchMove.bind(this));
    this.element.removeEventListener('touchend', this.handleTouchEnd.bind(this));
    this.element.removeEventListener('touchcancel', this.handleTouchCancel.bind(this));
  }

  // Utility methods
  public isActive(): boolean {
    return this.activeTouches.size > 0;
  }

  public getActiveTouchCount(): number {
    return this.activeTouches.size;
  }

  public getActiveTouches(): TouchPoint[] {
    return Array.from(this.activeTouches.values());
  }
}

// Factory function for easy creation
export function createTouchHandler(element: HTMLElement): TouchHandler {
  return new TouchHandler(element);
}

// Utility functions for touch optimization
export const TouchUtils = {
  // Debounce touch events for performance
  debounceTouch: (callback: Function, delay: number = 16) => {
    let timeoutId: number;
    return (...args: any[]) => {
      clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => callback.apply(null, args), delay);
    };
  },

  // Throttle touch events for performance
  throttleTouch: (callback: Function, delay: number = 16) => {
    let lastCall = 0;
    return (...args: any[]) => {
      const now = performance.now();
      if (now - lastCall >= delay) {
        lastCall = now;
        callback.apply(null, args);
      }
    };
  },

  // Check if device supports force touch
  supportsForceTouch: (): boolean => {
    return 'ontouchforcechange' in window;
  },

  // Get optimal touch target size for device
  getOptimalTouchTargetSize: (): number => {
    // iOS HIG recommends 44pt, Android recommends 48dp
    // Convert to pixels based on device pixel ratio
    const baseSize = 44;
    return baseSize * (window.devicePixelRatio || 1);
  }
};