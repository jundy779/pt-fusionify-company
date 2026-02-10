import { useState, FormEvent } from 'react';
import { Mail, Phone, User, MessageSquare, Send, AlertCircle, CheckCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../contexts/ThemeContext';
import { sanitizeInput, isValidEmail, isValidPhone, generateCSRFToken } from '../utils/security';
import { detectRCEAttempt, sanitizeForRCE, logSecurityIncident, threatMonitor } from '../utils/rceProtection';
import { 
  detectAdvancedThreats, 
  bruteForceProtection, 
  detectBot, 
  detectCredentialStuffing,
  logAdvancedSecurityEvent 
} from '../utils/advancedSecurity';
import { 
  detectUltimateThreats,
  detectSocialEngineering,
  detectMalware,
  detectHTMLInjection,
  logUltimateSecurityEvent
} from '../utils/ultimateSecurity';
import { 
  detectBEEFExploitation,
  detectBEEF,
  detectBrowserFingerprinting,
  logBEEFSecurityEvent
} from '../utils/beefProtection';
import { 
  detectAdvancedExploits,
  BruteSuiteProtection,
  IDORProtection,
  hashWithSalt,
  logAdvancedExploitEvent
} from '../utils/advancedExploitProtection';
import { 
  createSecurityIncident,
  sendSecurityNotification
} from '../utils/securityNotification';
import { recordSecurityIncident } from '../utils/securityMonitoring';
import { validateSSLCertificate, detectNetworkFingerprinting, detectEvilTwin } from '../utils/networkSecurity';
import { useContactFormRateLimit } from '../hooks/useRateLimit';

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

const ContactForm = () => {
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

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Get user IP for threat monitoring (in real app, this would come from server)
    const userIdentifier = navigator.userAgent + window.location.hostname;

    // Check if user is blocked due to previous threats
    if (threatMonitor.isBlocked(userIdentifier)) {
      newErrors.general = 'Too many suspicious requests. Please try again later.';
      setErrors(newErrors);
      return false;
    }

    // RCE Detection for all inputs
    const allInputs = Object.values(formData).join(' ');
    const rceCheck = detectRCEAttempt({ userInput: allInputs });
    
    if (rceCheck.isRCE) {
      logSecurityIncident({
        type: 'RCE_ATTEMPT',
        details: rceCheck.reason,
        userAgent: navigator.userAgent,
        ip: 'client-side'
      });
      
      threatMonitor.recordThreat(userIdentifier);
      newErrors.general = 'Invalid input detected. Please check your message.';
      setErrors(newErrors);
      return false;
    }

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    } else if (formData.name.trim().length > 100) {
      newErrors.name = 'Name must be less than 100 characters';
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
    } else if (formData.subject.trim().length > 200) {
      newErrors.subject = 'Subject must be less than 200 characters';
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
    // Sanitize input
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
    
    // Advanced Security Checks
    const userAgent = navigator.userAgent;
    const userIdentifier = `${formData.email}_${window.location.hostname}`;
    const allContent = Object.values(formData).join(' ');
    
    // 1. Advanced Exploit Detection Suite
    const advancedExploitCheck = detectAdvancedExploits({
      content: allContent,
      userAgent,
      headers: {
        'User-Agent': userAgent,
        'Referer': document.referrer,
        'Origin': window.location.origin
      },
      params: formData,
      action: 'contact_form_submit',
      url: window.location.href
    });
    
    if (advancedExploitCheck.shouldBlock) {
      // Record in monitoring system
      recordSecurityIncident({
        type: 'ADVANCED_EXPLOIT_ATTEMPT',
        severity: advancedExploitCheck.overallRisk,
        details: advancedExploitCheck.threats.map(t => `${t.type}: ${t.details}`).join('; '),
        ip: 'client-side',
        userAgent,
        url: window.location.href,
        blocked: true,
        attackVector: 'Contact Form'
      });
      
      const securityIncident = createSecurityIncident({
        type: 'ADVANCED_EXPLOIT_ATTEMPT',
        severity: advancedExploitCheck.overallRisk,
        details: advancedExploitCheck.threats.map(t => `${t.type}: ${t.details}`).join('; '),
        ip: 'client-side',
        userAgent,
        url: window.location.href,
        blocked: true,
        attackVector: 'Contact Form'
      });
      
      // Send immediate security notification
      sendSecurityNotification(securityIncident);
      
      logAdvancedExploitEvent({
        type: 'ADVANCED_EXPLOIT_ATTEMPT',
        severity: advancedExploitCheck.overallRisk,
        details: advancedExploitCheck.threats.map(t => `${t.type}: ${t.details}`).join('; '),
        ip: 'client-side',
        userAgent,
        url: window.location.href,
        blocked: true
      });
      
      setErrors({ 
        general: `Advanced exploit detected (${advancedExploitCheck.overallRisk}). Request blocked for security.` 
      });
      return;
    }
    
    // 2. BruteSuite Protection
    const bruteSuiteCheck = BruteSuiteProtection.recordAttempt(userIdentifier, false);
    if (!bruteSuiteCheck.allowed) {
      setErrors({
        general: `Too many attempts detected. Please wait ${Math.ceil(bruteSuiteCheck.blockTimeRemaining / 60000)} minutes.`
      });
      return;
    }
    
    if (bruteSuiteCheck.isBruteSuite) {
      // Record in monitoring system
      recordSecurityIncident({
        type: 'BRUTESUITE_DETECTED',
        severity: 'HIGH',
        details: `Brute force pattern detected: ${bruteSuiteCheck.attemptsRemaining} attempts remaining`,
        ip: 'client-side',
        userAgent,
        url: window.location.href,
        blocked: false,
        attackVector: 'Contact Form'
      });
      
      const securityIncident = createSecurityIncident({
        type: 'BRUTESUITE_DETECTED',
        severity: 'HIGH',
        details: `Brute force pattern detected: ${bruteSuiteCheck.attemptsRemaining} attempts remaining`,
        ip: 'client-side',
        userAgent,
        url: window.location.href,
        blocked: false,
        attackVector: 'Contact Form'
      });
      
      // Send security notification for brute force detection
      sendSecurityNotification(securityIncident);
      
      logAdvancedExploitEvent({
        type: 'BRUTESUITE_DETECTED',
        severity: 'HIGH',
        details: `Brute force pattern detected: ${bruteSuiteCheck.attemptsRemaining} attempts remaining`,
        ip: 'client-side',
        userAgent,
        blocked: false
      });
    }
    
    // 3. Generate secure access token with salt
    const accessToken = IDORProtection.generateAccessToken(userIdentifier, ['contact_form']);
    const { hash: secureHash, salt } = await hashWithSalt(allContent + userAgent + Date.now());
    
    // 4. Network Security Validation
    try {
      const sslValidation = await validateSSLCertificate();
      if (!sslValidation.isValid) {
        logAdvancedSecurityEvent({
          type: 'SSL_VALIDATION_FAILED',
          severity: 'HIGH',
          details: sslValidation.issues.join(', ')
        });
      }
      
      const networkFingerprint = detectNetworkFingerprinting();
      if (networkFingerprint.suspiciousActivity) {
        logAdvancedSecurityEvent({
          type: 'SUSPICIOUS_NETWORK_ACTIVITY',
          severity: 'MEDIUM',
          details: networkFingerprint.indicators.join(', ')
        });
      }
      
      const evilTwinCheck = detectEvilTwin();
      if (evilTwinCheck.isEvilTwin) {
        setErrors({ general: 'Network security issue detected. Please check your connection.' });
        return;
      }
    } catch (error) {
      // Silent in production, log in development
      if (import.meta.env.DEV) {
        console.warn('Network security check failed:', error);
      }
    }
    
    // 5. BEEF & Browser Exploitation Detection
    const beefCheck = detectBEEFExploitation({
      content: allContent,
      url: window.location.href,
      headers: {
        'User-Agent': userAgent,
        'Referer': document.referrer
      },
      userAgent
    });
    
    if (beefCheck.shouldBlock) {
      logBEEFSecurityEvent({
        type: 'BEEF_EXPLOITATION_ATTEMPT',
        severity: beefCheck.overallRisk,
        details: beefCheck.threats.map(t => `${t.type}: ${t.details}`).join('; '),
        ip: 'client-side',
        userAgent,
        url: window.location.href,
        blocked: true
      });
      
      setErrors({ 
        general: `Browser exploitation attempt detected (${beefCheck.overallRisk}). Request blocked for security.` 
      });
      return;
    }
    
    // Browser Fingerprinting Detection
    const fingerprintCheck = detectBrowserFingerprinting();
    if (fingerprintCheck.riskLevel === 'CRITICAL') {
      logBEEFSecurityEvent({
        type: 'BROWSER_FINGERPRINTING',
        severity: fingerprintCheck.riskLevel,
        details: fingerprintCheck.techniques.join('; '),
        ip: 'client-side',
        userAgent,
        blocked: false
      });
      
      // Don't block but log for monitoring in development
      if (import.meta.env.DEV) {
        console.warn('High-risk browser fingerprinting detected:', fingerprintCheck.techniques);
      }
    }
    
    // 6. Bot Detection
    const botCheck = detectBot(userAgent);
    if (botCheck.isBot && botCheck.botType === 'Security Scanner') {
      logAdvancedSecurityEvent({
        type: 'SECURITY_SCANNER_DETECTED',
        severity: 'HIGH',
        details: `Bot type: ${botCheck.botType}`,
        userAgent
      });
      setErrors({ general: 'Automated requests are not allowed.' });
      return;
    }
    
    // 7. Brute Force Protection (Legacy)
    const bruteForceCheck = bruteForceProtection.recordAttempt(userIdentifier, false);
    if (!bruteForceCheck.allowed) {
      setErrors({
        general: `Too many attempts. Please wait ${Math.ceil(bruteForceCheck.blockTimeRemaining / 60000)} minutes.`
      });
      return;
    }
    
    // 8. Ultimate Threat Detection Suite
    // (using existing allContent variable from line 180)
    
    // Check for social engineering
    const socialEngCheck = detectSocialEngineering(allContent);
    if (socialEngCheck.isSocialEng) {
      logUltimateSecurityEvent({
        type: 'SOCIAL_ENGINEERING_ATTEMPT',
        severity: 'HIGH',
        details: socialEngCheck.indicators.join('; '),
        ip: 'client-side',
        userAgent,
        blocked: true
      });
      setErrors({ general: 'Suspicious content detected. Please review your message.' });
      return;
    }
    
    // Check for malware/ransomware patterns
    const malwareCheck = detectMalware(allContent);
    if (malwareCheck.isMalware) {
      logUltimateSecurityEvent({
        type: 'MALWARE_RANSOMWARE_ATTEMPT',
        severity: 'CRITICAL',
        details: malwareCheck.threats.join('; '),
        ip: 'client-side',
        userAgent,
        blocked: true
      });
      setErrors({ general: 'Malicious content detected. Request blocked.' });
      return;
    }
    
    // Check for HTML injection
    const htmlInjCheck = detectHTMLInjection(allContent);
    if (htmlInjCheck.isHTMLInj) {
      logUltimateSecurityEvent({
        type: 'HTML_INJECTION_ATTEMPT',
        severity: 'MEDIUM',
        details: htmlInjCheck.tags.join('; '),
        ip: 'client-side',
        userAgent,
        blocked: true
      });
      setErrors({ general: 'HTML injection detected. Please use plain text.' });
      return;
    }
    
    // Comprehensive ultimate threat detection
    const ultimateThreatCheck = detectUltimateThreats({
      content: allContent,
      sender: formData.email,
      ip: 'client-side'
    });
    
    if (ultimateThreatCheck.isBlocked) {
      logUltimateSecurityEvent({
        type: 'ULTIMATE_THREAT_DETECTED',
        severity: ultimateThreatCheck.overallSeverity,
        details: ultimateThreatCheck.threats.map(t => `${t.type}: ${t.details}`).join('; '),
        ip: 'client-side',
        userAgent,
        blocked: true
      });
      
      setErrors({ 
        general: `Security violation detected (${ultimateThreatCheck.overallSeverity}). Request blocked.` 
      });
      return;
    }
    
    // 9. Advanced Threat Detection (existing)
    const threatCheck = detectAdvancedThreats({
      content: allContent,
      userAgent,
      ip: 'client-side'
    });
    
    if (threatCheck.isBlocked) {
      logAdvancedSecurityEvent({
        type: 'ADVANCED_THREAT_DETECTED',
        severity: threatCheck.severity,
        details: threatCheck.threats.join('; '),
        userAgent
      });
      
      setErrors({ general: 'Security violation detected. Request blocked.' });
      return;
    }
    
    // 10. Credential Stuffing Detection (if applicable)
    if (formData.email && formData.message) {
      const credentialCheck = detectCredentialStuffing(formData.email, formData.message);
      if (credentialCheck.isStuffing) {
        logAdvancedSecurityEvent({
          type: 'CREDENTIAL_STUFFING_ATTEMPT',
          severity: 'HIGH',
          details: credentialCheck.reason,
          userAgent
        });
      }
    }
    
    // 11. Rate limiting check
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
      // Prepare sanitized data with additional security
      const sanitizedData = {
        name: sanitizeForRCE(sanitizeInput(formData.name)),
        email: sanitizeForRCE(sanitizeInput(formData.email)),
        phone: sanitizeForRCE(sanitizeInput(formData.phone)),
        subject: sanitizeForRCE(sanitizeInput(formData.subject)),
        message: sanitizeForRCE(sanitizeInput(formData.message)),
        csrfToken,
        timestamp: new Date().toISOString(),
        accessToken,
        securityFingerprint: {
          userAgent: userAgent.substring(0, 200), // Limit length
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          language: navigator.language,
          platform: navigator.platform,
          secureHash,
          salt
        }
      };

      // Send to backend API with enhanced security
      const response = await fetch('http://localhost:3001/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          'X-CSRF-Token': csrfToken
        },
        body: JSON.stringify(sanitizedData),
        credentials: 'same-origin'
      });

      const result = await response.json();

      if (!response.ok) {
        // Record failed attempt for both systems
        bruteForceProtection.recordAttempt(userIdentifier, false);
        BruteSuiteProtection.recordAttempt(userIdentifier, false);
        throw new Error(result.message || 'Failed to send message');
      }

      // Record successful attempt for both systems
      bruteForceProtection.recordAttempt(userIdentifier, true);
      BruteSuiteProtection.recordAttempt(userIdentifier, true);
      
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
      
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Form submission error:', error);
      }
      setSubmitStatus('error');
      setErrors({
        general: error.message || 'Failed to send message. Please try again later.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div 
      className="rounded-2xl p-8 shadow-sm border"
      style={{ 
        backgroundColor: formStyles.surface,
        borderColor: formStyles.border
      }}
    >
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2" style={{ color: formStyles.text }}>
          {t('contact.form_title', 'Send us a message')}
        </h2>
        <p style={{ color: formStyles.muted }}>
          {t('contact.form_description', 'We\'ll get back to you within 24 hours.')}
        </p>
      </div>

      {submitStatus === 'success' && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <span className="text-green-800">
            {t('contact.success_message', 'Message sent successfully! We\'ll get back to you soon.')}
          </span>
        </div>
      )}

      {errors.general && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <span className="text-red-800">{errors.general}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* CSRF Token (hidden) */}
        <input type="hidden" name="csrfToken" value={csrfToken} />
        
        <div className="grid md:grid-cols-2 gap-6">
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
                className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-colors"
                style={{
                  backgroundColor: formStyles.bg,
                  color: formStyles.text,
                  borderColor: errors.name ? '#ef4444' : formStyles.border,
                  focusRingColor: formStyles.primary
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
                className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-colors"
                style={{
                  backgroundColor: formStyles.bg,
                  color: formStyles.text,
                  borderColor: errors.email ? '#ef4444' : formStyles.border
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
        </div>

        <div className="grid md:grid-cols-2 gap-6">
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
                className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-colors"
                style={{
                  backgroundColor: formStyles.bg,
                  color: formStyles.text,
                  borderColor: errors.phone ? '#ef4444' : formStyles.border
                }}
                placeholder={t('contact.phone_placeholder', '+62 812 3456 7890')}
                maxLength={20}
              />
            </div>
            {errors.phone && (
              <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
            )}
          </div>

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
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-colors"
              style={{
                backgroundColor: formStyles.bg,
                color: formStyles.text,
                borderColor: errors.subject ? '#ef4444' : formStyles.border
              }}
              placeholder={t('contact.subject_placeholder', 'What can we help you with?')}
              maxLength={200}
              required
            />
            {errors.subject && (
              <p className="mt-1 text-sm text-red-600">{errors.subject}</p>
            )}
          </div>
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
              className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-colors resize-vertical"
              style={{
                backgroundColor: formStyles.bg,
                color: formStyles.text,
                borderColor: errors.message ? '#ef4444' : formStyles.border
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

        {/* Submit Button */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full btn btn-primary py-4 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center gap-3">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                {t('contact.sending', 'Sending...')}
              </div>
            ) : (
              <div className="flex items-center justify-center gap-3">
                <Send className="w-5 h-5" />
                {t('contact.send_message', 'Send Message')}
              </div>
            )}
          </button>
        </div>

        {/* Privacy Notice */}
        <div className="text-center">
          <p className="text-sm" style={{ color: formStyles.muted }}>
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

export default ContactForm;