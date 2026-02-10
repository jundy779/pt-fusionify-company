import { Particle, ParticleSystemConfig, ParticleForces, ParticleLifecycle } from '../types/particles';
import { Vector2D, ParticleType, ParticleBehavior } from '../types';
import { themeAdapter } from '../utils/themeAdapter';
import { animationConfig } from '../config/animationConfig';

export class ParticleEngine {
  private particles: Particle[] = [];
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private animationFrame: number | null = null;
  private lastTime = 0;
  private isRunning = false;
  private config: ParticleSystemConfig;
  private forces: ParticleForces;

  constructor(config: Partial<ParticleSystemConfig> = {}) {
    this.config = this.createDefaultConfig(config);
    this.forces = this.createDefaultForces();
    this.setupThemeListener();
  }

  private createDefaultConfig(userConfig: Partial<ParticleSystemConfig>): ParticleSystemConfig {
    const animConfig = animationConfig.getConfig();
    
    return {
      count: userConfig.count || animConfig.performance.maxParticles,
      types: userConfig.types || ['circle', 'dot', 'triangle'],
      behavior: userConfig.behavior || 'float',
      bounds: userConfig.bounds || { width: 800, height: 600 },
      physics: {
        gravity: { x: 0, y: 0.1 },
        friction: 0.99,
        bounce: 0.8,
        magnetism: 0.1,
        ...userConfig.physics
      },
      appearance: {
        sizeRange: [2, 8],
        opacityRange: [0.3, 0.8],
        colors: [],
        gradients: true,
        ...userConfig.appearance
      },
      animation: {
        speed: 1.0,
        rotationSpeed: 0.02,
        scaleVariation: 0.2,
        trailLength: 10,
        ...userConfig.animation
      }
    };
  }

  private createDefaultForces(): ParticleForces {
    return {
      gravity: { x: 0, y: 0 },
      wind: { x: 0, y: 0 },
      magnetic: { x: 0, y: 0 },
      repulsion: { x: 0, y: 0 },
      attraction: { x: 0, y: 0 }
    };
  }

  private setupThemeListener() {
    themeAdapter.onThemeChange((theme) => {
      this.config.appearance.colors = theme.colors.particles;
      this.updateParticleColors();
    });
  }

  private updateParticleColors() {
    this.particles.forEach((particle, index) => {
      particle.color = themeAdapter.getParticleColor(index);
    });
  }

  initialize(canvas: HTMLCanvasElement): boolean {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    
    if (!this.ctx) {
      console.error('Failed to get 2D context from canvas');
      return false;
    }

    // Set canvas size
    this.updateCanvasSize();
    
    // Create initial particles
    this.createParticles();
    
    return true;
  }

  private updateCanvasSize() {
    if (!this.canvas) return;
    
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    
    if (this.ctx) {
      this.ctx.scale(dpr, dpr);
    }
    
    this.config.bounds = {
      width: rect.width,
      height: rect.height
    };
  }

  private createParticles() {
    this.particles = [];
    
    for (let i = 0; i < this.config.count; i++) {
      const particle = this.createParticle(i);
      this.particles.push(particle);
    }
  }

  private createParticle(index: number): Particle {
    const type = this.config.types[Math.floor(Math.random() * this.config.types.length)];
    const size = this.randomBetween(this.config.appearance.sizeRange[0], this.config.appearance.sizeRange[1]);
    const opacity = this.randomBetween(this.config.appearance.opacityRange[0], this.config.appearance.opacityRange[1]);
    
    return {
      id: `particle-${index}-${Date.now()}`,
      position: {
        x: Math.random() * this.config.bounds.width,
        y: Math.random() * this.config.bounds.height
      },
      velocity: this.getInitialVelocity(type),
      size,
      color: themeAdapter.getParticleColor(index),
      opacity,
      type,
      lifecycle: this.createLifecycle(),
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * this.config.animation.rotationSpeed,
      scale: 1,
      targetScale: 1 + (Math.random() - 0.5) * this.config.animation.scaleVariation,
      age: 0,
      maxAge: 10000 + Math.random() * 20000, // 10-30 seconds
      trail: [],
      magneticForce: { x: 0, y: 0 }
    };
  }

  private getInitialVelocity(type: ParticleType): Vector2D {
    const speed = this.config.animation.speed;
    
    switch (this.config.behavior) {
      case 'float':
        return {
          x: (Math.random() - 0.5) * speed * 0.5,
          y: (Math.random() - 0.5) * speed * 0.5
        };
      
      case 'drift':
        return {
          x: Math.random() * speed * 0.3,
          y: (Math.random() - 0.5) * speed * 0.2
        };
      
      case 'orbit':
        const angle = Math.random() * Math.PI * 2;
        return {
          x: Math.cos(angle) * speed,
          y: Math.sin(angle) * speed
        };
      
      case 'physics':
        return {
          x: (Math.random() - 0.5) * speed * 2,
          y: (Math.random() - 0.5) * speed * 2
        };
      
      default:
        return { x: 0, y: 0 };
    }
  }

  private createLifecycle(): ParticleLifecycle {
    return {
      phase: 'birth',
      birthTime: Date.now(),
      fadeInDuration: 500 + Math.random() * 1000,
      fadeOutDuration: 1000 + Math.random() * 2000
    };
  }

  private randomBetween(min: number, max: number): number {
    return min + Math.random() * (max - min);
  }

  start() {
    if (this.isRunning || !this.canvas || !this.ctx) return;
    
    this.isRunning = true;
    this.lastTime = performance.now();
    this.animate();
  }

  stop() {
    this.isRunning = false;
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
  }

  private animate = (currentTime: number = performance.now()) => {
    if (!this.isRunning || !this.ctx) return;

    const deltaTime = Math.min(currentTime - this.lastTime, 16.67); // Cap at 60fps
    this.lastTime = currentTime;

    // Clear canvas
    this.clearCanvas();
    
    // Update and render particles
    this.updateParticles(deltaTime);
    this.renderParticles();
    
    // Continue animation
    this.animationFrame = requestAnimationFrame(this.animate);
  };

  private clearCanvas() {
    if (!this.ctx || !this.canvas) return;
    
    this.ctx.clearRect(0, 0, this.config.bounds.width, this.config.bounds.height);
  }

  private updateParticles(deltaTime: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      
      // Update particle age
      particle.age += deltaTime;
      
      // Update lifecycle
      this.updateLifecycle(particle);
      
      // Remove dead particles
      if (particle.lifecycle.phase === 'dead') {
        this.particles.splice(i, 1);
        // Create new particle to maintain count
        if (this.particles.length < this.config.count) {
          this.particles.push(this.createParticle(Date.now()));
        }
        continue;
      }
      
      // Update physics
      this.updatePhysics(particle, deltaTime);
      
      // Update trail
      this.updateTrail(particle);
      
      // Update scale animation
      this.updateScale(particle, deltaTime);
      
      // Update rotation
      particle.rotation += particle.rotationSpeed * deltaTime;
    }
  }

  private updateLifecycle(particle: Particle) {
    const now = Date.now();
    const age = now - particle.lifecycle.birthTime;
    
    switch (particle.lifecycle.phase) {
      case 'birth':
        if (age >= particle.lifecycle.fadeInDuration) {
          particle.lifecycle.phase = 'alive';
        } else {
          // Fade in
          const progress = age / particle.lifecycle.fadeInDuration;
          particle.opacity = this.config.appearance.opacityRange[0] + 
            (this.config.appearance.opacityRange[1] - this.config.appearance.opacityRange[0]) * progress;
        }
        break;
      
      case 'alive':
        if (particle.age >= particle.maxAge) {
          particle.lifecycle.phase = 'dying';
          particle.lifecycle.deathTime = now;
        }
        break;
      
      case 'dying':
        if (particle.lifecycle.deathTime) {
          const deathAge = now - particle.lifecycle.deathTime;
          if (deathAge >= particle.lifecycle.fadeOutDuration) {
            particle.lifecycle.phase = 'dead';
          } else {
            // Fade out
            const progress = deathAge / particle.lifecycle.fadeOutDuration;
            particle.opacity = this.config.appearance.opacityRange[1] * (1 - progress);
          }
        }
        break;
    }
  }

  private updatePhysics(particle: Particle, deltaTime: number) {
    // Apply behavior-specific forces
    this.applyBehaviorForces(particle);
    
    // Apply global forces
    this.applyGlobalForces(particle);
    
    // Update velocity
    particle.velocity.x += this.forces.gravity.x * deltaTime;
    particle.velocity.y += this.forces.gravity.y * deltaTime;
    
    // Apply friction
    particle.velocity.x *= this.config.physics.friction;
    particle.velocity.y *= this.config.physics.friction;
    
    // Update position
    particle.position.x += particle.velocity.x * deltaTime;
    particle.position.y += particle.velocity.y * deltaTime;
    
    // Handle boundaries
    this.handleBoundaries(particle);
  }

  private applyBehaviorForces(particle: Particle) {
    switch (this.config.behavior) {
      case 'orbit':
        const centerX = this.config.bounds.width / 2;
        const centerY = this.config.bounds.height / 2;
        const dx = particle.position.x - centerX;
        const dy = particle.position.y - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
          const force = 0.001;
          particle.velocity.x += -dy * force;
          particle.velocity.y += dx * force;
        }
        break;
      
      case 'magnetic':
        // Apply magnetic force (will be set by mouse interaction)
        particle.velocity.x += particle.magneticForce.x * 0.1;
        particle.velocity.y += particle.magneticForce.y * 0.1;
        
        // Decay magnetic force
        particle.magneticForce.x *= 0.95;
        particle.magneticForce.y *= 0.95;
        break;
    }
  }

  private applyGlobalForces(particle: Particle) {
    // Apply wind
    particle.velocity.x += this.forces.wind.x * 0.01;
    particle.velocity.y += this.forces.wind.y * 0.01;
    
    // Apply attraction/repulsion
    particle.velocity.x += this.forces.attraction.x * 0.001;
    particle.velocity.y += this.forces.attraction.y * 0.001;
    
    particle.velocity.x += this.forces.repulsion.x * 0.001;
    particle.velocity.y += this.forces.repulsion.y * 0.001;
  }

  private handleBoundaries(particle: Particle) {
    const margin = particle.size;
    
    if (particle.position.x < -margin) {
      particle.position.x = this.config.bounds.width + margin;
    } else if (particle.position.x > this.config.bounds.width + margin) {
      particle.position.x = -margin;
    }
    
    if (particle.position.y < -margin) {
      particle.position.y = this.config.bounds.height + margin;
    } else if (particle.position.y > this.config.bounds.height + margin) {
      particle.position.y = -margin;
    }
  }

  private updateTrail(particle: Particle) {
    // Add current position to trail
    particle.trail.push({ ...particle.position });
    
    // Limit trail length
    if (particle.trail.length > this.config.animation.trailLength) {
      particle.trail.shift();
    }
  }

  private updateScale(particle: Particle, deltaTime: number) {
    const scaleSpeed = 0.001;
    const diff = particle.targetScale - particle.scale;
    
    if (Math.abs(diff) > 0.01) {
      particle.scale += diff * scaleSpeed * deltaTime;
    } else {
      // Set new target scale
      particle.targetScale = 1 + (Math.random() - 0.5) * this.config.animation.scaleVariation;
    }
  }

  private renderParticles() {
    if (!this.ctx) return;
    
    this.particles.forEach(particle => {
      this.renderParticle(particle);
    });
  }

  private renderParticle(particle: Particle) {
    if (!this.ctx || particle.opacity <= 0) return;
    
    this.ctx.save();
    
    // Set opacity
    this.ctx.globalAlpha = particle.opacity;
    
    // Move to particle position
    this.ctx.translate(particle.position.x, particle.position.y);
    
    // Apply rotation
    this.ctx.rotate(particle.rotation);
    
    // Apply scale
    this.ctx.scale(particle.scale, particle.scale);
    
    // Render based on type
    switch (particle.type) {
      case 'circle':
        this.renderCircle(particle);
        break;
      case 'dot':
        this.renderDot(particle);
        break;
      case 'triangle':
        this.renderTriangle(particle);
        break;
      case 'hexagon':
        this.renderHexagon(particle);
        break;
      case 'gradient-orb':
        this.renderGradientOrb(particle);
        break;
    }
    
    this.ctx.restore();
  }

  private renderCircle(particle: Particle) {
    if (!this.ctx) return;
    
    this.ctx.beginPath();
    this.ctx.arc(0, 0, particle.size, 0, Math.PI * 2);
    this.ctx.fillStyle = particle.color;
    this.ctx.fill();
    
    // Add subtle stroke
    this.ctx.strokeStyle = particle.color;
    this.ctx.lineWidth = 0.5;
    this.ctx.stroke();
  }

  private renderDot(particle: Particle) {
    if (!this.ctx) return;
    
    this.ctx.beginPath();
    this.ctx.arc(0, 0, particle.size * 0.5, 0, Math.PI * 2);
    this.ctx.fillStyle = particle.color;
    this.ctx.fill();
  }

  private renderTriangle(particle: Particle) {
    if (!this.ctx) return;
    
    const size = particle.size;
    this.ctx.beginPath();
    this.ctx.moveTo(0, -size);
    this.ctx.lineTo(-size * 0.866, size * 0.5);
    this.ctx.lineTo(size * 0.866, size * 0.5);
    this.ctx.closePath();
    this.ctx.fillStyle = particle.color;
    this.ctx.fill();
  }

  private renderHexagon(particle: Particle) {
    if (!this.ctx) return;
    
    const size = particle.size;
    this.ctx.beginPath();
    
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3;
      const x = Math.cos(angle) * size;
      const y = Math.sin(angle) * size;
      
      if (i === 0) {
        this.ctx.moveTo(x, y);
      } else {
        this.ctx.lineTo(x, y);
      }
    }
    
    this.ctx.closePath();
    this.ctx.fillStyle = particle.color;
    this.ctx.fill();
  }

  private renderGradientOrb(particle: Particle) {
    if (!this.ctx) return;
    
    const gradient = this.ctx.createRadialGradient(0, 0, 0, 0, 0, particle.size);
    gradient.addColorStop(0, particle.color);
    gradient.addColorStop(1, 'transparent');
    
    this.ctx.beginPath();
    this.ctx.arc(0, 0, particle.size, 0, Math.PI * 2);
    this.ctx.fillStyle = gradient;
    this.ctx.fill();
  }

  // Public methods for interaction
  setMousePosition(x: number, y: number) {
    if (this.config.behavior === 'magnetic') {
      this.particles.forEach(particle => {
        const dx = x - particle.position.x;
        const dy = y - particle.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 100) {
          const force = (100 - distance) / 100;
          particle.magneticForce.x = dx * force * 0.1;
          particle.magneticForce.y = dy * force * 0.1;
        }
      });
    }
  }

  setWind(x: number, y: number) {
    this.forces.wind = { x, y };
  }

  updateConfig(newConfig: Partial<ParticleSystemConfig>) {
    this.config = { ...this.config, ...newConfig };
    
    // Recreate particles if count changed
    if (newConfig.count && newConfig.count !== this.particles.length) {
      this.createParticles();
    }
  }

  getParticleCount(): number {
    return this.particles.length;
  }

  destroy() {
    this.stop();
    this.particles = [];
    this.canvas = null;
    this.ctx = null;
  }
}