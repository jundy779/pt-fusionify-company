# PT Fusionify Digital Store - Company Website 🚀

[![React](https://img.shields.io/badge/React-19.0.0-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6.2-blue.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-7.3.1-purple.svg)](https://vitejs.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-0.171.0-black.svg)](https://threejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4.17-38B2AC.svg)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> Professional company profile website with advanced 3D animations, built with React 19, TypeScript, and Three.js. Features include smooth 90fps animations, responsive design, and comprehensive security measures.

## ✨ Features

### 🎨 **Advanced 3D Animations**
- **WebGL 3D Background**: Floating spheres, rotating cubes, and torus rings with custom shaders
- **Cinematic Frame-by-Frame**: Canvas-based particle system with multiple types (orbs, lines, dots, rings)
- **Interactive Elements**: Mouse-following effects, magnetic attraction, and hover animations
- **Morphing Backgrounds**: Dynamic pattern transitions (waves, organic, geometric)
- **90fps Optimization**: Frame rate limiting and GPU acceleration

### 🌐 **Internationalization**
- **Multi-language Support**: English and Indonesian
- **Dynamic Translation**: Real-time language switching
- **SEO Optimized**: Language-specific meta tags

### 🎯 **Core Sections**
- **Hero Section**: Eye-catching landing with 3D animations
- **About Us**: Company overview with interactive elements
- **Vision & Mission**: Strategic direction with glassmorphism cards
- **Product Ecosystem**: Showcase of digital products (Automation, VPN, Store, Payment)
- **Tech Stack**: Modern technology showcase
- **Team**: Executive profiles with interactive cards
- **Partners**: Trusted partners and clients
- **Testimonials**: Client success stories
- **Contact Form**: Secure contact with rate limiting

### 🔒 **Security Features**
- **Input Validation**: XSS and SQL injection protection
- **Rate Limiting**: API request throttling
- **CORS Protection**: Secure cross-origin requests
- **Security Headers**: CSP, HSTS, X-Frame-Options
- **Redirect Protection**: Open redirect prevention
- **File Upload Security**: Type and size validation
- **Network Security**: Request monitoring and logging

### 📱 **Responsive Design**
- **Mobile-First**: Optimized for all screen sizes
- **Touch Interactions**: Mobile-friendly animations
- **Performance**: Lazy loading and code splitting
- **PWA Ready**: Service worker for offline support

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone repository
git clone https://github.com/jundy779/pt-fusionify-company.git
cd pt-fusionify-company

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start development server
npm run dev
```

### Build for Production

```bash
# Build optimized bundle
npm run build

# Preview production build
npm run preview
```

## 📁 Project Structure

```
pt-fusionify-company/
├── src/
│   ├── animations/          # Animation system
│   │   ├── components/      # Animation components
│   │   ├── core/           # Core animation engines
│   │   ├── utils/          # Animation utilities
│   │   └── types/          # TypeScript types
│   ├── components/         # React components
│   │   ├── BackgroundManager.tsx
│   │   ├── ThreeBackground.tsx
│   │   ├── UniversalBackground.tsx
│   │   └── ...
│   ├── pages/             # Page components
│   ├── utils/             # Utility functions
│   ├── contexts/          # React contexts
│   ├── hooks/             # Custom hooks
│   ├── locales/           # i18n translations
│   └── config/            # Configuration files
├── public/                # Static assets
├── server/                # Backend API
├── scripts/               # Build scripts
└── api/                   # Serverless functions
```

## 🎨 Animation System

### BackgroundManager
Unified background system with three variants:

```typescript
// Hero variant - Full 3D effects
<BackgroundManager 
  variant="hero" 
  intensity={1.2}
  enableAdvanced3D={true}
/>

// Section variant - Medium effects
<BackgroundManager 
  variant="section" 
  intensity={1.0}
/>

// Minimal variant - Subtle effects
<BackgroundManager 
  variant="minimal" 
  intensity={0.8}
/>
```

### Features
- **90fps Performance**: Frame rate limiting
- **GPU Acceleration**: Hardware-accelerated transforms
- **Memory Management**: Automatic cleanup
- **Reduced Motion**: Respects user preferences
- **Theme Sync**: Automatic theme adaptation

## 🔧 Configuration

### Environment Variables

```env
# API Configuration
VITE_API_URL=http://localhost:3000
VITE_CONTACT_API=/api/contact

# Feature Flags
VITE_ENABLE_ANALYTICS=false
VITE_ENABLE_3D_ANIMATIONS=true

# Security
VITE_RATE_LIMIT_REQUESTS=100
VITE_RATE_LIMIT_WINDOW=900000
```

### Customization

#### Theme Colors
Edit `tailwind.config.js`:

```javascript
theme: {
  extend: {
    colors: {
      'brand-primary': '#0062CC',
      'brand-dark': '#004C99',
      'brand-accent': '#E6F0FF',
    }
  }
}
```

#### Animation Settings
Edit `src/animations/config/animationConfig.ts`:

```typescript
export const animationConfig = {
  targetFPS: 90,
  particleCount: 35,
  enableGPUAcceleration: true,
  // ... more settings
};
```

## 📊 Performance

### Bundle Size
- **Total**: ~1.4 MB (gzipped: ~300 KB)
- **Main Bundle**: 365 KB (gzipped: 96 KB)
- **Three.js**: 648 KB (gzipped: 169 KB)
- **Animations**: 114 KB (gzipped: 36 KB)

### Optimization
- ✅ Code splitting
- ✅ Lazy loading
- ✅ Tree shaking
- ✅ Image optimization
- ✅ CSS purging
- ✅ Gzip compression

## 🌐 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Netlify

```bash
# Build command
npm run build

# Publish directory
dist
```

### Cloudflare Pages

```bash
# Build command
npm run build

# Build output directory
dist
```

## 🔐 Security

### Implemented Measures
- ✅ XSS Protection
- ✅ SQL Injection Prevention
- ✅ CSRF Protection
- ✅ Rate Limiting
- ✅ Input Validation
- ✅ Security Headers
- ✅ HTTPS Enforcement
- ✅ Content Security Policy

### Security Headers
```javascript
{
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "X-XSS-Protection": "1; mode=block",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "geolocation=(), microphone=(), camera=()"
}
```

## 🧪 Testing

```bash
# Run tests
npm run test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

## 📝 Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run test         # Run tests
npm run lint         # Lint code
npm run type-check   # TypeScript type checking
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Team

**PT Fusionify Digital Store**
- Website: [fusionify.biz.id](https://fusionify.biz.id)
- Email: support@fusionify.biz.id
- GitHub: [@jundy779](https://github.com/jundy779)

## 🙏 Acknowledgments

- [React](https://reactjs.org/) - UI Framework
- [Three.js](https://threejs.org/) - 3D Graphics
- [Vite](https://vitejs.dev/) - Build Tool
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [Framer Motion](https://www.framer.com/motion/) - Animations
- [React Router](https://reactrouter.com/) - Routing
- [i18next](https://www.i18next.com/) - Internationalization

## 📞 Support

For support, email support@fusionify.biz.id or open an issue on GitHub.

---

**Made with ❤️ by PT Fusionify Digital Store**

⭐ Star this repository if you find it helpful!
