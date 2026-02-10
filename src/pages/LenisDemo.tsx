/**
 * Lenis-Style Animation Demo Page
 * Showcase of advanced scroll animations and 3D effects
 */

import React from 'react';
import { 
  Advanced3DScene, 
  LenisScrollTrigger, 
  ParticleSystem,
  GlassPanel,
  AnimationSystem 
} from '../animations';
import { useTheme } from '../contexts/ThemeContext';

const LenisDemo: React.FC = () => {
  const { theme } = useTheme();

  const sections = [
    {
      id: 'hero',
      title: 'Lenis-Style Animations',
      subtitle: 'Smooth scrolling meets advanced 3D effects',
      background: 'geometric'
    },
    {
      id: 'parallax',
      title: 'Parallax Scrolling',
      subtitle: 'Elements that move at different speeds',
      background: 'organic'
    },
    {
      id: 'morphing',
      title: 'Morphing Elements',
      subtitle: 'Shapes that transform as you scroll',
      background: 'abstract'
    },
    {
      id: 'pinned',
      title: 'Pinned Sections',
      subtitle: 'Content that sticks during scroll',
      background: 'particles'
    },
    {
      id: 'interactive',
      title: 'Interactive 3D',
      subtitle: 'Mouse-responsive WebGL animations',
      background: 'fluid'
    }
  ];

  return (
    <div className="lenis-demo">
      {/* Hero Section with 3D Background */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <Advanced3DScene
          {...AnimationSystem.Scene3DPresets.geometric}
          className="absolute inset-0"
        />
        
        <LenisScrollTrigger
          {...AnimationSystem.LenisPresets.fadeInUp}
          className="relative z-10 text-center"
        >
          <h1 className="text-6xl md:text-8xl font-bold mb-6 text-white">
            Lenis Style
          </h1>
          <p className="text-xl md:text-2xl text-white/80 max-w-2xl mx-auto">
            Experience buttery smooth scrolling with advanced 3D animations
          </p>
        </LenisScrollTrigger>
      </section>

      {/* Parallax Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <Advanced3DScene
          {...AnimationSystem.Scene3DPresets.organic}
          className="absolute inset-0"
        />
        
        <div className="relative z-10 max-w-4xl mx-auto px-8">
          <LenisScrollTrigger
            {...AnimationSystem.LenisPresets.heroParallax}
            parallaxSpeed={0.3}
          >
            <GlassPanel
              {...AnimationSystem.GlassPresets.card}
              className="p-12 text-center"
            >
              <h2 className="text-4xl md:text-6xl font-bold mb-6">
                Parallax Magic
              </h2>
              <p className="text-lg md:text-xl opacity-80">
                Watch as elements move at different speeds, creating depth and immersion
              </p>
            </GlassPanel>
          </LenisScrollTrigger>
        </div>

        {/* Background parallax elements */}
        <LenisScrollTrigger
          animation="parallax"
          parallaxSpeed={-0.2}
          className="absolute top-20 left-20"
        >
          <div className="w-32 h-32 bg-blue-500/20 rounded-full blur-xl" />
        </LenisScrollTrigger>
        
        <LenisScrollTrigger
          animation="parallax"
          parallaxSpeed={0.8}
          className="absolute bottom-20 right-20"
        >
          <div className="w-48 h-48 bg-purple-500/20 rounded-full blur-2xl" />
        </LenisScrollTrigger>
      </section>

      {/* Morphing Cards Section */}
      <section className="relative min-h-screen py-20 overflow-hidden">
        <Advanced3DScene
          {...AnimationSystem.Scene3DPresets.abstract}
          className="absolute inset-0"
        />
        
        <div className="relative z-10 max-w-6xl mx-auto px-8">
          <LenisScrollTrigger
            {...AnimationSystem.LenisPresets.fadeInUp}
            className="text-center mb-20"
          >
            <h2 className="text-5xl md:text-7xl font-bold mb-6 text-white">
              Morphing Elements
            </h2>
            <p className="text-xl text-white/80">
              Elements that transform and evolve as you scroll
            </p>
          </LenisScrollTrigger>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((item, index) => (
              <LenisScrollTrigger
                key={item}
                {...AnimationSystem.LenisPresets.morphingCard}
                start={0.1 + index * 0.1}
                end={0.7 + index * 0.1}
              >
                <GlassPanel
                  {...AnimationSystem.GlassPresets.card}
                  className="p-8 h-80 flex flex-col justify-center items-center"
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-purple-600 rounded-lg mb-6" />
                  <h3 className="text-2xl font-bold mb-4">Card {item}</h3>
                  <p className="text-center opacity-80">
                    This card morphs and transforms as you scroll through the page
                  </p>
                </GlassPanel>
              </LenisScrollTrigger>
            ))}
          </div>
        </div>
      </section>

      {/* Pinned Section */}
      <section className="relative h-[200vh]">
        <LenisScrollTrigger
          {...AnimationSystem.LenisPresets.pinSection}
          className="h-screen flex items-center justify-center"
        >
          <Advanced3DScene
            {...AnimationSystem.Scene3DPresets.minimal}
            className="absolute inset-0"
          />
          
          <div className="relative z-10 text-center max-w-4xl mx-auto px-8">
            <h2 className="text-5xl md:text-7xl font-bold mb-8 text-white">
              Pinned Content
            </h2>
            <p className="text-xl md:text-2xl text-white/80 mb-12">
              This section stays in place while you scroll, creating a cinematic effect
            </p>
            
            <LenisScrollTrigger
              animation="scale"
              scrub={true}
              start={0.2}
              end={0.8}
            >
              <GlassPanel
                {...AnimationSystem.GlassPresets.modal}
                className="p-8 inline-block"
              >
                <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-blue-500 rounded-full mx-auto mb-4" />
                <p className="text-lg">Scaling with scroll progress</p>
              </GlassPanel>
            </LenisScrollTrigger>
          </div>
        </LenisScrollTrigger>
      </section>

      {/* Interactive 3D Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <Advanced3DScene
          sceneType="fluid"
          colorScheme="orange"
          intensity={1.5}
          interactive={true}
          scrollBased={true}
          className="absolute inset-0"
        />
        
        <div className="relative z-10 text-center max-w-4xl mx-auto px-8">
          <LenisScrollTrigger
            animation="rotate"
            scrub={true}
            start={0.1}
            end={0.9}
          >
            <h2 className="text-5xl md:text-7xl font-bold mb-8 text-white">
              Interactive 3D
            </h2>
          </LenisScrollTrigger>
          
          <LenisScrollTrigger
            {...AnimationSystem.LenisPresets.fadeInUp}
            start={0.3}
            end={0.7}
          >
            <p className="text-xl md:text-2xl text-white/80 mb-12">
              Move your mouse to interact with the WebGL background
            </p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {['WebGL', 'Shaders', 'Particles', 'Physics'].map((tech, index) => (
                <LenisScrollTrigger
                  key={tech}
                  animation="slide"
                  direction="up"
                  scrub={false}
                  duration={800}
                  start={0.4 + index * 0.05}
                  end={0.8}
                >
                  <GlassPanel
                    {...AnimationSystem.GlassPresets.card}
                    className="p-4 text-center"
                  >
                    <span className="font-semibold">{tech}</span>
                  </GlassPanel>
                </LenisScrollTrigger>
              ))}
            </div>
          </LenisScrollTrigger>
        </div>
      </section>

      {/* Performance Stats */}
      <section className="relative py-20 overflow-hidden">
        <ParticleSystem
          {...AnimationSystem.ParticlePresets.ambient}
          count={30}
          className="absolute inset-0"
        />
        
        <div className="relative z-10 max-w-4xl mx-auto px-8 text-center">
          <LenisScrollTrigger
            {...AnimationSystem.LenisPresets.fadeInUp}
          >
            <h2 className="text-4xl md:text-6xl font-bold mb-12">
              Performance Optimized
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <GlassPanel {...AnimationSystem.GlassPresets.card} className="p-8">
                <div className="text-3xl font-bold text-blue-500 mb-2">60fps</div>
                <div className="text-lg">Smooth Animations</div>
              </GlassPanel>
              
              <GlassPanel {...AnimationSystem.GlassPresets.card} className="p-8">
                <div className="text-3xl font-bold text-green-500 mb-2">WebGL</div>
                <div className="text-lg">Hardware Accelerated</div>
              </GlassPanel>
              
              <GlassPanel {...AnimationSystem.GlassPresets.card} className="p-8">
                <div className="text-3xl font-bold text-purple-500 mb-2">Mobile</div>
                <div className="text-lg">Optimized</div>
              </GlassPanel>
            </div>
          </LenisScrollTrigger>
        </div>
      </section>

      {/* Footer */}
      <section className="relative py-20 text-center">
        <LenisScrollTrigger
          {...AnimationSystem.LenisPresets.fadeInUp}
        >
          <h3 className="text-3xl font-bold mb-4">
            Ready to implement?
          </h3>
          <p className="text-lg opacity-80 mb-8">
            All these effects are available in our animation system
          </p>
          <button className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors">
            Get Started
          </button>
        </LenisScrollTrigger>
      </section>
    </div>
  );
};

export default LenisDemo;