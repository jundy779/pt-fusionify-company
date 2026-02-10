import fs from 'fs';
import path from 'path';

const SITE_URL = 'https://fusionify.id';

const routes = [
  {
    url: '/',
    changefreq: 'weekly',
    priority: '1.0'
  },
  {
    url: '/blog',
    changefreq: 'daily',
    priority: '0.8'
  },
  {
    url: '/privacy-policy',
    changefreq: 'monthly',
    priority: '0.5'
  },
  {
    url: '/terms-of-service',
    changefreq: 'monthly',
    priority: '0.5'
  }
];

const generateSitemap = () => {
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(route => `  <url>
    <loc>${SITE_URL}${route.url}</loc>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
  </url>`).join('\n')}
</urlset>`;

  fs.writeFileSync(path.join(process.cwd(), 'public', 'sitemap.xml'), sitemap);
  console.log('✅ Sitemap generated successfully!');
};

generateSitemap();