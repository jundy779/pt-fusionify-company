import { Vector2D, ParticleType, ParticleBehavior } from './index';

export interface Particle {
  id: string;
  position: Vector2D;
  velocity: Vector2D;
  size: number;
  color: string;
  opacity: number;
  type: ParticleType;
  lifecycle: ParticleLifecycle;
  rotation: number;
  rotationSpeed: number;
  scale: number;
  targetScale: number;
  age: number;
  maxAge: number;
  trail: Vector2D[];
  magneticForce: Vector2D;
}

export interface ParticleLifecycle {
  phase: 'birth' | 'alive' | 'dying' | 'dead';
  birthTime: number;
  deathTime?: number;
  fadeInDuration: number;
  fadeOutDuration: number;
}

export interface ParticleSystemConfig {
  count: number;
  types: ParticleType[];
  behavior: ParticleBehavior;
  bounds: {
    width: number;
    height: number;
  };
  physics: {
    gravity: Vector2D;
    friction: number;
    bounce: number;
    magnetism: number;
  };
  appearance: {
    sizeRange: [number, number];
    opacityRange: [number, number];
    colors: string[];
    gradients: boolean;
  };
  animation: {
    speed: number;
    rotationSpeed: number;
    scaleVariation: number;
    trailLength: number;
  };
}

export interface ParticleForces {
  gravity: Vector2D;
  wind: Vector2D;
  magnetic: Vector2D;
  repulsion: Vector2D;
  attraction: Vector2D;
}

export interface ParticleRenderer {
  renderParticle(ctx: CanvasRenderingContext2D, particle: Particle): void;
  renderTrail(ctx: CanvasRenderingContext2D, particle: Particle): void;
  renderGlow(ctx: CanvasRenderingContext2D, particle: Particle): void;
}

export interface ParticlePhysics {
  updatePosition(particle: Particle, deltaTime: number, forces: ParticleForces): void;
  updateVelocity(particle: Particle, deltaTime: number, forces: ParticleForces): void;
  handleCollisions(particle: Particle, bounds: { width: number; height: number }): void;
  applyForces(particle: Particle, forces: ParticleForces): void;
}