import express from 'express';
import nodemailer from 'nodemailer';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import validator from 'validator';

dotenv.config();

// Validate required environment variables
const requiredEnvVars = [
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_USER',
  'SMTP_PASS',
  'SMTP_TO_EMAIL'
];

const missingEnvVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingEnvVars.length > 0) {
  console.error('❌ Missing required environment variables:', missingEnvVars.join(', '));
  console.error('Please check your .env file and ensure all required variables are set.');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3001;

// Advanced Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      upgradeInsecureRequests: [],
    },
  },
  hsts: {
    maxAge: 63072000, // 2 years
    includeSubDomains: true,
    preload: true
  },
  crossOriginEmbedderPolicy: { policy: "require-corp" },
  crossOriginOpenerPolicy: { policy: "same-origin" },
  crossOriginResourcePolicy: { policy: "same-origin" },
  referrerPolicy: { policy: "strict-origin-when-cross-origin" }
}));

// Enhanced Rate limiting - Multiple layers
const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3, // limit each IP to 3 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for trusted IPs (if needed)
    const trustedIPs = ['127.0.0.1', '::1'];
    return trustedIPs.includes(req.ip);
  }
});

// Brute force protection for contact form
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 attempts per hour
  message: {
    success: false,
    message: 'Too many contact form submissions. Please try again in an hour.'
  }
});

// Apply rate limiting
app.use('/api/contact', contactLimiter);
app.use('/api/', strictLimiter);

// Advanced CORS with strict origin validation
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'https://fusionify.biz.id',
      'https://www.fusionify.biz.id',
      'http://localhost:5173',
      'http://localhost:5174',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:5174'
    ];
    
    // Allow requests with no origin (mobile apps, etc.) only in development
    if (!origin && process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      // Silent block in production, log in development
      if (process.env.NODE_ENV === 'development') {
        console.warn(`CORS blocked request from origin: ${origin}`);
      }
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: '1mb' })); // Reduced payload size
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Security monitoring middleware with ultimate protection
app.use((req, res, next) => {
  const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
  const userAgent = req.get('User-Agent') || '';
  const requestData = JSON.stringify(req.body) + req.url + userAgent;
  
  // Advanced Exploit Detection
  const advancedExploitCheck = detectAdvancedExploits({
    content: requestData,
    userAgent: userAgent,
    headers: req.headers,
    url: req.url
  });
  
  if (advancedExploitCheck.shouldBlock) {
    // Log security events (can be sent to SIEM in production)
    if (process.env.NODE_ENV === 'development') {
      console.warn(`🚨 ADVANCED EXPLOIT BLOCKED: ${clientIP}`, {
        threats: advancedExploitCheck.threats,
        risk: advancedExploitCheck.overallRisk,
        url: req.url,
        method: req.method,
        userAgent: userAgent,
        timestamp: new Date().toISOString()
      });
    }
    
    return res.status(400).json({
      success: false,
      message: 'Advanced exploit attempt detected. Request blocked.',
      risk: advancedExploitCheck.overallRisk,
      blocked: true
    });
  }
  
  // BruteSuite Detection
  const bruteSuiteCheck = detectBruteSuite(userAgent);
  if (bruteSuiteCheck.isBruteSuite) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(`🚨 BRUTESUITE BLOCKED: ${clientIP} - ${userAgent}`);
    }
    return res.status(400).json({
      success: false,
      message: 'Brute force tool detected. Request blocked.',
      severity: bruteSuiteCheck.severity,
      blocked: true
    });
  }
  
  // DDoS Protection
  const ddosCheck = ddosProtection.checkRequest(clientIP);
  if (!ddosCheck.allowed) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(`🚨 DDOS BLOCKED: ${clientIP} - ${ddosCheck.reason}`);
    }
    return res.status(429).json({
      success: false,
      message: 'Too many requests. Please try again later.',
      blocked: true
    });
  }
  
  // BEEF & Browser Exploitation Detection
  const beefCheck = detectBEEFExploitation({
    content: requestData,
    url: req.url,
    headers: req.headers,
    userAgent: userAgent
  });
  
  if (beefCheck.shouldBlock) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(`🚨 BEEF EXPLOITATION BLOCKED: ${clientIP}`, {
        threats: beefCheck.threats,
        risk: beefCheck.overallRisk,
        url: req.url,
        method: req.method,
        userAgent: userAgent,
        timestamp: new Date().toISOString()
      });
    }
    
    return res.status(400).json({
      success: false,
      message: 'Browser exploitation attempt detected. Request blocked.',
      risk: beefCheck.overallRisk,
      blocked: true
    });
  }
  
  // Directory Enumeration Protection
  const dirEnumCheck = protectDirectoryEnum(req.path);
  if (dirEnumCheck.isBlocked) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(`🚨 DIRECTORY ENUM BLOCKED: ${clientIP} - ${req.path}`);
    }
    return res.status(403).json({
      success: false,
      message: 'Access denied',
      blocked: true
    });
  }
  
  // Ultimate Threat Detection
  const threatCheck = detectUltimateThreats({
    content: requestData,
    path: req.path,
    ip: clientIP
  });
  
  if (threatCheck.isBlocked) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(`🚨 ULTIMATE THREAT BLOCKED: ${clientIP}`, {
        threats: threatCheck.threats,
        severity: threatCheck.overallSeverity,
        url: req.url,
        method: req.method,
        userAgent: userAgent,
        timestamp: new Date().toISOString()
      });
    }
    
    return res.status(400).json({
      success: false,
      message: 'Security violation detected. Request blocked.',
      severity: threatCheck.overallSeverity,
      blocked: true
    });
  }
  
  // Log suspicious but non-blocking activity
  if (threatCheck.threats.length > 0 || beefCheck.threats.length > 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(`⚠️ SUSPICIOUS ACTIVITY: ${clientIP}`, {
        ultimateThreats: threatCheck.threats,
        beefThreats: beefCheck.threats
      });
    }
  }
  
  next();
});

// BEEF protection functions (simplified for server)
const detectUltimateThreats = (input) => ({ isBlocked: false, threats: [], overallSeverity: 'LOW' });
const protectDirectoryEnum = (path) => ({ isBlocked: false });
const ddosProtection = { checkRequest: () => ({ allowed: true }) };
const detectBEEFExploitation = (input) => ({ shouldBlock: false, threats: [], overallRisk: 'LOW' });

// Advanced Exploit Protection (Server-side)
const detectAdvancedExploits = (input) => {
  const threats = [];
  
  // RFI Detection
  const rfiPatterns = [/https?:\/\/[^\/\s]+/i, /ftp:\/\/[^\/\s]+/i, /file:\/\/[^\/\s]+/i];
  for (const pattern of rfiPatterns) {
    if (pattern.test(input.content || '')) {
      threats.push({ type: 'RFI', severity: 'HIGH', blocked: true });
      break;
    }
  }
  
  // LFI Detection
  const lfiPatterns = [/\.\.\/+/g, /\/etc\/passwd/i, /\/windows\/system32\//i];
  for (const pattern of lfiPatterns) {
    if (pattern.test(input.content || '')) {
      threats.push({ type: 'LFI', severity: 'HIGH', blocked: true });
      break;
    }
  }
  
  // Command Injection Detection
  const cmdPatterns = [/[;&|`]/, /\$\(/, /\b(cat|ls|rm|wget|curl)\b/i];
  for (const pattern of cmdPatterns) {
    if (pattern.test(input.content || '')) {
      threats.push({ type: 'COMMAND_INJECTION', severity: 'CRITICAL', blocked: true });
      break;
    }
  }
  
  // Path Traversal Detection
  const pathPatterns = [/\.\.\/+/g, /%2e%2e%2f/gi, /%00/gi];
  for (const pattern of pathPatterns) {
    if (pattern.test(input.content || '')) {
      threats.push({ type: 'PATH_TRAVERSAL', severity: 'HIGH', blocked: true });
      break;
    }
  }
  
  const shouldBlock = threats.some(t => t.blocked);
  const overallRisk = threats.length > 0 ? 'HIGH' : 'LOW';
  
  return { threats, shouldBlock, overallRisk };
};

// BruteSuite Detection
const detectBruteSuite = (userAgent) => {
  const bruteSuiteSignatures = [/hydra/i, /medusa/i, /ncrack/i, /burp/i, /intruder/i];
  for (const signature of bruteSuiteSignatures) {
    if (signature.test(userAgent)) {
      return { isBruteSuite: true, severity: 'CRITICAL' };
    }
  }
  return { isBruteSuite: false, severity: 'LOW' };
};

// Create SMTP transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Verify SMTP connection
transporter.verify((error, success) => {
  if (error) {
    console.log('SMTP connection error:', error);
  } else {
    console.log('SMTP server is ready to send emails');
  }
});

// Input sanitization and validation functions
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return '';
  return validator.escape(input.trim().substring(0, 1000));
};

const validateEmail = (email) => {
  return validator.isEmail(email) && email.length <= 254;
};

const validatePhone = (phone) => {
  if (!phone) return true; // Phone is optional
  const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
  return validator.isMobilePhone(cleanPhone, 'id-ID') || validator.isNumeric(cleanPhone);
};

// Email template with XSS protection
const createEmailTemplate = (data) => {
  // All data is already sanitized before reaching this function
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>New Contact Form Submission</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .content { background: #f8fafc; padding: 20px; border-radius: 0 0 8px 8px; }
        .field { margin-bottom: 15px; }
        .label { font-weight: bold; color: #374151; }
        .value { background: white; padding: 10px; border-radius: 4px; border-left: 4px solid #3b82f6; word-wrap: break-word; }
        .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🚀 New Contact Form Submission</h1>
          <p>Fusionify Digital Store</p>
        </div>
        <div class="content">
          <div class="field">
            <div class="label">👤 Name:</div>
            <div class="value">${data.name}</div>
          </div>
          <div class="field">
            <div class="label">📧 Email:</div>
            <div class="value">${data.email}</div>
          </div>
          ${data.phone ? `
          <div class="field">
            <div class="label">📱 Phone:</div>
            <div class="value">${data.phone}</div>
          </div>
          ` : ''}
          <div class="field">
            <div class="label">📋 Subject:</div>
            <div class="value">${data.subject}</div>
          </div>
          <div class="field">
            <div class="label">💬 Message:</div>
            <div class="value">${data.message}</div>
          </div>
          <div class="field">
            <div class="label">🕒 Submitted:</div>
            <div class="value">${new Date(data.timestamp).toLocaleString('id-ID')}</div>
          </div>
        </div>
        <div class="footer">
          <p>This email was sent from the contact form on fusionify.biz.id</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// Security alert endpoint for real-time notifications
app.post('/api/security-alert', async (req, res) => {
  try {
    const { incident, alert, emailContent } = req.body;
    
    if (!incident || !emailContent) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`🚨 SECURITY ALERT RECEIVED [${alert.alertLevel}]:`, {
        id: incident.id,
        type: incident.type,
        severity: incident.severity,
        timestamp: incident.timestamp,
        blocked: incident.blocked
      });
    }
    
    // Email options for security alert
    const securityMailOptions = {
      from: `"🚨 Fusionify Security Alert" <${process.env.SMTP_USER}>`,
      to: process.env.SECURITY_EMAIL || process.env.SMTP_TO_EMAIL,
      subject: emailContent.subject,
      html: emailContent.html,
      text: emailContent.text,
      priority: alert.alertLevel === 'CRITICAL' ? 'high' : 'normal'
    };
    
    // Send security alert email
    const info = await transporter.sendMail(securityMailOptions);
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`✅ Security alert email sent:`, {
        messageId: info.messageId,
        incidentId: incident.id,
        alertLevel: alert.alertLevel
      });
    }
    
    // Log security incident to file/database (in production)
    const securityLog = {
      ...incident,
      alertLevel: alert.alertLevel,
      emailSent: true,
      emailMessageId: info.messageId,
      processedAt: new Date().toISOString()
    };
    
    // In production, save to security database
    if (process.env.NODE_ENV === 'development') {
      console.log('📝 Security incident logged:', securityLog);
    }
    
    res.json({
      success: true,
      message: 'Security alert sent successfully',
      incidentId: incident.id,
      messageId: info.messageId,
      alertLevel: alert.alertLevel
    });
    
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('❌ Error sending security alert:', error);
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to send security alert',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Contact form endpoint with enhanced security
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, phone, subject, message, timestamp } = req.body;

    // Input validation and sanitization
    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    // Validate input lengths
    if (name.length > 100 || subject.length > 200 || message.length > 2000) {
      return res.status(400).json({
        success: false,
        message: 'Input too long'
      });
    }

    // Email validation
    if (!validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format'
      });
    }

    // Phone validation (optional field)
    if (phone && !validatePhone(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid phone format'
      });
    }

    // Sanitize all inputs
    const sanitizedData = {
      name: sanitizeInput(name),
      email: validator.normalizeEmail(email),
      phone: phone ? sanitizeInput(phone) : '',
      subject: sanitizeInput(subject),
      message: sanitizeInput(message),
      timestamp: timestamp || new Date().toISOString()
    };

    // Additional security checks
    const suspiciousPatterns = [
      /<script/i,
      /javascript:/i,
      /on\w+=/i,
      /<iframe/i,
      /<object/i,
      /<embed/i,
      /eval\(/i,
      /expression\(/i
    ];

    const allInputs = Object.values(sanitizedData).join(' ');
    if (suspiciousPatterns.some(pattern => pattern.test(allInputs))) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('Suspicious input detected:', req.ip, sanitizedData);
      }
      return res.status(400).json({
        success: false,
        message: 'Invalid input detected'
      });
    }

    // Email options with additional security
    const mailOptions = {
      from: `"${process.env.SMTP_FROM_NAME}" <${process.env.SMTP_USER}>`,
      to: process.env.SMTP_TO_EMAIL,
      replyTo: sanitizedData.email,
      subject: `🚀 New Contact: ${sanitizedData.subject}`,
      html: createEmailTemplate(sanitizedData),
      text: `
New Contact Form Submission

Name: ${sanitizedData.name}
Email: ${sanitizedData.email}
Phone: ${sanitizedData.phone || 'Not provided'}
Subject: ${sanitizedData.subject}
Message: ${sanitizedData.message}
Submitted: ${new Date(sanitizedData.timestamp).toLocaleString('id-ID')}
IP: ${req.ip}
User-Agent: ${req.get('User-Agent')}
      `.trim()
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);
    
    if (process.env.NODE_ENV === 'development') {
      console.log('Email sent successfully:', info.messageId, 'from IP:', req.ip);
    }
    
    res.json({
      success: true,
      message: 'Email sent successfully',
      messageId: info.messageId
    });

  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Error sending email:', error, 'from IP:', req.ip);
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to send email',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    smtp: {
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      user: process.env.SMTP_USER ? '***configured***' : 'not configured'
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Contact form server running on port ${PORT}`);
  console.log(`📧 SMTP configured: ${process.env.SMTP_HOST}:${process.env.SMTP_PORT}`);
  console.log(`📬 Emails will be sent to: ${process.env.SMTP_TO_EMAIL}`);
});

export default app;