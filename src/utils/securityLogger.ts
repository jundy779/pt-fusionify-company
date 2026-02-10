/**
 * Security Logger Utility
 * Provides conditional logging for security events
 * Only logs in development mode, silent in production
 */

export const securityLogger = {
  /**
   * Log security warning
   */
  warn: (message: string, ...args: any[]) => {
    if (import.meta.env.DEV) {
      console.warn(message, ...args);
    }
  },

  /**
   * Log security error
   */
  error: (message: string, ...args: any[]) => {
    if (import.meta.env.DEV) {
      console.error(message, ...args);
    }
  },

  /**
   * Log security info
   */
  log: (message: string, ...args: any[]) => {
    if (import.meta.env.DEV) {
      console.log(message, ...args);
    }
  },

  /**
   * Log security event (for production monitoring)
   * In production, this should send to SIEM/monitoring service
   */
  securityEvent: (event: {
    type: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    message: string;
    data?: any;
  }) => {
    if (import.meta.env.DEV) {
      console.warn(`🚨 SECURITY EVENT [${event.severity}]:`, event.message, event.data);
    }
    
    // In production, send to monitoring service
    if (import.meta.env.PROD && typeof window !== 'undefined') {
      // TODO: Integrate with SIEM/monitoring service
      // fetch('/api/security-log', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(event)
      // }).catch(() => {});
    }
  }
};

export default securityLogger;
