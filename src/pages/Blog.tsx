import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, User, ArrowRight, ExternalLink, Loader2 } from 'lucide-react';
import { Reveal, FadeIn } from '../components/Reveal';
import SEO from '../components/SEO';
import { env } from '../config/env';
import { sanitizeHtml, isValidUrl } from '../utils/security';
import { isValidRedirectUrl } from '../utils/redirectSecurity';
import { useBlogRateLimit } from '../hooks/useRateLimit';

interface BlogPost {
  title: string;
  pubDate: string;
  link: string;
  guid: string;
  author: string;
  thumbnail: string;
  description: string;
  content: string;
}

const Blog = () => {
  const { t } = useTranslation();
  const { checkRateLimit } = useBlogRateLimit();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        // Check rate limit
        const rateLimitResult = checkRateLimit('blog-fetch');
        if (!rateLimitResult.isAllowed) {
          throw new Error('Rate limit exceeded. Please wait before refreshing.');
        }

        // Using rss2json to avoid CORS issues and get easy JSON
        const response = await fetch(env.BLOG_RSS_URL);
        
        if (!response.ok) {
          throw new Error('Failed to fetch blog posts');
        }

        const data = await response.json();
        
        if (data.status === 'ok') {
          // Sanitize blog post content
          const sanitizedPosts = data.items.map((post: any) => ({
            ...post,
            title: sanitizeHtml(post.title),
            description: sanitizeHtml(post.description),
            content: sanitizeHtml(post.content),
          }));
          setPosts(sanitizedPosts);
        } else {
          throw new Error('Failed to parse blog feed');
        }
      } catch (err) {
        if (import.meta.env.DEV) {
          console.error('Blog fetch error:', err);
        }
        setError(err instanceof Error ? err.message : 'Could not load blog posts. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [checkRateLimit]);

  // Helper to strip HTML tags for preview
  const stripHtml = (html: string) => {
    return sanitizeHtml(html).replace(/<[^>]*>/g, '');
  };

  const isValidPostUrl = (url: string) => {
    return isValidUrl(url) && isValidRedirectUrl(url);
  };

  return (
    <div className="pt-24 pb-20 min-h-screen bg-brand-bg">
      <SEO 
        title={t('blog.title')} 
        description={t('blog.description')} 
        url="/blog"
      />
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <FadeIn>
            <span className="text-brand-primary font-semibold tracking-wide uppercase text-sm">
              {t('blog.badge', 'Latest Updates')}
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-brand-text mt-2 mb-6">
              {t('blog.title', 'Fusionify Insights')}
            </h1>
            <p className="text-brand-muted text-lg">
              {t('blog.description', 'News, technology trends, and updates from our team.')}
            </p>
          </FadeIn>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="w-12 h-12 text-brand-primary animate-spin" />
          </div>
        ) : error ? (
          <div className="text-center text-red-500 py-12">
            <p>{error}</p>
            <a 
              href="https://fusionifydigital.blogspot.com/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center text-brand-primary hover:underline"
            >
              Visit our Blogspot directly <ExternalLink size={16} className="ml-1" />
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post, idx) => (
              <Reveal key={idx} delay={idx * 0.1}>
                <article className="bg-brand-surface rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-brand-border h-full flex flex-col">
                  {post.thumbnail && (
                    <div className="h-48 overflow-hidden">
                      <img 
                        src={post.thumbnail} 
                        alt={post.title} 
                        loading="lazy"
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center text-xs text-brand-muted mb-3 space-x-4">
                      <span className="flex items-center">
                        <Calendar size={14} className="mr-1" />
                        {new Date(post.pubDate).toLocaleDateString()}
                      </span>
                      <span className="flex items-center">
                        <User size={14} className="mr-1" />
                        {post.author}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-brand-text mb-3 line-clamp-2">
                      <a 
                        href={isValidPostUrl(post.link) ? post.link : '#'} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="hover:text-brand-primary transition-colors"
                      >
                        {post.title}
                      </a>
                    </h2>
                    <p className="text-brand-muted text-sm mb-4 line-clamp-3 flex-1">
                      {stripHtml(post.description || post.content).substring(0, 150)}...
                    </p>
                    <a 
                      href={isValidPostUrl(post.link) ? post.link : '#'} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-brand-primary font-medium text-sm hover:underline mt-auto"
                    >
                      Read Article <ArrowRight size={16} className="ml-1" />
                    </a>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Blog;
