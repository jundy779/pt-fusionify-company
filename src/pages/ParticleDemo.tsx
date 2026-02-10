import React, { useState, useRef } from 'react';
import { 
  ParticleSystem, 
  ParticleSystemRef, 
  ParticleType, 
  ParticleBehavior, 
  InteractiveElement, 
  ScrollController,
  GlassPanel,
  GlassContainer,
  GlassModal,
  MorphingBackground,
  MorphingBackgroundRef,
  PatternType,
  PatternRenderer,
  AccessibilityControls
} from '../animations';
import { useTheme } from '../contexts/ThemeContext';

const ParticleDemo: React.FC = () => {
  const { theme } = useTheme();
  const [config, setConfig] = useState({
    count: 30,
    types: ['circle', 'dot'] as ParticleType[],
    behavior: 'float' as ParticleBehavior,
    interactive: false,
    speed: 1.0,
    sizeRange: [2, 8] as [number, number],
    opacityRange: [0.3, 0.8] as [number, number],
    gradients: true
  });
  
  const [performance, setPerformance] = useState({ fps: 0, particleCount: 0 });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPattern, setCurrentPattern] = useState<PatternType>('waves');
  const particleRef = useRef<ParticleSystemRef>(null);
  const morphingRef = useRef<MorphingBackgroundRef>(null);

  const handlePerformanceUpdate = (fps: number, particleCount: number) => {
    setPerformance({ fps, particleCount });
  };

  const handleConfigChange = (key: string, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const handleMouseInteraction = () => {
    if (particleRef.current) {
      // Simulate mouse interaction
      particleRef.current.setMousePosition(400, 300);
    }
  };

  const handleWindEffect = () => {
    if (particleRef.current) {
      // Add wind effect
      particleRef.current.setWind(Math.random() - 0.5, Math.random() - 0.5);
    }
  };

  const handlePatternChange = (pattern: PatternType) => {
    setCurrentPattern(pattern);
  };

  const changeToPattern = (pattern: PatternType) => {
    if (morphingRef.current) {
      morphingRef.current.changePattern(pattern);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Particle System Demo
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Interactive demonstration of the Covena.ai-style particle animation system
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Particle Display */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Live Particle System
                </h2>
                <div className="mt-2 flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-300">
                  <span>FPS: {performance.fps}</span>
                  <span>Particles: {performance.particleCount}</span>
                  <span>Theme: {theme}</span>
                </div>
              </div>
              
              <div className="relative h-96 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-blue-900">
                <ParticleSystem
                  ref={particleRef}
                  count={config.count}
                  types={config.types}
                  behavior={config.behavior}
                  interactive={config.interactive}
                  speed={config.speed}
                  sizeRange={config.sizeRange}
                  opacityRange={config.opacityRange}
                  gradients={config.gradients}
                  enablePerformanceMonitoring={true}
                  onPerformanceUpdate={handlePerformanceUpdate}
                  className="particle-demo"
                />
              </div>
              
              <div className="p-4 bg-gray-50 dark:bg-gray-700 flex space-x-4">
                <button
                  onClick={handleMouseInteraction}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  Mouse Effect
                </button>
                <button
                  onClick={handleWindEffect}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                >
                  Wind Effect
                </button>
                <button
                  onClick={() => particleRef.current?.start()}
                  className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
                >
                  Start
                </button>
                <button
                  onClick={() => particleRef.current?.stop()}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                >
                  Stop
                </button>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Configuration
              </h3>
              
              <div className="space-y-4">
                {/* Particle Count */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Particle Count: {config.count}
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="100"
                    value={config.count}
                    onChange={(e) => handleConfigChange('count', parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                  />
                </div>

                {/* Speed */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Speed: {config.speed.toFixed(1)}
                  </label>
                  <input
                    type="range"
                    min="0.1"
                    max="3.0"
                    step="0.1"
                    value={config.speed}
                    onChange={(e) => handleConfigChange('speed', parseFloat(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                  />
                </div>

                {/* Particle Types */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Particle Types
                  </label>
                  <div className="space-y-2">
                    {(['dot', 'circle', 'triangle', 'hexagon', 'gradient-orb'] as ParticleType[]).map(type => (
                      <label key={type} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={config.types.includes(type)}
                          onChange={(e) => {
                            const newTypes = e.target.checked
                              ? [...config.types, type]
                              : config.types.filter(t => t !== type);
                            if (newTypes.length > 0) {
                              handleConfigChange('types', newTypes);
                            }
                          }}
                          className="mr-2"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">
                          {type.replace('-', ' ')}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Behavior */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Behavior
                  </label>
                  <select
                    value={config.behavior}
                    onChange={(e) => handleConfigChange('behavior', e.target.value as ParticleBehavior)}
                    className="w-full p-2 border border-gray-300 rounded-md dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="float">Float</option>
                    <option value="drift">Drift</option>
                    <option value="orbit">Orbit</option>
                    <option value="magnetic">Magnetic</option>
                    <option value="physics">Physics</option>
                  </select>
                </div>

                {/* Interactive */}
                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={config.interactive}
                      onChange={(e) => handleConfigChange('interactive', e.target.checked)}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      Interactive Mode
                    </span>
                  </label>
                </div>

                {/* Gradients */}
                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={config.gradients}
                      onChange={(e) => handleConfigChange('gradients', e.target.checked)}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      Enable Gradients
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Presets */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Presets
              </h3>
              
              <div className="space-y-2">
                <button
                  onClick={() => setConfig({
                    count: 20,
                    types: ['dot', 'circle'],
                    behavior: 'float',
                    interactive: false,
                    speed: 0.5,
                    sizeRange: [1, 3],
                    opacityRange: [0.2, 0.4],
                    gradients: false
                  })}
                  className="w-full px-4 py-2 text-left bg-gray-100 dark:bg-gray-700 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  <div className="font-medium text-gray-900 dark:text-white">Minimal</div>
                  <div className="text-sm text-gray-600 dark:text-gray-300">Subtle background effect</div>
                </button>
                
                <button
                  onClick={() => setConfig({
                    count: 50,
                    types: ['circle', 'gradient-orb'],
                    behavior: 'float',
                    interactive: true,
                    speed: 1.0,
                    sizeRange: [2, 6],
                    opacityRange: [0.3, 0.7],
                    gradients: true
                  })}
                  className="w-full px-4 py-2 text-left bg-gray-100 dark:bg-gray-700 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  <div className="font-medium text-gray-900 dark:text-white">Covena Style</div>
                  <div className="text-sm text-gray-600 dark:text-gray-300">Similar to Covena.ai</div>
                </button>
                
                <button
                  onClick={() => setConfig({
                    count: 80,
                    types: ['circle', 'triangle', 'hexagon', 'gradient-orb'],
                    behavior: 'orbit',
                    interactive: true,
                    speed: 1.5,
                    sizeRange: [3, 8],
                    opacityRange: [0.4, 0.8],
                    gradients: true
                  })}
                  className="w-full px-4 py-2 text-left bg-gray-100 dark:bg-gray-700 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  <div className="font-medium text-gray-900 dark:text-white">Dynamic</div>
                  <div className="text-sm text-gray-600 dark:text-gray-300">High energy animation</div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Info */}
        <ScrollController
          animation="fadeIn"
          triggerOffset={0.2}
          duration={800}
          className="mt-12"
        >
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Performance & Features
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <InteractiveElement
                enableMagnetic={true}
                enableGlow={true}
                enableScale={true}
                magneticStrength={0.2}
                magneticRadius={80}
                className="text-center p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20"
              >
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {performance.fps}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-300">FPS</div>
              </InteractiveElement>
              
              <InteractiveElement
                enableMagnetic={true}
                enableGlow={true}
                enableScale={true}
                magneticStrength={0.2}
                magneticRadius={80}
                glowColor="#10b981"
                className="text-center p-4 rounded-lg bg-green-50 dark:bg-green-900/20"
              >
                <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                  {performance.particleCount}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-300">Active Particles</div>
              </InteractiveElement>
              
              <InteractiveElement
                enableMagnetic={true}
                enableGlow={true}
                enableScale={true}
                magneticStrength={0.2}
                magneticRadius={80}
                glowColor="#8b5cf6"
                className="text-center p-4 rounded-lg bg-purple-50 dark:bg-purple-900/20"
              >
                <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                  React 19
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-300">Compatible</div>
              </InteractiveElement>
            </div>
            
            <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center text-green-600 dark:text-green-400">
                <span className="mr-2">✓</span>
                Canvas Rendering
              </div>
              <div className="flex items-center text-green-600 dark:text-green-400">
                <span className="mr-2">✓</span>
                Theme Adaptive
              </div>
              <div className="flex items-center text-green-600 dark:text-green-400">
                <span className="mr-2">✓</span>
                Mobile Optimized
              </div>
              <div className="flex items-center text-green-600 dark:text-green-400">
                <span className="mr-2">✓</span>
                Accessibility
              </div>
              <div className="flex items-center text-green-600 dark:text-green-400">
                <span className="mr-2">✓</span>
                Interactive
              </div>
              <div className="flex items-center text-green-600 dark:text-green-400">
                <span className="mr-2">✓</span>
                Performance Monitor
              </div>
              <div className="flex items-center text-green-600 dark:text-green-400">
                <span className="mr-2">✓</span>
                Reduced Motion
              </div>
              <div className="flex items-center text-green-600 dark:text-green-400">
                <span className="mr-2">✓</span>
                TypeScript
              </div>
            </div>
          </div>
        </ScrollController>

        {/* Interactive Elements Demo */}
        <ScrollController
          animation="slideUp"
          triggerOffset={0.2}
          duration={800}
          delay={200}
          className="mt-12"
        >
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
              Interactive Elements Demo
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <InteractiveElement
                enableMagnetic={true}
                enableGlow={true}
                enableScale={true}
                magneticStrength={0.3}
                magneticRadius={120}
                className="p-6 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 text-white cursor-pointer"
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">🎯</div>
                  <h4 className="font-semibold mb-2">Magnetic Effect</h4>
                  <p className="text-sm opacity-90">Hover to see magnetic attraction</p>
                </div>
              </InteractiveElement>

              <InteractiveElement
                enableMagnetic={true}
                enableGlow={true}
                enableScale={true}
                scaleFactor={1.1}
                magneticStrength={0.4}
                magneticRadius={100}
                glowColor="#f59e0b"
                className="p-6 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 text-white cursor-pointer"
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">✨</div>
                  <h4 className="font-semibold mb-2">Glow Effect</h4>
                  <p className="text-sm opacity-90">Custom glow color and intensity</p>
                </div>
              </InteractiveElement>

              <InteractiveElement
                enableMagnetic={true}
                enableGlow={true}
                enableScale={true}
                scaleFactor={1.15}
                magneticStrength={0.5}
                magneticRadius={80}
                animationDuration={200}
                className="p-6 rounded-xl bg-gradient-to-br from-green-500 to-teal-600 text-white cursor-pointer"
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">🚀</div>
                  <h4 className="font-semibold mb-2">Fast Response</h4>
                  <p className="text-sm opacity-90">Quick animation response</p>
                </div>
              </InteractiveElement>
            </div>

            <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                <strong>Try it:</strong> Move your mouse over the cards above to see magnetic attraction, 
                glow effects, and smooth scaling animations. The effects work on both desktop and mobile devices.
              </p>
            </div>
          </div>
        </ScrollController>

        {/* Scroll Animation Demo */}
        <div className="mt-12 space-y-8">
          <ScrollController
            animation="slideLeft"
            triggerOffset={0.3}
            duration={600}
          >
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-8 rounded-lg">
              <h3 className="text-2xl font-bold mb-4">Slide from Left</h3>
              <p>This element slides in from the left when it enters the viewport.</p>
            </div>
          </ScrollController>

          <ScrollController
            animation="slideRight"
            triggerOffset={0.3}
            duration={600}
            delay={100}
          >
            <div className="bg-gradient-to-r from-pink-500 to-rose-600 text-white p-8 rounded-lg">
              <h3 className="text-2xl font-bold mb-4">Slide from Right</h3>
              <p>This element slides in from the right with a slight delay.</p>
            </div>
          </ScrollController>

          <ScrollController
            animation="scale"
            triggerOffset={0.3}
            duration={800}
            delay={200}
          >
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-8 rounded-lg">
              <h3 className="text-2xl font-bold mb-4">Scale Animation</h3>
              <p>This element scales up from a smaller size with more delay.</p>
            </div>
          </ScrollController>

          <ScrollController
            enableParallax={true}
            parallaxSpeed={0.3}
            animation="fadeIn"
            triggerOffset={0.2}
            duration={1000}
          >
            <div className="bg-gradient-to-r from-violet-500 to-purple-600 text-white p-8 rounded-lg">
              <h3 className="text-2xl font-bold mb-4">Parallax Effect</h3>
              <p>This element has a parallax scrolling effect combined with fade-in animation.</p>
            </div>
          </ScrollController>
        </div>

        {/* Glassmorphism Demo */}
        <ScrollController
          animation="slideUp"
          triggerOffset={0.2}
          duration={800}
          delay={400}
          className="mt-12"
        >
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
              Glassmorphism Effects Demo
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Card Variant */}
              <GlassPanel
                variant="card"
                blurIntensity={12}
                backgroundOpacity={0.15}
                enableHover={true}
                hoverBlurIntensity={16}
                hoverBackgroundOpacity={0.25}
                enableShadow={true}
                shadowIntensity={0.2}
              >
                <div className="text-center">
                  <div className="text-3xl mb-3">🎨</div>
                  <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">Glass Card</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Beautiful glassmorphism card with backdrop blur and hover effects
                  </p>
                </div>
              </GlassPanel>

              {/* Tooltip Variant */}
              <GlassPanel
                variant="tooltip"
                blurIntensity={8}
                backgroundOpacity={0.2}
                enableGradient={true}
                gradientColors={[
                  'rgba(59, 130, 246, 0.2)',
                  'rgba(147, 51, 234, 0.1)',
                  'rgba(236, 72, 153, 0.1)'
                ]}
                enableHover={true}
                className="flex items-center justify-center min-h-[120px]"
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">💫</div>
                  <h4 className="font-semibold text-gray-900 dark:text-white">Gradient Glass</h4>
                  <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                    Custom gradient colors
                  </p>
                </div>
              </GlassPanel>

              {/* Custom Variant */}
              <GlassPanel
                variant="custom"
                blurIntensity={20}
                backgroundOpacity={0.1}
                borderOpacity={0.3}
                enableHover={true}
                hoverBlurIntensity={25}
                enableShadow={true}
                shadowIntensity={0.3}
                style={{
                  borderRadius: '24px',
                  padding: '24px',
                  minHeight: '120px'
                }}
              >
                <div className="text-center">
                  <div className="text-3xl mb-3">✨</div>
                  <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">Custom Glass</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    High blur intensity with custom styling
                  </p>
                </div>
              </GlassPanel>
            </div>

            {/* Glass Container Demo */}
            <div className="mt-8">
              <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-4">
                Glass Container with Layer Management
              </h4>
              
              <GlassContainer
                enableLayerManagement={true}
                maxLayers={5}
                baseZIndex={100}
                enableLayerAnimations={true}
                className="relative h-64 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 rounded-lg overflow-hidden"
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <GlassPanel
                    variant="card"
                    blurIntensity={15}
                    backgroundOpacity={0.2}
                    enableHover={true}
                    className="text-center"
                  >
                    <h5 className="font-semibold text-gray-900 dark:text-white mb-2">
                      Main Content
                    </h5>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                      Click "Add Layer" to see dynamic glass layers
                    </p>
                    <button
                      onClick={() => setIsModalOpen(true)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                      Open Glass Modal
                    </button>
                  </GlassPanel>
                </div>
              </GlassContainer>
            </div>

            <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                <strong>Features:</strong> Backdrop blur effects, theme adaptation, hover states, 
                z-index management, browser compatibility fallbacks, and accessibility support.
              </p>
            </div>
          </div>
        </ScrollController>

        {/* Glass Modal */}
        <GlassModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Glassmorphism Modal"
          size="md"
          blurIntensity={15}
          backgroundOpacity={0.15}
          enableBackdropBlur={true}
          backdropBlurIntensity={10}
          backdropOpacity={0.4}
          animationType="scale"
          closeOnBackdropClick={true}
          closeOnEscape={true}
          enableShadow={true}
          shadowIntensity={0.3}
        >
          <div className="space-y-4">
            <p className="text-gray-700 dark:text-gray-300">
              This is a glassmorphism modal with backdrop blur effects. It demonstrates:
            </p>
            
            <ul className="list-disc list-inside space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li>Backdrop blur and glass panel effects</li>
              <li>Theme-adaptive styling</li>
              <li>Smooth animations and transitions</li>
              <li>Focus trap and accessibility features</li>
              <li>Keyboard navigation (ESC to close)</li>
              <li>Portal rendering for proper z-index</li>
            </ul>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => alert('Action performed!')}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Action
              </button>
            </div>
          </div>
        </GlassModal>

        {/* Morphing Background Demo */}
        <ScrollController
          animation="slideUp"
          triggerOffset={0.2}
          duration={800}
          delay={600}
          className="mt-12"
        >
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
              Morphing Background Patterns Demo
            </h3>
            
            {/* Live Morphing Background */}
            <div className="relative h-80 bg-gray-50 dark:bg-gray-900 rounded-lg overflow-hidden mb-6">
              <MorphingBackground
                ref={morphingRef}
                patterns={['waves', 'grid', 'organic', 'geometric', 'particles', 'spiral', 'hexagon']}
                morphingSpeed={0.8}
                changeInterval={4000}
                autoMorph={true}
                width={800}
                height={320}
                opacity={0.4}
                animationSpeed={1.2}
                scale={1.0}
                enableGradient={true}
                enableThemeSync={true}
                onPatternChange={handlePatternChange}
                className="morphing-demo"
              />
              
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <GlassPanel
                  variant="card"
                  blurIntensity={10}
                  backgroundOpacity={0.1}
                  enableShadow={true}
                  className="text-center pointer-events-auto"
                >
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    Live Morphing Patterns
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                    Current: <span className="font-semibold capitalize">{currentPattern}</span>
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Patterns automatically morph every 4 seconds
                  </p>
                </GlassPanel>
              </div>
            </div>

            {/* Pattern Controls */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 mb-6">
              {(['waves', 'grid', 'organic', 'geometric', 'particles', 'noise', 'spiral', 'hexagon'] as PatternType[]).map(pattern => (
                <button
                  key={pattern}
                  onClick={() => changeToPattern(pattern)}
                  className={`px-3 py-2 text-sm rounded-md transition-colors ${
                    currentPattern === pattern
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {pattern.charAt(0).toUpperCase() + pattern.slice(1)}
                </button>
              ))}
            </div>

            {/* Individual Pattern Renderers */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {(['waves', 'grid', 'organic', 'geometric'] as PatternType[]).map(pattern => (
                <div key={pattern} className="relative">
                  <div className="aspect-video bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden">
                    <PatternRenderer
                      config={{
                        type: pattern,
                        colors: theme === 'dark' 
                          ? ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981']
                          : ['#1d4ed8', '#7c3aed', '#0891b2', '#059669'],
                        scale: 0.8,
                        speed: 1.0,
                        opacity: 0.6,
                        params: {
                          waveCount: 3,
                          cellSize: 20,
                          blobCount: 4,
                          layers: 3
                        }
                      }}
                      width={200}
                      height={112}
                      time={Date.now()}
                      immediate={true}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="absolute bottom-2 left-2 right-2">
                    <div className="bg-black/50 text-white text-xs px-2 py-1 rounded backdrop-blur-sm">
                      {pattern.charAt(0).toUpperCase() + pattern.slice(1)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                <strong>Features:</strong> Canvas-based pattern rendering, smooth morphing transitions, 
                theme synchronization, multiple pattern types (waves, grids, organic shapes, geometric patterns), 
                and continuous evolution over time.
              </p>
            </div>
          </div>
        </ScrollController>

        {/* Accessibility Controls */}
        <ScrollController
          animation="slideUp"
          triggerOffset={0.2}
          duration={800}
          delay={800}
          className="mt-12"
        >
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
              Accessibility & Motion Controls
            </h3>
            
            <AccessibilityControls
              floating={false}
              compact={false}
              onSettingsChange={(settings) => {
                if (import.meta.env.DEV) {
                  console.log('Accessibility settings changed:', settings);
                }
              }}
            />
          </div>
        </ScrollController>

        {/* Floating Accessibility Controls */}
        <AccessibilityControls
          floating={true}
          position="bottom-right"
          compact={true}
        />
      </div>
    </div>
  );
};

export default ParticleDemo;