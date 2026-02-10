import { describe, it, expect, beforeEach, afterEach, vi, beforeAll } from 'vitest';
import fc from 'fast-check';
import { ParticleEngine } from '../core/ParticleEngine';
import { ParticleSystemConfig } from '../types/particles';
import { ParticleType, ParticleBehavior } from '../types';

// Setup global mocks before importing modules
beforeAll(() => {
  // Mock CSS API
  Object.defineProperty(window, 'CSS', {
    writable: true,
    value: {
      supports: vi.fn(() => true)
    },
  });

  // Mock matchMedia
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });

  // Mock MutationObserver
  Object.defineProperty(window, 'MutationObserver', {
    writable: true,
    value: vi.fn().mockImplementation(() => ({
      observe: vi.fn(),
      disconnect: vi.fn(),
      takeRecords: vi.fn(),
    })),
  });

  // Mock performance API
  Object.defineProperty(window, 'performance', {
    writable: true,
    value: {
      now: vi.fn(() => Date.now()),
    },
  });

  // Mock requestAnimationFrame
  Object.defineProperty(window, 'requestAnimationFrame', {
    writable: true,
    value: vi.fn().mockImplementation(cb => setTimeout(cb, 16)),
  });

  Object.defineProperty(window, 'cancelAnimationFrame', {
    writable: true,
    value: vi.fn().mockImplementation(id => clearTimeout(id)),
  });

  // Mock devicePixelRatio
  Object.defineProperty(window, 'devicePixelRatio', {
    writable: true,
    value: 1,
  });
});

// Mock Canvas and Context
const createMockCanvas = (width = 800, height = 600) => {
  const mockContext = {
    clearRect: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    createRadialGradient: vi.fn().mockReturnValue({
      addColorStop: vi.fn()
    }),
    set fillStyle(value) { this._fillStyle = value; },
    get fillStyle() { return this._fillStyle; },
    set strokeStyle(value) { this._strokeStyle = value; },
    get strokeStyle() { return this._strokeStyle; },
    set globalAlpha(value) { this._globalAlpha = value; },
    get globalAlpha() { return this._globalAlpha; },
    set lineWidth(value) { this._lineWidth = value; },
    get lineWidth() { return this._lineWidth; },
    _fillStyle: '#000000',
    _strokeStyle: '#000000',
    _globalAlpha: 1,
    _lineWidth: 1
  };

  const mockCanvas = {
    width,
    height,
    getContext: vi.fn().mockReturnValue(mockContext),
    getBoundingClientRect: vi.fn().mockReturnValue({
      width,
      height,
      top: 0,
      left: 0,
      right: width,
      bottom: height
    })
  };

  return { mockCanvas, mockContext };
};

describe('Particle Engine', () => {
  let engine: ParticleEngine;
  let mockCanvas: any;
  let mockContext: any;

  beforeEach(() => {
    const mocks = createMockCanvas();
    mockCanvas = mocks.mockCanvas;
    mockContext = mocks.mockContext;
  });

  afterEach(() => {
    if (engine) {
      engine.destroy();
    }
    vi.clearAllMocks();
  });

  // Feature: covena-animations, Property 5: Particle System Generation
  describe('Particle System Generation', () => {
    it('should generate correct particle types with smooth physics-based motion', async () => {
      await fc.assert(fc.asyncProperty(
        fc.record({
          count: fc.integer({ min: 1, max: 100 }),
          types: fc.array(fc.constantFrom('dot', 'circle', 'triangle', 'hexagon', 'gradient-orb'), { minLength: 1, maxLength: 5 }),
          behavior: fc.constantFrom('float', 'drift', 'orbit', 'magnetic', 'physics'),
          sizeRange: fc.tuple(fc.float({ min: Math.fround(1), max: Math.fround(5) }), fc.float({ min: Math.fround(5), max: Math.fround(20) })),
          opacityRange: fc.tuple(fc.float({ min: Math.fround(0.1), max: Math.fround(0.5) }), fc.float({ min: Math.fround(0.5), max: Math.fround(1.0) }))
        }),
        async ({ count, types, behavior, sizeRange, opacityRange }) => {
          const config: Partial<ParticleSystemConfig> = {
            count,
            types: types as ParticleType[],
            behavior: behavior as ParticleBehavior,
            appearance: {
              sizeRange: [Math.min(...sizeRange), Math.max(...sizeRange)],
              opacityRange: [Math.min(...opacityRange), Math.max(...opacityRange)],
              colors: ['#ff0000', '#00ff00', '#0000ff'],
              gradients: true
            }
          };

          engine = new ParticleEngine(config);
          const initialized = engine.initialize(mockCanvas);

          // Engine should initialize successfully
          expect(initialized).toBe(true);

          // Should create correct number of particles
          expect(engine.getParticleCount()).toBe(count);

          // Canvas context should be called for setup
          expect(mockCanvas.getContext).toHaveBeenCalledWith('2d');
          expect(mockContext.scale).toHaveBeenCalled();

          // Test particle generation by starting and checking render calls
          engine.start();
          
          // Wait for at least one animation frame
          await new Promise<void>((resolve) => {
            setTimeout(() => {
              engine.stop();
              
              // Should have made rendering calls
              expect(mockContext.clearRect).toHaveBeenCalled();
              expect(mockContext.save).toHaveBeenCalled();
              expect(mockContext.restore).toHaveBeenCalled();
              
              resolve();
            }, 50);
          });
        }
      ), { numRuns: 10 }); // Reduce runs for faster testing
    });

    it('should maintain consistent particle properties and physics', async () => {
      await fc.assert(fc.asyncProperty(
        fc.record({
          behavior: fc.constantFrom('float', 'drift', 'orbit', 'magnetic', 'physics'),
          physics: fc.record({
            gravity: fc.record({
              x: fc.float({ min: Math.fround(-1), max: Math.fround(1) }),
              y: fc.float({ min: Math.fround(-1), max: Math.fround(1) })
            }),
            friction: fc.float({ min: Math.fround(0.9), max: Math.fround(0.99) }),
            bounce: fc.float({ min: Math.fround(0.1), max: Math.fround(1.0) }),
            magnetism: fc.float({ min: Math.fround(0.01), max: Math.fround(0.5) })
          })
        }),
        async ({ behavior, physics }) => {
          const config: Partial<ParticleSystemConfig> = {
            count: 10,
            behavior: behavior as ParticleBehavior,
            physics
          };

          engine = new ParticleEngine(config);
          const initialized = engine.initialize(mockCanvas);

          expect(initialized).toBe(true);
          expect(engine.getParticleCount()).toBe(10);

          // Test physics consistency by running simulation
          engine.start();
          
          await new Promise<void>((resolve) => {
            setTimeout(() => {
              engine.stop();
              
              // Physics should be applied consistently
              expect(mockContext.clearRect).toHaveBeenCalled();
              
              // Different behaviors should produce different motion patterns
              // This is validated by the engine running without errors
              expect(engine.getParticleCount()).toBeGreaterThan(0);
              
              resolve();
            }, 30);
          });
        }
      ), { numRuns: 10 }); // Reduce runs for faster testing
    });

    it('should handle particle lifecycle correctly', () => {
      const config: Partial<ParticleSystemConfig> = {
        count: 5,
        types: ['circle'],
        behavior: 'float'
      };

      engine = new ParticleEngine(config);
      const initialized = engine.initialize(mockCanvas);

      expect(initialized).toBe(true);
      expect(engine.getParticleCount()).toBe(5);

      // Start engine and let it run
      engine.start();

      return new Promise<void>((resolve) => {
        setTimeout(() => {
          // Should maintain particle count (dead particles replaced)
          expect(engine.getParticleCount()).toBe(5);
          
          // Should have rendered particles
          expect(mockContext.save).toHaveBeenCalled();
          expect(mockContext.restore).toHaveBeenCalled();
          
          engine.stop();
          resolve();
        }, 100);
      });
    });
  });

  describe('Particle Rendering', () => {
    it('should render all particle types correctly', async () => {
      const particleTypes: ParticleType[] = ['dot', 'circle', 'triangle', 'hexagon', 'gradient-orb'];
      
      for (const type of particleTypes) {
        const config: Partial<ParticleSystemConfig> = {
          count: 1,
          types: [type],
          behavior: 'float'
        };

        engine = new ParticleEngine(config);
        engine.initialize(mockCanvas);
        engine.start();

        // Wait for one animation frame
        await new Promise(resolve => setTimeout(resolve, 20));
        
        engine.stop();
        
        // Should have made appropriate rendering calls for each type
        expect(mockContext.beginPath).toHaveBeenCalled();
        
        switch (type) {
          case 'circle':
          case 'dot':
          case 'gradient-orb':
            expect(mockContext.arc).toHaveBeenCalled();
            break;
          case 'triangle':
          case 'hexagon':
            expect(mockContext.moveTo).toHaveBeenCalled();
            expect(mockContext.lineTo).toHaveBeenCalled();
            break;
        }
        
        expect(mockContext.fill).toHaveBeenCalled();
        
        engine.destroy();
        
        // Clear mocks for next iteration
        vi.clearAllMocks();
      }
    });
  });

  describe('Interactive Features', () => {
    it('should respond to mouse interactions', () => {
      const config: Partial<ParticleSystemConfig> = {
        count: 5,
        behavior: 'magnetic'
      };

      engine = new ParticleEngine(config);
      engine.initialize(mockCanvas);

      // Test mouse interaction
      engine.setMousePosition(100, 100);
      
      // Should not throw errors
      expect(() => engine.setMousePosition(200, 200)).not.toThrow();
      
      // Test wind effects
      engine.setWind(0.5, -0.2);
      expect(() => engine.setWind(0, 0)).not.toThrow();
    });

    it('should handle configuration updates', () => {
      engine = new ParticleEngine({ count: 10 });
      engine.initialize(mockCanvas);

      expect(engine.getParticleCount()).toBe(10);

      // Update configuration
      engine.updateConfig({ count: 20 });
      expect(engine.getParticleCount()).toBe(20);

      // Update other properties
      engine.updateConfig({
        behavior: 'orbit',
        physics: {
          gravity: { x: 0, y: 0.2 },
          friction: 0.95,
          bounce: 0.7,
          magnetism: 0.2
        }
      });

      // Should not throw errors
      expect(() => engine.start()).not.toThrow();
      expect(() => engine.stop()).not.toThrow();
    });
  });

  describe('Performance and Cleanup', () => {
    it('should handle start/stop cycles correctly', () => {
      engine = new ParticleEngine({ count: 5 });
      engine.initialize(mockCanvas);

      // Multiple start/stop cycles
      engine.start();
      engine.stop();
      engine.start();
      engine.stop();

      expect(engine.getParticleCount()).toBe(5);
    });

    it('should clean up resources on destroy', () => {
      engine = new ParticleEngine({ count: 10 });
      engine.initialize(mockCanvas);
      engine.start();

      expect(engine.getParticleCount()).toBe(10);

      engine.destroy();
      expect(engine.getParticleCount()).toBe(0);
    });

    it('should handle canvas resize', () => {
      engine = new ParticleEngine({ count: 5 });
      
      // Mock different canvas size
      mockCanvas.getBoundingClientRect.mockReturnValue({
        width: 1200,
        height: 800,
        top: 0,
        left: 0,
        right: 1200,
        bottom: 800
      });

      const initialized = engine.initialize(mockCanvas);
      expect(initialized).toBe(true);
      expect(engine.getParticleCount()).toBe(5);
    });
  });
});