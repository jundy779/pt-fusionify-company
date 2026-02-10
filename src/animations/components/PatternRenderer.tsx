import React, { useRef, useEffect, useCallback } from 'react';
import { PatternType } from './MorphingBackground';

export interface PatternConfig {
  type: PatternType;
  colors: string[];
  scale: number;
  speed: number;
  opacity: number;
  params?: Record<string, any>;
}

export interface PatternRendererProps {
  /** Pattern configuration */
  config: PatternConfig;
  /** Canvas width */
  width: number;
  /** Canvas height */
  height: number;
  /** Animation time */
  time: number;
  /** Render immediately */
  immediate?: boolean;
  /** Custom CSS class */
  className?: string;
  /** Custom styles */
  style?: React.CSSProperties;
}

export const PatternRenderer: React.FC<PatternRendererProps> = ({
  config,
  width,
  height,
  time,
  immediate = false,
  className = '',
  style = {}
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Advanced wave pattern with multiple harmonics
  const renderAdvancedWaves = useCallback((ctx: CanvasRenderingContext2D) => {
    const { colors, scale, speed, opacity, params = {} } = config;
    const waveCount = params.waveCount || 4;
    const harmonics = params.harmonics || 3;
    
    for (let i = 0; i < waveCount; i++) {
      ctx.beginPath();
      ctx.strokeStyle = colors[i % colors.length];
      ctx.lineWidth = (params.lineWidth || 2) + i;
      ctx.globalAlpha = opacity * (0.8 - i * 0.15);
      
      const baseAmplitude = (params.amplitude || 50) * scale;
      const baseFrequency = (params.frequency || 0.01) * scale;
      const phase = time * speed * 0.001 + i * Math.PI / waveCount;
      
      ctx.moveTo(0, height / 2);
      
      for (let x = 0; x <= width; x += 2) {
        let y = height / 2;
        
        // Add multiple harmonics for complex wave
        for (let h = 1; h <= harmonics; h++) {
          const amplitude = baseAmplitude / h;
          const frequency = baseFrequency * h;
          const harmonicPhase = phase * h;
          
          y += Math.sin(x * frequency + harmonicPhase) * amplitude;
        }
        
        ctx.lineTo(x, y);
      }
      
      ctx.stroke();
    }
  }, [config, width, height, time]);

  // Animated grid with dynamic cells
  const renderDynamicGrid = useCallback((ctx: CanvasRenderingContext2D) => {
    const { colors, scale, speed, opacity, params = {} } = config;
    const cellSize = (params.cellSize || 40) * scale;
    const animationOffset = (time * speed * 0.05) % cellSize;
    
    // Grid lines
    ctx.strokeStyle = colors[0];
    ctx.lineWidth = params.lineWidth || 1;
    ctx.globalAlpha = opacity * 0.3;
    
    // Vertical lines
    for (let x = -animationOffset; x <= width + cellSize; x += cellSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    
    // Horizontal lines
    for (let y = -animationOffset; y <= height + cellSize; y += cellSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    
    // Animated cells
    const cellTypes = params.cellTypes || ['circle', 'square', 'triangle'];
    
    for (let x = -animationOffset; x <= width + cellSize; x += cellSize) {
      for (let y = -animationOffset; y <= height + cellSize; y += cellSize) {
        const cellIndex = Math.floor((x + y) / cellSize) % cellTypes.length;
        const cellType = cellTypes[cellIndex];
        const colorIndex = Math.floor((x + y) / cellSize) % colors.length;
        
        const pulse = Math.sin(time * speed * 0.003 + (x + y) * 0.01) * 0.5 + 0.5;
        const size = (params.cellContentSize || 8) * scale * (0.5 + pulse * 0.5);
        
        ctx.fillStyle = colors[colorIndex];
        ctx.globalAlpha = opacity * pulse;
        
        ctx.save();
        ctx.translate(x, y);
        
        if (cellType === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, size, 0, Math.PI * 2);
          ctx.fill();
        } else if (cellType === 'square') {
          ctx.fillRect(-size / 2, -size / 2, size, size);
        } else if (cellType === 'triangle') {
          ctx.beginPath();
          ctx.moveTo(0, -size);
          ctx.lineTo(-size * 0.866, size * 0.5);
          ctx.lineTo(size * 0.866, size * 0.5);
          ctx.closePath();
          ctx.fill();
        }
        
        ctx.restore();
      }
    }
  }, [config, width, height, time]);

  // Flowing organic shapes with metaballs
  const renderFlowingOrganic = useCallback((ctx: CanvasRenderingContext2D) => {
    const { colors, scale, speed, opacity, params = {} } = config;
    const blobCount = params.blobCount || 6;
    const metaballThreshold = params.threshold || 0.5;
    
    // Create metaball field
    const resolution = params.resolution || 4;
    const fieldWidth = Math.ceil(width / resolution);
    const fieldHeight = Math.ceil(height / resolution);
    const field = new Array(fieldWidth * fieldHeight);
    
    // Calculate metaball influences
    for (let i = 0; i < fieldWidth * fieldHeight; i++) {
      const x = (i % fieldWidth) * resolution;
      const y = Math.floor(i / fieldWidth) * resolution;
      let influence = 0;
      
      for (let b = 0; b < blobCount; b++) {
        const blobX = width * (0.2 + (b * 0.12)) + Math.sin(time * speed * 0.001 + b * 2) * 100 * scale;
        const blobY = height * (0.3 + Math.sin(time * speed * 0.0015 + b) * 0.4);
        const blobRadius = (30 + b * 8) * scale;
        
        const dx = x - blobX;
        const dy = y - blobY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
          influence += (blobRadius * blobRadius) / (distance * distance);
        }
      }
      
      field[i] = influence;
    }
    
    // Render metaball contours
    ctx.fillStyle = colors[0];
    ctx.globalAlpha = opacity;
    
    for (let i = 0; i < fieldWidth - 1; i++) {
      for (let j = 0; j < fieldHeight - 1; j++) {
        const index = j * fieldWidth + i;
        
        if (field[index] > metaballThreshold) {
          const x = i * resolution;
          const y = j * resolution;
          
          // Smooth the edges based on neighboring values
          const smoothness = Math.min(field[index] / metaballThreshold, 2) - 1;
          const alpha = opacity * smoothness;
          
          ctx.globalAlpha = alpha;
          ctx.fillRect(x, y, resolution, resolution);
        }
      }
    }
  }, [config, width, height, time]);

  // Complex geometric mandala
  const renderMandala = useCallback((ctx: CanvasRenderingContext2D) => {
    const { colors, scale, speed, opacity, params = {} } = config;
    const centerX = width / 2;
    const centerY = height / 2;
    const layers = params.layers || 5;
    const symmetry = params.symmetry || 8;
    
    ctx.save();
    ctx.translate(centerX, centerY);
    
    for (let layer = 0; layer < layers; layer++) {
      const radius = (20 + layer * 30) * scale;
      const rotation = time * speed * 0.001 * (layer % 2 === 0 ? 1 : -1);
      
      ctx.strokeStyle = colors[layer % colors.length];
      ctx.lineWidth = params.lineWidth || 2;
      ctx.globalAlpha = opacity * (1 - layer * 0.15);
      
      for (let i = 0; i < symmetry; i++) {
        const angle = (i / symmetry) * Math.PI * 2 + rotation;
        
        ctx.save();
        ctx.rotate(angle);
        
        // Draw petal-like shapes
        ctx.beginPath();
        ctx.moveTo(radius * 0.3, 0);
        
        const controlPoints = params.controlPoints || 4;
        for (let p = 0; p <= controlPoints; p++) {
          const t = p / controlPoints;
          const r = radius * (0.3 + 0.7 * Math.sin(t * Math.PI));
          const a = t * Math.PI * 0.5;
          
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          
          if (p === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        
        ctx.stroke();
        ctx.restore();
      }
    }
    
    ctx.restore();
  }, [config, width, height, time]);

  // Particle field with physics
  const renderParticleField = useCallback((ctx: CanvasRenderingContext2D) => {
    const { colors, scale, speed, opacity, params = {} } = config;
    const particleCount = params.particleCount || 100;
    const connectionDistance = (params.connectionDistance || 80) * scale;
    
    // Generate particle positions
    const particles = [];
    for (let i = 0; i < particleCount; i++) {
      const baseX = (width * ((i * 17) % 100) / 100);
      const baseY = (height * ((i * 23) % 100) / 100);
      
      const x = baseX + Math.sin(time * speed * 0.001 + i * 0.1) * 50 * scale;
      const y = baseY + Math.cos(time * speed * 0.0015 + i * 0.15) * 30 * scale;
      
      particles.push({ x, y, id: i });
    }
    
    // Draw connections
    ctx.strokeStyle = colors[1];
    ctx.lineWidth = 1;
    
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < connectionDistance) {
          const alpha = opacity * (1 - distance / connectionDistance) * 0.3;
          ctx.globalAlpha = alpha;
          
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
    
    // Draw particles
    particles.forEach((particle, index) => {
      const radius = (params.particleSize || 3) * scale;
      const pulse = Math.sin(time * speed * 0.003 + index * 0.1) * 0.3 + 0.7;
      
      ctx.fillStyle = colors[index % colors.length];
      ctx.globalAlpha = opacity * pulse;
      
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, radius * pulse, 0, Math.PI * 2);
      ctx.fill();
    });
  }, [config, width, height, time]);

  // Render pattern based on type
  const renderPattern = useCallback(() => {
    if (!canvasRef.current) return;
    
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Set canvas size if needed
    if (canvasRef.current.width !== width || canvasRef.current.height !== height) {
      canvasRef.current.width = width;
      canvasRef.current.height = height;
    }
    
    // Render based on pattern type
    switch (config.type) {
      case 'waves':
        renderAdvancedWaves(ctx);
        break;
      case 'grid':
        renderDynamicGrid(ctx);
        break;
      case 'organic':
        renderFlowingOrganic(ctx);
        break;
      case 'geometric':
        renderMandala(ctx);
        break;
      case 'particles':
        renderParticleField(ctx);
        break;
      default:
        // Fallback to simple pattern
        ctx.fillStyle = config.colors[0];
        ctx.globalAlpha = config.opacity;
        ctx.fillRect(0, 0, width, height);
    }
  }, [config, width, height, time, renderAdvancedWaves, renderDynamicGrid, renderFlowingOrganic, renderMandala, renderParticleField]);

  // Render on mount and when dependencies change
  useEffect(() => {
    renderPattern();
  }, [renderPattern]);

  // Immediate render if requested
  useEffect(() => {
    if (immediate) {
      renderPattern();
    }
  }, [immediate, renderPattern]);

  return (
    <canvas
      ref={canvasRef}
      className={`pattern-renderer ${className}`}
      style={{
        display: 'block',
        ...style
      }}
      width={width}
      height={height}
    />
  );
};

export default PatternRenderer;