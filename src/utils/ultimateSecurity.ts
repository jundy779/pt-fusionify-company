/**
 * ULTIMATE SECURITY PROTECTION SUITE
 * Protects against: Social Engineering, Ransomware, Malware, DDoS, etc.
 */

// Advanced threat patterns for ultimate protection
const ULTIMATE_THREAT_PATTERNS = {
  // Social Engineering patterns
  socialEngineering: [
    /\b(urgent|immediate|act\s+now|limited\s+time|expires?\s+(today|soon)|verify\s+account|suspended|locked|click\s+here|download\s+now)\b/gi,
    /\b(congratulations|winner|selected|prize|lottery|reward|claim|free|bonus)\b/gi,
    /\b(ceo|manager|director|admin|support|security|it\s+department|help\s+desk)\b/gi,
    /\b(password|credential|login|account|bank|credit\s+card|social\s+security)\b/gi,
    /\b(paypal|amazon|microsoft|google|apple|facebook|netflix|spotify)\b/gi
  ],

  // Ransomware/Malware patterns
  malware: [
    /\b(encrypt|decrypt|ransom|bitcoin|cryptocurrency|payment|unlock|restore)\b/gi,
    /\b(trojan|virus|worm|backdoor|keylogger|spyware|adware|rootkit)\b/gi,
    /\b(download|install|run|execute|launch|start|open)\s+(exe|bat|scr|com|pif|cmd)\b/gi,
    /\.(exe|bat|scr|com|pif|cmd|vbs|js|jar|app|dmg|pkg)$/i,
    /\b(base64|hex|encoded|obfuscated|packed|compressed)\b/gi
  ],

  // Directory traversal patterns
  traversal: [
    /\.\.[\/\\]/g,
    /\.\.[\/\\]\.\.[\/\\]/g,
    /\.\.[\/\\]\.\.[\/\\]\.\.[\/\\]/g,
    /%2e%2e[\/\\]/gi,
    /%252e%252e[\/\\]/gi,
    /\.\.%2f/gi,
    /\.\.%5c/gi,
    /\.\.\//g,
    /\.\.\\/g
  ],

  // Local File Inclusion patterns
  lfi: [
    /\/etc\/passwd/i,
    /\/etc\/shadow/i,
    /\/etc\/hosts/i,
    /\/proc\/self\/environ/i,
    /\/proc\/version/i,
    /\/var\/log\//i,
    /c:\\windows\\system32/i,
    /c:\\boot\.ini/i,
    /c:\\windows\\win\.ini/i,
    /php:\/\/filter/i,
    /php:\/\/input/i,
    /data:\/\//i,
    /expect:\/\//i
  ],

  // HTML Injection patterns
  htmlInjection: [
    /<script[\s\S]*?>[\s\S]*?<\/script>/gi,
    /<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi,
    /<object[\s\S]*?>[\s\S]*?<\/object>/gi,
    /<embed[\s\S]*?>/gi,
    /<applet[\s\S]*?>[\s\S]*?<\/applet>/gi,
    /<form[\s\S]*?>[\s\S]*?<\/form>/gi,
    /<input[\s\S]*?>/gi,
    /<textarea[\s\S]*?>[\s\S]*?<\/textarea>/gi,
    /<select[\s\S]*?>[\s\S]*?<\/select>/gi,
    /<button[\s\S]*?>[\s\S]*?<\/button>/gi
  ],

  // Metasploit/WSO Shell patterns
  metasploit: [
    /metasploit/i,
    /meterpreter/i,
    /payload/i,
    /shellcode/i,
    /exploit/i,
    /msfvenom/i,
    /msfconsole/i,
    /wso\s*shell/i,
    /c99\s*shell/i,
    /r57\s*shell/i,
    /b374k/i,
    /adminer/i,
    /phpshell/i,
    /webshell/i,
    /backdoor/i
  ],

  // DNS Tunneling patterns
  dnsTunneling: [
    /[a-f0-9]{32,}\./i, // Long hex strings in DNS
    /[a-zA-Z0-9+\/]{20,}=*\./i, // Base64 in DNS
    /\b\d{1,3}-\d{1,3}-\d{1,3}-\d{1,3}\./i, // IP in DNS format
    /\.onion\./i,
    /\.i2p\./i,
    /dnscat/i,
    /iodine/i,
    /dns2tcp/i
  ],

  // Business Email Compromise patterns
  bec: [
    /\b(wire\s+transfer|bank\s+transfer|urgent\s+payment|invoice|payment\s+request)\b/gi,
    /\b(ceo|cfo|president|director|manager)\s+(request|urgent|immediate)\b/gi,
    /\b(confidential|sensitive|private|internal\s+use\s+only)\b/gi,
    /\b(vendor|supplier|contractor|client)\s+(payment|invoice|bill)\b/gi,
    /\b(account\s+details|routing\s+number|swift\s+code|iban)\b/gi
  ],

  // Deface attack patterns
  deface: [
    /hacked\s+by/i,
    /defaced\s+by/i,
    /owned\s+by/i,
    /pwned\s+by/i,
    /security\s+breached/i,
    /system\s+compromised/i,
    /anonymous/i,
    /hacktivist/i,
    /cyber\s+army/i,
    /black\s+hat/i
  ]
};

// DDoS Protection System
class DDoSProtection {
  private requestCounts: Map<string, { count: number; firstRequest: number }> = new Map();
  private blockedIPs: Set<string> = new Set();
  private readonly REQUESTS_PER_MINUTE = 60;
  private readonly BLOCK_DURATION = 60 * 60 * 1000; // 1 hour
  private readonly WINDOW_SIZE = 60 * 1000; // 1 minute

  checkRequest(ip: string): { allowed: boolean; reason: string } {
    // Check if IP is already blocked
    if (this.blockedIPs.has(ip)) {
      return { allowed: false, reason: 'IP blocked due to DDoS attempt' };
    }

    const now = Date.now();
    const record = this.requestCounts.get(ip);

    if (!record) {
      this.requestCounts.set(ip, { count: 1, firstRequest: now });
      return { allowed: true, reason: '' };
    }

    // Reset counter if window has passed
    if (now - record.firstRequest > this.WINDOW_SIZE) {
      this.requestCounts.set(ip, { count: 1, firstRequest: now });
      return { allowed: true, reason: '' };
    }

    record.count++;

    // Check if threshold exceeded
    if (record.count > this.REQUESTS_PER_MINUTE) {
      this.blockedIPs.add(ip);
      this.logSecurityEvent('DDOS_ATTEMPT_DETECTED', ip);
      
      // Auto-unblock after duration
      setTimeout(() => {
        this.blockedIPs.delete(ip);
        this.requestCounts.delete(ip);
      }, this.BLOCK_DURATION);

      return { allowed: false, reason: 'DDoS threshold exceeded' };
    }

    return { allowed: true, reason: '' };
  }

  private logSecurityEvent(type: string, ip: string) {
    if (import.meta.env.DEV) {
      console.warn(`🚨 DDOS PROTECTION: ${type} from ${ip}`);
    }
  }
}

// Social Engineering Detection
export const detectSocialEngineering = (content: string): { isSocialEng: boolean; indicators: string[] } => {
  const indicators: string[] = [];
  
  for (const patterns of ULTIMATE_THREAT_PATTERNS.socialEngineering) {
    const matches = content.match(patterns);
    if (matches) {
      indicators.push(`Social engineering keywords: ${matches.join(', ')}`);
    }
  }

  // Check for urgency + action combination
  const urgencyWords = /\b(urgent|immediate|asap|emergency|critical)\b/gi;
  const actionWords = /\b(click|download|install|verify|confirm|update)\b/gi;
  
  if (urgencyWords.test(content) && actionWords.test(content)) {
    indicators.push('Urgency + Action combination detected');
  }

  return {
    isSocialEng: indicators.length >= 2,
    indicators
  };
};

// Malware/Ransomware Detection
export const detectMalware = (content: string, filename?: string): { isMalware: boolean; threats: string[] } => {
  const threats: string[] = [];
  
  // Check content patterns
  for (const patterns of ULTIMATE_THREAT_PATTERNS.malware) {
    const matches = content.match(patterns);
    if (matches) {
      threats.push(`Malware pattern: ${matches.join(', ')}`);
    }
  }

  // Check filename if provided
  if (filename) {
    const dangerousExtensions = /\.(exe|bat|scr|com|pif|cmd|vbs|js|jar|app|dmg|pkg|msi|deb|rpm)$/i;
    if (dangerousExtensions.test(filename)) {
      threats.push(`Dangerous file extension: ${filename}`);
    }
  }

  return {
    isMalware: threats.length > 0,
    threats
  };
};

// Directory Traversal Detection
export const detectDirectoryTraversal = (input: string): { isTraversal: boolean; patterns: string[] } => {
  const patterns: string[] = [];
  
  for (const pattern of ULTIMATE_THREAT_PATTERNS.traversal) {
    if (pattern.test(input)) {
      patterns.push(`Directory traversal pattern: ${pattern.source}`);
    }
  }

  return {
    isTraversal: patterns.length > 0,
    patterns
  };
};

// Local File Inclusion Detection
export const detectLFI = (input: string): { isLFI: boolean; files: string[] } => {
  const files: string[] = [];
  
  for (const pattern of ULTIMATE_THREAT_PATTERNS.lfi) {
    const matches = input.match(pattern);
    if (matches) {
      files.push(...matches);
    }
  }

  return {
    isLFI: files.length > 0,
    files
  };
};

// HTML Injection Detection
export const detectHTMLInjection = (input: string): { isHTMLInj: boolean; tags: string[] } => {
  const tags: string[] = [];
  
  for (const pattern of ULTIMATE_THREAT_PATTERNS.htmlInjection) {
    const matches = input.match(pattern);
    if (matches) {
      tags.push(...matches.map(match => match.substring(0, 50) + '...'));
    }
  }

  return {
    isHTMLInj: tags.length > 0,
    tags
  };
};

// Metasploit/WSO Shell Detection
export const detectMetasploit = (input: string): { isMetasploit: boolean; indicators: string[] } => {
  const indicators: string[] = [];
  
  for (const pattern of ULTIMATE_THREAT_PATTERNS.metasploit) {
    const matches = input.match(pattern);
    if (matches) {
      indicators.push(...matches);
    }
  }

  return {
    isMetasploit: indicators.length > 0,
    indicators
  };
};

// DNS Tunneling Detection
export const detectDNSTunneling = (domain: string): { isTunneling: boolean; reasons: string[] } => {
  const reasons: string[] = [];
  
  for (const pattern of ULTIMATE_THREAT_PATTERNS.dnsTunneling) {
    if (pattern.test(domain)) {
      reasons.push(`Suspicious DNS pattern: ${pattern.source}`);
    }
  }

  // Check for unusually long subdomains
  const subdomains = domain.split('.');
  for (const subdomain of subdomains) {
    if (subdomain.length > 63) {
      reasons.push('Unusually long subdomain detected');
    }
  }

  return {
    isTunneling: reasons.length > 0,
    reasons
  };
};

// Business Email Compromise Detection
export const detectBEC = (content: string, sender?: string): { isBEC: boolean; indicators: string[] } => {
  const indicators: string[] = [];
  
  for (const patterns of ULTIMATE_THREAT_PATTERNS.bec) {
    const matches = content.match(patterns);
    if (matches) {
      indicators.push(`BEC indicator: ${matches.join(', ')}`);
    }
  }

  // Check sender spoofing (if sender provided)
  if (sender) {
    const executivePatterns = /\b(ceo|cfo|president|director|manager|admin)\b/i;
    if (executivePatterns.test(sender)) {
      indicators.push('Executive impersonation attempt');
    }
  }

  return {
    isBEC: indicators.length >= 2,
    indicators
  };
};

// Deface Attack Detection
export const detectDeface = (content: string): { isDeface: boolean; signatures: string[] } => {
  const signatures: string[] = [];
  
  for (const pattern of ULTIMATE_THREAT_PATTERNS.deface) {
    const matches = content.match(pattern);
    if (matches) {
      signatures.push(...matches);
    }
  }

  return {
    isDeface: signatures.length > 0,
    signatures
  };
};

// Directory Enumeration Protection (Anti-DIRB)
export const protectDirectoryEnum = (path: string): { isBlocked: boolean; reason: string } => {
  const suspiciousPaths = [
    '/admin', '/administrator', '/wp-admin', '/phpmyadmin', '/cpanel',
    '/backup', '/backups', '/config', '/configs', '/database', '/db',
    '/logs', '/log', '/temp', '/tmp', '/test', '/tests', '/dev',
    '/api', '/apis', '/v1', '/v2', '/swagger', '/docs', '/documentation',
    '/.git', '/.svn', '/.env', '/.htaccess', '/robots.txt', '/sitemap.xml'
  ];

  const normalizedPath = path.toLowerCase();
  
  for (const suspiciousPath of suspiciousPaths) {
    if (normalizedPath.includes(suspiciousPath)) {
      return {
        isBlocked: true,
        reason: `Directory enumeration attempt: ${suspiciousPath}`
      };
    }
  }

  // Check for common directory enumeration patterns
  const enumPatterns = [
    /\/[a-z]{1,3}\/[a-z]{1,3}\/[a-z]{1,3}\//i, // Short random paths
    /\/\d{4}\/\d{2}\/\d{2}\//i, // Date-based paths
    /\/[a-f0-9]{8,}\//i, // Hash-like paths
  ];

  for (const pattern of enumPatterns) {
    if (pattern.test(normalizedPath)) {
      return {
        isBlocked: true,
        reason: 'Suspicious path enumeration pattern'
      };
    }
  }

  return { isBlocked: false, reason: '' };
};

// Comprehensive Ultimate Threat Detection
export const detectUltimateThreats = (input: {
  content?: string;
  filename?: string;
  sender?: string;
  domain?: string;
  path?: string;
  ip?: string;
}): {
  threats: Array<{ type: string; severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'; details: string }>;
  isBlocked: boolean;
  overallSeverity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
} => {
  const threats: Array<{ type: string; severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'; details: string }> = [];
  const { content = '', filename = '', sender = '', domain = '', path = '', ip = '' } = input;

  // Social Engineering Detection
  if (content) {
    const socialEngCheck = detectSocialEngineering(content);
    if (socialEngCheck.isSocialEng) {
      threats.push({
        type: 'SOCIAL_ENGINEERING',
        severity: 'HIGH',
        details: socialEngCheck.indicators.join('; ')
      });
    }

    // Malware Detection
    const malwareCheck = detectMalware(content, filename);
    if (malwareCheck.isMalware) {
      threats.push({
        type: 'MALWARE_RANSOMWARE',
        severity: 'CRITICAL',
        details: malwareCheck.threats.join('; ')
      });
    }

    // Directory Traversal
    const traversalCheck = detectDirectoryTraversal(content);
    if (traversalCheck.isTraversal) {
      threats.push({
        type: 'DIRECTORY_TRAVERSAL',
        severity: 'HIGH',
        details: traversalCheck.patterns.join('; ')
      });
    }

    // LFI Detection
    const lfiCheck = detectLFI(content);
    if (lfiCheck.isLFI) {
      threats.push({
        type: 'LOCAL_FILE_INCLUSION',
        severity: 'HIGH',
        details: lfiCheck.files.join('; ')
      });
    }

    // HTML Injection
    const htmlInjCheck = detectHTMLInjection(content);
    if (htmlInjCheck.isHTMLInj) {
      threats.push({
        type: 'HTML_INJECTION',
        severity: 'MEDIUM',
        details: htmlInjCheck.tags.join('; ')
      });
    }

    // Metasploit/WSO Shell
    const metasploitCheck = detectMetasploit(content);
    if (metasploitCheck.isMetasploit) {
      threats.push({
        type: 'METASPLOIT_WSO_SHELL',
        severity: 'CRITICAL',
        details: metasploitCheck.indicators.join('; ')
      });
    }

    // BEC Detection
    const becCheck = detectBEC(content, sender);
    if (becCheck.isBEC) {
      threats.push({
        type: 'BUSINESS_EMAIL_COMPROMISE',
        severity: 'HIGH',
        details: becCheck.indicators.join('; ')
      });
    }

    // Deface Detection
    const defaceCheck = detectDeface(content);
    if (defaceCheck.isDeface) {
      threats.push({
        type: 'DEFACE_ATTACK',
        severity: 'HIGH',
        details: defaceCheck.signatures.join('; ')
      });
    }
  }

  // DNS Tunneling Detection
  if (domain) {
    const dnsCheck = detectDNSTunneling(domain);
    if (dnsCheck.isTunneling) {
      threats.push({
        type: 'DNS_TUNNELING',
        severity: 'HIGH',
        details: dnsCheck.reasons.join('; ')
      });
    }
  }

  // Directory Enumeration Protection
  if (path) {
    const dirEnumCheck = protectDirectoryEnum(path);
    if (dirEnumCheck.isBlocked) {
      threats.push({
        type: 'DIRECTORY_ENUMERATION',
        severity: 'MEDIUM',
        details: dirEnumCheck.reason
      });
    }
  }

  // Determine overall severity
  let overallSeverity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
  if (threats.some(t => t.severity === 'CRITICAL')) overallSeverity = 'CRITICAL';
  else if (threats.some(t => t.severity === 'HIGH')) overallSeverity = 'HIGH';
  else if (threats.some(t => t.severity === 'MEDIUM')) overallSeverity = 'MEDIUM';

  return {
    threats,
    isBlocked: threats.length > 0,
    overallSeverity
  };
};

// Export DDoS protection instance
export const ddosProtection = new DDoSProtection();

// Ultimate Security Event Logger
export const logUltimateSecurityEvent = (event: {
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  details: string;
  ip?: string;
  userAgent?: string;
  timestamp?: string;
  blocked: boolean;
}) => {
  const logEntry = {
    ...event,
    timestamp: event.timestamp || new Date().toISOString(),
    id: crypto.randomUUID?.() || Math.random().toString(36),
    source: 'ULTIMATE_SECURITY_SUITE'
  };
  
  if (import.meta.env.DEV) {
    console.warn(`🚨 ULTIMATE SECURITY EVENT [${event.severity}]:`, logEntry);
  }
  
  // In production, send to advanced SIEM/SOC
  if (typeof window !== 'undefined' && import.meta.env.PROD) {
    fetch('/api/ultimate-security-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(logEntry)
    }).catch(() => {
      // Silent fail in production
    });
  }
};