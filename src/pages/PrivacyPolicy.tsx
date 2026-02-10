import { useTranslation } from 'react-i18next';
import { Shield, Eye, Database, Lock, Mail, Phone } from 'lucide-react';
import SEO from '../components/SEO';
import { FadeIn } from '../components/Reveal';
import { env } from '../config/env';

const PrivacyPolicy = () => {
  const { t } = useTranslation();

  const sections = [
    {
      id: 'information-collection',
      icon: <Database className="w-6 h-6" />,
      title: 'Information We Collect',
      content: [
        'Personal information you provide (name, email, phone number)',
        'Technical information (IP address, browser type, device information)',
        'Usage data (pages visited, time spent, interactions)',
        'Cookies and similar tracking technologies'
      ]
    },
    {
      id: 'information-use',
      icon: <Eye className="w-6 h-6" />,
      title: 'How We Use Your Information',
      content: [
        'To provide and improve our services',
        'To communicate with you about our services',
        'To send marketing communications (with your consent)',
        'To comply with legal obligations',
        'To protect our rights and prevent fraud'
      ]
    },
    {
      id: 'information-sharing',
      icon: <Shield className="w-6 h-6" />,
      title: 'Information Sharing',
      content: [
        'We do not sell your personal information to third parties',
        'We may share information with service providers who assist us',
        'We may disclose information when required by law',
        'We may share aggregated, non-personal information for analytics'
      ]
    },
    {
      id: 'data-security',
      icon: <Lock className="w-6 h-6" />,
      title: 'Data Security',
      content: [
        'We implement appropriate technical and organizational measures',
        'Data is encrypted in transit and at rest',
        'Access to personal data is restricted to authorized personnel',
        'Regular security assessments and updates are performed'
      ]
    }
  ];

  return (
    <div className="pt-24 pb-20 min-h-screen bg-brand-bg">
      <SEO 
        title="Privacy Policy"
        description="Learn how PT Fusionify Digital Store collects, uses, and protects your personal information."
        url="/privacy-policy"
      />
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <FadeIn>
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-brand-primary/10 rounded-2xl mb-6">
                <Shield className="w-8 h-8 text-brand-primary" />
              </div>
              <h1 className="text-4xl font-bold text-brand-text mb-4">
                Privacy Policy
              </h1>
              <p className="text-lg text-brand-muted max-w-2xl mx-auto">
                Your privacy is important to us. This policy explains how we collect, use, and protect your information.
              </p>
              <p className="text-sm text-brand-muted mt-4">
                Last updated: {new Date().toLocaleDateString()}
              </p>
            </div>
          </FadeIn>

          <div className="space-y-12">
            {sections.map((section, index) => (
              <FadeIn key={section.id} delay={index * 0.1}>
                <div className="bg-brand-surface rounded-2xl p-8 shadow-sm border border-brand-border">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="flex items-center justify-center w-12 h-12 bg-brand-primary/10 rounded-xl text-brand-primary">
                      {section.icon}
                    </div>
                    <h2 className="text-2xl font-bold text-brand-text">
                      {section.title}
                    </h2>
                  </div>
                  <ul className="space-y-3">
                    {section.content.map((item, itemIndex) => (
                      <li key={itemIndex} className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-brand-primary rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-brand-muted leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </FadeIn>
            ))}

            {/* GDPR Rights */}
            <FadeIn delay={0.4}>
              <div className="bg-brand-primary/5 rounded-2xl p-8 border border-brand-primary/20">
                <h2 className="text-2xl font-bold text-brand-text mb-6">
                  Your Rights (GDPR)
                </h2>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-brand-text mb-3">Data Subject Rights:</h3>
                    <ul className="space-y-2 text-brand-muted">
                      <li>• Right to access your personal data</li>
                      <li>• Right to rectification of inaccurate data</li>
                      <li>• Right to erasure ("right to be forgotten")</li>
                      <li>• Right to restrict processing</li>
                      <li>• Right to data portability</li>
                      <li>• Right to object to processing</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold text-brand-text mb-3">How to Exercise Your Rights:</h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <Mail className="w-5 h-5 text-brand-primary" />
                        <a href={`mailto:${env.CONTACT.EMAIL}`} className="text-brand-primary hover:underline">
                          {env.CONTACT.EMAIL}
                        </a>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone className="w-5 h-5 text-brand-primary" />
                        <a href={env.WHATSAPP_URL} className="text-brand-primary hover:underline">
                          {env.CONTACT.PHONE}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </FadeIn>

            {/* Contact Information */}
            <FadeIn delay={0.5}>
              <div className="bg-brand-surface rounded-2xl p-8 shadow-sm border border-brand-border text-center">
                <h2 className="text-2xl font-bold text-brand-text mb-4">
                  Questions About This Policy?
                </h2>
                <p className="text-brand-muted mb-6">
                  If you have any questions about this Privacy Policy, please contact us:
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <a
                    href={`mailto:${env.CONTACT.EMAIL}`}
                    className="btn btn-primary"
                  >
                    <Mail className="w-5 h-5 mr-2" />
                    Email Us
                  </a>
                  <a
                    href={env.WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary"
                  >
                    <Phone className="w-5 h-5 mr-2" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;