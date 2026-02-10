/**
 * BEEF (Browser Exploitation Framework) Protection Suite
 * Protects against: BEEF, Google Dorking, Advanced Exploitation
 */

// BEEF Framework Detection Patterns
const BEEF_PATTERNS = {
  // BEEF Hook Detection
  beefHooks: [
    /beef\.js/i,
    /hook\.js/i,
    /beef-hook/i,
    /beefhook/i,
    /beef_hook/i,
    /beef\.min\.js/i,
    /beef-framework/i,
    /beef_framework/i,
    /beef\.core/i,
    /beef\.session/i,
    /beef\.browser/i,
    /beef\.net/i,
    /beef\.dom/i,
    /beef\.logger/i,
    /beef\.updater/i,
    /beef\.mitb/i,
    /beef\.webrtc/i,
    /beef\.geolocation/i
  ],

  // BEEF Command Patterns
  beefCommands: [
    /beef\.execute/i,
    /beef\.command/i,
    /beef\.payload/i,
    /beef\.exploit/i,
    /beef\.module/i,
    /beef\.tunnel/i,
    /beef\.proxy/i,
    /beef\.redirect/i,
    /beef\.social/i,
    /beef\.persistence/i,
    /beef\.keylogger/i,
    /beef\.screenshot/i,
    /beef\.webcam/i,
    /beef\.microphone/i
  ],

  // BEEF Network Patterns
  beefNetwork: [
    /\/ui\/panel/i,
    /\/api\/hook/i,
    /\/api\/modules/i,
    /\/api\/commands/i,
    /\/api\/logs/i,
    /\/demos\/butcher/i,
    /\/demos\/basic\.html/i,
    /3000\/ui\/panel/i,
    /3000\/hook\.js/i,
    /beef-xss/i,
    /beef\.local/i
  ],

  // Google Dorking Patterns
  googleDorking: [
    /site:/i,
    /inurl:/i,
    /intext:/i,
    /intitle:/i,
    /filetype:/i,
    /cache:/i,
    /link:/i,
    /related:/i,
    /info:/i,
    /define:/i,
    /stocks:/i,
    /phonebook:/i,
    /bphonebook:/i,
    /rphonebook:/i,
    /movie:/i,
    /weather:/i,
    /map:/i,
    /book:/i,
    /froogle:/i,
    /catalogs:/i,
    /image:/i,
    /imagesize:/i,
    /daterange:/i,
    /numrange:/i,
    /translate:/i,
    /spell:/i
  ],

  // Advanced Exploitation Patterns
  exploitation: [
    /metasploit/i,
    /msfconsole/i,
    /msfvenom/i,
    /meterpreter/i,
    /payload\/windows/i,
    /payload\/linux/i,
    /payload\/android/i,
    /exploit\/windows/i,
    /exploit\/linux/i,
    /exploit\/multi/i,
    /auxiliary\/scanner/i,
    /auxiliary\/gather/i,
    /post\/windows/i,
    /post\/linux/i,
    /post\/multi/i,
    /encoder\/x86/i,
    /encoder\/x64/i,
    /nop\/x86/i,
    /nop\/x64/i
  ],

  // Browser Exploitation Patterns
  browserExploit: [
    /document\.cookie/i,
    /document\.domain/i,
    /window\.location/i,
    /navigator\.userAgent/i,
    /screen\.width/i,
    /screen\.height/i,
    /history\.length/i,
    /localStorage/i,
    /sessionStorage/i,
    /indexedDB/i,
    /webkitStorageInfo/i,
    /webkitRequestFileSystem/i,
    /webkitResolveLocalFileSystemURL/i,
    /getUserMedia/i,
    /webkitGetUserMedia/i,
    /mozGetUserMedia/i,
    /RTCPeerConnection/i,
    /webkitRTCPeerConnection/i,
    /mozRTCPeerConnection/i
  ]
};

// Browser Fingerprinting Detection
export const detectBrowserFingerprinting = (): {
  isFingerprinting: boolean;
  techniques: string[];
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
} => {
  const techniques: string[] = [];
  
  // Check for common fingerprinting techniques
  if (typeof window !== 'undefined') {
    // Canvas fingerprinting detection
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.textBaseline = 'top';
      ctx.font = '14px Arial';
      ctx.fillText('Browser fingerprinting test', 2, 2);
      const canvasData = canvas.toDataURL();
      if (canvasData.length > 5000) {
        techniques.push('Canvas fingerprinting detected');
      }
    }
    
    // WebGL fingerprinting detection
    const webglCanvas = document.createElement('canvas');
    const webgl = webglCanvas.getContext('webgl') || webglCanvas.getContext('experimental-webgl');
    if (webgl) {
      const debugInfo = webgl.getExtension('WEBGL_debug_renderer_info');
      if (debugInfo) {
        techniques.push('WebGL fingerprinting detected');
      }
    }
    
    // Audio fingerprinting detection
    if (window.AudioContext || (window as any).webkitAudioContext) {
      techniques.push('Audio fingerprinting capability detected');
    }
    
    // Font fingerprinting detection
    const testFonts = ['Arial', 'Times New Roman', 'Courier New', 'Helvetica', 'Comic Sans MS'];
    const detectedFonts = testFonts.filter(font => {
      const testElement = document.createElement('span');
      testElement.style.fontFamily = font;
      testElement.style.fontSize = '12px';
      testElement.textContent = 'test';
      document.body.appendChild(testElement);
      const width = testElement.offsetWidth;
      document.body.removeChild(testElement);
      return width > 0;
    });
    
    if (detectedFonts.length !== testFonts.length) {
      techniques.push('Font fingerprinting detected');
    }
    
    // Screen fingerprinting
    if (screen.width && screen.height && screen.colorDepth) {
      techniques.push('Screen fingerprinting detected');
    }
    
    // Timezone fingerprinting
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (timezone) {
      techniques.push('Timezone fingerprinting detected');
    }
    
    // Plugin fingerprinting
    if (navigator.plugins && navigator.plugins.length > 0) {
      techniques.push('Plugin fingerprinting detected');
    }
  }
  
  let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
  if (techniques.length >= 5) riskLevel = 'CRITICAL';
  else if (techniques.length >= 3) riskLevel = 'HIGH';
  else if (techniques.length >= 2) riskLevel = 'MEDIUM';
  
  return {
    isFingerprinting: techniques.length > 0,
    techniques,
    riskLevel
  };
};

// BEEF Framework Detection
export const detectBEEF = (content: string, url?: string): {
  isBEEF: boolean;
  indicators: string[];
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
} => {
  const indicators: string[] = [];
  
  // Check for BEEF hooks
  for (const pattern of BEEF_PATTERNS.beefHooks) {
    const matches = content.match(pattern);
    if (matches) {
      indicators.push(`BEEF hook detected: ${matches.join(', ')}`);
    }
  }
  
  // Check for BEEF commands
  for (const pattern of BEEF_PATTERNS.beefCommands) {
    const matches = content.match(pattern);
    if (matches) {
      indicators.push(`BEEF command detected: ${matches.join(', ')}`);
    }
  }
  
  // Check for BEEF network patterns
  if (url) {
    for (const pattern of BEEF_PATTERNS.beefNetwork) {
      if (pattern.test(url)) {
        indicators.push(`BEEF network pattern in URL: ${pattern.source}`);
      }
    }
  }
  
  // Check for browser exploitation patterns
  for (const pattern of BEEF_PATTERNS.browserExploit) {
    const matches = content.match(pattern);
    if (matches) {
      indicators.push(`Browser exploitation detected: ${matches.join(', ')}`);
    }
  }
  
  let severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
  if (indicators.length >= 3) severity = 'CRITICAL';
  else if (indicators.length === 2) severity = 'HIGH';
  else if (indicators.length === 1) severity = 'MEDIUM';
  
  return {
    isBEEF: indicators.length > 0,
    indicators,
    severity
  };
};

// Google Dorking Detection
export const detectGoogleDorking = (query: string): {
  isDorking: boolean;
  operators: string[];
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
} => {
  const operators: string[] = [];
  
  for (const pattern of BEEF_PATTERNS.googleDorking) {
    const matches = query.match(pattern);
    if (matches) {
      operators.push(...matches);
    }
  }
  
  // Check for advanced dorking combinations
  const advancedPatterns = [
    /site:.*inurl:/i,
    /filetype:.*intext:/i,
    /intitle:.*inurl:/i,
    /site:.*filetype:.*intext:/i
  ];
  
  for (const pattern of advancedPatterns) {
    if (pattern.test(query)) {
      operators.push('Advanced dorking combination detected');
    }
  }
  
  let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
  if (operators.length >= 4) riskLevel = 'CRITICAL';
  else if (operators.length >= 3) riskLevel = 'HIGH';
  else if (operators.length >= 2) riskLevel = 'MEDIUM';
  
  return {
    isDorking: operators.length > 0,
    operators,
    riskLevel
  };
};

// Advanced Exploitation Detection
export const detectExploitation = (content: string, headers?: Record<string, string>): {
  isExploitation: boolean;
  techniques: string[];
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
} => {
  const techniques: string[] = [];
  
  // Check for exploitation patterns
  for (const pattern of BEEF_PATTERNS.exploitation) {
    const matches = content.match(pattern);
    if (matches) {
      techniques.push(`Exploitation pattern: ${matches.join(', ')}`);
    }
  }
  
  // Check headers for exploitation indicators
  if (headers) {
    const suspiciousHeaders = [
      'X-Forwarded-For',
      'X-Real-IP',
      'X-Originating-IP',
      'X-Remote-IP',
      'X-Remote-Addr'
    ];
    
    for (const header of suspiciousHeaders) {
      if (headers[header]) {
        techniques.push(`Suspicious header: ${header}`);
      }
    }
    
    // Check User-Agent for exploitation tools
    const userAgent = headers['User-Agent'] || headers['user-agent'] || '';
    const exploitationTools = [
      /metasploit/i,
      /beef/i,
      /sqlmap/i,
      /nikto/i,
      /nmap/i,
      /burp/i,
      /zap/i,
      /w3af/i,
      /skipfish/i,
      /wfuzz/i,
      /dirb/i,
      /gobuster/i,
      /dirbuster/i
    ];
    
    for (const tool of exploitationTools) {
      if (tool.test(userAgent)) {
        techniques.push(`Exploitation tool detected in User-Agent: ${tool.source}`);
      }
    }
  }
  
  let severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
  if (techniques.length >= 3) severity = 'CRITICAL';
  else if (techniques.length === 2) severity = 'HIGH';
  else if (techniques.length === 1) severity = 'MEDIUM';
  
  return {
    isExploitation: techniques.length > 0,
    techniques,
    severity
  };
};

// Browser Security Headers Validation
export const validateSecurityHeaders = (headers: Record<string, string>): {
  isSecure: boolean;
  missingHeaders: string[];
  weakHeaders: string[];
  score: number;
} => {
  const requiredHeaders = {
    'Content-Security-Policy': 'CSP header missing',
    'X-Frame-Options': 'Clickjacking protection missing',
    'X-Content-Type-Options': 'MIME sniffing protection missing',
    'X-XSS-Protection': 'XSS protection missing',
    'Strict-Transport-Security': 'HSTS missing',
    'Referrer-Policy': 'Referrer policy missing'
  };
  
  const missingHeaders: string[] = [];
  const weakHeaders: string[] = [];
  let score = 0;
  
  for (const [header, description] of Object.entries(requiredHeaders)) {
    const headerValue = headers[header] || headers[header.toLowerCase()];
    
    if (!headerValue) {
      missingHeaders.push(description);
    } else {
      score += 10;
      
      // Check for weak configurations
      if (header === 'Content-Security-Policy' && headerValue.includes("'unsafe-eval'")) {
        weakHeaders.push('CSP allows unsafe-eval');
        score -= 2;
      }
      
      if (header === 'X-Frame-Options' && headerValue.toLowerCase() !== 'deny') {
        weakHeaders.push('X-Frame-Options not set to DENY');
        score -= 1;
      }
    }
  }
  
  return {
    isSecure: missingHeaders.length === 0 && weakHeaders.length === 0,
    missingHeaders,
    weakHeaders,
    score: Math.max(0, Math.min(100, score))
  };
};

// Comprehensive BEEF & Exploitation Protection
export const detectBEEFExploitation = (input: {
  content?: string;
  url?: string;
  query?: string;
  headers?: Record<string, string>;
  userAgent?: string;
}): {
  threats: Array<{
    type: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    details: string;
    blocked: boolean;
  }>;
  overallRisk: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  shouldBlock: boolean;
} => {
  const threats: Array<{
    type: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    details: string;
    blocked: boolean;
  }> = [];
  
  const { content = '', url = '', query = '', headers = {}, userAgent = '' } = input;
  
  // BEEF Detection
  if (content || url) {
    const beefCheck = detectBEEF(content, url);
    if (beefCheck.isBEEF) {
      threats.push({
        type: 'BEEF_FRAMEWORK',
        severity: beefCheck.severity,
        details: beefCheck.indicators.join('; '),
        blocked: true
      });
    }
  }
  
  // Google Dorking Detection
  if (query) {
    const dorkingCheck = detectGoogleDorking(query);
    if (dorkingCheck.isDorking) {
      threats.push({
        type: 'GOOGLE_DORKING',
        severity: dorkingCheck.riskLevel,
        details: dorkingCheck.operators.join('; '),
        blocked: true
      });
    }
  }
  
  // Exploitation Detection
  if (content || headers) {
    const exploitCheck = detectExploitation(content, headers);
    if (exploitCheck.isExploitation) {
      threats.push({
        type: 'ADVANCED_EXPLOITATION',
        severity: exploitCheck.severity,
        details: exploitCheck.techniques.join('; '),
        blocked: true
      });
    }
  }
  
  // Browser Fingerprinting Detection
  const fingerprintCheck = detectBrowserFingerprinting();
  if (fingerprintCheck.isFingerprinting && fingerprintCheck.riskLevel !== 'LOW') {
    threats.push({
      type: 'BROWSER_FINGERPRINTING',
      severity: fingerprintCheck.riskLevel,
      details: fingerprintCheck.techniques.join('; '),
      blocked: false // Usually not blocked, just monitored
    });
  }
  
  // Determine overall risk
  let overallRisk: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
  if (threats.some(t => t.severity === 'CRITICAL')) overallRisk = 'CRITICAL';
  else if (threats.some(t => t.severity === 'HIGH')) overallRisk = 'HIGH';
  else if (threats.some(t => t.severity === 'MEDIUM')) overallRisk = 'MEDIUM';
  
  const shouldBlock = threats.some(t => t.blocked && (t.severity === 'HIGH' || t.severity === 'CRITICAL'));
  
  return {
    threats,
    overallRisk,
    shouldBlock
  };
};

// BEEF Protection Event Logger
export const logBEEFSecurityEvent = (event: {
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  details: string;
  ip?: string;
  userAgent?: string;
  url?: string;
  blocked: boolean;
}) => {
  const logEntry = {
    ...event,
    timestamp: new Date().toISOString(),
    id: crypto.randomUUID?.() || Math.random().toString(36),
    source: 'BEEF_PROTECTION_SUITE'
  };
  
  if (import.meta.env.DEV) {
    console.warn(`🚨 BEEF PROTECTION EVENT [${event.severity}]:`, logEntry);
  }
  
  // In production, send to specialized security monitoring
  if (typeof window !== 'undefined' && import.meta.env.PROD) {
    fetch('/api/beef-security-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(logEntry)
    }).catch(() => {
      // Silent fail in production
    });
  }
};