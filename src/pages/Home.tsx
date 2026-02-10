import { 
  ArrowRight, Globe, CheckCircle, 
  Star, Linkedin, Mail, Rocket, Bot, Lock, ShoppingBag, CreditCard
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { FadeIn, SlideInLeft, SlideInRight } from '../components/Reveal';
import SEO from '../components/SEO';
import ContactForm from '../components/ContactForm';
import MobileContactForm from '../components/MobileContactForm';
import TouchButton from '../components/TouchButton';
import BackgroundManager from '../components/BackgroundManager';
import { useTheme } from '../contexts/ThemeContext';

// Import animation components
import { 
  GlassPanel, 
  InteractiveElement,
  AnimationSystem
} from '../animations';

// Lazy load ThreeBackground for better performance
// Removed - now handled by BackgroundManager

const Home = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const currentTheme = theme; // Add this line

  const aboutPoints = t('about.points', { returnObjects: true }) as string[];

  // Theme-aware styles
  const sectionStyles = {
    light: theme === 'dark' ? 'rgb(11, 15, 25)' : 'rgb(249, 250, 251)',
    surface: theme === 'dark' ? 'rgb(26, 31, 46)' : 'rgb(255, 255, 255)',
    text: theme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(15, 23, 42)', // Pure white for dark mode
    muted: theme === 'dark' ? 'rgb(203, 213, 225)' : 'rgb(71, 85, 105)', // Much lighter for dark mode
    border: theme === 'dark' ? 'rgb(51, 65, 85)' : 'rgb(229, 231, 235)',
    primary: theme === 'dark' ? 'rgb(59, 130, 246)' : 'rgb(0, 98, 204)'
  };

  const products = [
    { key: 'automation', icon: <Bot size={32} />, status: 'Live', statusColor: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' },
    { key: 'vpn', icon: <Lock size={32} />, status: 'Live', statusColor: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' },
    { key: 'store', icon: <ShoppingBag size={32} />, status: 'Beta', statusColor: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' },
    { key: 'pay', icon: <CreditCard size={32} />, status: 'Roadmap', statusColor: 'bg-gray-100 dark:bg-gray-800/30 text-gray-600 dark:text-gray-400' }
  ];

  const team = [
    { key: 'ceo', name: "Alex Wijaya", image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },
    { key: 'cfo', name: "Rina Kusuma", image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },
    { key: 'cto', name: "Sarah Putri", image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },
    { key: 'cmo', name: "Dimas Pratama", image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" }
  ];

  return (
    <div className="flex flex-col">
      <SEO 
        title={t('hero.title_highlight')} 
        description={t('hero.description')} 
      />

      {/* Hero Section */}
      <section 
        id="hero"
        className="relative overflow-visible"
        style={{
          backgroundColor: theme === 'dark' ? 'rgb(11, 15, 25)' : 'rgba(59, 130, 246, 0.05)',
          minHeight: '100vh',
          paddingTop: '8rem', // 128px
          paddingBottom: '5rem', // 80px
          marginTop: '-80px' // Offset navbar height
        }}
      >
        {/* Unified Background System */}
        <BackgroundManager
          variant="hero"
          theme={currentTheme}
          intensity={1.2}
          enableAdvanced3D={true}
          enableParticles={true}
          enableMorphing={true}
        />
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <FadeIn delay={0.1}>
            <InteractiveElement
              enableMagnetic={true}
              enableScale={true}
              scaleFactor={1.02}
              enableTouch={true}
            >
              <div className={`inline-flex items-center px-4 py-2 rounded-full backdrop-blur-md text-sm font-medium mb-8 border shadow-[0_0_15px_rgba(59,130,246,0.3)] ${
                theme === 'dark' 
                  ? 'bg-white/5 text-white border-white/10' 
                  : 'bg-black/5 text-gray-800 border-gray-200'
              }`}>
                <span className="flex h-2 w-2 rounded-full bg-blue-400 mr-2 animate-pulse shadow-[0_0_10px_#3b82f6]"></span>
                {t('hero.badge')}
                <Rocket size={16} className="ml-2 inline-block text-blue-400" />
              </div>
            </InteractiveElement>
          </FadeIn>
          
          <FadeIn delay={0.3}>
            <div>
              <h1 className={`text-4xl sm:text-5xl lg:text-7xl font-bold mb-8 tracking-tight leading-tight max-w-5xl mx-auto drop-shadow-2xl`}
                   style={{ color: sectionStyles.text }}>
                {t('hero.title_prefix')} <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 relative">
                  {t('hero.title_highlight')}
                  <div className="absolute -inset-1 bg-blue-500/20 blur-xl -z-10 rounded-full opacity-50"></div>
                </span>
              </h1>
            </div>
          </FadeIn>
          
          <FadeIn delay={0.5}>
            <p className={`text-lg sm:text-xl mb-12 max-w-3xl mx-auto leading-relaxed drop-shadow-md`}
               style={{ color: sectionStyles.muted }}>
              {t('hero.description')}
            </p>
          </FadeIn>
          
          <FadeIn delay={0.7}>
            <div className="flex flex-col sm:flex-row justify-center gap-5">
              {/* Desktop buttons */}
              <div className="hidden sm:flex gap-5">
                <InteractiveElement
                  enableScale={true}
                  scaleFactor={1.05}
                >
                  <a href="#contact" className="btn bg-blue-600 hover:bg-blue-700 text-white border-none text-lg px-8 py-4 shadow-[0_0_20px_rgba(37,99,235,0.5)] hover:shadow-[0_0_30px_rgba(37,99,235,0.7)] transition-all hover:scale-105 rounded-xl">
                    {t('hero.cta_primary')}
                    <ArrowRight size={20} className="ml-2" />
                  </a>
                </InteractiveElement>
                <InteractiveElement
                  enableScale={true}
                  scaleFactor={1.02}
                >
                  <a href="#ecosystem" className={`btn backdrop-blur-md text-lg px-8 py-4 transition-all hover:scale-105 rounded-xl ${
                    theme === 'dark' 
                      ? 'bg-white/5 hover:bg-white/10 text-white border border-white/10 hover:border-blue-500/50'
                      : 'bg-black/5 hover:bg-black/10 text-gray-800 border border-gray-300 hover:border-blue-500/50'
                  }`}>
                    {t('hero.cta_secondary')}
                  </a>
                </InteractiveElement>
              </div>
              
              {/* Mobile buttons */}
              <div className="flex flex-col sm:hidden gap-4 w-full max-w-sm mx-auto">
                <TouchButton
                  onClick={() => {
                    const element = document.getElementById('contact');
                    if (element) {
                      element.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  variant="primary"
                  size="xl"
                  fullWidth
                  icon={<ArrowRight size={20} />}
                  iconPosition="right"
                >
                  {t('hero.cta_primary')}
                </TouchButton>
                
                <TouchButton
                  onClick={() => {
                    const element = document.getElementById('ecosystem');
                    if (element) {
                      element.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  variant="outline"
                  size="lg"
                  fullWidth
                >
                  {t('hero.cta_secondary')}
                </TouchButton>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* About Section */}
      <section 
        id="about" 
        className="py-16 md:py-24 border-y relative overflow-visible"
        style={{
          backgroundColor: sectionStyles.surface,
          borderColor: sectionStyles.border
        }}
      >
        <BackgroundManager variant="minimal" theme={currentTheme} intensity={0.8} />
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="lg:w-1/2">
              <SlideInLeft>
                <div className="relative">
                  <div className="absolute -top-4 -left-4 w-24 h-24 bg-brand-accent rounded-full opacity-50 blur-xl"></div>
                  <img 
                    src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                    alt="Innovation Lab" 
                    loading="lazy"
                    className="relative rounded-2xl shadow-2xl border z-10"
                    style={{ borderColor: sectionStyles.border }}
                  />
                </div>
              </SlideInLeft>
            </div>
            <div className="lg:w-1/2">
              <SlideInRight>
                <span className="font-semibold tracking-wide uppercase text-sm" style={{ color: sectionStyles.primary }}>{t('about.badge')}</span>
                <h2 className="text-3xl md:text-4xl font-bold mt-2 mb-6" style={{ color: sectionStyles.text }}>{t('about.title')}</h2>
                <p className="text-lg leading-relaxed mb-6" style={{ color: sectionStyles.muted }}>
                  {t('about.description')}
                </p>
                <ul className="space-y-4 mb-8">
                  {aboutPoints.map((item, idx) => (
                    <li key={idx} className="flex items-start">
                      <CheckCircle size={20} className="mr-3 mt-1 shrink-0" style={{ color: sectionStyles.primary }} />
                      <span className="font-medium" style={{ color: sectionStyles.text }}>{item}</span>
                    </li>
                  ))}
                </ul>
              </SlideInRight>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission Section */}
      <section 
        className="py-16 md:py-24 relative overflow-visible"
        style={{ backgroundColor: sectionStyles.light }}
      >
        <BackgroundManager variant="section" theme={currentTheme} intensity={1.0} />
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <div>
              <span className="font-semibold tracking-wide uppercase text-sm" style={{ color: sectionStyles.primary }}>{t('vision.badge')}</span>
              <h2 className="text-3xl md:text-4xl font-bold mt-2" style={{ color: sectionStyles.text }}>{t('vision.title')}</h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
            <SlideInLeft>
              <GlassPanel
                {...AnimationSystem.GlassPresets.card}
                className="p-8 h-full relative overflow-visible group"
                enableHover={false}
              >
                <div className="absolute top-0 right-0 w-32 h-32 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110" 
                     style={{ backgroundColor: theme === 'dark' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.05)' }}></div>
                <div className="relative z-10">
                  <div 
                    className="w-12 h-12 rounded-lg flex items-center justify-center mb-6"
                    style={{ 
                      backgroundColor: theme === 'dark' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(59, 130, 246, 0.1)',
                      color: sectionStyles.primary
                    }}
                  >
                    <Globe size={24} />
                  </div>
                  <h3 className="text-2xl font-bold mb-4" style={{ color: sectionStyles.text }}>{t('vision.vision_title')}</h3>
                  <p className="text-lg leading-relaxed" style={{ color: sectionStyles.muted }}>
                    {t('vision.vision_desc')}
                  </p>
                </div>
              </GlassPanel>
            </SlideInLeft>

            <SlideInRight>
              <GlassPanel
                {...AnimationSystem.GlassPresets.card}
                className="p-8 h-full relative overflow-visible group"
                enableHover={false}
              >
                <div className="absolute top-0 right-0 w-32 h-32 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110"
                     style={{ backgroundColor: theme === 'dark' ? 'rgba(99, 102, 241, 0.1)' : 'rgba(99, 102, 241, 0.05)' }}></div>
                <div className="relative z-10">
                  <div 
                    className="w-12 h-12 rounded-lg flex items-center justify-center mb-6"
                    style={{ 
                      backgroundColor: theme === 'dark' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(99, 102, 241, 0.1)',
                      color: sectionStyles.primary
                    }}
                  >
                    <Rocket size={24} />
                  </div>
                  <h3 className="text-2xl font-bold mb-4" style={{ color: sectionStyles.text }}>{t('vision.mission_title')}</h3>
                  <p className="text-lg leading-relaxed" style={{ color: sectionStyles.muted }}>
                    {t('vision.mission_desc')}
                  </p>
                </div>
              </GlassPanel>
            </SlideInRight>
          </div>
        </div>
      </section>

      {/* Ecosystem / Products Section */}
      <section 
        id="ecosystem" 
        className="py-16 md:py-24 relative overflow-visible"
        style={{ backgroundColor: sectionStyles.light }}
      >
        <BackgroundManager variant="section" theme={currentTheme} intensity={1.1} />
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div>
              <span className="font-semibold tracking-wide uppercase text-sm" style={{ color: sectionStyles.primary }}>{t('ecosystem.badge')}</span>
              <h2 className="text-3xl md:text-4xl font-bold mt-2 mb-4" style={{ color: sectionStyles.text }}>{t('ecosystem.title')}</h2>
              <p className="text-lg" style={{ color: sectionStyles.muted }}>{t('ecosystem.description')}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product, idx) => (
              <FadeIn key={idx} delay={idx * 0.1}>
                <GlassPanel
                  variant="card"
                  blurIntensity={8}
                  enableHover={true}
                  className="p-8 h-full border-t-4 rounded-xl shadow-sm transition-all hover:shadow-md"
                  style={{ 
                    borderTopColor: sectionStyles.primary,
                    borderLeftColor: sectionStyles.border,
                    borderRightColor: sectionStyles.border,
                    borderBottomColor: sectionStyles.border,
                    borderLeftWidth: '1px',
                    borderRightWidth: '1px',
                    borderBottomWidth: '1px'
                  }}
                >
                  <div 
                    className="mb-6 w-16 h-16 rounded-2xl flex items-center justify-center"
                    style={{ 
                      color: sectionStyles.primary,
                      backgroundColor: theme === 'dark' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(230, 240, 255, 0.8)'
                    }}
                  >
                    {product.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-2" style={{ color: sectionStyles.text }}>{t(`ecosystem.products.${product.key}.title`)}</h3>
                  <p className="text-sm mb-4 min-h-[60px]" style={{ color: sectionStyles.muted }}>{t(`ecosystem.products.${product.key}.desc`)}</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${product.statusColor}`}>
                    {product.status}
                  </span>
                </GlassPanel>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack Section */}
      <section 
        className="py-20 relative overflow-visible"
        style={{ backgroundColor: sectionStyles.light }}
      >
        <BackgroundManager variant="section" theme={currentTheme} intensity={1.2} />
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-12">
            <div>
              <h2 className="text-2xl font-bold" style={{ color: sectionStyles.text }}>{t('tech.title')}</h2>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 opacity-80">
            {['React', 'Next.js', 'Tailwind', 'Node.js', 'Express', 'NestJS', 'MongoDB', 'Android', 'DigitalOcean', 'Cloudflare', 'Docker', 'Git'].map((tech, idx) => (
              <FadeIn key={tech} delay={idx * 0.05}>
                <div
                  className="py-4 px-6 rounded-lg border text-center font-semibold cursor-default transition-all hover:scale-105 hover:shadow-md"
                  style={{ 
                    backgroundColor: sectionStyles.surface,
                    borderColor: sectionStyles.border,
                    color: sectionStyles.muted
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = sectionStyles.primary;
                    e.currentTarget.style.borderColor = sectionStyles.primary;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = sectionStyles.muted;
                    e.currentTarget.style.borderColor = sectionStyles.border;
                  }}
                >
                  {tech}
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section 
        id="team" 
        className="py-16 md:py-24 border-t relative overflow-visible"
        style={{ 
          backgroundColor: sectionStyles.surface,
          borderColor: sectionStyles.border
        }}
      >
        <BackgroundManager variant="section" theme={currentTheme} intensity={1.0} />
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10" style={{ paddingTop: '2rem' }}>
          <div className="text-center max-w-3xl mx-auto mb-16" style={{ paddingTop: '1rem' }}>
            <div>
              <span className="font-semibold tracking-wide uppercase text-sm" style={{ color: sectionStyles.primary }}>{t('team.badge')}</span>
              <h2 className="text-3xl md:text-4xl font-bold mt-2 mb-4" style={{ color: sectionStyles.text }}>{t('team.title')}</h2>
              <p className="text-lg" style={{ color: sectionStyles.muted }}>{t('team.description')}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, idx) => (
              <div key={idx}>
                <InteractiveElement
                  enableScale={true}
                  scaleFactor={1.03}
                  enableMagnetic={true}
                  magneticStrength={0.08}
                  enableGlow={true}
                  enableTouch={true}
                >
                  <GlassPanel
                    variant="card"
                    blurIntensity={6}
                    backgroundOpacity={0.95}
                    enableHover={true}
                    className="text-center p-6 h-full rounded-xl shadow-sm border"
                    style={{ 
                      backgroundColor: sectionStyles.surface,
                      borderColor: sectionStyles.border
                    }}
                  >
                    <div 
                      className="w-24 h-24 mx-auto mb-4 rounded-full overflow-hidden border-4"
                      style={{ borderColor: theme === 'dark' ? 'rgba(59, 130, 246, 0.3)' : 'rgba(230, 240, 255, 1)' }}
                    >
                      <img src={member.image} alt={member.name} loading="lazy" className="w-full h-full object-cover" />
                    </div>
                    <h3 className="text-lg font-bold mb-1" style={{ color: sectionStyles.text }}>{member.name}</h3>
                    <p className="font-medium text-xs mb-3 uppercase tracking-wide" style={{ color: sectionStyles.primary }}>{t(`team.roles.${member.key}`)}</p>
                    <p className="text-sm leading-relaxed mb-4 line-clamp-3" style={{ color: sectionStyles.muted }}>{t(`team.bios.${member.key}`)}</p>
                    <div className="flex justify-center space-x-3">
                      <InteractiveElement
                        enableScale={true}
                        scaleFactor={1.2}
                        enableTouch={true}
                      >
                        <a href="#" className="transition-colors" style={{ color: sectionStyles.muted }} 
                           onMouseEnter={(e) => e.currentTarget.style.color = sectionStyles.primary}
                           onMouseLeave={(e) => e.currentTarget.style.color = sectionStyles.muted}>
                          <Linkedin size={16} />
                        </a>
                      </InteractiveElement>
                      <InteractiveElement
                        enableScale={true}
                        scaleFactor={1.2}
                        enableTouch={true}
                      >
                        <a href="#" className="transition-colors" style={{ color: sectionStyles.muted }}
                           onMouseEnter={(e) => e.currentTarget.style.color = sectionStyles.primary}
                           onMouseLeave={(e) => e.currentTarget.style.color = sectionStyles.muted}>
                          <Mail size={16} />
                        </a>
                      </InteractiveElement>
                    </div>
                  </GlassPanel>
                </InteractiveElement>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Partners Section */}
      <section 
        className="py-16 md:py-24 border-t relative overflow-visible"
        style={{ 
          backgroundColor: sectionStyles.surface,
          borderColor: sectionStyles.border
        }}
      >
        <BackgroundManager variant="minimal" theme={currentTheme} intensity={0.9} />
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-12">
            <span className="font-semibold tracking-wide uppercase text-sm" style={{ color: sectionStyles.primary }}>{t('partners.badge')}</span>
            <h2 className="text-3xl md:text-4xl font-bold mt-2 mb-4" style={{ color: sectionStyles.text }}>{t('partners.title')}</h2>
            <p className="text-lg" style={{ color: sectionStyles.muted }}>{t('partners.description')}</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 items-center opacity-70 grayscale hover:grayscale-0 transition-all duration-500">
             {['TechFlow', 'GlobalNet', 'SecureSys', 'DataCore', 'CloudWave', 'FutureSoft', 'SmartBot', 'NetGuard', 'AlphaPay', 'CyberShield'].map((partner, idx) => (
               <div key={idx}>
                 <InteractiveElement
                   enableScale={true}
                   scaleFactor={1.02}
                   enableMagnetic={true}
                   magneticStrength={0.03}
                   enableTouch={true}
                 >
                   <GlassPanel
                     variant="card"
                     blurIntensity={3}
                     backgroundOpacity={0.95}
                     enableHover={true}
                     className="h-16 flex items-center justify-center rounded-lg border"
                     style={{ 
                       backgroundColor: sectionStyles.light,
                       borderColor: sectionStyles.border
                     }}
                     onMouseEnter={(e) => {
                       e.currentTarget.style.borderColor = sectionStyles.primary + '50'; // 30% opacity
                       e.currentTarget.style.backgroundColor = sectionStyles.surface;
                     }}
                     onMouseLeave={(e) => {
                       e.currentTarget.style.borderColor = sectionStyles.border;
                       e.currentTarget.style.backgroundColor = sectionStyles.light;
                     }}
                   >
                     <span 
                       className="text-xl font-bold transition-colors"
                       style={{ color: sectionStyles.muted }}
                       onMouseEnter={(e) => e.currentTarget.style.color = sectionStyles.primary}
                       onMouseLeave={(e) => e.currentTarget.style.color = sectionStyles.muted}
                     >
                       {partner}
                     </span>
                   </GlassPanel>
                 </InteractiveElement>
               </div>
             ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section 
        className="py-16 md:py-24 relative overflow-visible"
        style={{ backgroundColor: theme === 'dark' ? 'rgb(17, 24, 39)' : 'rgb(241, 245, 249)' }}
      >
        <BackgroundManager variant="section" theme={currentTheme} intensity={1.0} />
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <span className="font-semibold tracking-wide uppercase text-sm" style={{ color: sectionStyles.primary }}>{t('testimonials.badge')}</span>
            <h2 className="text-3xl md:text-4xl font-bold mt-2 mb-4" style={{ color: sectionStyles.text }}>{t('testimonials.title')}</h2>
            <p className="text-lg" style={{ color: sectionStyles.muted }}>{t('testimonials.description')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((item, idx) => (
              <div key={idx}>
                <InteractiveElement
                  enableScale={true}
                  scaleFactor={1.02}
                  enableMagnetic={true}
                  magneticStrength={0.05}
                  enableGlow={true}
                  enableTouch={true}
                >
                  <GlassPanel
                    variant="card"
                    blurIntensity={8}
                    backgroundOpacity={0.9}
                    enableHover={true}
                    className="p-8 rounded-2xl shadow-sm h-full flex flex-col relative border"
                    style={{ 
                      backgroundColor: sectionStyles.surface,
                      borderColor: sectionStyles.border
                    }}
                  >
                    <div className="absolute top-6 right-8" style={{ color: theme === 'dark' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(230, 240, 255, 0.3)' }}>
                      <Star size={48} fill="currentColor" />
                    </div>
                    <div className="flex mb-4 text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={16} fill="currentColor" />
                      ))}
                    </div>
                    <p className="text-lg italic mb-6 flex-1" style={{ color: sectionStyles.text }}>"{t(`testimonials.items.${item}.quote`)}"</p>
                    <div className="flex items-center mt-auto">
                      <div 
                        className="w-10 h-10 rounded-full flex items-center justify-center font-bold mr-3"
                        style={{ 
                          backgroundColor: theme === 'dark' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(59, 130, 246, 0.1)',
                          color: sectionStyles.primary
                        }}
                      >
                        {t(`testimonials.items.${item}.name`).charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm" style={{ color: sectionStyles.text }}>{t(`testimonials.items.${item}.name`)}</h4>
                        <p className="text-xs" style={{ color: sectionStyles.muted }}>{t(`testimonials.items.${item}.role`)}</p>
                      </div>
                    </div>
                  </GlassPanel>
                </InteractiveElement>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section 
        className="py-20 text-white relative overflow-visible"
        style={{ backgroundColor: sectionStyles.primary }}
      >
        <BackgroundManager 
          variant="section" 
          theme="dark" 
          intensity={1.3} 
          enableMorphing={false}
          particleCount={20}
        />
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <FadeIn>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">{t('cta.title')}</h2>
            <p className="text-lg mb-8 max-w-2xl mx-auto" style={{ color: theme === 'dark' ? 'rgb(191, 219, 254)' : 'rgb(219, 234, 254)' }}>
              {t('cta.description')}
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <InteractiveElement
                enableScale={true}
                scaleFactor={1.1}
                enableTouch={true}
              >
                <a 
                  href="mailto:support@fusionify.biz.id"
                  className="px-8 py-4 bg-white rounded-lg font-bold hover:bg-gray-50 transition-colors shadow-lg inline-block"
                  style={{ color: sectionStyles.primary }}
                >
                  {t('cta.button_primary')}
                </a>
              </InteractiveElement>
              <InteractiveElement
                enableScale={true}
                scaleFactor={1.05}
                enableTouch={true}
              >
                <a 
                  href="#"
                  onClick={(e) => { e.preventDefault(); alert('Company Profile download coming soon!'); }}
                  className="px-8 py-4 bg-transparent border border-white text-white rounded-lg font-medium hover:bg-white/10 transition-colors inline-block"
                >
                  {t('cta.button_secondary')}
                </a>
              </InteractiveElement>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Contact Section */}
      <section 
        id="contact" 
        className="py-16 md:py-24 relative overflow-visible"
        style={{ backgroundColor: theme === 'dark' ? 'rgb(17, 24, 39)' : 'rgb(241, 245, 249)' }}
      >
        <BackgroundManager variant="section" theme={currentTheme} intensity={1.0} />
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <span className="font-semibold tracking-wide uppercase text-sm" style={{ color: sectionStyles.primary }}>
                {t('contact.badge', 'Get In Touch')}
              </span>
              <h2 className="text-3xl md:text-4xl font-bold mt-4 mb-6" style={{ color: sectionStyles.text }}>
                {t('contact.title', 'Ready to Start Your Project?')}
              </h2>
              <p className="text-lg max-w-2xl mx-auto" style={{ color: sectionStyles.muted }}>
                {t('contact.description', 'Let\'s discuss how we can help transform your business with cutting-edge digital solutions.')}
              </p>
            </div>
            
            <GlassPanel
              {...AnimationSystem.GlassPresets.card}
              className="p-8 relative overflow-visible"
              enableHover={true}
            >
              {/* Desktop Contact Form */}
              <div className="hidden md:block">
                <ContactForm />
              </div>
              
              {/* Mobile Contact Form */}
              <div className="block md:hidden">
                <MobileContactForm />
              </div>
            </GlassPanel>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
