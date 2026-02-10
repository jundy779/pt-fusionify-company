import { useTranslation } from 'react-i18next';
import { FileText, AlertTriangle, Scale, Users, Mail, Phone } from 'lucide-react';
import SEO from '../components/SEO';
import { FadeIn } from '../components/Reveal';
import { env } from '../config/env';

const TermsOfService = () => {
  const { t } = useTranslation();

  const sections = [
    {
      id: 'acceptance',
      icon: <FileText className="w-6 h-6" />,
      title: 'Acceptance of Terms',
      content: [
        'By accessing and using our website, you accept and agree to be bound by these Terms of Service',
        'If you do not agree to these terms, please do not use our services',
        'We reserve the right to modify these terms at any time',
        'Continued use of our services constitutes acceptance of modified terms'
      ]
    },
    {
      id: 'services',
      icon: <Users className="w-6 h-6" />,
      title: 'Our Services',
      content: [
        'We provide digital transformation and software development services',
        'Services include web development, mobile apps, automation, and consulting',
        'All services are subject to separate service agreements',
        'We reserve the right to modify or discontinue services at any time'
      ]
    },
    {
      id: 'user-responsibilities',
      icon: <Scale className="w-6 h-6" />,
      title: 'User Responsibilities',
      content: [
        'You must provide accurate and complete information',
        'You are responsible for maintaining the confidentiality of your account',
        'You must not use our services for any illegal or unauthorized purpose',
        'You must not interfere with or disrupt our services or servers'
      ]
    },
    {
      id: 'intellectual-property',
      icon: <AlertTriangle className="w-6 h-6" />,
      title: 'Intellectual Property',
      content: [
        'All content on this website is owned by PT Fusionify Digital Store',
        'You may not reproduce, distribute, or create derivative works without permission',
        'Client work and deliverables are subject to separate intellectual property agreements',
        'We respect the intellectual property rights of others'
      ]
    }
  ];

  return (
    <div className="pt-24 pb-20 min-h-screen bg-brand-bg">
      <SEO 
        title="Terms of Service"
        description="Read the terms and conditions for using PT Fusionify Digital Store services."
        url="/terms-of-service"
      />
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <FadeIn>
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-brand-primary/10 rounded-2xl mb-6">
                <FileText className="w-8 h-8 text-brand-primary" />
              </div>
              <h1 className="text-4xl font-bold text-brand-text mb-4">
                Terms of Service
              </h1>
              <p className="text-lg text-brand-muted max-w-2xl mx-auto">
                Please read these terms carefully before using our services.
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

            {/* Limitation of Liability */}
            <FadeIn delay={0.4}>
              <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-2xl p-8 border border-yellow-200 dark:border-yellow-800">
                <div className="flex items-center gap-3 mb-4">
                  <AlertTriangle className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                  <h2 className="text-2xl font-bold text-yellow-800 dark:text-yellow-200">
                    Limitation of Liability
                  </h2>
                </div>
                <div className="space-y-4 text-yellow-700 dark:text-yellow-300">
                  <p>
                    PT Fusionify Digital Store shall not be liable for any indirect, incidental, 
                    special, consequential, or punitive damages, including without limitation, 
                    loss of profits, data, use, goodwill, or other intangible losses.
                  </p>
                  <p>
                    Our total liability for any claims arising from or related to our services 
                    shall not exceed the amount paid by you for the specific service giving rise to the claim.
                  </p>
                </div>
              </div>
            </FadeIn>

            {/* Governing Law */}
            <FadeIn delay={0.5}>
              <div className="bg-brand-surface rounded-2xl p-8 shadow-sm border border-brand-border">
                <h2 className="text-2xl font-bold text-brand-text mb-6">
                  Governing Law & Jurisdiction
                </h2>
                <div className="space-y-4 text-brand-muted">
                  <p>
                    These Terms of Service shall be governed by and construed in accordance 
                    with the laws of the Republic of Indonesia.
                  </p>
                  <p>
                    Any disputes arising from these terms shall be subject to the exclusive 
                    jurisdiction of the courts in Bogor, West Java, Indonesia.
                  </p>
                </div>
              </div>
            </FadeIn>

            {/* Contact Information */}
            <FadeIn delay={0.6}>
              <div className="bg-brand-surface rounded-2xl p-8 shadow-sm border border-brand-border text-center">
                <h2 className="text-2xl font-bold text-brand-text mb-4">
                  Questions About These Terms?
                </h2>
                <p className="text-brand-muted mb-6">
                  If you have any questions about these Terms of Service, please contact us:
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

export default TermsOfService;