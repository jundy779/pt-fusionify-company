import React, { useRef, useEffect, useCallback, useState, forwardRef, useImperativeHandle } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { useMotionReducer } from '../utils/motionReducer';

export type PatternType = 'waves' | 'grid' | 'organic' | 'geometric' | 'particles' | 'noise' | 'spiral' | 'hexagon';

export interface MorphingBackgroundProps {
  /** Pattern types to morph between */
  patterns?: PatternType[];
  /** Morphing speed (0-1) */
  morphingSpeed?: number;
  /** Pattern change interval in milliseconds */
  changeInterval?: number;
  /** Enable automatic pattern morphing */
  autoMorph?: boolean;
  /** Canvas width */
  width?: number;
  /** Canvas height */
  height?: number;
  /** Pattern colors */
  colors?: string[];
  /** Pattern opacity */
  opacity?: number;
  /** Animation speed multiplier */
  animationSpeed?: number;
  /** Pattern scale */
  scale?: number;
  /** Enable gradient overlay */
  enableGradient?: boolean;
  /** Gradient colors */
  gradientColors?: string[];
  /** Enable theme synchronization */
  enableThemeSync?: boolean;
  /** Custom CSS class */
  className?: string;
  /** Custom styles */
  style?: React.CSSProperties;
  /** Callback when pattern changes */
  onPatternChange?: (pattern: PatternType) => void;
  /** Callback for animation frame updates */
  onAnimationFrame?: (time: number) => void;
}

export interface MorphingBackgroundRef {
  /** Change to specific pattern */
  changePattern: (pattern: PatternType) => void;
  /** Get current pattern */
  getCurrentPattern: () => PatternType;
  /** Start morphing animation */
  start: () => void;
  /** Stop morphing animation */
  stop: () => void;
  /** Pause morphing */
  pause: () => void;
  /** Resume morphing */
  resume: () => void;
  /** Get canvas element */
  getCanvas: () => HTMLCanvasElement | null;
}

interface PatternState {
  currentPattern: PatternType;
  nextPattern: PatternType;
  morphProgress: number;
  time: number;
  isAnimating: boolean;
  isPaused: boolean;
}

export const MorphingBackground = forwardRef<MorphingBackgroundRef, MorphingBackgroundProps>(({
  patterns = ['waves', 'grid', 'organic'],
  morphingSpeed = 0.5,
  changeInterval = 5000,
  autoMorph = true,
  width = 800,
  height = 600,
  colors,
  opacity = 0.3,
  animationSpeed = 1.0,
  scale = 1.0,
  enableGradient = true,
  gradientColors,
  enableThemeSync = true,
  className = '',
  style = {},
  onPatternChange,
  onAnimationFrame
}, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);
  const { theme } = useTheme();

  // Use motion reducer for accessibility
  const motionReducer = useMotionReducer();
  const shouldEnableBackgroundPatterns = motionReducer.shouldEnableBackgroundPatterns;
  const getEffectIntensity = motionReducer.getEffectIntensity;
  const getAriaAttributes = motionReducer.getAriaAttributes;

  const [patternState, setPatternState] = useState<PatternState>({
    currentPattern: patterns[0] || 'waves',
    nextPattern: patterns[1] || 'grid',
    morphProgress: 0,
    time: 0,
    isAnimating: false,
    isPaused: false
  });

  // Check for reduced motion preference (fallback)
  const shouldReduceMotion = useCallback(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  }, []);

  // Get theme-appropriate colors
  const getThemeColors = useCallback(() => {
    if (colors && colors.length > 0) {
      return colors;
    }

    if (theme === 'dark') {
      return [
        '#3b82f6', // blue-500
        '#8b5cf6', // violet-500
        '#06b6d4', // cyan-500
        '#10b981', // emerald-500
        '#f59e0b', // amber-500
        '#ef4444'  // red-500
      ];
    } else {
      return [
        '#1d4ed8', // blue-700
        '#7c3aed', // violet-700
        '#0891b2', // cyan-600
        '#059669', // emerald-600
        '#d97706', // amber-600
        '#dc2626'  // red-600
      ];
    }
  }, [colors, theme]);

  // Get gradient colors
  const getGradientColors = useCallback(() => {
    if (gradientColors && gradientColors.length > 0) {
      return gradientColors;
    }

    if (theme === 'dark') {
      return [
        'rgba(59, 130, 246, 0.1)',   // blue
        'rgba(139, 92, 246, 0.1)',   // violet
        'rgba(6, 182, 212, 0.1)',    // cyan
        'rgba(16, 185, 129, 0.1)'    // emerald
      ];
    } else {
      return [
        'rgba(29, 78, 216, 0.05)',   // blue
        'rgba(124, 58, 237, 0.05)',  // violet
        'rgba(8, 145, 178, 0.05)',   // cyan
        'rgba(5, 150, 105, 0.05)'    // emerald
      ];
    }
  }, [gradientColors, theme]);

  // Wave pattern renderer
  const drawWaves = useCallback((ctx: CanvasRenderingContext2D, time: number, progress: number) => {
    const colors = getThemeColors();
    const waveCount = 3;
    
    for (let i = 0; i < waveCount; i++) {
      ctx.beginPath();
      ctx.strokeStyle = colors[i % colors.length];
      ctx.lineWidth = 2 + i;
      ctx.globalAlpha = (opacity * (1 - progress)) * (0.8 - i * 0.2);
      
      const amplitude = (50 + i * 20) * scale;
      const frequency = (0.01 + i * 0.005) * scale;
      const phase = time * animationSpeed * 0.001 + i * Math.PI / 3;
      
      ctx.moveTo(0, height / 2);
      
      for (let x = 0; x <= width; x += 2) {
        const y = height / 2 + Math.sin(x * frequency + phase) * amplitude;
        ctx.lineTo(x, y);
      }
      
      ctx.stroke();
    }
  }, [getThemeColors, opacity, scale, animationSpeed, width, height]);

  // Grid pattern renderer
  const drawGrid = useCallback((ctx: CanvasRenderingContext2D, time: number, progress: number) => {
    const colors = getThemeColors();
    const gridSize = 40 * scale;
    const offset = (time * animationSpeed * 0.05) % gridSize;
    
    ctx.strokeStyle = colors[1];
    ctx.lineWidth = 1;
    ctx.globalAlpha = opacity * (1 - progress) * 0.6;
    
    // Vertical lines
    for (let x = -offset; x <= width + gridSize; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    
    // Horizontal lines
    for (let y = -offset; y <= height + gridSize; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    
    // Animated dots at intersections
    ctx.fillStyle = colors[2];
    ctx.globalAlpha = opacity * (1 - progress) * 0.8;
    
    for (let x = -offset; x <= width + gridSize; x += gridSize) {
      for (let y = -offset; y <= height + gridSize; y += gridSize) {
        const pulse = Math.sin(time * animationSpeed * 0.003 + (x + y) * 0.01) * 0.5 + 0.5;
        const radius = (2 + pulse * 3) * scale;
        
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, [getThemeColors, opacity, scale, animationSpeed, width, height]);

  // Organic pattern renderer
  const drawOrganic = useCallback((ctx: CanvasRenderingContext2D, time: number, progress: number) => {
    const colors = getThemeColors();
    const blobCount = 5;
    
    for (let i = 0; i < blobCount; i++) {
      const centerX = width * (0.2 + (i * 0.15));
      const centerY = height * (0.3 + Math.sin(time * animationSpeed * 0.001 + i) * 0.4);
      const radius = (30 + i * 10) * scale;
      
      ctx.fillStyle = colors[i % colors.length];
      ctx.globalAlpha = opacity * (1 - progress) * (0.6 - i * 0.1);
      
      ctx.beginPath();
      
      // Create organic blob shape
      const points = 8;
      for (let j = 0; j <= points; j++) {
        const angle = (j / points) * Math.PI * 2;
        const noise = Math.sin(time * animationSpeed * 0.002 + angle * 3 + i) * 0.3 + 1;
        const x = centerX + Math.cos(angle) * radius * noise;
        const y = centerY + Math.sin(angle) * radius * noise;
        
        if (j === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      
      ctx.closePath();
      ctx.fill();
    }
  }, [getThemeColors, opacity, scale, animationSpeed, width, height]);

  // Geometric pattern renderer
  const drawGeometric = useCallback((ctx: CanvasRenderingContext2D, time: number, progress: number) => {
    const colors = getThemeColors();
    const shapeCount = 12;
    
    for (let i = 0; i < shapeCount; i++) {
      const x = (width / 4) + (i % 3) * (width / 3);
      const y = (height / 4) + Math.floor(i / 3) * (height / 4);
      const size = (20 + (i % 3) * 15) * scale;
      const rotation = time * animationSpeed * 0.002 + i * 0.5;
      
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      
      ctx.strokeStyle = colors[i % colors.length];
      ctx.lineWidth = 2;
      ctx.globalAlpha = opacity * (1 - progress) * 0.7;
      
      // Draw different geometric shapes
      const shapeType = i % 4;
      
      if (shapeType === 0) {
        // Triangle
        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.lineTo(-size * 0.866, size * 0.5);
        ctx.lineTo(size * 0.866, size * 0.5);
        ctx.closePath();
        ctx.stroke();
      } else if (shapeType === 1) {
        // Square
        ctx.strokeRect(-size / 2, -size / 2, size, size);
      } else if (shapeType === 2) {
        // Circle
        ctx.beginPath();
        ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Hexagon
        ctx.beginPath();
        for (let j = 0; j < 6; j++) {
          const angle = (j / 6) * Math.PI * 2;
          const px = Math.cos(angle) * size / 2;
          const py = Math.sin(angle) * size / 2;
          if (j === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
      
      ctx.restore();
    }
  }, [getThemeColors, opacity, scale, animationSpeed, width, height]);

  // Particles pattern renderer
  const drawParticles = useCallback((ctx: CanvasRenderingContext2D, time: number, progress: number) => {
    const colors = getThemeColors();
    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
      const x = (width * ((i * 17) % 100) / 100) + Math.sin(time * animationSpeed * 0.001 + i) * 50;
      const y = (height * ((i * 23) % 100) / 100) + Math.cos(time * animationSpeed * 0.0015 + i) * 30;
      const radius = (2 + (i % 5)) * scale;
      const pulse = Math.sin(time * animationSpeed * 0.003 + i * 0.1) * 0.5 + 0.5;
      
      ctx.fillStyle = colors[i % colors.length];
      ctx.globalAlpha = opacity * (1 - progress) * pulse * 0.8;
      
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [getThemeColors, opacity, scale, animationSpeed, width, height]);

  // Noise pattern renderer
  const drawNoise = useCallback((ctx: CanvasRenderingContext2D, time: number, progress: number) => {
    const colors = getThemeColors();
    const imageData = ctx.createImageData(width, height);
    const data = imageData.data;
    
    for (let i = 0; i < data.length; i += 4) {
      const x = (i / 4) % width;
      const y = Math.floor((i / 4) / width);
      
      // Simple noise function
      const noise = Math.sin(x * 0.1 + time * animationSpeed * 0.001) * 
                   Math.cos(y * 0.1 + time * animationSpeed * 0.0015) * 
                   Math.sin((x + y) * 0.05 + time * animationSpeed * 0.002);
      
      const intensity = (noise + 1) * 0.5 * 255 * opacity * (1 - progress);
      
      // Use theme colors
      const colorIndex = Math.floor(Math.abs(noise) * colors.length) % colors.length;
      const color = colors[colorIndex];
      const rgb = hexToRgb(color);
      
      if (rgb) {
        data[i] = rgb.r * (intensity / 255);
        data[i + 1] = rgb.g * (intensity / 255);
        data[i + 2] = rgb.b * (intensity / 255);
        data[i + 3] = intensity * 0.3;
      }
    }
    
    ctx.putImageData(imageData, 0, 0);
  }, [getThemeColors, opacity, animationSpeed, width, height]);

  // Spiral pattern renderer
  const drawSpiral = useCallback((ctx: CanvasRenderingContext2D, time: number, progress: number) => {
    const colors = getThemeColors();
    const centerX = width / 2;
    const centerY = height / 2;
    const maxRadius = Math.min(width, height) / 2 * scale;
    
    ctx.strokeStyle = colors[0];
    ctx.lineWidth = 2;
    ctx.globalAlpha = opacity * (1 - progress) * 0.8;
    
    ctx.beginPath();
    
    const spiralTurns = 5;
    const points = 200;
    
    for (let i = 0; i <= points; i++) {
      const t = i / points;
      const angle = t * spiralTurns * Math.PI * 2 + time * animationSpeed * 0.002;
      const radius = t * maxRadius;
      
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    
    ctx.stroke();
  }, [getThemeColors, opacity, scale, animationSpeed, width, height]);

  // Hexagon pattern renderer
  const drawHexagon = useCallback((ctx: CanvasRenderingContext2D, time: number, progress: number) => {
    const colors = getThemeColors();
    const hexSize = 30 * scale;
    const hexWidth = hexSize * 2;
    const hexHeight = hexSize * Math.sqrt(3);
    
    ctx.strokeStyle = colors[3];
    ctx.lineWidth = 1;
    ctx.globalAlpha = opacity * (1 - progress) * 0.6;
    
    for (let row = 0; row < Math.ceil(height / hexHeight) + 1; row++) {
      for (let col = 0; col < Math.ceil(width / hexWidth) + 1; col++) {
        const x = col * hexWidth * 0.75 + (row % 2) * hexWidth * 0.375;
        const y = row * hexHeight * 0.5;
        
        const pulse = Math.sin(time * animationSpeed * 0.002 + (x + y) * 0.01) * 0.3 + 0.7;
        
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(pulse, pulse);
        
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          const px = Math.cos(angle) * hexSize;
          const py = Math.sin(angle) * hexSize;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        
        ctx.restore();
      }
    }
  }, [getThemeColors, opacity, scale, animationSpeed, width, height]);

  // Helper function to convert hex to RGB
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  };

  // Pattern renderer dispatcher
  const renderPattern = useCallback((
    ctx: CanvasRenderingContext2D, 
    pattern: PatternType, 
    time: number, 
    progress: number = 0
  ) => {
    switch (pattern) {
      case 'waves':
        drawWaves(ctx, time, progress);
        break;
      case 'grid':
        drawGrid(ctx, time, progress);
        break;
      case 'organic':
        drawOrganic(ctx, time, progress);
        break;
      case 'geometric':
        drawGeometric(ctx, time, progress);
        break;
      case 'particles':
        drawParticles(ctx, time, progress);
        break;
      case 'noise':
        drawNoise(ctx, time, progress);
        break;
      case 'spiral':
        drawSpiral(ctx, time, progress);
        break;
      case 'hexagon':
        drawHexagon(ctx, time, progress);
        break;
    }
  }, [drawWaves, drawGrid, drawOrganic, drawGeometric, drawParticles, drawNoise, drawSpiral, drawHexagon]);

  // Draw gradient overlay
  const drawGradientOverlay = useCallback((ctx: CanvasRenderingContext2D) => {
    if (!enableGradient) return;

    const gradColors = getGradientColors();
    const gradient = ctx.createRadialGradient(
      width / 2, height / 2, 0,
      width / 2, height / 2, Math.max(width, height) / 2
    );

    gradColors.forEach((color, index) => {
      gradient.addColorStop(index / (gradColors.length - 1), color);
    });

    ctx.fillStyle = gradient;
    ctx.globalAlpha = 0.5;
    ctx.fillRect(0, 0, width, height);
  }, [enableGradient, getGradientColors, width, height]);

  // Main animation loop
  const animate = useCallback((currentTime: number) => {
    if (!canvasRef.current || patternState.isPaused) return;

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'source-over';

    // Update time
    const newTime = currentTime;
    setPatternState(prev => ({ ...prev, time: newTime }));

    // Render current pattern
    renderPattern(ctx, patternState.currentPattern, newTime, 0);

    // Render morphing pattern if in transition
    if (patternState.morphProgress > 0 && patternState.morphProgress < 1) {
      ctx.globalCompositeOperation = 'screen';
      renderPattern(ctx, patternState.nextPattern, newTime, 1 - patternState.morphProgress);
      
      // Update morph progress
      setPatternState(prev => ({
        ...prev,
        morphProgress: Math.min(prev.morphProgress + morphingSpeed * 0.02, 1)
      }));
    }

    // Draw gradient overlay
    ctx.globalCompositeOperation = 'multiply';
    drawGradientOverlay(ctx);

    // Check if morph is complete
    if (patternState.morphProgress >= 1) {
      setPatternState(prev => ({
        ...prev,
        currentPattern: prev.nextPattern,
        morphProgress: 0
      }));
      
      onPatternChange?.(patternState.nextPattern);
    }

    onAnimationFrame?.(currentTime);

    if (patternState.isAnimating) {
      animationFrameRef.current = requestAnimationFrame(animate);
    }
  }, [
    patternState, 
    morphingSpeed, 
    renderPattern, 
    drawGradientOverlay, 
    onPatternChange, 
    onAnimationFrame,
    width,
    height
  ]);

  // Start animation
  const start = useCallback(() => {
    if (shouldReduceMotion()) return;

    setPatternState(prev => ({ ...prev, isAnimating: true, isPaused: false }));
    
    if (!animationFrameRef.current) {
      animationFrameRef.current = requestAnimationFrame(animate);
    }
  }, [animate, shouldReduceMotion]);

  // Stop animation
  const stop = useCallback(() => {
    setPatternState(prev => ({ ...prev, isAnimating: false, isPaused: false }));
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  }, []);

  // Pause animation
  const pause = useCallback(() => {
    setPatternState(prev => ({ ...prev, isPaused: true }));
  }, []);

  // Resume animation
  const resume = useCallback(() => {
    setPatternState(prev => ({ ...prev, isPaused: false }));
    if (patternState.isAnimating && !animationFrameRef.current) {
      animationFrameRef.current = requestAnimationFrame(animate);
    }
  }, [patternState.isAnimating, animate]);

  // Change pattern
  const changePattern = useCallback((newPattern: PatternType) => {
    if (patterns.includes(newPattern)) {
      setPatternState(prev => ({
        ...prev,
        nextPattern: newPattern,
        morphProgress: prev.currentPattern === newPattern ? 0 : 0.01
      }));
    }
  }, [patterns]);

  // Auto pattern change
  useEffect(() => {
    if (!autoMorph || patterns.length <= 1) return;

    intervalRef.current = window.setInterval(() => {
      const currentIndex = patterns.indexOf(patternState.currentPattern);
      const nextIndex = (currentIndex + 1) % patterns.length;
      changePattern(patterns[nextIndex]);
    }, changeInterval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [autoMorph, patterns, patternState.currentPattern, changeInterval, changePattern]);

  // Initialize canvas
  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = width;
    canvas.height = height;

    // Start animation
    start();

    return () => {
      stop();
    };
  }, [width, height, start, stop]);

  // Theme change effect
  useEffect(() => {
    if (enableThemeSync && patternState.isAnimating) {
      // Trigger a subtle re-render when theme changes
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, width, height);
      }
    }
  }, [theme, enableThemeSync, patternState.isAnimating, width, height]);

  // Expose methods via ref
  useImperativeHandle(ref, () => ({
    changePattern,
    getCurrentPattern: () => patternState.currentPattern,
    start,
    stop,
    pause,
    resume,
    getCanvas: () => canvasRef.current
  }), [changePattern, patternState.currentPattern, start, stop, pause, resume]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stop();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [stop]);

  // Reduced motion fallback
  if (!shouldEnableBackgroundPatterns) {
    return (
      <div
        className={`morphing-background-static ${className}`}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: -1,
          backgroundColor: theme === 'dark' ? 'rgba(59, 130, 246, 0.05)' : 'rgba(29, 78, 216, 0.05)',
          ...style
        }}
        {...getAriaAttributes('background')}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className={`morphing-background ${className}`}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: -1,
        ...style
      }}
      width={width}
      height={height}
      {...getAriaAttributes('background')}
    />
  );
});

MorphingBackground.displayName = 'MorphingBackground';

export default MorphingBackground;