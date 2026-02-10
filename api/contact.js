import nodemailer from 'nodemailer';
import validator from 'validator';

// Sanitize input function
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return '';
  return validator.escape(input.trim().substring(0, 1000));
};

// Validate email
const validateEmail = (email) => {
  return validator.isEmail(email) && email.length <= 254;
};

// Validate phone
const validatePhone = (phone) => {
  if (!phone) return true; // Phone is optional
  const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
  return validator.isMobilePhone(cleanPhone, 'id-ID') || validator.isNumeric(cleanPhone);
};

// Create email template
const createEmailTemplate = (data) => {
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

export default async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      message: 'Method not allowed'
    });
  }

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
      console.warn('Suspicious input detected:', sanitizedData);
      return res.status(400).json({
        success: false,
        message: 'Invalid input detected'
      });
    }

    // Create SMTP transporter
    const transporter = nodemailer.createTransporter({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // Email options
    const mailOptions = {
      from: `"${process.env.SMTP_FROM_NAME || 'Fusionify Digital Store'}" <${process.env.SMTP_USER}>`,
      to: process.env.SMTP_TO_EMAIL || 'support@fusionify.biz.id',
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
      `.trim()
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);
    
    console.log('Email sent successfully:', info.messageId);
    
    res.json({
      success: true,
      message: 'Email sent successfully',
      messageId: info.messageId
    });

  } catch (error) {
    console.error('Error sending email:', error);
    
    res.status(500).json({
      success: false,
      message: 'Failed to send email',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
}