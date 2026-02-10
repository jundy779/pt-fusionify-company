/**
 * File Upload Security Implementation
 * Prevents malicious file uploads and directory traversal
 */

export interface FileUploadConfig {
  maxFileSize: number; // in bytes
  allowedMimeTypes: string[];
  allowedExtensions: string[];
  uploadPath: string;
  quarantinePath: string;
  enableVirusScanning: boolean;
  enableImageOptimization: boolean;
}

export interface UploadResult {
  success: boolean;
  filename?: string;
  path?: string;
  size?: number;
  mimeType?: string;
  error?: string;
  warnings?: string[];
}

class FileUploadSecurity {
  private config: FileUploadConfig;
  private dangerousExtensions = [
    'exe', 'bat', 'cmd', 'com', 'pif', 'scr', 'vbs', 'js', 'jar', 'php', 'asp', 'aspx', 'jsp',
    'sh', 'ps1', 'py', 'rb', 'pl', 'cgi', 'htaccess', 'config', 'ini', 'sql', 'db'
  ];

  private dangerousMimeTypes = [
    'application/x-executable',
    'application/x-msdownload',
    'application/x-msdos-program',
    'application/x-php',
    'text/x-php',
    'application/x-httpd-php',
    'text/html',
    'text/javascript',
    'application/javascript'
  ];

  constructor(config: Partial<FileUploadConfig> = {}) {
    this.config = {
      maxFileSize: 5 * 1024 * 1024, // 5MB default
      allowedMimeTypes: [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
        'application/pdf',
        'text/plain',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ],
      allowedExtensions: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'pdf', 'txt', 'doc', 'docx'],
      uploadPath: '/uploads',
      quarantinePath: '/quarantine',
      enableVirusScanning: false,
      enableImageOptimization: true,
      ...config
    };
  }

  /**
   * Validate file before upload
   */
  validateFile(file: File): { valid: boolean; errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check file size
    if (file.size > this.config.maxFileSize) {
      errors.push(`File size exceeds limit of ${this.formatFileSize(this.config.maxFileSize)}`);
    }

    // Check file extension
    const extension = this.getFileExtension(file.name).toLowerCase();
    if (!this.config.allowedExtensions.includes(extension)) {
      errors.push(`File extension '${extension}' is not allowed`);
    }

    // Check for dangerous extensions
    if (this.dangerousExtensions.includes(extension)) {
      errors.push(`Dangerous file extension '${extension}' detected`);
    }

    // Check MIME type
    if (!this.config.allowedMimeTypes.includes(file.type)) {
      errors.push(`File type '${file.type}' is not allowed`);
    }

    // Check for dangerous MIME types
    if (this.dangerousMimeTypes.includes(file.type)) {
      errors.push(`Dangerous file type '${file.type}' detected`);
    }

    // Check filename for path traversal
    if (this.containsPathTraversal(file.name)) {
      errors.push('Filename contains path traversal characters');
    }

    // Check for suspicious filename patterns
    if (this.isSuspiciousFilename(file.name)) {
      warnings.push('Filename appears suspicious');
    }

    // Check for double extensions
    if (this.hasDoubleExtension(file.name)) {
      warnings.push('File has multiple extensions');
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Sanitize filename
   */
  sanitizeFilename(filename: string): string {
    // Remove path traversal characters
    let sanitized = filename.replace(/[\/\\:*?"<>|]/g, '');
    
    // Remove leading/trailing dots and spaces
    sanitized = sanitized.replace(/^[\.\s]+|[\.\s]+$/g, '');
    
    // Replace multiple dots with single dot
    sanitized = sanitized.replace(/\.{2,}/g, '.');
    
    // Limit filename length
    if (sanitized.length > 255) {
      const extension = this.getFileExtension(sanitized);
      const nameWithoutExt = sanitized.substring(0, sanitized.lastIndexOf('.'));
      sanitized = nameWithoutExt.substring(0, 255 - extension.length - 1) + '.' + extension;
    }
    
    // Add timestamp to prevent conflicts
    const timestamp = Date.now();
    const extension = this.getFileExtension(sanitized);
    const nameWithoutExt = sanitized.substring(0, sanitized.lastIndexOf('.'));
    
    return `${nameWithoutExt}_${timestamp}.${extension}`;
  }

  /**
   * Check if file content matches its extension
   */
  async validateFileContent(file: File): Promise<{ valid: boolean; actualType?: string; error?: string }> {
    try {
      const buffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(buffer);
      
      // Check file signatures (magic numbers)
      const signature = this.getFileSignature(uint8Array);
      const expectedTypes = this.getExpectedTypesForExtension(this.getFileExtension(file.name));
      
      if (signature && !expectedTypes.includes(signature)) {
        return {
          valid: false,
          actualType: signature,
          error: `File content doesn't match extension. Expected: ${expectedTypes.join(', ')}, Got: ${signature}`
        };
      }
      
      return { valid: true };
    } catch (error) {
      return {
        valid: false,
        error: 'Failed to validate file content'
      };
    }
  }

  /**
   * Scan file for malicious content
   */
  async scanForMalware(file: File): Promise<{ clean: boolean; threats?: string[]; error?: string }> {
    try {
      const content = await file.text();
      const threats: string[] = [];
      
      // Check for script injections
      const scriptPatterns = [
        /<script[^>]*>.*?<\/script>/gi,
        /javascript:/gi,
        /vbscript:/gi,
        /on\w+\s*=/gi,
        /<iframe[^>]*>/gi,
        /<object[^>]*>/gi,
        /<embed[^>]*>/gi
      ];
      
      for (const pattern of scriptPatterns) {
        if (pattern.test(content)) {
          threats.push('Script injection detected');
          break;
        }
      }
      
      // Check for PHP code
      if (/<\?php/gi.test(content) || /<\?=/gi.test(content)) {
        threats.push('PHP code detected');
      }
      
      // Check for SQL injection patterns
      const sqlPatterns = [
        /union\s+select/gi,
        /drop\s+table/gi,
        /delete\s+from/gi,
        /insert\s+into/gi,
        /update\s+set/gi
      ];
      
      for (const pattern of sqlPatterns) {
        if (pattern.test(content)) {
          threats.push('SQL injection pattern detected');
          break;
        }
      }
      
      // Check for command injection
      const cmdPatterns = [
        /system\s*\(/gi,
        /exec\s*\(/gi,
        /shell_exec\s*\(/gi,
        /passthru\s*\(/gi,
        /eval\s*\(/gi
      ];
      
      for (const pattern of cmdPatterns) {
        if (pattern.test(content)) {
          threats.push('Command injection pattern detected');
          break;
        }
      }
      
      return {
        clean: threats.length === 0,
        threats: threats.length > 0 ? threats : undefined
      };
      
    } catch (error) {
      return {
        clean: false,
        error: 'Failed to scan file content'
      };
    }
  }

  /**
   * Get file signature from binary data
   */
  private getFileSignature(uint8Array: Uint8Array): string | null {
    const signatures: { [key: string]: number[] } = {
      'image/jpeg': [0xFF, 0xD8, 0xFF],
      'image/png': [0x89, 0x50, 0x4E, 0x47],
      'image/gif': [0x47, 0x49, 0x46, 0x38],
      'application/pdf': [0x25, 0x50, 0x44, 0x46],
      'application/zip': [0x50, 0x4B, 0x03, 0x04],
      'text/plain': [] // No specific signature for text files
    };
    
    for (const [mimeType, signature] of Object.entries(signatures)) {
      if (signature.length === 0) continue;
      
      if (uint8Array.length >= signature.length) {
        const matches = signature.every((byte, index) => uint8Array[index] === byte);
        if (matches) {
          return mimeType;
        }
      }
    }
    
    return null;
  }

  /**
   * Get expected MIME types for file extension
   */
  private getExpectedTypesForExtension(extension: string): string[] {
    const typeMap: { [key: string]: string[] } = {
      'jpg': ['image/jpeg'],
      'jpeg': ['image/jpeg'],
      'png': ['image/png'],
      'gif': ['image/gif'],
      'pdf': ['application/pdf'],
      'txt': ['text/plain'],
      'zip': ['application/zip']
    };
    
    return typeMap[extension.toLowerCase()] || [];
  }

  /**
   * Check if filename contains path traversal
   */
  private containsPathTraversal(filename: string): boolean {
    const traversalPatterns = [
      /\.\./,
      /\.\.\\/,
      /\.\.\//,
      /%2e%2e/gi,
      /%2f/gi,
      /%5c/gi
    ];
    
    return traversalPatterns.some(pattern => pattern.test(filename));
  }

  /**
   * Check if filename is suspicious
   */
  private isSuspiciousFilename(filename: string): boolean {
    const suspiciousPatterns = [
      /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i, // Windows reserved names
      /^\./,  // Hidden files
      /\s{2,}/, // Multiple spaces
      /[^\x20-\x7E]/, // Non-printable characters
      /\.(exe|bat|cmd|scr|pif)$/i // Executable extensions
    ];
    
    return suspiciousPatterns.some(pattern => pattern.test(filename));
  }

  /**
   * Check if filename has double extension
   */
  private hasDoubleExtension(filename: string): boolean {
    const parts = filename.split('.');
    return parts.length > 2;
  }

  /**
   * Get file extension
   */
  private getFileExtension(filename: string): string {
    const lastDot = filename.lastIndexOf('.');
    return lastDot > -1 ? filename.substring(lastDot + 1) : '';
  }

  /**
   * Format file size for display
   */
  private formatFileSize(bytes: number): string {
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unitIndex = 0;
    
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }
    
    return `${size.toFixed(1)} ${units[unitIndex]}`;
  }
}

// Export singleton instance
export const fileUploadSecurity = new FileUploadSecurity();

/**
 * React hook for secure file upload
 */
export const useSecureFileUpload = (config?: Partial<FileUploadConfig>) => {
  const security = new FileUploadSecurity(config);
  
  const validateAndUpload = async (file: File): Promise<UploadResult> => {
    try {
      // Basic validation
      const validation = security.validateFile(file);
      if (!validation.valid) {
        return {
          success: false,
          error: validation.errors.join(', '),
          warnings: validation.warnings
        };
      }
      
      // Content validation
      const contentValidation = await security.validateFileContent(file);
      if (!contentValidation.valid) {
        return {
          success: false,
          error: contentValidation.error
        };
      }
      
      // Malware scanning
      const malwareScan = await security.scanForMalware(file);
      if (!malwareScan.clean) {
        return {
          success: false,
          error: `Security threat detected: ${malwareScan.threats?.join(', ')}`
        };
      }
      
      // Sanitize filename
      const sanitizedFilename = security.sanitizeFilename(file.name);
      
      return {
        success: true,
        filename: sanitizedFilename,
        size: file.size,
        mimeType: file.type,
        warnings: validation.warnings
      };
      
    } catch (error) {
      return {
        success: false,
        error: 'Upload validation failed'
      };
    }
  };
  
  return { validateAndUpload };
};