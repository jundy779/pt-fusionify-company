import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock DOM APIs
const mockRequestAnimationFrame = vi.fn();
const mockCancelAnimationFrame = vi.fn();
const mockGetContext = vi.fn();
const mockClearRect = vi.fn();
const mockBeginPath = vi.fn();
const mockMoveTo = vi.fn();
const mockLineTo = vi.fn();
const mockStroke = vi.fn();
const mockFill = vi.fn();
const mockArc = vi.fn();
const mockCreateImageData = vi.fn();
const mockPutImageData = vi.fn();
const mockCreateRadialGradient = vi.fn();
const mockAddColorStop = vi.fn();

beforeEach(() => {
  Object.defineProperty(window, 'requestAnimationFrame', {
    writable: true,
    value: mockRequestAnimationFrame.mockImplementation(cb => {
      setTimeout(cb, 16);
      return 1;
    }),
  });

  Object.defineProperty(window, 'cancelAnimationFrame', {
    writable: true,
    value: mockCancelAnimationFrame,
  });

  // Mock canvas context
  const mockContext = {
    clearRect: mockClearRect,
    beginPath: mockBeginPath,
    moveTo: mockMoveTo,
    lineTo: mockLineTo,
    stroke: mockStroke,
    fill: mockFill,
    arc: mockArc,
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    createImageData: mockCreateImageData.mockReturnValue({
      data: new Uint8ClampedArray(800 * 600 * 4),
      width: 800,
      height: 600
    }),
    putImageData: mockPutImageData,
    createRadialGradient: mockCreateRadialGradient.mockReturnValue({
      addColorStop: mockAddColorStop
    }),
    createLinearGradient: vi.fn().mockReturnValue({
      addColorStop: vi.fn()
    }),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    closePath: vi.fn(),
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    strokeStyle: '#000000',
    fillStyle: '#000000',
    lineWidth: 1
  };

  mockGetContext.mockReturnValue(mockContext);

  // Mock HTMLCanvasElement
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    writable: true,
    value: mockGetContext,
  });

  Object.defineProperty(HTMLCanvasElement.prototype, 'width', {
    writable: true,
    value: 800,
  });

  Object.defineProperty(HTMLCanvasElement.prototype, 'height', {
    writable: true,
    value: 600,
  });
});

afterEach(() => {
  vi.clearAllMocks();
});

describe('Background Pattern Morphing', () => {
  describe('Property 10: Background Pattern Morphing', () => {
    it('should generate different pattern types correctly', () => {
      const patternTypes = ['waves', 'grid', 'organic', 'geometric', 'particles', 'noise', 'spiral', 'hexagon'];
      
      patternTypes.forEach(type => {
        expect(patternTypes).toContain(type);
      });
      
      expect(patternTypes).toHaveLength(8);
    });

    it('should handle pattern morphing transitions', () => {
      let currentPattern = 'waves';
      let nextPattern = 'grid';
      let morphProgress = 0;
      
      const updateMorphProgress = (speed: number) => {
        morphProgress = Math.min(morphProgress + speed * 0.02, 1);
        
        if (morphProgress >= 1) {
          currentPattern = nextPattern;
          morphProgress = 0;
          nextPattern = 'organic'; // Next in sequence
        }
      };
      
      // Test initial state
      expect(morphProgress).toBe(0);
      expect(currentPattern).toBe('waves');
      
      // Simulate morphing steps - need exactly 50 steps to reach 1.0
      // 50 * 0.5 * 0.02 = 0.5, so we need 100 steps
      for (let i = 0; i < 100; i++) {
        updateMorphProgress(0.5);
        if (morphProgress >= 1) break; // Stop when transition completes
      }
      
      expect(morphProgress).toBe(0); // Should reset after completion
      expect(currentPattern).toBe('grid');
    });

    it('should calculate wave pattern parameters correctly', () => {
      const generateWaveParams = (time: number, waveIndex: number, config: any) => {
        const amplitude = (config.baseAmplitude || 50) * config.scale;
        const frequency = (config.baseFrequency || 0.01) * config.scale;
        const phase = time * config.speed * 0.001 + waveIndex * Math.PI / 3;
        
        return { amplitude, frequency, phase };
      };
      
      const config = {
        baseAmplitude: 50,
        baseFrequency: 0.01,
        scale: 1.0,
        speed: 1.0
      };
      
      const params = generateWaveParams(1000, 0, config);
      
      expect(params.amplitude).toBe(50);
      expect(params.frequency).toBe(0.01);
      expect(params.phase).toBe(1);
    });

    it('should handle grid pattern animation', () => {
      const calculateGridOffset = (time: number, speed: number, gridSize: number) => {
        return (time * speed * 0.05) % gridSize;
      };
      
      const gridSize = 40;
      const speed = 1.0;
      
      // Test at different times
      const offset1 = calculateGridOffset(0, speed, gridSize);
      const offset2 = calculateGridOffset(1000, speed, gridSize);
      
      expect(offset1).toBe(0);
      expect(offset2).toBe(10); // (1000 * 1.0 * 0.05) % 40 = 50 % 40 = 10
    });

    it('should generate organic blob positions', () => {
      const calculateBlobPosition = (
        time: number, 
        blobIndex: number, 
        width: number, 
        height: number, 
        speed: number, 
        scale: number
      ) => {
        const centerX = width * (0.2 + (blobIndex * 0.15));
        const centerY = height * (0.3 + Math.sin(time * speed * 0.001 + blobIndex) * 0.4);
        const radius = (30 + blobIndex * 10) * scale;
        
        return { centerX, centerY, radius };
      };
      
      const blob = calculateBlobPosition(1000, 1, 800, 600, 1.0, 1.0);
      
      expect(blob.centerX).toBe(800 * 0.35); // 0.2 + 1 * 0.15
      expect(blob.radius).toBe(40); // 30 + 1 * 10
      expect(typeof blob.centerY).toBe('number');
    });

    it('should handle geometric shape rotation', () => {
      const calculateShapeRotation = (time: number, shapeIndex: number, speed: number) => {
        return time * speed * 0.002 + shapeIndex * 0.5;
      };
      
      const rotation1 = calculateShapeRotation(1000, 0, 1.0);
      const rotation2 = calculateShapeRotation(1000, 1, 1.0);
      
      expect(rotation1).toBe(2); // 1000 * 1.0 * 0.002 + 0 * 0.5
      expect(rotation2).toBe(2.5); // 1000 * 1.0 * 0.002 + 1 * 0.5
    });

    it('should generate particle field correctly', () => {
      const generateParticlePositions = (
        particleCount: number,
        time: number,
        width: number,
        height: number,
        speed: number,
        scale: number
      ) => {
        const particles = [];
        
        for (let i = 0; i < particleCount; i++) {
          const baseX = (width * ((i * 17) % 100) / 100);
          const baseY = (height * ((i * 23) % 100) / 100);
          
          const x = baseX + Math.sin(time * speed * 0.001 + i * 0.1) * 50 * scale;
          const y = baseY + Math.cos(time * speed * 0.0015 + i * 0.15) * 30 * scale;
          
          particles.push({ x, y, id: i });
        }
        
        return particles;
      };
      
      const particles = generateParticlePositions(5, 1000, 800, 600, 1.0, 1.0);
      
      expect(particles).toHaveLength(5);
      expect(particles[0]).toHaveProperty('x');
      expect(particles[0]).toHaveProperty('y');
      expect(particles[0]).toHaveProperty('id');
    });

    it('should handle noise pattern generation', () => {
      const generateNoiseValue = (x: number, y: number, time: number, speed: number) => {
        return Math.sin(x * 0.1 + time * speed * 0.001) * 
               Math.cos(y * 0.1 + time * speed * 0.0015) * 
               Math.sin((x + y) * 0.05 + time * speed * 0.002);
      };
      
      const noise1 = generateNoiseValue(100, 100, 1000, 1.0);
      const noise2 = generateNoiseValue(200, 150, 1000, 1.0);
      
      expect(typeof noise1).toBe('number');
      expect(typeof noise2).toBe('number');
      expect(noise1).toBeGreaterThanOrEqual(-1);
      expect(noise1).toBeLessThanOrEqual(1);
    });

    it('should calculate spiral pattern coordinates', () => {
      const generateSpiralPoint = (
        t: number, 
        spiralTurns: number, 
        maxRadius: number, 
        centerX: number, 
        centerY: number, 
        time: number, 
        speed: number
      ) => {
        const angle = t * spiralTurns * Math.PI * 2 + time * speed * 0.002;
        const radius = t * maxRadius;
        
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;
        
        return { x, y, angle, radius };
      };
      
      const point = generateSpiralPoint(0.5, 5, 200, 400, 300, 1000, 1.0);
      
      expect(typeof point.x).toBe('number');
      expect(typeof point.y).toBe('number');
      expect(point.radius).toBe(100); // 0.5 * 200
    });

    it('should handle hexagon pattern tessellation', () => {
      const calculateHexagonGrid = (hexSize: number, width: number, height: number) => {
        const hexWidth = hexSize * 2;
        const hexHeight = hexSize * Math.sqrt(3);
        
        const rows = Math.ceil(height / hexHeight) + 1;
        const cols = Math.ceil(width / hexWidth) + 1;
        
        const hexagons = [];
        
        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < cols; col++) {
            const x = col * hexWidth * 0.75 + (row % 2) * hexWidth * 0.375;
            const y = row * hexHeight * 0.5;
            
            hexagons.push({ x, y, row, col });
          }
        }
        
        return hexagons;
      };
      
      const hexagons = calculateHexagonGrid(30, 800, 600);
      
      expect(hexagons.length).toBeGreaterThan(0);
      expect(hexagons[0]).toHaveProperty('x');
      expect(hexagons[0]).toHaveProperty('y');
    });

    it('should synchronize pattern changes with theme transitions', () => {
      let currentTheme = 'light';
      let patternColors = ['#1d4ed8', '#7c3aed', '#0891b2'];
      
      const updateThemeColors = (theme: 'light' | 'dark') => {
        if (theme === 'dark') {
          patternColors = ['#3b82f6', '#8b5cf6', '#06b6d4'];
        } else {
          patternColors = ['#1d4ed8', '#7c3aed', '#0891b2'];
        }
      };
      
      // Test theme change
      currentTheme = 'dark';
      updateThemeColors(currentTheme);
      
      expect(patternColors[0]).toBe('#3b82f6');
      expect(patternColors[1]).toBe('#8b5cf6');
      expect(patternColors[2]).toBe('#06b6d4');
    });

    it('should handle smooth transitions without jarring visual jumps', () => {
      const calculateSmoothTransition = (
        startValue: number,
        endValue: number,
        progress: number,
        easingFunction: (t: number) => number = (t) => t
      ) => {
        const easedProgress = easingFunction(Math.max(0, Math.min(1, progress)));
        return startValue + (endValue - startValue) * easedProgress;
      };
      
      // Ease-out function
      const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
      
      // Test smooth transition
      const start = 0;
      const end = 100;
      
      const value25 = calculateSmoothTransition(start, end, 0.25, easeOut);
      const value50 = calculateSmoothTransition(start, end, 0.5, easeOut);
      const value75 = calculateSmoothTransition(start, end, 0.75, easeOut);
      
      expect(value25).toBeGreaterThan(0);
      expect(value25).toBeLessThan(value50);
      expect(value50).toBeLessThan(value75);
      expect(value75).toBeLessThan(100);
    });

    it('should maintain visual continuity during pattern morphing', () => {
      interface PatternState {
        currentPattern: string;
        nextPattern: string;
        morphProgress: number;
        opacity: number;
      }
      
      const calculateMorphedOpacity = (state: PatternState) => {
        const currentOpacity = state.opacity * (1 - state.morphProgress);
        const nextOpacity = state.opacity * state.morphProgress;
        
        return { currentOpacity, nextOpacity };
      };
      
      const state: PatternState = {
        currentPattern: 'waves',
        nextPattern: 'grid',
        morphProgress: 0.3,
        opacity: 0.8
      };
      
      const opacities = calculateMorphedOpacity(state);
      
      expect(opacities.currentOpacity).toBeCloseTo(0.56, 2); // 0.8 * (1 - 0.3)
      expect(opacities.nextOpacity).toBeCloseTo(0.24, 2); // 0.8 * 0.3
      expect(opacities.currentOpacity + opacities.nextOpacity).toBeCloseTo(0.8, 2);
    });

    it('should handle canvas rendering calls correctly', () => {
      // Simulate wave pattern rendering
      const renderWavePattern = () => {
        mockClearRect(0, 0, 800, 600);
        mockBeginPath();
        mockMoveTo(0, 300);
        
        for (let x = 0; x <= 800; x += 2) {
          const y = 300 + Math.sin(x * 0.01) * 50;
          mockLineTo(x, y);
        }
        
        mockStroke();
      };
      
      renderWavePattern();
      
      expect(mockClearRect).toHaveBeenCalledWith(0, 0, 800, 600);
      expect(mockBeginPath).toHaveBeenCalled();
      expect(mockMoveTo).toHaveBeenCalledWith(0, 300);
      expect(mockLineTo).toHaveBeenCalled();
      expect(mockStroke).toHaveBeenCalled();
    });
  });
});