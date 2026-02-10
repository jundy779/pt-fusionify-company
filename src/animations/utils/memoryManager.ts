/**
 * Memory Management Utilities
 * Efficient cleanup and memory management for animation components
 */

export interface MemoryUsage {
  jsHeapSizeLimit: number;
  totalJSHeapSize: number;
  usedJSHeapSize: number;
  percentage: number;
}

export interface CleanupTask {
  id: string;
  priority: 'low' | 'medium' | 'high';
  cleanup: () => void;
  description: string;
}

export interface MemoryThresholds {
  warning: number; // Percentage
  critical: number; // Percentage
  cleanup: number; // Percentage
}

class MemoryManager {
  private cleanupTasks: Map<string, CleanupTask> = new Map();
  private intervals: Set<number> = new Set();
  private timeouts: Set<number> = new Set();
  private animationFrames: Set<number> = new Set();
  private eventListeners: Map<EventTarget, Map<string, EventListener>> = new Map();
  private observers: Set<IntersectionObserver | ResizeObserver | MutationObserver> = new Set();
  private canvasContexts: Set<CanvasRenderingContext2D | WebGLRenderingContext> = new Set();
  
  private thresholds: MemoryThresholds = {
    warning: 70,
    critical: 85,
    cleanup: 90
  };

  private listeners: Set<(usage: MemoryUsage) => void> = new Set();
  private monitoringInterval: number | null = null;

  constructor() {
    this.startMemoryMonitoring();
    this.setupUnloadHandler();
  }

  // Memory Monitoring
  private startMemoryMonitoring(): void {
    if (typeof window === 'undefined' || !('memory' in performance)) {
      return;
    }

    const checkMemory = () => {
      const usage = this.getMemoryUsage();
      this.notifyListeners(usage);

      // Auto cleanup based on thresholds
      if (usage.percentage >= this.thresholds.cleanup) {
        this.performEmergencyCleanup();
      } else if (usage.percentage >= this.thresholds.critical) {
        this.performCriticalCleanup();
      } else if (usage.percentage >= this.thresholds.warning) {
        this.performWarningCleanup();
      }
    };

    this.monitoringInterval = window.setInterval(checkMemory, 5000);
    checkMemory(); // Initial check
  }

  private setupUnloadHandler(): void {
    if (typeof window === 'undefined') return;

    const cleanup = () => {
      this.performCompleteCleanup();
    };

    window.addEventListener('beforeunload', cleanup);
    window.addEventListener('pagehide', cleanup);
    
    // Store for cleanup
    this.registerEventListener(window, 'beforeunload', cleanup);
    this.registerEventListener(window, 'pagehide', cleanup);
  }

  // Memory Usage Tracking
  public getMemoryUsage(): MemoryUsage {
    if (typeof window === 'undefined' || !('memory' in performance)) {
      return {
        jsHeapSizeLimit: 0,
        totalJSHeapSize: 0,
        usedJSHeapSize: 0,
        percentage: 0
      };
    }

    const memory = (performance as any).memory;
    const percentage = (memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100;

    return {
      jsHeapSizeLimit: memory.jsHeapSizeLimit,
      totalJSHeapSize: memory.totalJSHeapSize,
      usedJSHeapSize: memory.usedJSHeapSize,
      percentage
    };
  }

  // Resource Registration
  public registerCleanupTask(task: CleanupTask): void {
    this.cleanupTasks.set(task.id, task);
  }

  public unregisterCleanupTask(id: string): void {
    this.cleanupTasks.delete(id);
  }

  public registerInterval(intervalId: number): void {
    this.intervals.add(intervalId);
  }

  public registerTimeout(timeoutId: number): void {
    this.timeouts.add(timeoutId);
  }

  public registerAnimationFrame(frameId: number): void {
    this.animationFrames.add(frameId);
  }

  public registerEventListener(target: EventTarget, event: string, listener: EventListener): void {
    if (!this.eventListeners.has(target)) {
      this.eventListeners.set(target, new Map());
    }
    this.eventListeners.get(target)!.set(event, listener);
  }

  public registerObserver(observer: IntersectionObserver | ResizeObserver | MutationObserver): void {
    this.observers.add(observer);
  }

  public registerCanvasContext(context: CanvasRenderingContext2D | WebGLRenderingContext): void {
    this.canvasContexts.add(context);
  }

  // Resource Cleanup
  public clearIntervals(): void {
    this.intervals.forEach(id => clearInterval(id));
    this.intervals.clear();
  }

  public clearTimeouts(): void {
    this.timeouts.forEach(id => clearTimeout(id));
    this.timeouts.clear();
  }

  public clearAnimationFrames(): void {
    this.animationFrames.forEach(id => cancelAnimationFrame(id));
    this.animationFrames.clear();
  }

  public clearEventListeners(): void {
    this.eventListeners.forEach((listeners, target) => {
      listeners.forEach((listener, event) => {
        target.removeEventListener(event, listener);
      });
    });
    this.eventListeners.clear();
  }

  public clearObservers(): void {
    this.observers.forEach(observer => {
      observer.disconnect();
    });
    this.observers.clear();
  }

  public clearCanvasContexts(): void {
    this.canvasContexts.forEach(context => {
      if (context instanceof WebGLRenderingContext) {
        // Clear WebGL resources
        const gl = context;
        const numTextureUnits = gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS);
        for (let i = 0; i < numTextureUnits; i++) {
          gl.activeTexture(gl.TEXTURE0 + i);
          gl.bindTexture(gl.TEXTURE_2D, null);
          gl.bindTexture(gl.TEXTURE_CUBE_MAP, null);
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, null);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
        gl.bindRenderbuffer(gl.RENDERBUFFER, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      } else if (context instanceof CanvasRenderingContext2D) {
        // Clear 2D canvas
        const canvas = context.canvas;
        context.clearRect(0, 0, canvas.width, canvas.height);
      }
    });
    this.canvasContexts.clear();
  }

  // Cleanup Strategies
  private performWarningCleanup(): void {
    if (import.meta.env.DEV) {
      console.warn('Memory usage warning threshold reached, performing light cleanup');
    }
    
    // Execute low priority cleanup tasks
    this.executeCleanupTasks('low');
    
    // Clear completed animation frames
    this.clearAnimationFrames();
  }

  private performCriticalCleanup(): void {
    console.warn('Memory usage critical threshold reached, performing medium cleanup');
    
    // Execute medium priority cleanup tasks
    this.executeCleanupTasks('medium');
    
    // Clear timeouts and intervals
    this.clearTimeouts();
    
    // Force garbage collection if available
    this.forceGarbageCollection();
  }

  private performEmergencyCleanup(): void {
    console.error('Memory usage emergency threshold reached, performing aggressive cleanup');
    
    // Execute all cleanup tasks
    this.executeCleanupTasks('high');
    this.executeCleanupTasks('medium');
    this.executeCleanupTasks('low');
    
    // Clear all resources
    this.clearIntervals();
    this.clearTimeouts();
    this.clearAnimationFrames();
    this.clearCanvasContexts();
    
    // Force garbage collection
    this.forceGarbageCollection();
  }

  private performCompleteCleanup(): void {
    console.log('Performing complete cleanup on page unload');
    
    // Execute all cleanup tasks
    this.cleanupTasks.forEach(task => {
      try {
        task.cleanup();
      } catch (error) {
        console.warn(`Cleanup task ${task.id} failed:`, error);
      }
    });
    
    // Clear all resources
    this.clearIntervals();
    this.clearTimeouts();
    this.clearAnimationFrames();
    this.clearEventListeners();
    this.clearObservers();
    this.clearCanvasContexts();
    
    // Stop monitoring
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
    
    // Clear listeners
    this.listeners.clear();
  }

  private executeCleanupTasks(priority: 'low' | 'medium' | 'high'): void {
    const tasks = Array.from(this.cleanupTasks.values()).filter(task => task.priority === priority);
    
    tasks.forEach(task => {
      try {
        task.cleanup();
        console.log(`Executed cleanup task: ${task.description}`);
      } catch (error) {
        console.warn(`Cleanup task ${task.id} failed:`, error);
      }
    });
  }

  private forceGarbageCollection(): void {
    if (typeof window !== 'undefined' && 'gc' in window && typeof (window as any).gc === 'function') {
      try {
        (window as any).gc();
        console.log('Forced garbage collection');
      } catch (error) {
        console.warn('Failed to force garbage collection:', error);
      }
    }
  }

  // Configuration
  public setThresholds(thresholds: Partial<MemoryThresholds>): void {
    this.thresholds = { ...this.thresholds, ...thresholds };
  }

  public getThresholds(): MemoryThresholds {
    return { ...this.thresholds };
  }

  // Event System
  public subscribe(listener: (usage: MemoryUsage) => void): () => void {
    this.listeners.add(listener);
    listener(this.getMemoryUsage()); // Immediate call with current usage
    
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners(usage: MemoryUsage): void {
    this.listeners.forEach(listener => {
      try {
        listener(usage);
      } catch (error) {
        console.warn('Error in memory usage listener:', error);
      }
    });
  }

  // Utility Methods
  public createManagedInterval(callback: () => void, delay: number): number {
    const id = window.setInterval(callback, delay);
    this.registerInterval(id);
    return id;
  }

  public createManagedTimeout(callback: () => void, delay: number): number {
    const id = window.setTimeout(callback, delay);
    this.registerTimeout(id);
    return id;
  }

  public createManagedAnimationFrame(callback: FrameRequestCallback): number {
    const id = requestAnimationFrame(callback);
    this.registerAnimationFrame(id);
    return id;
  }

  public createManagedEventListener<T extends EventTarget>(
    target: T,
    event: string,
    listener: EventListener,
    options?: boolean | AddEventListenerOptions
  ): void {
    target.addEventListener(event, listener, options);
    this.registerEventListener(target, event, listener);
  }

  // Component-specific cleanup helpers
  public createParticleSystemCleanup(
    canvas: HTMLCanvasElement,
    context: CanvasRenderingContext2D,
    animationId: number
  ): string {
    const taskId = `particle-system-${Date.now()}`;
    
    this.registerCleanupTask({
      id: taskId,
      priority: 'medium',
      description: 'Particle system cleanup',
      cleanup: () => {
        cancelAnimationFrame(animationId);
        context.clearRect(0, 0, canvas.width, canvas.height);
        canvas.width = 0;
        canvas.height = 0;
      }
    });
    
    return taskId;
  }

  public createGlassComponentCleanup(element: HTMLElement): string {
    const taskId = `glass-component-${Date.now()}`;
    
    this.registerCleanupTask({
      id: taskId,
      priority: 'low',
      description: 'Glass component cleanup',
      cleanup: () => {
        element.style.willChange = 'auto';
        element.style.transform = '';
        element.style.filter = '';
        element.style.backdropFilter = '';
      }
    });
    
    return taskId;
  }

  public createInteractiveElementCleanup(
    element: HTMLElement,
    animationId: number | null,
    timeoutId: number | null
  ): string {
    const taskId = `interactive-element-${Date.now()}`;
    
    this.registerCleanupTask({
      id: taskId,
      priority: 'medium',
      description: 'Interactive element cleanup',
      cleanup: () => {
        if (animationId) cancelAnimationFrame(animationId);
        if (timeoutId) clearTimeout(timeoutId);
        element.style.willChange = 'auto';
        element.style.transform = '';
      }
    });
    
    return taskId;
  }

  // Debug and Reporting
  public getResourceSummary(): {
    intervals: number;
    timeouts: number;
    animationFrames: number;
    eventListeners: number;
    observers: number;
    canvasContexts: number;
    cleanupTasks: number;
  } {
    let eventListenerCount = 0;
    this.eventListeners.forEach(listeners => {
      eventListenerCount += listeners.size;
    });

    return {
      intervals: this.intervals.size,
      timeouts: this.timeouts.size,
      animationFrames: this.animationFrames.size,
      eventListeners: eventListenerCount,
      observers: this.observers.size,
      canvasContexts: this.canvasContexts.size,
      cleanupTasks: this.cleanupTasks.size
    };
  }

  public generateMemoryReport(): string {
    const usage = this.getMemoryUsage();
    const resources = this.getResourceSummary();
    const thresholds = this.getThresholds();

    return `
Memory Management Report
========================

Memory Usage:
- Used: ${(usage.usedJSHeapSize / 1024 / 1024).toFixed(2)} MB
- Total: ${(usage.totalJSHeapSize / 1024 / 1024).toFixed(2)} MB
- Limit: ${(usage.jsHeapSizeLimit / 1024 / 1024).toFixed(2)} MB
- Percentage: ${usage.percentage.toFixed(1)}%

Thresholds:
- Warning: ${thresholds.warning}%
- Critical: ${thresholds.critical}%
- Cleanup: ${thresholds.cleanup}%

Managed Resources:
- Intervals: ${resources.intervals}
- Timeouts: ${resources.timeouts}
- Animation Frames: ${resources.animationFrames}
- Event Listeners: ${resources.eventListeners}
- Observers: ${resources.observers}
- Canvas Contexts: ${resources.canvasContexts}
- Cleanup Tasks: ${resources.cleanupTasks}

Status: ${usage.percentage >= thresholds.cleanup ? 'CRITICAL' : 
          usage.percentage >= thresholds.critical ? 'HIGH' :
          usage.percentage >= thresholds.warning ? 'WARNING' : 'NORMAL'}
    `.trim();
  }
}

// Global instance
export const memoryManager = new MemoryManager();

// Utility functions
export const registerCleanupTask = (task: CleanupTask) => {
  return memoryManager.registerCleanupTask(task);
};

export const createManagedInterval = (callback: () => void, delay: number) => {
  return memoryManager.createManagedInterval(callback, delay);
};

export const createManagedTimeout = (callback: () => void, delay: number) => {
  return memoryManager.createManagedTimeout(callback, delay);
};

export const createManagedAnimationFrame = (callback: FrameRequestCallback) => {
  return memoryManager.createManagedAnimationFrame(callback);
};

export const createManagedEventListener = <T extends EventTarget>(
  target: T,
  event: string,
  listener: EventListener,
  options?: boolean | AddEventListenerOptions
) => {
  return memoryManager.createManagedEventListener(target, event, listener, options);
};

export const getMemoryUsage = () => {
  return memoryManager.getMemoryUsage();
};

export const generateMemoryReport = () => {
  return memoryManager.generateMemoryReport();
};

// React hook for memory monitoring
import React from 'react';

export function useMemoryManager() {
  const [usage, setUsage] = React.useState(() => memoryManager.getMemoryUsage());

  React.useEffect(() => {
    const unsubscribe = memoryManager.subscribe(setUsage);
    return unsubscribe;
  }, []);

  return {
    usage,
    registerCleanup: registerCleanupTask,
    createInterval: createManagedInterval,
    createTimeout: createManagedTimeout,
    createAnimationFrame: createManagedAnimationFrame,
    createEventListener: createManagedEventListener,
    generateReport: generateMemoryReport,
    getResourceSummary: () => memoryManager.getResourceSummary()
  };
}

export default memoryManager;