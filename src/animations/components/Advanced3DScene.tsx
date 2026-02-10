/**
 * Advanced 3D Scene Component - Lenis Style
 * WebGL-based 3D animations with scroll interactions
 */

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useLenisScroll } from '../utils/lenisScrolling';

export interface Advanced3DSceneProps {
  /** Scene type */
  sceneType?: 'geometric' | 'organic' | 'abstract' | 'particles' | 'fluid';
  /** Enable scroll-based animations */
  scrollBased?: boolean;
  /** Animation intensity */
  intensity?: number;
  /** Color scheme */
  colorScheme?: 'blue' | 'purple' | 'green' | 'orange' | 'monochrome';
  /** Enable mouse interaction */
  interactive?: boolean;
  /** Performance mode */
  performance?: 'low' | 'medium' | 'high';
  /** Custom CSS class */
  className?: string;
  /** Custom styles */
  style?: React.CSSProperties;
}

interface WebGLContext {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation>;
  attributes: Record<string, number>;
}

export const Advanced3DScene: React.FC<Advanced3DSceneProps> = ({
  sceneType = 'geometric',
  scrollBased = true,
  intensity = 1.0,
  colorScheme = 'blue',
  interactive = true,
  performance = 'medium',
  className = '',
  style = {}
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<WebGLContext | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const timeRef = useRef(0);
  
  const [isWebGLSupported, setIsWebGLSupported] = useState(true);
  const scrollData = useLenisScroll({ enabled: scrollBased });

  // Vertex shader source
  const vertexShaderSource = `
    attribute vec4 a_position;
    attribute vec2 a_texCoord;
    
    uniform mat4 u_matrix;
    uniform float u_time;
    uniform float u_scroll;
    uniform vec2 u_mouse;
    uniform float u_intensity;
    
    varying vec2 v_texCoord;
    varying float v_wave;
    
    void main() {
      vec4 position = a_position;
      
      // Scroll-based deformation
      float scrollEffect = u_scroll * 0.1;
      position.z += sin(position.x * 2.0 + u_time) * scrollEffect * u_intensity;
      
      // Mouse interaction
      vec2 mouseInfluence = (u_mouse - 0.5) * 2.0;
      position.xy += mouseInfluence * 0.1 * u_intensity;
      
      // Wave effect
      v_wave = sin(position.x * 3.0 + u_time * 2.0) * 0.5 + 0.5;
      
      gl_Position = u_matrix * position;
      v_texCoord = a_texCoord;
    }
  `;

  // Fragment shader source
  const fragmentShaderSource = `
    precision mediump float;
    
    uniform float u_time;
    uniform float u_scroll;
    uniform vec2 u_mouse;
    uniform float u_intensity;
    uniform vec3 u_colorPrimary;
    uniform vec3 u_colorSecondary;
    
    varying vec2 v_texCoord;
    varying float v_wave;
    
    // Noise function
    float noise(vec2 st) {
      return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
    }
    
    // Smooth noise
    float smoothNoise(vec2 st) {
      vec2 i = floor(st);
      vec2 f = fract(st);
      
      float a = noise(i);
      float b = noise(i + vec2(1.0, 0.0));
      float c = noise(i + vec2(0.0, 1.0));
      float d = noise(i + vec2(1.0, 1.0));
      
      vec2 u = f * f * (3.0 - 2.0 * f);
      
      return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
    }
    
    void main() {
      vec2 st = v_texCoord;
      
      // Animated noise
      float noiseValue = smoothNoise(st * 5.0 + u_time * 0.5);
      
      // Scroll-based color mixing
      float scrollMix = sin(u_scroll * 0.01 + u_time) * 0.5 + 0.5;
      
      // Mouse influence
      vec2 mouseInfluence = u_mouse - st;
      float mouseDist = length(mouseInfluence);
      float mouseEffect = 1.0 - smoothstep(0.0, 0.5, mouseDist);
      
      // Color mixing
      vec3 color = mix(u_colorPrimary, u_colorSecondary, scrollMix);
      color = mix(color, color * 1.5, mouseEffect * u_intensity);
      color = mix(color, color * noiseValue, 0.3);
      
      // Wave-based alpha
      float alpha = v_wave * (0.7 + mouseEffect * 0.3);
      
      gl_FragColor = vec4(color, alpha);
    }
  `;

  // Color schemes
  const colorSchemes = {
    blue: {
      primary: [0.0, 0.4, 0.8],
      secondary: [0.2, 0.6, 1.0]
    },
    purple: {
      primary: [0.4, 0.0, 0.8],
      secondary: [0.6, 0.2, 1.0]
    },
    green: {
      primary: [0.0, 0.6, 0.4],
      secondary: [0.2, 0.8, 0.6]
    },
    orange: {
      primary: [1.0, 0.4, 0.0],
      secondary: [1.0, 0.6, 0.2]
    },
    monochrome: {
      primary: [0.2, 0.2, 0.2],
      secondary: [0.8, 0.8, 0.8]
    }
  };

  // Initialize WebGL
  const initWebGL = useCallback(() => {
    if (!canvasRef.current) return false;

    const canvas = canvasRef.current;
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    
    if (!gl) {
      setIsWebGLSupported(false);
      return false;
    }

    // Create shaders
    const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
    const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
    
    if (!vertexShader || !fragmentShader) return false;

    // Create program
    const program = createProgram(gl, vertexShader, fragmentShader);
    if (!program) return false;

    // Get uniform and attribute locations
    const uniforms = {
      u_matrix: gl.getUniformLocation(program, 'u_matrix')!,
      u_time: gl.getUniformLocation(program, 'u_time')!,
      u_scroll: gl.getUniformLocation(program, 'u_scroll')!,
      u_mouse: gl.getUniformLocation(program, 'u_mouse')!,
      u_intensity: gl.getUniformLocation(program, 'u_intensity')!,
      u_colorPrimary: gl.getUniformLocation(program, 'u_colorPrimary')!,
      u_colorSecondary: gl.getUniformLocation(program, 'u_colorSecondary')!
    };

    const attributes = {
      a_position: gl.getAttribLocation(program, 'a_position'),
      a_texCoord: gl.getAttribLocation(program, 'a_texCoord')
    };

    contextRef.current = { canvas, gl, program, uniforms, attributes };
    
    // Setup geometry
    setupGeometry();
    
    return true;
  }, []);

  // Create shader
  const createShader = (gl: WebGLRenderingContext, type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader compilation error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    
    return shader;
  };

  // Create program
  const createProgram = (gl: WebGLRenderingContext, vertexShader: WebGLShader, fragmentShader: WebGLShader) => {
    const program = gl.createProgram();
    if (!program) return null;
    
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program linking error:', gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return null;
    }
    
    return program;
  };

  // Setup geometry
  const setupGeometry = () => {
    if (!contextRef.current) return;
    
    const { gl, attributes } = contextRef.current;
    
    // Create a plane geometry
    const positions = [
      -1, -1, 0,
       1, -1, 0,
      -1,  1, 0,
       1,  1, 0
    ];
    
    const texCoords = [
      0, 0,
      1, 0,
      0, 1,
      1, 1
    ];
    
    // Position buffer
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(attributes.a_position);
    gl.vertexAttribPointer(attributes.a_position, 3, gl.FLOAT, false, 0, 0);
    
    // Texture coordinate buffer
    const texCoordBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, texCoordBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(texCoords), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(attributes.a_texCoord);
    gl.vertexAttribPointer(attributes.a_texCoord, 2, gl.FLOAT, false, 0, 0);
  };

  // Render frame
  const render = useCallback(() => {
    if (!contextRef.current) return;
    
    const { canvas, gl, program, uniforms } = contextRef.current;
    
    // Update time
    timeRef.current += 0.016; // ~60fps
    
    // Set viewport
    gl.viewport(0, 0, canvas.width, canvas.height);
    
    // Clear
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    
    // Use program
    gl.useProgram(program);
    
    // Set uniforms
    const matrix = new Float32Array([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1
    ]);
    
    gl.uniformMatrix4fv(uniforms.u_matrix, false, matrix);
    gl.uniform1f(uniforms.u_time, timeRef.current);
    gl.uniform1f(uniforms.u_scroll, scrollData.progress);
    gl.uniform2f(uniforms.u_mouse, mouseRef.current.x, mouseRef.current.y);
    gl.uniform1f(uniforms.u_intensity, intensity);
    
    const colors = colorSchemes[colorScheme];
    gl.uniform3fv(uniforms.u_colorPrimary, colors.primary);
    gl.uniform3fv(uniforms.u_colorSecondary, colors.secondary);
    
    // Enable blending
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    
    // Draw
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    
    // Continue animation
    animationFrameRef.current = requestAnimationFrame(render);
  }, [scrollData.progress, intensity, colorScheme]);

  // Handle mouse move
  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (!interactive || !canvasRef.current) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    mouseRef.current = {
      x: (event.clientX - rect.left) / rect.width,
      y: 1 - (event.clientY - rect.top) / rect.height
    };
  }, [interactive]);

  // Handle resize
  const handleResize = useCallback(() => {
    if (!canvasRef.current || !contextRef.current) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
  }, []);

  // Initialize
  useEffect(() => {
    if (!initWebGL()) return;
    
    handleResize();
    window.addEventListener('resize', handleResize);
    
    if (interactive) {
      window.addEventListener('mousemove', handleMouseMove);
    }
    
    // Start rendering
    render();
    
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [initWebGL, handleResize, handleMouseMove, render, interactive]);

  // Fallback for non-WebGL browsers
  if (!isWebGLSupported) {
    return (
      <div 
        className={`advanced-3d-fallback ${className}`}
        style={{
          background: `linear-gradient(45deg, 
            rgb(${colorSchemes[colorScheme].primary.map(c => c * 255).join(', ')}), 
            rgb(${colorSchemes[colorScheme].secondary.map(c => c * 255).join(', ')})
          )`,
          opacity: 0.3,
          ...style
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className={`advanced-3d-scene ${className}`}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: interactive ? 'auto' : 'none',
        ...style
      }}
    />
  );
};

export default Advanced3DScene;