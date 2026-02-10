# Project: PT Fusionify Digital Store

## Overview
A corporate profile website for PT Fusionify Digital Store, featuring a modern, responsive design with 3D animations, multi-language support (ID/EN), and dynamic blog integration.

## Tech Stack
- **Framework**: React 18 + Vite
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion + React Three Fiber (3D)
- **Routing**: React Router DOM
- **I18n**: i18next
- **SEO**: React Helmet Async
- **Icons**: Lucide React

## Key Features
- **3D Hero Section**: Interactive particle/star background using Three.js (Blue/Cyan theme).
- **Dynamic Blog**: Fetches posts from Blogger RSS feed with XSS protection.
- **Internationalization**: Full ID/EN language switching.
- **Responsive Design**: Mobile-first approach with custom navbar.
- **SEO Optimized**: Dynamic meta tags for all pages.

## Project Structure
- `src/components/ThreeBackground.tsx`: 3D particle background component.
- `src/pages/Home.tsx`: Main landing page with corporate sections.
- `src/pages/Blog.tsx`: Blog listing page with sanitized content rendering.
- `src/locales/`: Translation files.

## Build & Deploy
- **Build**: `npm run build`
- **Output**: `dist/` folder ready for static hosting (Vercel/Netlify).

## Security
- **XSS Protection**: 
  - `Blog.tsx` uses `DOMParser` for safe HTML stripping.
  - External links are validated to prevent `javascript:` injection.
  - No `dangerouslySetInnerHTML` usage in core components.

## Recent Updates
- **Theme**: Switched from Purple/Pink to **Blue/Cyan** to match brand identity.
- **Navbar**: Fixed visibility issues by enforcing Dark Theme logic on all non-blog pages.
- **Hero**: Dark theme with glassmorphism and blue accents.
- **Security**: Hardened Blog component.
