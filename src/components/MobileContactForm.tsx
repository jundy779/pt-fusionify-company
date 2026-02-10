import { useState, FormEvent } from 'react';
import { Mail, Phone, User, MessageSquare, Send, AlertCircle, CheckCircle, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../contexts/ThemeContext';
import { sanitizeInput, isValidEmail, isValidPhone, generateCSRFToken } from '../utils/security';
import { useContactFormRateLimit } from '../hooks/useRateLimit';
import TouchButton from './TouchButton';

interface FormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  subject?: string;
  message?: string;
  general?: string;
}

const MobileContactForm = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { checkRateLimit } = useContactFormRateLimit();
  
  // Theme-aware styles
  const formStyles = {
    surface: theme === 'dark' ? 'rgb(26, 31, 46)' : 'rgb(255, 255, 255)',
    bg: theme === 'dark' ? 'rgb(17, 24, 39)' : 'rgb(249, 250, 251)',
    text: theme === 'dark' ? 'rgb(248, 250, 252)' : 'rgb(15, 23, 42)',
    muted: theme === 'dark' ? 'rgb(148, 163, 184)' : 'rgb(71, 85, 105)',
    border: theme === 'dark' ? 'rgb(51, 65, 85)' : 'rgb(229, 231, 235)',
    primary: theme === 'dark' ? 'rgb(59, 130, 246)' : 'rgb(0, 98, 204)'
  };
  
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [csrfToken] = useState(() => generateCSRFToken());
  const [currentStep, setCurrentStep] = useState(1);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!isValidEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Phone validation (optional but must be valid if provided)
    if (formData.phone.trim() && !isValidPhone(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    // Subject validation
    if (!formData.subject.trim()) {
      newErrors.subject = 'Subject is required';
    } else if (formData.subject.trim().length < 5) {
      newErrors.subject = 'Subject must be at least 5 characters';
    }

    // Message validation
    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters';
    } else if (formData.message.trim().length > 2000) {
      newErrors.message = 'Message must be less than 2000 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    const sanitizedValue = sanitizeInput(value);
    
    setFormData(prev => ({
      ...prev,
      [field]: sanitizedValue,
    }));

    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined,
      }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    // Rate limiting check
    const rateLimitResult = checkRateLimit(formData.email);
    if (!rateLimitResult.isAllowed) {
      setErrors({
        general: 'Too many requests. Please wait before submitting again.',
      });
      return;
    }

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      // Prepare sanitized data
      const sanitizedData = {
        name: sanitizeInput(formData.name),
        email: sanitizeInput(formData.email),
        phone: sanitizeInput(formData.phone),
        subject: sanitizeInput(formData.subject),
        message: sanitizeInput(formData.message),
        csrfToken,
        timestamp: new Date().toISOString(),
      };

      // Send to backend API
      const response = await fetch('http://localhost:3001/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(sanitizedData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to send message');
      }

      if (import.meta.env.DEV) {
        console.log('Email sent successfully:', result.messageId);
      }
      
      // Show success message
      setSubmitStatus('success');
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
      });
      setCurrentStep(1);
      
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Form submission error:', error);
      }
      setSubmitStatus('error');
      setErrors({
        general: error instanceof Error ? error.message : 'Failed to send message. Please try again later.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    if (currentStep === 1) {
      // Validate step 1 fields
      const step1Errors: FormErrors = {};
      if (!formData.name.trim()) step1Errors.name = 'Name is required';
      if (!formData.email.trim()) step1Errors.email = 'Email is required';
      else if (!isValidEmail(formData.email)) step1Errors.email = 'Invalid email';
      
      if (Object.keys(step1Errors).length > 0) {
        setErrors(step1Errors);
        return;
      }
    }
    setCurrentStep(prev => Math.min(prev + 1, 2));
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  return (
    <div 
      className="rounded-2xl p-6 shadow-sm border max-w-md mx-auto"
      style={{ 
        backgroundColor: formStyles.surface,
        borderColor: formStyles.border
      }}
    >
      {/* Header */}
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold mb-2" style={{ color: formStyles.text }}>
          {t('contact.form_title', 'Send us a message')}
        </h2>
        <p className="text-sm" style={{ color: formStyles.muted }}>
          {t('contact.form_description', 'We\'ll get back to you within 24 hours.')}
        </p>
        
        {/* Progress indicator */}
        <div className="flex justify-center mt-4 gap-2">
          <div 
            className={`w-8 h-1 rounded-full transition-colors ${
              currentStep >= 1 ? 'bg-blue-500' : 'bg-gray-300'
            }`}
          />
          <div 
            className={`w-8 h-1 rounded-full transition-colors ${
              currentStep >= 2 ? 'bg-blue-500' : 'bg-gray-300'
            }`}
          />
        </div>
      </div>

      {/* Success Message */}
      {submitStatus === 'success' && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
          <span className="text-green-800 text-sm">
            {t('contact.success_message', 'Message sent successfully! We\'ll get back to you soon.')}
          </span>
        </div>
      )}

      {/* Error Message */}
      {errors.general && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <span className="text-red-800 text-sm">{errors.general}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* CSRF Token */}
        <input type="hidden" name="csrfToken" value={csrfToken} />
        
        {/* Step 1: Basic Info */}
        {currentStep === 1 && (
          <div className="space-y-4">
            {/* Name Field */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium mb-2" style={{ color: formStyles.text }}>
                {t('contact.name', 'Full Name')} *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: formStyles.muted }} />
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  onFocus={() => setFocusedField('name')}
                  onBlur={() => setFocusedField(null)}
                  className={`w-full pl-10 pr-4 py-4 border rounded-xl focus:ring-2 focus:border-transparent transition-all text-base ${
                    focusedField === 'name' ? 'scale-[1.02]' : ''
                  }`}
                  style={{
                    backgroundColor: formStyles.bg,
                    color: formStyles.text,
                    borderColor: errors.name ? '#ef4444' : formStyles.border,
                    minHeight: '52px' // Touch-friendly height
                  }}
                  placeholder={t('contact.name_placeholder', 'Enter your full name')}
                  maxLength={100}
                  required
                />
              </div>
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name}</p>
              )}
            </div>

            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-2" style={{ color: formStyles.text }}>
                {t('contact.email', 'Email Address')} *
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: formStyles.muted }} />
                <input
                  type="email"
                  id="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  className={`w-full pl-10 pr-4 py-4 border rounded-xl focus:ring-2 focus:border-transparent transition-all text-base ${
                    focusedField === 'email' ? 'scale-[1.02]' : ''
                  }`}
                  style={{
                    backgroundColor: formStyles.bg,
                    color: formStyles.text,
                    borderColor: errors.email ? '#ef4444' : formStyles.border,
                    minHeight: '52px'
                  }}
                  placeholder={t('contact.email_placeholder', 'Enter your email address')}
                  maxLength={100}
                  required
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email}</p>
              )}
            </div>

            {/* Phone Field */}
            <div>
              <label htmlFor="phone" className="block text-sm font-medium mb-2" style={{ color: formStyles.text }}>
                {t('contact.phone', 'Phone Number')}
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: formStyles.muted }} />
                <input
                  type="tel"
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  onFocus={() => setFocusedField('phone')}
                  onBlur={() => setFocusedField(null)}
                  className={`w-full pl-10 pr-4 py-4 border rounded-xl focus:ring-2 focus:border-transparent transition-all text-base ${
                    focusedField === 'phone' ? 'scale-[1.02]' : ''
                  }`}
                  style={{
                    backgroundColor: formStyles.bg,
                    color: formStyles.text,
                    borderColor: errors.phone ? '#ef4444' : formStyles.border,
                    minHeight: '52px'
                  }}
                  placeholder={t('contact.phone_placeholder', '+62 812 3456 7890')}
                  maxLength={20}
                />
              </div>
              {errors.phone && (
                <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
              )}
            </div>

            <TouchButton
              type="button"
              onClick={nextStep}
              variant="primary"
              size="lg"
              fullWidth
              icon={<Send size={20} />}
              iconPosition="right"
            >
              Continue
            </TouchButton>
          </div>
        )}

        {/* Step 2: Message */}
        {currentStep === 2 && (
          <div className="space-y-4">
            {/* Subject Field */}
            <div>
              <label htmlFor="subject" className="block text-sm font-medium mb-2" style={{ color: formStyles.text }}>
                {t('contact.subject', 'Subject')} *
              </label>
              <input
                type="text"
                id="subject"
                value={formData.subject}
                onChange={(e) => handleInputChange('subject', e.target.value)}
                onFocus={() => setFocusedField('subject')}
                onBlur={() => setFocusedField(null)}
                className={`w-full px-4 py-4 border rounded-xl focus:ring-2 focus:border-transparent transition-all text-base ${
                  focusedField === 'subject' ? 'scale-[1.02]' : ''
                }`}
                style={{
                  backgroundColor: formStyles.bg,
                  color: formStyles.text,
                  borderColor: errors.subject ? '#ef4444' : formStyles.border,
                  minHeight: '52px'
                }}
                placeholder={t('contact.subject_placeholder', 'What can we help you with?')}
                maxLength={200}
                required
              />
              {errors.subject && (
                <p className="mt-1 text-sm text-red-600">{errors.subject}</p>
              )}
            </div>

            {/* Message Field */}
            <div>
              <label htmlFor="message" className="block text-sm font-medium mb-2" style={{ color: formStyles.text }}>
                {t('contact.message', 'Message')} *
              </label>
              <div className="relative">
                <MessageSquare className="absolute left-3 top-3 w-5 h-5" style={{ color: formStyles.muted }} />
                <textarea
                  id="message"
                  rows={6}
                  value={formData.message}
                  onChange={(e) => handleInputChange('message', e.target.value)}
                  onFocus={() => setFocusedField('message')}
                  onBlur={() => setFocusedField(null)}
                  className={`w-full pl-10 pr-4 py-4 border rounded-xl focus:ring-2 focus:border-transparent transition-all resize-none text-base ${
                    focusedField === 'message' ? 'scale-[1.02]' : ''
                  }`}
                  style={{
                    backgroundColor: formStyles.bg,
                    color: formStyles.text,
                    borderColor: errors.message ? '#ef4444' : formStyles.border,
                    minHeight: '120px'
                  }}
                  placeholder={t('contact.message_placeholder', 'Tell us about your project or inquiry...')}
                  maxLength={2000}
                  required
                />
              </div>
              <div className="flex justify-between items-center mt-1">
                {errors.message ? (
                  <p className="text-sm text-red-600">{errors.message}</p>
                ) : (
                  <div />
                )}
                <p className="text-sm" style={{ color: formStyles.muted }}>
                  {formData.message.length}/2000
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <TouchButton
                type="button"
                onClick={prevStep}
                variant="outline"
                size="lg"
                className="flex-1"
              >
                Back
              </TouchButton>
              
              <TouchButton
                type="submit"
                variant="primary"
                size="lg"
                className="flex-1"
                loading={isSubmitting}
                disabled={isSubmitting}
                icon={<Send size={20} />}
                iconPosition="right"
              >
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </TouchButton>
            </div>
          </div>
        )}

        {/* Privacy Notice */}
        <div className="text-center">
          <p className="text-xs" style={{ color: formStyles.muted }}>
            {t('contact.privacy_notice', 'By submitting this form, you agree to our')}{' '}
            <a href="/privacy-policy" className="hover:underline" style={{ color: formStyles.primary }}>
              {t('contact.privacy_policy', 'Privacy Policy')}
            </a>
            {' '}{t('contact.and', 'and')}{' '}
            <a href="/terms-of-service" className="hover:underline" style={{ color: formStyles.primary }}>
              {t('contact.terms', 'Terms of Service')}
            </a>.
          </p>
        </div>
      </form>
    </div>
  );
};

export default MobileContactForm;