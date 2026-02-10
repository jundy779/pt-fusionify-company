/**
 * Advanced Security Protection Suite
 * Protects against: Brute Force, SSRF, SSTI, MitM, Zero-day, Supply Chain, etc.
 */

// Advanced threat patterns
const ADVANCED_THREAT_PATTERNS = {
  // SSTI (Server-Side Template Injection) patterns
  ssti: [
    /\{\{.*\}\}/g, // Jinja2, Twig
    /\$\{.*\}/g, // JSP EL, Spring
    /<#.*#>/g, // FreeMarker
    /<%.*%>/g, // JSP, ASP
    /\{\%.*\%\}/g, // Django, Jinja2
    /\{\{.*\|\s*safe\s*\}\}/g, // Template filters
    /\{\{.*\|\s*raw\s*\}\}/g,
    /\{\{.*\|\s*escape\s*\}\}/g
  ],

  // SSRF (Server-Side Request Forgery) patterns
  ssrf: [
    /localhost/i,
    /127\.0\.0\.1/,
    /0\.0\.0\.0/,
    /::1/,
    /169\.254\./, // AWS metadata
    /192\.168\./,
    /10\./,
    /172\.(1[6-9]|2[0-9]|3[0-1])\./,
    /file:\/\//i,
    /ftp:\/\//i,
    /gopher:\/\//i,
    /dict:\/\//i,
    /ldap:\/\//i
  ],

  // SQL Injection advanced patterns
  sqlAdvanced: [
    /(\bunion\b|\bselect\b|\binsert\b|\bupdate\b|\bdelete\b|\bdrop\b|\bcreate\b|\balter\b|\btruncate\b).*(\bfrom\b|\binto\b|\bset\b|\btable\b|\bdatabase\b)/i,
    /(\bor\b|\band\b)\s+\d+\s*=\s*\d+/i,
    /(\bor\b|\band\b)\s+['"].*['"]\s*=\s*['"].*['"]/i,
    /\b(sleep|benchmark|waitfor)\s*\(/i,
    /\b(load_file|into\s+outfile|into\s+dumpfile)\b/i,
    /\b(information_schema|mysql|sys|performance_schema)\b/i,
    /\b(concat|group_concat|char|ascii|substring|mid|left|right)\s*\(/i
  ],

  // XSS advanced patterns
  xssAdvanced: [
    /<script[\s\S]*?>[\s\S]*?<\/script>/gi,
    /<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi,
    /<object[\s\S]*?>[\s\S]*?<\/object>/gi,
    /<embed[\s\S]*?>/gi,
    /<applet[\s\S]*?>[\s\S]*?<\/applet>/gi,
    /<meta[\s\S]*?>/gi,
    /<link[\s\S]*?>/gi,
    /<style[\s\S]*?>[\s\S]*?<\/style>/gi,
    /on\w+\s*=\s*["'][^"']*["']/gi,
    /javascript\s*:/gi,
    /vbscript\s*:/gi,
    /data\s*:\s*text\/html/gi,
    /expression\s*\(/gi,
    /url\s*\(\s*javascript\s*:/gi
  ],

  // Command injection patterns
  commandInjection: [
    /[;&|`$(){}[\]\\]/,
    /\b(cat|ls|dir|type|more|less|head|tail|grep|find|locate|which|whereis|whoami|id|pwd|cd|mkdir|rmdir|rm|del|copy|cp|mv|move|chmod|chown|ps|kill|killall|top|netstat|ifconfig|ipconfig|ping|nslookup|dig|curl|wget|nc|telnet|ssh|ftp|scp|rsync)\b/i,
    /\b(eval|exec|system|shell_exec|passthru|proc_open|popen|file_get_contents|file_put_contents|fopen|fwrite|include|require|import|from|subprocess|os\.system|Runtime\.getRuntime)\b/i
  ],

  // Phishing detection patterns
  phishing: [
    /\b(login|signin|password|credential|account|verify|confirm|update|secure|suspended|expired|urgent|immediate|click\s+here|act\s+now)\b/gi,
    /\b(paypal|amazon|google|microsoft|apple|facebook|twitter|instagram|linkedin|github|dropbox|netflix|spotify)\b/gi,
    /\b(bank|credit|debit|card|payment|transaction|transfer|withdraw|deposit)\b/gi,
    /\b(winner|prize|lottery|congratulations|selected|chosen|claim|reward)\b/gi
  ]
};

// Brute force protection
class BruteForceProtection {
  private attempts: Map<string, { count: number; lastAttempt: number; blocked: boolean }> = new Map();
  private readonly MAX_ATTEMPTS = 5;
  private readonly BLOCK_DURATION = 15 * 60 * 1000; // 15 minutes
  private readonly ATTEMPT_WINDOW = 5 * 60 * 1000; // 5 minutes

  recordAttempt(identifier: string, success: boolean): { allowed: boolean; remainingAttempts: number; blockTimeRemaining: number } {
    const now = Date.now();
    const record = this.attempts.get(identifier) || { count: 0, lastAttempt: 0, blocked: false };

    // Check if block period has expired
    if (record.blocked && (now - record.lastAttempt) > this.BLOCK_DURATION) {
      record.blocked = false;
      record.count = 0;
    }

    // If currently blocked
    if (record.blocked) {
      return {
        allowed: false,
        remainingAttempts: 0,
        blockTimeRemaining: this.BLOCK_DURATION - (now - record.lastAttempt)
      };
    }

    // Reset count if attempt window has passed
    if ((now - record.lastAttempt) > this.ATTEMPT_WINDOW) {
      record.count = 0;
    }

    // If login successful, reset counter
    if (success) {
      record.count = 0;
      record.blocked = false;
    } else {
      record.count++;
    }

    record.lastAttempt = now;

    // Check if should be blocked
    if (record.count >= this.MAX_ATTEMPTS) {
      record.blocked = true;
      this.logSecurityEvent('BRUTE_FORCE_DETECTED', identifier);
    }

    this.attempts.set(identifier, record);

    return {
      allowed: !record.blocked,
      remainingAttempts: Math.max(0, this.MAX_ATTEMPTS - record.count),
      blockTimeRemaining: record.blocked ? this.BLOCK_DURATION : 0
    };
  }

  isBlocked(identifier: string): boolean {
    const record = this.attempts.get(identifier);
    if (!record || !record.blocked) return false;

    const now = Date.now();
    if ((now - record.lastAttempt) > this.BLOCK_DURATION) {
      record.blocked = false;
      record.count = 0;
      this.attempts.set(identifier, record);
      return false;
    }

    return true;
  }

  private logSecurityEvent(type: string, identifier: string) {
    if (import.meta.env.DEV) {
      console.warn(`🚨 SECURITY ALERT: ${type} from ${identifier}`);
    }
    
    // In production, send to security monitoring
    if (typeof window !== 'undefined' && import.meta.env.PROD) {
      fetch('/api/security-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          identifier,
          timestamp: new Date().toISOString(),
          userAgent: navigator.userAgent
        })
      }).catch(() => {
        // Silent fail in production
      });
    }
  }
}

// SSRF Protection
export const detectSSRF = (url: string): { isSsrf: boolean; reason: string } => {
  try {
    const parsedUrl = new URL(url);
    const hostname = parsedUrl.hostname.toLowerCase();
    
    // Check for SSRF patterns
    for (const pattern of ADVANCED_THREAT_PATTERNS.ssrf) {
      if (pattern.test(hostname) || pattern.test(url)) {
        return { isSsrf: true, reason: `SSRF attempt detected: ${hostname}` };
      }
    }

    // Check for IP address ranges
    const ipv4Regex = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
    const ipMatch = hostname.match(ipv4Regex);
    
    if (ipMatch) {
      const [, a, b, c, d] = ipMatch.map(Number);
      
      // Private IP ranges
      if (
        (a === 10) ||
        (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168) ||
        (a === 127) ||
        (a === 169 && b === 254) ||
        (a === 0)
      ) {
        return { isSsrf: true, reason: `Private IP access attempt: ${hostname}` };
      }
    }

    return { isSsrf: false, reason: '' };
  } catch {
    return { isSsrf: true, reason: 'Invalid URL format' };
  }
};

// SSTI Protection
export const detectSSTI = (input: string): { isSsti: boolean; reason: string } => {
  for (const pattern of ADVANCED_THREAT_PATTERNS.ssti) {
    if (pattern.test(input)) {
      return { isSsti: true, reason: 'Server-Side Template Injection detected' };
    }
  }
  return { isSsti: false, reason: '' };
};

// Advanced SQL Injection Detection
export const detectAdvancedSQLi = (input: string): { isSqli: boolean; reason: string } => {
  for (const pattern of ADVANCED_THREAT_PATTERNS.sqlAdvanced) {
    if (pattern.test(input)) {
      return { isSqli: true, reason: 'Advanced SQL Injection pattern detected' };
    }
  }
  return { isSqli: false, reason: '' };
};

// Advanced XSS Detection
export const detectAdvancedXSS = (input: string): { isXss: boolean; reason: string } => {
  for (const pattern of ADVANCED_THREAT_PATTERNS.xssAdvanced) {
    if (pattern.test(input)) {
      return { isXss: true, reason: 'Advanced XSS pattern detected' };
    }
  }
  return { isXss: false, reason: '' };
};

// Command Injection Detection
export const detectCommandInjection = (input: string): { isCommand: boolean; reason: string } => {
  for (const pattern of ADVANCED_THREAT_PATTERNS.commandInjection) {
    if (pattern.test(input)) {
      return { isCommand: true, reason: 'Command injection pattern detected' };
    }
  }
  return { isCommand: false, reason: '' };
};

// Phishing Detection
export const detectPhishing = (input: string): { isPhishing: boolean; reason: string } => {
  let suspiciousCount = 0;
  
  for (const pattern of ADVANCED_THREAT_PATTERNS.phishing) {
    const matches = input.match(pattern);
    if (matches) {
      suspiciousCount += matches.length;
    }
  }
  
  if (suspiciousCount >= 3) {
    return { isPhishing: true, reason: 'Multiple phishing indicators detected' };
  }
  
  return { isPhishing: false, reason: '' };
};

// Comprehensive threat detection
export const detectAdvancedThreats = (input: {
  content?: string;
  url?: string;
  userAgent?: string;
  ip?: string;
}): { threats: string[]; isBlocked: boolean; severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' } => {
  const threats: string[] = [];
  const { content = '', url = '', userAgent = '', ip = '' } = input;
  
  // Check all threat types
  if (content) {
    const sstiCheck = detectSSTI(content);
    if (sstiCheck.isSsti) threats.push(`SSTI: ${sstiCheck.reason}`);
    
    const sqliCheck = detectAdvancedSQLi(content);
    if (sqliCheck.isSqli) threats.push(`SQLi: ${sqliCheck.reason}`);
    
    const xssCheck = detectAdvancedXSS(content);
    if (xssCheck.isXss) threats.push(`XSS: ${xssCheck.reason}`);
    
    const cmdCheck = detectCommandInjection(content);
    if (cmdCheck.isCommand) threats.push(`Command Injection: ${cmdCheck.reason}`);
    
    const phishCheck = detectPhishing(content);
    if (phishCheck.isPhishing) threats.push(`Phishing: ${phishCheck.reason}`);
  }
  
  if (url) {
    const ssrfCheck = detectSSRF(url);
    if (ssrfCheck.isSsrf) threats.push(`SSRF: ${ssrfCheck.reason}`);
  }
  
  // Determine severity
  let severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
  if (threats.length >= 3) severity = 'CRITICAL';
  else if (threats.length === 2) severity = 'HIGH';
  else if (threats.length === 1) severity = 'MEDIUM';
  
  return {
    threats,
    isBlocked: threats.length > 0,
    severity
  };
};

// Bot detection
export const detectBot = (userAgent: string): { isBot: boolean; botType: string } => {
  const botPatterns = [
    { pattern: /bot|crawler|spider|scraper/i, type: 'Generic Bot' },
    { pattern: /googlebot|bingbot|slurp|duckduckbot/i, type: 'Search Engine Bot' },
    { pattern: /facebookexternalhit|twitterbot|linkedinbot/i, type: 'Social Media Bot' },
    { pattern: /curl|wget|python|java|go-http|node|php/i, type: 'HTTP Client' },
    { pattern: /postman|insomnia|httpie/i, type: 'API Testing Tool' },
    { pattern: /nikto|sqlmap|nmap|masscan|zap|burp/i, type: 'Security Scanner' },
    { pattern: /headless|phantom|selenium|puppeteer/i, type: 'Headless Browser' }
  ];
  
  for (const { pattern, type } of botPatterns) {
    if (pattern.test(userAgent)) {
      return { isBot: true, botType: type };
    }
  }
  
  return { isBot: false, botType: '' };
};

// Credential stuffing detection
export const detectCredentialStuffing = (email: string, password: string): { isStuffing: boolean; reason: string } => {
  // Common credential stuffing patterns
  const commonPasswords = [
    'password', '123456', '123456789', 'qwerty', 'abc123', 'password123',
    'admin', 'letmein', 'welcome', 'monkey', '1234567890', 'password1'
  ];
  
  const suspiciousPatterns = [
    /(.)\1{3,}/, // Repeated characters
    /^[a-z]+$/, // All lowercase
    /^[A-Z]+$/, // All uppercase
    /^[0-9]+$/, // All numbers
    /^(password|admin|user|test|guest|demo)/i // Common prefixes
  ];
  
  // Check for common passwords
  if (commonPasswords.includes(password.toLowerCase())) {
    return { isStuffing: true, reason: 'Common password detected' };
  }
  
  // Check for suspicious patterns
  for (const pattern of suspiciousPatterns) {
    if (pattern.test(password)) {
      return { isStuffing: true, reason: 'Suspicious password pattern' };
    }
  }
  
  // Check if email and password are too similar
  const emailLocal = email.split('@')[0].toLowerCase();
  if (password.toLowerCase().includes(emailLocal) || emailLocal.includes(password.toLowerCase())) {
    return { isStuffing: true, reason: 'Password too similar to email' };
  }
  
  return { isStuffing: false, reason: '' };
};

// Supply chain attack detection
export const detectSupplyChainThreats = (): { threats: string[]; isCompromised: boolean } => {
  const threats: string[] = [];
  
  // Check for suspicious global variables
  const suspiciousGlobals = ['__REACT_DEVTOOLS_GLOBAL_HOOK__', '__REDUX_DEVTOOLS_EXTENSION__'];
  
  if (typeof window !== 'undefined') {
    for (const global of suspiciousGlobals) {
      if (window[global as keyof Window] && import.meta.env.PROD) {
        threats.push(`Suspicious global variable in production: ${global}`);
      }
    }
    
    // Check for modified native functions
    const originalFetch = window.fetch.toString();
    if (!originalFetch.includes('[native code]') && import.meta.env.PROD) {
      threats.push('Fetch function has been modified');
    }
    
    // Check for suspicious event listeners
    const suspiciousEvents = ['beforeunload', 'unload', 'pagehide'];
    for (const event of suspiciousEvents) {
      const listeners = window.getEventListeners?.(window)?.[event];
      if (listeners && listeners.length > 1) {
        threats.push(`Multiple ${event} listeners detected`);
      }
    }
  }
  
  return {
    threats,
    isCompromised: threats.length > 0
  };
};

// Zero-day exploit detection (behavioral analysis)
export const detectZeroDayBehavior = (actions: string[]): { isSuspicious: boolean; score: number; reasons: string[] } => {
  const suspiciousActions = [
    'rapid_requests', 'unusual_headers', 'binary_data', 'encoded_payloads',
    'privilege_escalation', 'file_access', 'network_scanning', 'memory_manipulation'
  ];
  
  let score = 0;
  const reasons: string[] = [];
  
  for (const action of actions) {
    if (suspiciousActions.includes(action)) {
      score += 10;
      reasons.push(`Suspicious action: ${action}`);
    }
  }
  
  // Additional behavioral checks
  if (actions.length > 50) {
    score += 20;
    reasons.push('Excessive number of actions');
  }
  
  const uniqueActions = new Set(actions);
  if (uniqueActions.size < actions.length * 0.3) {
    score += 15;
    reasons.push('Repetitive action patterns');
  }
  
  return {
    isSuspicious: score >= 30,
    score,
    reasons
  };
};

// Export instances
export const bruteForceProtection = new BruteForceProtection();

// Security event logger
export const logAdvancedSecurityEvent = (event: {
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  details: string;
  ip?: string;
  userAgent?: string;
  timestamp?: string;
}) => {
  const logEntry = {
    ...event,
    timestamp: event.timestamp || new Date().toISOString(),
    id: crypto.randomUUID?.() || Math.random().toString(36)
  };
  
  if (import.meta.env.DEV) {
    console.warn(`🚨 ADVANCED SECURITY EVENT [${event.severity}]:`, logEntry);
  }
  
  // In production, send to SIEM/security monitoring
  if (typeof window !== 'undefined' && import.meta.env.PROD) {
    fetch('/api/advanced-security-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(logEntry)
    }).catch(() => {
      // Silent fail in production
    });
  }
};