import { useRef, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useTheme } from '../contexts/ThemeContext';

interface Advanced3DBackgroundProps {
  theme?: 'light' | 'dark';
  intensity?: number;
  speed?: number;
}

export default function Advanced3DBackground({ 
  theme, 
  intensity = 1.0, 
  speed = 1.0 
}: Advanced3DBackgroundProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const { theme: contextTheme } = useTheme();
  const currentTheme = theme || contextTheme;
  
  const sceneRef = useRef<THREE.Scene>();
  const rendererRef = useRef<THREE.WebGLRenderer>();
  const cameraRef = useRef<THREE.PerspectiveCamera>();
  const animationIdRef = useRef<number>();
  
  // Geometry objects
  const geometriesRef = useRef<{
    spheres: THREE.Mesh[];
    cubes: THREE.Mesh[];
    torus: THREE.Mesh[];
    particles: THREE.Points[];
  }>({
    spheres: [],
    cubes: [],
    torus: [],
    particles: []
  });

  // Shader materials for advanced effects
  const shaderMaterials = useMemo(() => {
    const vertexShader = `
      uniform float time;
      uniform float intensity;
      varying vec2 vUv;
      varying vec3 vPosition;
      
      void main() {
        vUv = uv;
        vPosition = position;
        
        vec3 pos = position;
        pos.x += sin(time * 0.5 + position.y * 0.1) * intensity * 0.1;
        pos.y += cos(time * 0.3 + position.x * 0.1) * intensity * 0.1;
        pos.z += sin(time * 0.7 + position.x * 0.05 + position.y * 0.05) * intensity * 0.05;
        
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `;

    const fragmentShader = `
      uniform float time;
      uniform vec3 color1;
      uniform vec3 color2;
      uniform float opacity;
      varying vec2 vUv;
      varying vec3 vPosition;
      
      void main() {
        float noise = sin(vPosition.x * 0.1 + time) * cos(vPosition.y * 0.1 + time * 0.7);
        vec3 color = mix(color1, color2, noise * 0.5 + 0.5);
        
        float alpha = opacity * (0.5 + 0.5 * sin(time + vPosition.z * 0.1));
        gl_FragColor = vec4(color, alpha);
      }
    `;

    return {
      sphere: new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          time: { value: 0 },
          intensity: { value: intensity },
          color1: { value: new THREE.Color(currentTheme === 'dark' ? 0x3b82f6 : 0x0062cc) },
          color2: { value: new THREE.Color(currentTheme === 'dark' ? 0x06b6d4 : 0x0891b2) },
          opacity: { value: currentTheme === 'dark' ? 0.15 : 0.08 }
        },
        transparent: true,
        blending: THREE.AdditiveBlending
      }),
      
      cube: new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          time: { value: 0 },
          intensity: { value: intensity * 0.8 },
          color1: { value: new THREE.Color(currentTheme === 'dark' ? 0x8b5cf6 : 0x7c3aed) },
          color2: { value: new THREE.Color(currentTheme === 'dark' ? 0x06b6d4 : 0x0891b2) },
          opacity: { value: currentTheme === 'dark' ? 0.12 : 0.06 }
        },
        transparent: true,
        blending: THREE.AdditiveBlending
      })
    };
  }, [currentTheme, intensity]);

  // Particle shader
  const particleShader = useMemo(() => {
    const vertexShader = `
      uniform float time;
      uniform float size;
      attribute float scale;
      varying vec3 vColor;
      
      void main() {
        vColor = color;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size * scale * (300.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `;

    const fragmentShader = `
      uniform float time;
      varying vec3 vColor;
      
      void main() {
        float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
        float alpha = 1.0 - smoothstep(0.0, 0.5, distanceToCenter);
        alpha *= 0.8 + 0.2 * sin(time * 2.0);
        
        gl_FragColor = vec4(vColor, alpha);
      }
    `;

    return new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        time: { value: 0 },
        size: { value: 4.0 }
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      vertexColors: true
    });
  }, []);

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ 
      alpha: true, 
      antialias: true,
      powerPreference: "high-performance"
    });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    mountRef.current.appendChild(renderer.domElement);

    sceneRef.current = scene;
    rendererRef.current = renderer;
    cameraRef.current = camera;

    camera.position.z = 5;

    // Create floating spheres with shader materials
    const sphereGeometry = new THREE.SphereGeometry(0.5, 32, 32);
    for (let i = 0; i < 8; i++) {
      const sphere = new THREE.Mesh(sphereGeometry, shaderMaterials.sphere.clone());
      sphere.position.set(
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 10
      );
      sphere.userData = {
        originalPosition: sphere.position.clone(),
        rotationSpeed: Math.random() * 0.02 + 0.01,
        floatSpeed: Math.random() * 0.005 + 0.002
      };
      scene.add(sphere);
      geometriesRef.current.spheres.push(sphere);
    }

    // Create rotating cubes
    const cubeGeometry = new THREE.BoxGeometry(0.8, 0.8, 0.8);
    for (let i = 0; i < 6; i++) {
      const cube = new THREE.Mesh(cubeGeometry, shaderMaterials.cube.clone());
      cube.position.set(
        (Math.random() - 0.5) * 15,
        (Math.random() - 0.5) * 15,
        (Math.random() - 0.5) * 8
      );
      cube.userData = {
        rotationSpeed: {
          x: Math.random() * 0.02 + 0.005,
          y: Math.random() * 0.02 + 0.005,
          z: Math.random() * 0.02 + 0.005
        }
      };
      scene.add(cube);
      geometriesRef.current.cubes.push(cube);
    }

    // Create torus rings
    const torusGeometry = new THREE.TorusGeometry(1, 0.3, 16, 100);
    for (let i = 0; i < 4; i++) {
      const torus = new THREE.Mesh(torusGeometry, shaderMaterials.sphere.clone());
      torus.position.set(
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 6
      );
      torus.userData = {
        rotationSpeed: {
          x: Math.random() * 0.01 + 0.002,
          y: Math.random() * 0.01 + 0.002,
          z: Math.random() * 0.01 + 0.002
        }
      };
      scene.add(torus);
      geometriesRef.current.torus.push(torus);
    }

    // Create particle systems
    const particleCount = 200;
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);

    const color1 = new THREE.Color(currentTheme === 'dark' ? 0x3b82f6 : 0x0062cc);
    const color2 = new THREE.Color(currentTheme === 'dark' ? 0x06b6d4 : 0x0891b2);
    const color3 = new THREE.Color(currentTheme === 'dark' ? 0x8b5cf6 : 0x7c3aed);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 30;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 30;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;

      const colorChoice = Math.random();
      const selectedColor = colorChoice < 0.33 ? color1 : colorChoice < 0.66 ? color2 : color3;
      colors[i * 3] = selectedColor.r;
      colors[i * 3 + 1] = selectedColor.g;
      colors[i * 3 + 2] = selectedColor.b;

      scales[i] = Math.random() * 0.5 + 0.5;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    particleGeometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1));

    const particles = new THREE.Points(particleGeometry, particleShader);
    scene.add(particles);
    geometriesRef.current.particles.push(particles);

    // Animation loop optimized for 90fps
    let time = 0;
    const targetFPS = 90;
    const frameInterval = 1000 / targetFPS; // ~11.11ms
    let lastFrameTime = 0;
    
    const animate = (currentTime: number) => {
      // Frame rate limiting for consistent 90fps
      if (currentTime - lastFrameTime < frameInterval) {
        animationIdRef.current = requestAnimationFrame(animate);
        return;
      }
      
      lastFrameTime = currentTime;
      time += 0.011 * speed; // Adjusted for 90fps timing (~11ms)

      // Update shader uniforms
      geometriesRef.current.spheres.forEach(sphere => {
        const material = sphere.material as THREE.ShaderMaterial;
        material.uniforms.time.value = time;
        
        // Floating animation
        const userData = sphere.userData;
        sphere.position.y = userData.originalPosition.y + Math.sin(time * userData.floatSpeed * 10) * 0.5;
        sphere.rotation.x += userData.rotationSpeed;
        sphere.rotation.y += userData.rotationSpeed * 0.7;
      });

      geometriesRef.current.cubes.forEach(cube => {
        const material = cube.material as THREE.ShaderMaterial;
        material.uniforms.time.value = time;
        
        // Rotation animation
        const userData = cube.userData;
        cube.rotation.x += userData.rotationSpeed.x;
        cube.rotation.y += userData.rotationSpeed.y;
        cube.rotation.z += userData.rotationSpeed.z;
      });

      geometriesRef.current.torus.forEach(torus => {
        const material = torus.material as THREE.ShaderMaterial;
        material.uniforms.time.value = time;
        
        // Rotation animation
        const userData = torus.userData;
        torus.rotation.x += userData.rotationSpeed.x;
        torus.rotation.y += userData.rotationSpeed.y;
        torus.rotation.z += userData.rotationSpeed.z;
      });

      // Update particle shader
      geometriesRef.current.particles.forEach(particleSystem => {
        const material = particleSystem.material as THREE.ShaderMaterial;
        material.uniforms.time.value = time;
        
        // Rotate particle system
        particleSystem.rotation.y += 0.001 * speed;
      });

      // Camera subtle movement
      camera.position.x = Math.sin(time * 0.1) * 0.5;
      camera.position.y = Math.cos(time * 0.15) * 0.3;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      animationIdRef.current = requestAnimationFrame(animate);
    };

    animationIdRef.current = requestAnimationFrame(animate);

    // Handle resize
    const handleResize = () => {
      if (!camera || !renderer) return;
      
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      
      // Dispose of geometries and materials
      geometriesRef.current.spheres.forEach(sphere => {
        sphere.geometry.dispose();
        (sphere.material as THREE.Material).dispose();
      });
      geometriesRef.current.cubes.forEach(cube => {
        cube.geometry.dispose();
        (cube.material as THREE.Material).dispose();
      });
      geometriesRef.current.torus.forEach(torus => {
        torus.geometry.dispose();
        (torus.material as THREE.Material).dispose();
      });
      geometriesRef.current.particles.forEach(particles => {
        particles.geometry.dispose();
        (particles.material as THREE.Material).dispose();
      });
      
      renderer.dispose();
    };
  }, [currentTheme, intensity, speed, shaderMaterials, particleShader]);

  return (
    <div 
      ref={mountRef}
      className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none"
      style={{ 
        zIndex: -1,
        opacity: currentTheme === 'dark' ? 0.8 : 0.6
      }}
    />
  );
}