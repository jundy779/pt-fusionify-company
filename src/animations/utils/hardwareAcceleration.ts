/**
 * Hardware Acceleration Utilities
 * Optimizations for GPU acceleration and performance enhancement
 */

export interface HardwareAccelerationConfig {
  enableTransform3d: boolean;
  enableWillChange: boolean;
  enableBackfaceVisibility: boolean;
  enablePerspective: boolean;
  enableCompositing: boolean;
  enableSubpixelAntialiasing: boolean;
}

export interface PerformanceMetrics {
  fps: number;
  frameTime: number;
  memoryUsage: number;
  gpuMemoryUsage?: number;
  compositorLayers: number;
  paintTime: number;
  layoutTime: number;
}

export interface OptimizationResult {
  applied: string[];
  skipped: string[];
  warnings: string[];
  performanceGain: number;
}

class HardwareAccelerationManager {
  private config: HardwareAccelerationConfig;
  private performanceObserver: PerformanceObserver | null = null;
  private metrics: PerformanceMetrics = {
    fps: 60,
    frameTime: 16.67,
    memoryUsage: 0,
    compositorLayers: 0,
    paintTime: 0,
    layoutTime: 0
  };
  private listeners: Set<(metrics: PerformanceMetrics) => void> = new Set();

  constructor() {
    this.config = {
      enableTransform3d: true,
      enableWillChange: true,
      enableBackfaceVisibility: true,
      enablePerspective: true,
      enableCompositing: true,
      enableSubpixelAntialiasing: true
    };

    this.initializePerformanceMonitoring();
  }

  // Performance Monitoring
  private initializePerformanceMonitoring(): void {
    if (typeof window === 'undefined') return;

    // Initialize Performance Observer for paint and layout metrics
    if ('PerformanceObserver' in window) {
      try {
        this.performanceObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach(entry => {
            if (entry.entryType === 'paint') {
              if (entry.name === 'first-contentful-paint') {
                this.metrics.paintTime = entry.startTime;
              }
            } else if (entry.entryType === 'layout-shift') {
              this.metrics.layoutTime = entry.startTime;
            }
          });
          this.notifyListeners();
        });

        this.performanceObserver.observe({ entryTypes: ['paint', 'layout-shift'] });
      } catch (error) {
        console.warn('Performance Observer not supported:', error);
      }
    }

    // Monitor memory usage
    this.startMemoryMonitoring();

    // Monitor FPS
    this.startFPSMonitoring();
  }

  private startMemoryMonitoring(): void {
    if ('memory' in performance) {
      const updateMemory = () => {
        const memory = (performance as any).memory;
        this.metrics.memoryUsage = memory.usedJSHeapSize / 1024 / 1024; // MB
        this.notifyListeners();
      };

      setInterval(updateMemory, 5000); // Update every 5 seconds
      updateMemory(); // Initial update
    }
  }

  private startFPSMonitoring(): void {
    let lastTime = performance.now();
    let frameCount = 0;
    let fpsSum = 0;

    const measureFPS = (currentTime: number) => {
      frameCount++;
      const deltaTime = currentTime - lastTime;

      if (deltaTime >= 1000) { // Update every second
        const fps = (frameCount * 1000) / deltaTime;
        this.metrics.fps = Math.round(fps);
        this.metrics.frameTime = 1000 / fps;
        
        frameCount = 0;
        lastTime = currentTime;
        this.notifyListeners();
      }

      requestAnimationFrame(measureFPS);
    };

    requestAnimationFrame(measureFPS);
  }

  // Hardware Acceleration Detection
  public detectGPUCapabilities(): {
    hasWebGL: boolean;
    hasWebGL2: boolean;
    maxTextureSize: number;
    maxRenderBufferSize: number;
    supportedExtensions: string[];
    vendor: string;
    renderer: string;
  } {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    const gl2 = canvas.getContext('webgl2');

    if (!gl) {
      return {
        hasWebGL: false,
        hasWebGL2: false,
        maxTextureSize: 0,
        maxRenderBufferSize: 0,
        supportedExtensions: [],
        vendor: 'unknown',
        renderer: 'unknown'
      };
    }

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const supportedExtensions = gl.getSupportedExtensions() || [];

    return {
      hasWebGL: true,
      hasWebGL2: !!gl2,
      maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE),
      maxRenderBufferSize: gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
      supportedExtensions,
      vendor: debugInfo ? gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) : 'unknown',
      renderer: debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : 'unknown'
    };
  }

  public detectCSSCapabilities(): {
    supportsTransform3d: boolean;
    supportsWillChange: boolean;
    supportsBackdropFilter: boolean;
    supportsFilter: boolean;
    supportsCompositing: boolean;
    supportsPerspective: boolean;
  } {
    const testElement = document.createElement('div');
    const style = testElement.style;

    return {
      supportsTransform3d: 'transform' in style && 'perspective' in style,
      supportsWillChange: 'willChange' in style,
      supportsBackdropFilter: 'backdropFilter' in style || 'webkitBackdropFilter' in style,
      supportsFilter: 'filter' in style || 'webkitFilter' in style,
      supportsCompositing: 'mixBlendMode' in style,
      supportsPerspective: 'perspective' in style
    };
  }

  // Optimization Application
  public applyHardwareAcceleration(element: HTMLElement, options: Partial<HardwareAccelerationConfig> = {}): OptimizationResult {
    const config = { ...this.config, ...options };
    const applied: string[] = [];
    const skipped: string[] = [];
    const warnings: string[] = [];

    const capabilities = this.detectCSSCapabilities();
    const style = element.style;

    // Apply transform3d for hardware acceleration
    if (config.enableTransform3d && capabilities.supportsTransform3d) {
      if (!style.transform || !style.transform.includes('translate3d')) {
        const currentTransform = style.transform || '';
        style.transform = currentTransform ? `${currentTransform} translate3d(0, 0, 0)` : 'translate3d(0, 0, 0)';
        applied.push('transform3d');
      }
    } else if (config.enableTransform3d) {
      skipped.push('transform3d');
      warnings.push('3D transforms not supported');
    }

    // Apply will-change for optimization hints
    if (config.enableWillChange && capabilities.supportsWillChange) {
      if (!style.willChange) {
        style.willChange = 'transform, opacity';
        applied.push('will-change');
      }
    } else if (config.enableWillChange) {
      skipped.push('will-change');
      warnings.push('will-change not supported');
    }

    // Apply backface-visibility for 3D performance
    if (config.enableBackfaceVisibility && capabilities.supportsTransform3d) {
      style.backfaceVisibility = 'hidden';
      (style as any).webkitBackfaceVisibility = 'hidden';
      applied.push('backface-visibility');
    }

    // Apply perspective for 3D context
    if (config.enablePerspective && capabilities.supportsPerspective) {
      const parent = element.parentElement;
      if (parent && !parent.style.perspective) {
        parent.style.perspective = '1000px';
        applied.push('perspective');
      }
    }

    // Apply compositing optimizations
    if (config.enableCompositing && capabilities.supportsCompositing) {
      style.isolation = 'isolate';
      applied.push('compositing');
    }

    // Apply subpixel antialiasing
    if (config.enableSubpixelAntialiasing) {
      (style as any).webkitFontSmoothing = 'subpixel-antialiased';
      (style as any).mozOsxFontSmoothing = 'auto';
      applied.push('subpixel-antialiasing');
    }

    // Calculate performance gain estimate
    const performanceGain = applied.length / Object.keys(config).length;

    return {
      applied,
      skipped,
      warnings,
      performanceGain
    };
  }

  public optimizeForAnimation(element: HTMLElement): OptimizationResult {
    return this.applyHardwareAcceleration(element, {
      enableTransform3d: true,
      enableWillChange: true,
      enableBackfaceVisibility: true,
      enableCompositing: true
    });
  }

  public optimizeForParticles(canvas: HTMLCanvasElement): OptimizationResult {
    const result = this.applyHardwareAcceleration(canvas, {
      enableTransform3d: true,
      enableWillChange: true,
      enableCompositing: true
    });

    // Canvas-specific optimizations
    const context = canvas.getContext('2d');
    if (context) {
      // Enable hardware acceleration for canvas
      context.imageSmoothingEnabled = false; // Disable for better performance
      result.applied.push('canvas-image-smoothing-disabled');
    }

    return result;
  }

  public optimizeForGlass(element: HTMLElement): OptimizationResult {
    return this.applyHardwareAcceleration(element, {
      enableTransform3d: true,
      enableWillChange: true,
      enableBackfaceVisibility: true,
      enableCompositing: true
    });
  }

  // Memory Management
  public cleanupOptimizations(element: HTMLElement): void {
    const style = element.style;
    
    // Remove will-change to free up resources
    if (style.willChange) {
      style.willChange = 'auto';
    }

    // Remove transform3d if it was only for acceleration
    if (style.transform === 'translate3d(0, 0, 0)') {
      style.transform = '';
    }
  }

  public forceGarbageCollection(): void {
    if ('gc' in window && typeof (window as any).gc === 'function') {
      (window as any).gc();
    }
  }

  // Performance Monitoring
  public getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  public subscribe(listener: (metrics: PerformanceMetrics) => void): () => void {
    this.listeners.add(listener);
    listener(this.metrics); // Immediate call with current metrics
    
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => {
      try {
        listener(this.metrics);
      } catch (error) {
        console.warn('Error in performance metrics listener:', error);
      }
    });
  }

  // Development Mode Utilities
  public enableDebugMode(): void {
    if (typeof window === 'undefined') return;

    // Add performance overlay
    const overlay = document.createElement('div');
    overlay.id = 'hardware-acceleration-debug';
    overlay.style.cssText = `
      position: fixed;
      top: 10px;
      right: 10px;
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 10px;
      border-radius: 5px;
      font-family: monospace;
      font-size: 12px;
      z-index: 10000;
      pointer-events: none;
    `;

    document.body.appendChild(overlay);

    // Update overlay with metrics
    const updateOverlay = () => {
      const gpu = this.detectGPUCapabilities();
      const css = this.detectCSSCapabilities();
      
      overlay.innerHTML = `
        <div>FPS: ${this.metrics.fps}</div>
        <div>Frame Time: ${this.metrics.frameTime.toFixed(2)}ms</div>
        <div>Memory: ${this.metrics.memoryUsage.toFixed(1)}MB</div>
        <div>WebGL: ${gpu.hasWebGL ? '✓' : '✗'}</div>
        <div>Transform3D: ${css.supportsTransform3d ? '✓' : '✗'}</div>
        <div>Will-Change: ${css.supportsWillChange ? '✓' : '✗'}</div>
        <div>Backdrop Filter: ${css.supportsBackdropFilter ? '✓' : '✗'}</div>
      `;
    };

    this.subscribe(updateOverlay);
    updateOverlay();
  }

  public generatePerformanceReport(): string {
    const gpu = this.detectGPUCapabilities();
    const css = this.detectCSSCapabilities();
    const metrics = this.getMetrics();

    return `
Hardware Acceleration Performance Report
========================================

GPU Capabilities:
- WebGL Support: ${gpu.hasWebGL ? 'Yes' : 'No'}
- WebGL2 Support: ${gpu.hasWebGL2 ? 'Yes' : 'No'}
- Max Texture Size: ${gpu.maxTextureSize}px
- Vendor: ${gpu.vendor}
- Renderer: ${gpu.renderer}

CSS Capabilities:
- 3D Transforms: ${css.supportsTransform3d ? 'Yes' : 'No'}
- Will-Change: ${css.supportsWillChange ? 'Yes' : 'No'}
- Backdrop Filter: ${css.supportsBackdropFilter ? 'Yes' : 'No'}
- Filter Effects: ${css.supportsFilter ? 'Yes' : 'No'}
- Mix Blend Mode: ${css.supportsCompositing ? 'Yes' : 'No'}

Current Performance:
- FPS: ${metrics.fps}
- Frame Time: ${metrics.frameTime.toFixed(2)}ms
- Memory Usage: ${metrics.memoryUsage.toFixed(1)}MB
- Paint Time: ${metrics.paintTime.toFixed(2)}ms
- Layout Time: ${metrics.layoutTime.toFixed(2)}ms

Recommendations:
${this.generateRecommendations(gpu, css, metrics).join('\n')}
    `.trim();
  }

  private generateRecommendations(gpu: any, css: any, metrics: PerformanceMetrics): string[] {
    const recommendations: string[] = [];

    if (metrics.fps < 30) {
      recommendations.push('- Consider reducing particle count or animation complexity');
    }

    if (metrics.memoryUsage > 100) {
      recommendations.push('- High memory usage detected, consider cleanup optimizations');
    }

    if (!gpu.hasWebGL) {
      recommendations.push('- WebGL not available, consider fallback optimizations');
    }

    if (!css.supportsTransform3d) {
      recommendations.push('- 3D transforms not supported, use 2D fallbacks');
    }

    if (!css.supportsWillChange) {
      recommendations.push('- will-change not supported, manual layer creation needed');
    }

    if (recommendations.length === 0) {
      recommendations.push('- Performance looks good! No specific recommendations.');
    }

    return recommendations;
  }

  // Cleanup
  public destroy(): void {
    if (this.performanceObserver) {
      this.performanceObserver.disconnect();
      this.performanceObserver = null;
    }

    this.listeners.clear();

    // Remove debug overlay if present
    const overlay = document.getElementById('hardware-acceleration-debug');
    if (overlay) {
      overlay.remove();
    }
  }
}

// Global instance
export const hardwareAccelerationManager = new HardwareAccelerationManager();

// Utility functions
export const applyHardwareAcceleration = (element: HTMLElement, options?: Partial<HardwareAccelerationConfig>) => {
  return hardwareAccelerationManager.applyHardwareAcceleration(element, options);
};

export const optimizeForAnimation = (element: HTMLElement) => {
  return hardwareAccelerationManager.optimizeForAnimation(element);
};

export const optimizeForParticles = (canvas: HTMLCanvasElement) => {
  return hardwareAccelerationManager.optimizeForParticles(canvas);
};

export const optimizeForGlass = (element: HTMLElement) => {
  return hardwareAccelerationManager.optimizeForGlass(element);
};

export const cleanupOptimizations = (element: HTMLElement) => {
  return hardwareAccelerationManager.cleanupOptimizations(element);
};

export const getPerformanceMetrics = () => {
  return hardwareAccelerationManager.getMetrics();
};

export const enableDebugMode = () => {
  return hardwareAccelerationManager.enableDebugMode();
};

export const generatePerformanceReport = () => {
  return hardwareAccelerationManager.generatePerformanceReport();
};

// React hook for performance monitoring
import React from 'react';

export function useHardwareAcceleration() {
  const [metrics, setMetrics] = React.useState(() => hardwareAccelerationManager.getMetrics());

  React.useEffect(() => {
    const unsubscribe = hardwareAccelerationManager.subscribe(setMetrics);
    return unsubscribe;
  }, []);

  return {
    metrics,
    applyOptimizations: applyHardwareAcceleration,
    optimizeForAnimation,
    optimizeForParticles,
    optimizeForGlass,
    cleanup: cleanupOptimizations,
    enableDebug: enableDebugMode,
    generateReport: generatePerformanceReport
  };
}

export default hardwareAccelerationManager;