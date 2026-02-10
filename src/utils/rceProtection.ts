/**
 * RCE (Remote Code Execution) Protection Utilities
 * Prevents webshell uploads, code injection, and command execution
 */

// Dangerous file extensions that could contain executable code
const DANGEROUS_EXTENSIONS = [
  '.php', '.asp', '.aspx', '.jsp', '.jspx', '.py', '.rb', '.pl', '.cgi',
  '.sh', '.bat', '.cmd', '.exe', '.scr', '.com', '.pif', '.vbs', '.js',
  '.jar', '.war', '.ear', '.class', '.dll', '.so', '.dylib'
];

// Dangerous MIME types
const DANGEROUS_MIME_TYPES = [
  'application/x-php',
  'application/x-httpd-php',
  'application/php',
  'application/x-sh',
  'application/x-csh',
  'application/x-ksh',
  'application/x-tcsh',
  'text/x-script.phyton',
  'text/x-script.perl',
  'application/x-perl',
  'application/x-python-code',
  'application/java-archive',
  'application/x-java-archive',
  'application/x-executable',
  'application/x-msdownload'
];

// Patterns that indicate potential RCE attempts
const RCE_PATTERNS = [
  // Command injection patterns
  /[;&|`$(){}[\]]/,
  /\b(eval|exec|system|shell_exec|passthru|proc_open|popen)\s*\(/i,
  /\b(cmd|command|powershell|bash|sh|zsh)\s/i,
  
  // PHP webshell patterns
  /<\?php/i,
  /\$_GET\[/i,
  /\$_POST\[/i,
  /\$_REQUEST\[/i,
  /\$_COOKIE\[/i,
  /\$_SESSION\[/i,
  /\$_SERVER\[/i,
  /\$_FILES\[/i,
  /base64_decode\s*\(/i,
  /file_get_contents\s*\(/i,
  /file_put_contents\s*\(/i,
  /fopen\s*\(/i,
  /fwrite\s*\(/i,
  /include\s*\(/i,
  /require\s*\(/i,
  
  // ASP webshell patterns
  /<%[\s\S]*%>/i,
  /Server\.CreateObject/i,
  /WScript\.Shell/i,
  /Shell\.Application/i,
  
  // JSP webshell patterns
  /<%@\s*page/i,
  /Runtime\.getRuntime\(\)\.exec/i,
  /ProcessBuilder/i,
  
  // Python webshell patterns
  /import\s+os/i,
  /import\s+subprocess/i,
  /os\.system\s*\(/i,
  /subprocess\.(call|run|Popen)/i,
  
  // JavaScript injection patterns
  /document\.write\s*\(/i,
  /innerHTML\s*=/i,
  /outerHTML\s*=/i,
  /insertAdjacentHTML\s*\(/i,
  /setTimeout\s*\(\s*["']/i,
  /setInterval\s*\(\s*["']/i,
  /Function\s*\(\s*["']/i,
  /new\s+Function\s*\(/i,
  
  // SQL injection patterns
  /union\s+select/i,
  /drop\s+table/i,
  /delete\s+from/i,
  /insert\s+into/i,
  /update\s+set/i,
  /alter\s+table/i,
  /create\s+table/i,
  
  // XXE patterns
  /<!ENTITY/i,
  /SYSTEM\s+["']/i,
  /PUBLIC\s+["']/i,
  /<!DOCTYPE.*\[/i,
  
  // LDAP injection patterns
  /\(\|\(/,
  /\)\(\|/,
  /\*\)\(/,
  /\(\&\(/
];

/**
 * Check if a filename has a dangerous extension
 */
export const hasDangerousExtension = (filename: string): boolean => {
  const extension = filename.toLowerCase().substring(filename.lastIndexOf('.'));
  return DANGEROUS_EXTENSIONS.includes(extension);
};

/**
 * Check if a MIME type is dangerous
 */
export const hasDangerousMimeType = (mimeType: string): boolean => {
  return DANGEROUS_MIME_TYPES.includes(mimeType.toLowerCase());
};

/**
 * Scan content for RCE patterns
 */
export const containsRCEPatterns = (content: string): boolean => {
  return RCE_PATTERNS.some(pattern => pattern.test(content));
};

/**
 * Comprehensive RCE detection
 */
export const detectRCEAttempt = (input: {
  filename?: string;
  mimeType?: string;
  content?: string;
  userInput?: string;
}): { isRCE: boolean; reason: string } => {
  const { filename, mimeType, content, userInput } = input;
  
  // Check filename
  if (filename && hasDangerousExtension(filename)) {
    return {
      isRCE: true,
      reason: `Dangerous file extension detected: ${filename}`
    };
  }
  
  // Check MIME type
  if (mimeType && hasDangerousMimeType(mimeType)) {
    return {
      isRCE: true,
      reason: `Dangerous MIME type detected: ${mimeType}`
    };
  }
  
  // Check content
  if (content && containsRCEPatterns(content)) {
    return {
      isRCE: true,
      reason: 'Suspicious code patterns detected in content'
    };
  }
  
  // Check user input
  if (userInput && containsRCEPatterns(userInput)) {
    return {
      isRCE: true,
      reason: 'Suspicious patterns detected in user input'
    };
  }
  
  return { isRCE: false, reason: '' };
};

/**
 * Sanitize user input to prevent RCE
 */
export const sanitizeForRCE = (input: string): string => {
  return input
    .replace(/[<>]/g, '') // Remove angle brackets
    .replace(/[;&|`$(){}[\]]/g, '') // Remove command injection chars
    .replace(/javascript:/gi, '') // Remove javascript protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .replace(/eval\s*\(/gi, '') // Remove eval calls
    .replace(/exec\s*\(/gi, '') // Remove exec calls
    .replace(/system\s*\(/gi, '') // Remove system calls
    .replace(/<\?php/gi, '') // Remove PHP tags
    .replace(/<%/gi, '') // Remove ASP tags
    .replace(/%>/gi, '') // Remove ASP closing tags
    .substring(0, 10000); // Limit length
};

/**
 * Validate file upload for RCE protection
 */
export const validateFileUpload = (file: {
  name: string;
  type: string;
  size: number;
  content?: string;
}): { isValid: boolean; error?: string } => {
  // Check file size (max 10MB)
  if (file.size > 10 * 1024 * 1024) {
    return { isValid: false, error: 'File too large' };
  }
  
  // Check for RCE attempt
  const rceCheck = detectRCEAttempt({
    filename: file.name,
    mimeType: file.type,
    content: file.content
  });
  
  if (rceCheck.isRCE) {
    return { isValid: false, error: rceCheck.reason };
  }
  
  return { isValid: true };
};

/**
 * Log security incidents
 */
export const logSecurityIncident = (incident: {
  type: 'RCE_ATTEMPT' | 'XSS_ATTEMPT' | 'INJECTION_ATTEMPT' | 'SUSPICIOUS_FILE';
  details: string;
  userAgent?: string;
  ip?: string;
  timestamp?: string;
}) => {
  const logEntry = {
    ...incident,
    timestamp: incident.timestamp || new Date().toISOString(),
    severity: 'HIGH'
  };
  
  if (import.meta.env.DEV) {
    console.warn('🚨 SECURITY INCIDENT:', logEntry);
  }
  
  // In production, send to security monitoring service
  if (typeof window !== 'undefined' && import.meta.env.PROD) {
    fetch('/api/security-incident', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(logEntry),
    }).catch(() => {
      // Silent fail in production
    });
  }
};

/**
 * Real-time threat monitoring
 */
export class ThreatMonitor {
  private static instance: ThreatMonitor;
  private threats: Map<string, number> = new Map();
  private readonly THREAT_THRESHOLD = 5;
  private readonly TIME_WINDOW = 60000; // 1 minute
  
  static getInstance(): ThreatMonitor {
    if (!ThreatMonitor.instance) {
      ThreatMonitor.instance = new ThreatMonitor();
    }
    return ThreatMonitor.instance;
  }
  
  recordThreat(identifier: string): boolean {
    const now = Date.now();
    const key = `${identifier}_${Math.floor(now / this.TIME_WINDOW)}`;
    
    const count = this.threats.get(key) || 0;
    this.threats.set(key, count + 1);
    
    // Clean old entries
    this.cleanOldEntries(now);
    
    return count >= this.THREAT_THRESHOLD;
  }
  
  private cleanOldEntries(now: number): void {
    const currentWindow = Math.floor(now / this.TIME_WINDOW);
    const keysToDelete: string[] = [];
    
    for (const [key] of this.threats) {
      const keyWindow = parseInt(key.split('_').pop() || '0');
      if (keyWindow < currentWindow - 1) {
        keysToDelete.push(key);
      }
    }
    
    keysToDelete.forEach(key => this.threats.delete(key));
  }
  
  isBlocked(identifier: string): boolean {
    const now = Date.now();
    const key = `${identifier}_${Math.floor(now / this.TIME_WINDOW)}`;
    return (this.threats.get(key) || 0) >= this.THREAT_THRESHOLD;
  }
}

export const threatMonitor = ThreatMonitor.getInstance();