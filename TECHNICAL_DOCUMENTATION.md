# Technical Documentation - PT Fusionify Digital Store

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture & Design Patterns](#architecture--design-patterns)
3. [Core Systems](#core-systems)
4. [Algorithm & Logic Flow](#algorithm--logic-flow)
5. [Performance Optimization](#performance-optimization)
6. [Code Standards](#code-standards)
7. [Problem Solving Approach](#problem-solving-approach)

---

## 🎯 Project Overview

### **Project Name**: PT Fusionify Digital Store - Company Website
### **Type**: Single Page Application (SPA) with Advanced 3D Animations
### **Tech Stack**:
- **Frontend**: React 19 + TypeScript 5.6
- **Build Tool**: Vite 7.3
- **Styling**: Tailwind CSS 3.4
- **3D Graphics**: Three.js 0.171
- **Animation**: Framer Motion + Custom Engine
- **Routing**: React Router 7.1
- **i18n**: react-i18next
- **Backend**: Express.js (API)

### **Core Purpose**:
Professional company profile with cutting-edge 3D animations, optimized for 90fps performance, showcasing digital products and services.

---

## 🏗️ Architecture & Design Patterns

### **1. Component Architecture**

```
┌─────────────────────────────────────────┐
│           Application Layer             │
│  (App.tsx, Router, Global State)        │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│          Layout Layer                   │
│  (MainLayout, Navbar, Footer)           │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│          Page Layer                     │
│  (Home, Blog, Privacy, Terms)           │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│       Component Layer                   │
│  (Reusable UI Components)               │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│      Animation System Layer             │
│  (BackgroundManager, Particles, 3D)     │
└─────────────────────────────────────────┘
```

### **2. Design Patterns Used**

#### **A. Composition Pattern**
```typescript
// BackgroundManager menggunakan composition
<BackgroundManager variant="hero">
  <ThreeBackground />
  <MorphingBackground />
  <ParticleSystem />
  <UniversalBackground />
</BackgroundManager>
```

**Why?**: Menghindari prop drilling, meningkatkan reusability, dan memudahkan maintenance.

#### **B. Factory Pattern**
```typescript
// ComponentFactory untuk dynamic component creation
const config = {
  hero: { particles: 35, intensity: 1.2 },
  section: { particles: 20, intensity: 1.0 },
  minimal: { particles: 12, intensity: 0.8 }
};
```

**Why?**: Centralized configuration, easy to extend, consistent behavior.

#### **C. Observer Pattern**
```typescript
// Theme context menggunakan observer pattern
const { theme } = useTheme();
// All components react to theme changes
```

**Why?**: Reactive updates, loose coupling, scalable state management.

#### **D. Lazy Loading Pattern**
```typescript
const ThreeBackground = lazy(() => import('./ThreeBackground'));
```

**Why?**: Reduce initial bundle size, faster page load, better performance.

---

## 🔧 Core Systems

### **1. Background Animation System**

#### **Architecture**:
```
BackgroundManager (Orchestrator)
    ├── ThreeBackground (WebGL 3D)
    │   ├── Advanced3DBackground (Shapes + Shaders)
    │   ├── CinematicBackground (Canvas 2D)
    │   └── FloatingElements (Interactive)
    ├── MorphingBackground (Pattern Morphing)
    ├── ParticleSystem (Particle Engine)
    └── UniversalBackground (90fps Canvas)
```

#### **Key Algorithm - Frame Rate Limiting (90fps)**:
```typescript
const targetFPS = 90;
const frameInterval = 1000 / targetFPS; // ~11.11ms
let lastFrameTime = 0;

const animate = (currentTime: number) => {
  // Frame rate limiting
  if (currentTime - lastFrameTime < frameInterval) {
    requestAnimationFrame(animate);
    return;
  }
  
  lastFrameTime = currentTime;
  
  // Render logic here
  updateParticles();
  drawFrame();
  
  requestAnimationFrame(animate);
};
```

**Why 90fps?**:
- Smoother than 60fps
- Still performant on modern devices
- Better user experience
- Consistent frame timing

#### **Memory Management**:
```typescript
useEffect(() => {
  // Setup
  const resources = initializeResources();
  
  return () => {
    // Cleanup - CRITICAL!
    cancelAnimationFrame(animationId);
    resources.forEach(r => r.dispose());
    removeEventListeners();
  };
}, [dependencies]);
```

**Why?**: Prevent memory leaks, ensure smooth performance, avoid crashes.

### **2. Performance Optimization System**

#### **A. Adaptive Quality Manager**
```typescript
class AdaptiveQualityManager {
  private fps: number = 60;
  private targetFPS: number = 90;
  
  adjustQuality() {
    if (this.fps < this.targetFPS * 0.8) {
      this.reduceParticleCount();
      this.lowerBlurIntensity();
      this.disableExpensiveEffects();
    }
  }
}
```

**Logic Flow**:
1. Monitor FPS continuously
2. If FPS drops below 80% of target → reduce quality
3. If FPS stable above 90% → increase quality
4. Gradual adjustments to avoid jarring changes

#### **B. Throttling & Debouncing**
```typescript
// Mouse tracking throttled to 30fps
const handleMouseMove = throttle((e: MouseEvent) => {
  setMousePosition({ x: e.clientX, y: e.clientY });
}, 32); // ~30fps

// Resize debounced to avoid excessive recalculations
const handleResize = debounce(() => {
  resizeCanvas();
  reinitializeParticles();
}, 100);
```

**Why?**: Reduce unnecessary calculations, improve performance, save battery.

### **3. Security System**

#### **Multi-Layer Security Architecture**:
```
Request → Rate Limiter → Input Validator → XSS Filter → SQL Injection Filter → Handler
```

#### **Key Security Algorithms**:

**A. Rate Limiting (Token Bucket Algorithm)**:
```typescript
class RateLimiter {
  private tokens: Map<string, number> = new Map();
  private maxTokens = 100;
  private refillRate = 10; // tokens per second
  
  allowRequest(ip: string): boolean {
    const tokens = this.tokens.get(ip) || this.maxTokens;
    
    if (tokens > 0) {
      this.tokens.set(ip, tokens - 1);
      return true;
    }
    
    return false; // Rate limit exceeded
  }
  
  refillTokens() {
    setInterval(() => {
      this.tokens.forEach((tokens, ip) => {
        this.tokens.set(ip, Math.min(tokens + this.refillRate, this.maxTokens));
      });
    }, 1000);
  }
}
```

**B. XSS Protection**:
```typescript
const sanitizeInput = (input: string): string => {
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};
```

**C. CSRF Protection**:
```typescript
const generateCSRFToken = (): string => {
  return crypto.randomBytes(32).toString('hex');
};

const validateCSRFToken = (token: string, sessionToken: string): boolean => {
  return crypto.timingSafeEqual(
    Buffer.from(token),
    Buffer.from(sessionToken)
  );
};
```

---

## 🔄 Algorithm & Logic Flow

### **1. Application Initialization Flow**

```
User Opens Website
    ↓
main.tsx loads
    ↓
Initialize i18n (language detection)
    ↓
Initialize Theme Context (dark/light detection)
    ↓
Load App.tsx
    ↓
Setup Router
    ↓
Render MainLayout
    ↓
Load Home Page
    ↓
Initialize BackgroundManager
    ↓
Start Animation Loop (90fps)
    ↓
Monitor Performance
    ↓
Adjust Quality Dynamically
```

### **2. Background Animation Logic Flow**

```typescript
// Simplified algorithm
function renderFrame(currentTime: number) {
  // 1. Frame rate control
  if (!shouldRenderFrame(currentTime)) return;
  
  // 2. Update physics
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    
    // Mouse interaction
    const distance = calculateDistance(p, mouse);
    if (distance < threshold) {
      applyRepulsionForce(p, mouse);
    }
    
    // Boundary check
    wrapAroundScreen(p);
  });
  
  // 3. Render
  clearCanvas();
  drawParticles();
  drawConnections();
  applyEffects();
  
  // 4. Schedule next frame
  requestAnimationFrame(renderFrame);
}
```

### **3. Component Rendering Optimization**

```typescript
// Memoization strategy
const ExpensiveComponent = memo(({ data }) => {
  // Only re-render if data changes
  return <div>{processData(data)}</div>;
}, (prevProps, nextProps) => {
  // Custom comparison
  return prevProps.data.id === nextProps.data.id;
});

// Lazy loading strategy
const HeavyComponent = lazy(() => 
  import('./HeavyComponent').then(module => ({
    default: module.HeavyComponent
  }))
);
```

---

## ⚡ Performance Optimization

### **1. Bundle Optimization**

#### **Code Splitting Strategy**:
```typescript
// Route-based splitting
const Home = lazy(() => import('./pages/Home'));
const Blog = lazy(() => import('./pages/Blog'));

// Component-based splitting
const ThreeBackground = lazy(() => import('./components/ThreeBackground'));

// Vendor splitting (vite.config.ts)
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        'vendor': ['react', 'react-dom'],
        'three': ['three'],
        'animations': ['framer-motion']
      }
    }
  }
}
```

**Result**:
- Main bundle: 365 KB (was 500+ KB)
- Three.js: 648 KB (separate chunk)
- Animations: 114 KB (separate chunk)
- Total reduction: ~35%

### **2. Rendering Optimization**

#### **Virtual Scrolling** (for large lists):
```typescript
const VirtualList = ({ items, itemHeight }) => {
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: 20 });
  
  const handleScroll = (scrollTop: number) => {
    const start = Math.floor(scrollTop / itemHeight);
    const end = start + Math.ceil(window.innerHeight / itemHeight);
    setVisibleRange({ start, end });
  };
  
  return items.slice(visibleRange.start, visibleRange.end).map(renderItem);
};
```

#### **GPU Acceleration**:
```css
.gpu-accelerated {
  will-change: transform, opacity;
  transform: translateZ(0);
  backface-visibility: hidden;
}
```

### **3. Network Optimization**

```typescript
// Image lazy loading
<img loading="lazy" src={imageUrl} alt={alt} />

// Preload critical resources
<link rel="preload" href="/fonts/main.woff2" as="font" />

// DNS prefetch
<link rel="dns-prefetch" href="https://api.fusionify.biz.id" />
```

---

## 📐 Code Standards

### **1. File Structure Convention**

```
src/
├── components/          # Reusable UI components
│   ├── ComponentName.tsx
│   └── __tests__/
│       └── ComponentName.test.tsx
├── pages/              # Page components
├── hooks/              # Custom hooks
├── utils/              # Utility functions
├── contexts/           # React contexts
├── types/              # TypeScript types
└── config/             # Configuration files
```

### **2. Naming Conventions**

```typescript
// Components: PascalCase
const BackgroundManager = () => {};

// Functions: camelCase
const calculateDistance = () => {};

// Constants: UPPER_SNAKE_CASE
const MAX_PARTICLES = 100;

// Types/Interfaces: PascalCase with descriptive names
interface BackgroundManagerProps {}

// Files: Match component name
BackgroundManager.tsx
backgroundManager.utils.ts
```

### **3. Code Quality Rules**

#### **A. Single Responsibility Principle**
```typescript
// ❌ BAD - Multiple responsibilities
const UserComponent = () => {
  const [user, setUser] = useState();
  const [posts, setPosts] = useState();
  
  useEffect(() => {
    fetchUser();
    fetchPosts();
    updateAnalytics();
  }, []);
  
  return <div>...</div>;
};

// ✅ GOOD - Single responsibility
const UserProfile = () => {
  const user = useUser();
  return <UserDisplay user={user} />;
};

const UserPosts = () => {
  const posts = usePosts();
  return <PostList posts={posts} />;
};
```

#### **B. DRY (Don't Repeat Yourself)**
```typescript
// ❌ BAD - Duplication
<section style={{ backgroundColor: theme === 'dark' ? 'rgb(11, 15, 25)' : 'rgb(249, 250, 251)' }}>
<section style={{ backgroundColor: theme === 'dark' ? 'rgb(11, 15, 25)' : 'rgb(249, 250, 251)' }}>

// ✅ GOOD - Reusable
const sectionStyles = {
  backgroundColor: theme === 'dark' ? 'rgb(11, 15, 25)' : 'rgb(249, 250, 251)'
};

<section style={sectionStyles}>
```

#### **C. Composition Over Inheritance**
```typescript
// ✅ GOOD - Composition
<BackgroundManager variant="hero">
  {/* Composed from multiple components */}
</BackgroundManager>
```

---

## 🎯 Problem Solving Approach

### **Problem 1: Scroll Animation Clipping Content**

**Issue**: Text appearing cut off during scroll animations

**Root Cause Analysis**:
1. ScrollController component had incorrect z-index
2. Overflow hidden on parent containers
3. Animation transforms causing layout shifts

**Solution**:
```typescript
// Removed problematic ScrollController wrappers
// Added explicit overflow: visible
// Increased padding to prevent clipping
<div style={{ overflow: 'visible', paddingTop: '2rem' }}>
  <h2>{title}</h2>
</div>
```

**Lesson**: Always check CSS layout properties when dealing with animations.

### **Problem 2: TypeScript Errors with Animation Props**

**Issue**: 16 TypeScript errors for invalid props

**Root Cause**: Using incorrect prop names from old API

**Solution**:
```typescript
// ❌ OLD
<InteractiveElement interactionType="hover" hoverIntensity={1.02} />

// ✅ NEW
<InteractiveElement enableScale={true} scaleFactor={1.02} />
```

**Lesson**: Always check component interfaces before using props.

### **Problem 3: Code Duplication in Background Components**

**Issue**: Multiple background components with similar logic

**Solution**: Created BackgroundManager
```typescript
// Before: 5 separate components in each section
// After: 1 unified BackgroundManager with variants
<BackgroundManager variant="hero" intensity={1.2} />
```

**Impact**:
- Code reduction: ~40%
- Maintenance: Much easier
- Consistency: Guaranteed
- Performance: Better

---

## 📊 Performance Metrics & Monitoring

### **Key Metrics**:
```typescript
interface PerformanceMetrics {
  fps: number;              // Target: 90fps
  frameTime: number;        // Target: <11ms
  particleCount: number;    // Dynamic: 8-35
  memoryUsage: number;      // Monitor for leaks
  bundleSize: number;       // Target: <400KB
}
```

### **Monitoring Strategy**:
```typescript
const performanceMonitor = {
  trackFPS: () => {
    let frames = 0;
    let lastTime = performance.now();
    
    const measure = () => {
      frames++;
      const currentTime = performance.now();
      
      if (currentTime >= lastTime + 1000) {
        const fps = Math.round((frames * 1000) / (currentTime - lastTime));
        console.log(`FPS: ${fps}`);
        frames = 0;
        lastTime = currentTime;
      }
      
      requestAnimationFrame(measure);
    };
    
    measure();
  }
};
```

---

## 🔮 Future Improvements

### **Planned Enhancements**:
1. **WebAssembly Integration**: For heavy computations
2. **Service Worker Caching**: Better offline support
3. **GraphQL API**: More efficient data fetching
4. **Real-time Analytics**: User behavior tracking
5. **A/B Testing**: Optimize conversion rates

### **Technical Debt**:
- [ ] Add comprehensive unit tests (target: 80% coverage)
- [ ] Implement E2E tests with Playwright
- [ ] Add performance budgets in CI/CD
- [ ] Document all utility functions
- [ ] Create Storybook for components

---

## 📝 Development Workflow

### **Git Workflow**:
```bash
main (production)
  ↓
develop (staging)
  ↓
feature/feature-name (development)
```

### **Commit Convention**:
```
feat: Add new feature
fix: Bug fix
docs: Documentation
style: Code style
refactor: Code refactoring
perf: Performance improvement
test: Add tests
chore: Maintenance
```

### **Code Review Checklist**:
- [ ] No TypeScript errors
- [ ] No console.logs in production
- [ ] Proper error handling
- [ ] Memory leaks checked
- [ ] Performance tested
- [ ] Accessibility compliant
- [ ] Mobile responsive
- [ ] Documentation updated

---

**Last Updated**: 2024
**Maintained By**: PT Fusionify Digital Store Development Team
**Version**: 1.0.0
