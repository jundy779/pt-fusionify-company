// Environment configuration with fallbacks
export const env = {
  // API Configuration
  BLOG_RSS_URL: import.meta.env.VITE_BLOG_RSS_URL || 'https://api.rss2json.com/v1/api.json?rss_url=https://fusionifydigital.blogspot.com/feeds/posts/default?alt=rss',
  
  // Site Configuration
  SITE_URL: import.meta.env.VITE_SITE_URL || 'https://fusionify.id',
  SITE_NAME: import.meta.env.VITE_SITE_NAME || 'PT Fusionify Digital Store',
  
  // Contact Information
  CONTACT: {
    EMAIL: import.meta.env.VITE_CONTACT_EMAIL || 'support@fusionify.biz.id',
    PHONE: import.meta.env.VITE_CONTACT_PHONE || '+6283111380628',
    ADDRESS: import.meta.env.VITE_CONTACT_ADDRESS || 'Jl. Kincir Air No.12, RT.05/RW.06, Bojong Baru, Kecamatan Bojonggede, Kabupaten Bogor, Jawa Barat 16920',
  },
  
  // Social Media Links
  SOCIAL: {
    FACEBOOK: import.meta.env.VITE_SOCIAL_FACEBOOK || 'https://www.facebook.com/FusionTempestVPN',
    INSTAGRAM: import.meta.env.VITE_SOCIAL_INSTAGRAM || 'https://www.instagram.com/fusionifytempestore/',
    LINKEDIN: import.meta.env.VITE_SOCIAL_LINKEDIN || 'https://www.linkedin.com/company/fusionify-digital-store/',
    TIKTOK: import.meta.env.VITE_SOCIAL_TIKTOK || 'https://www.tiktok.com/@fusionifydigital',
  },
  
  // External Links
  MAPS_URL: import.meta.env.VITE_MAPS_URL || 'https://maps.app.goo.gl/ZmhW5j65N1tQPcQU7',
  WHATSAPP_URL: import.meta.env.VITE_WHATSAPP_URL || 'https://wa.me/6283111380628',
} as const;

// Type-safe environment checker
export const isDevelopment = import.meta.env.DEV;
export const isProduction = import.meta.env.PROD;