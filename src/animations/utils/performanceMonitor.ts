import { PerformanceMetrics } from '../types';
import { deviceDetector } from './deviceDetection';

class PerformanceMonitor {
  private metrics: PerformanceMetrics;
  private frameCount = 0;
  private lastTime = performance.now();
  private frameTimeHistory: number[] = [];
  private isMonitoring = false;
  private animationFrame: number | null = null;
  private callbacks: ((metrics: PerformanceMetrics) => void)[] = [];

  constructor() {
    this.metrics = {
      fps: 60,
      frameTime: 16.67,
      memoryUsage: 0,
      activeAnimations: 0,
      droppedFrames: 0,
      deviceCapabilities: deviceDetector.detectCapabilities()
    };
  }

  startMonitoring() {
    if (this.isMonitoring) return;
    
    this.isMonitoring = true;
    this.frameCount = 0;
    this.lastTime = performance.now();
    this.frameTimeHistory = [];
    
    this.monitorFrame();
  }

  stopMonitoring() {
    this.isMonitoring = false;
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
  }

  private monitorFrame = () => {
    if (!this.isMonitoring) return;

    const currentTime = performance.now();
    const frameTime = currentTime - this.lastTime;
    
    this.frameCount++;
    this.frameTimeHistory.push(frameTime);
    
    // Keep only last 60 frames for rolling average
    if (this.frameTimeHistory.length > 60) {
      this.frameTimeHistory.shift();
    }

    // Update metrics every 60 frames (roughly 1 second at 60fps)
    if (this.frameCount % 60 === 0) {
      this.updateMetrics();
      this.notifyCallbacks();
    }

    this.lastTime = currentTime;
    this.animationFrame = requestAnimationFrame(this.monitorFrame);
  };

  private updateMetrics() {
    // Calculate average frame time
    const avgFrameTime = this.frameTimeHistory.reduce((sum, time) => sum + time, 0) / this.frameTimeHistory.length;
    
    // Calculate FPS
    const fps = Math.round(1000 / avgFrameTime);
    
    // Count dropped frames (frames that took longer than 16.67ms for 60fps)
    const droppedFrames = this.frameTimeHistory.filter(time => time > 16.67).length;
    
    // Get memory usage if available
    const memoryUsage = this.getMemoryUsage();

    this.metrics = {
      ...this.metrics,
      fps: Math.max(0, Math.min(120, fps)), // Clamp between 0-120
      frameTime: avgFrameTime,
      memoryUsage,
      droppedFrames
    };
  }

  private getMemoryUsage(): number {
    // Use Performance API if available
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      return memory.usedJSHeapSize / 1024 / 1024; // Convert to MB
    }
    return 0;
  }

  getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  // Subscribe to performance updates
  onMetricsUpdate(callback: (metrics: PerformanceMetrics) => void) {
    this.callbacks.push(callback);
    return () => {
      const index = this.callbacks.indexOf(callback);
      if (index > -1) {
        this.callbacks.splice(index, 1);
      }
    };
  }

  private notifyCallbacks() {
    this.callbacks.forEach(callback => callback(this.getMetrics()));
  }

  // Update active animation count
  setActiveAnimations(count: number) {
    this.metrics.activeAnimations = count;
  }

  // Check if performance is acceptable
  isPerformanceGood(): boolean {
    return this.metrics.fps >= 30 && this.metrics.droppedFrames < 10;
  }

  // Get performance recommendations
  getPerformanceRecommendations() {
    const metrics = this.getMetrics();
    const recommendations: string[] = [];

    if (metrics.fps < 30) {
      recommendations.push('Reduce particle count');
      recommendations.push('Disable complex animations');
      recommendations.push('Use CSS transforms instead of JavaScript animations');
    }

    if (metrics.droppedFrames > 15) {
      recommendations.push('Enable adaptive quality');
      recommendations.push('Reduce animation complexity');
    }

    if (metrics.memoryUsage > 100) {
      recommendations.push('Implement animation cleanup');
      recommendations.push('Reduce texture sizes');
    }

    if (metrics.deviceCapabilities.isMobile) {
      recommendations.push('Use mobile-optimized settings');
      recommendations.push('Pause animations when not visible');
    }

    return recommendations;
  }

  // Auto-adjust quality based on performance
  shouldReduceQuality(): boolean {
    return this.metrics.fps < 25 || this.metrics.droppedFrames > 20;
  }

  shouldIncreaseQuality(): boolean {
    return this.metrics.fps > 55 && this.metrics.droppedFrames < 3;
  }
}

export const performanceMonitor = new PerformanceMonitor();