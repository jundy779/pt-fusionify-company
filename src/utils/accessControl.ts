/**
 * Access Control Security Implementation
 * Prevents Broken Access Control vulnerabilities (OWASP Top 10 #1)
 */

export interface User {
  id: string;
  email: string;
  role: 'admin' | 'user' | 'guest';
  permissions: string[];
  sessionId?: string;
  lastActivity?: Date;
}

export interface AccessControlConfig {
  sessionTimeout: number; // in milliseconds
  maxFailedAttempts: number;
  lockoutDuration: number; // in milliseconds
  requireMFA: boolean;
}

class AccessControlManager {
  private sessions: Map<string, User> = new Map();
  private failedAttempts: Map<string, { count: number; lastAttempt: Date }> = new Map();
  private config: AccessControlConfig;

  constructor(config: Partial<AccessControlConfig> = {}) {
    this.config = {
      sessionTimeout: 30 * 60 * 1000, // 30 minutes
      maxFailedAttempts: 5,
      lockoutDuration: 15 * 60 * 1000, // 15 minutes
      requireMFA: false,
      ...config
    };
  }

  /**
   * Validate session and check if user is authenticated
   */
  validateSession(sessionId: string): { valid: boolean; user?: User; reason?: string } {
    const user = this.sessions.get(sessionId);
    
    if (!user) {
      return { valid: false, reason: 'Session not found' };
    }

    // Check session timeout
    if (user.lastActivity) {
      const timeSinceActivity = Date.now() - user.lastActivity.getTime();
      if (timeSinceActivity > this.config.sessionTimeout) {
        this.sessions.delete(sessionId);
        return { valid: false, reason: 'Session expired' };
      }
    }

    // Update last activity
    user.lastActivity = new Date();
    this.sessions.set(sessionId, user);

    return { valid: true, user };
  }

  /**
   * Check if user has required permission
   */
  hasPermission(user: User, permission: string): boolean {
    // Admin has all permissions
    if (user.role === 'admin') {
      return true;
    }

    return user.permissions.includes(permission);
  }

  /**
   * Check if user has required role
   */
  hasRole(user: User, requiredRole: 'admin' | 'user' | 'guest'): boolean {
    const roleHierarchy = { admin: 3, user: 2, guest: 1 };
    return roleHierarchy[user.role] >= roleHierarchy[requiredRole];
  }

  /**
   * Rate limiting for failed authentication attempts
   */
  checkFailedAttempts(identifier: string): { allowed: boolean; remainingAttempts?: number; lockoutTime?: number } {
    const attempts = this.failedAttempts.get(identifier);
    
    if (!attempts) {
      return { allowed: true };
    }

    // Check if lockout period has expired
    const timeSinceLastAttempt = Date.now() - attempts.lastAttempt.getTime();
    if (timeSinceLastAttempt > this.config.lockoutDuration) {
      this.failedAttempts.delete(identifier);
      return { allowed: true };
    }

    // Check if max attempts exceeded
    if (attempts.count >= this.config.maxFailedAttempts) {
      const remainingLockout = this.config.lockoutDuration - timeSinceLastAttempt;
      return { 
        allowed: false, 
        lockoutTime: Math.ceil(remainingLockout / 1000) // seconds
      };
    }

    return { 
      allowed: true, 
      remainingAttempts: this.config.maxFailedAttempts - attempts.count 
    };
  }

  /**
   * Record failed authentication attempt
   */
  recordFailedAttempt(identifier: string): void {
    const existing = this.failedAttempts.get(identifier);
    
    if (existing) {
      existing.count++;
      existing.lastAttempt = new Date();
    } else {
      this.failedAttempts.set(identifier, {
        count: 1,
        lastAttempt: new Date()
      });
    }
  }

  /**
   * Clear failed attempts on successful authentication
   */
  clearFailedAttempts(identifier: string): void {
    this.failedAttempts.delete(identifier);
  }

  /**
   * Create secure session
   */
  createSession(user: User): string {
    const sessionId = this.generateSecureToken();
    user.sessionId = sessionId;
    user.lastActivity = new Date();
    
    this.sessions.set(sessionId, user);
    return sessionId;
  }

  /**
   * Destroy session
   */
  destroySession(sessionId: string): boolean {
    return this.sessions.delete(sessionId);
  }

  /**
   * Generate cryptographically secure token
   */
  private generateSecureToken(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Clean up expired sessions
   */
  cleanupExpiredSessions(): number {
    let cleaned = 0;
    const now = Date.now();
    
    for (const [sessionId, user] of this.sessions.entries()) {
      if (user.lastActivity) {
        const timeSinceActivity = now - user.lastActivity.getTime();
        if (timeSinceActivity > this.config.sessionTimeout) {
          this.sessions.delete(sessionId);
          cleaned++;
        }
      }
    }
    
    return cleaned;
  }
}

// Singleton instance
export const accessControl = new AccessControlManager();

/**
 * Middleware function for Express.js to check authentication
 */
export const requireAuth = (req: any, res: any, next: any) => {
  const sessionId = req.headers['x-session-id'] || req.cookies?.sessionId;
  
  if (!sessionId) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required',
      code: 'NO_SESSION'
    });
  }

  const validation = accessControl.validateSession(sessionId);
  
  if (!validation.valid) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session',
      code: 'INVALID_SESSION',
      reason: validation.reason
    });
  }

  // Attach user to request
  req.user = validation.user;
  next();
};

/**
 * Middleware to check specific permission
 */
export const requirePermission = (permission: string) => {
  return (req: any, res: any, next: any) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
        code: 'NO_USER'
      });
    }

    if (!accessControl.hasPermission(req.user, permission)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions',
        code: 'INSUFFICIENT_PERMISSIONS',
        required: permission
      });
    }

    next();
  };
};

/**
 * Middleware to check specific role
 */
export const requireRole = (role: 'admin' | 'user' | 'guest') => {
  return (req: any, res: any, next: any) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
        code: 'NO_USER'
      });
    }

    if (!accessControl.hasRole(req.user, role)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient role',
        code: 'INSUFFICIENT_ROLE',
        required: role,
        current: req.user.role
      });
    }

    next();
  };
};

/**
 * Resource-based access control
 */
export class ResourceAccessControl {
  private static resourceOwners: Map<string, string> = new Map(); // resourceId -> userId
  private static resourcePermissions: Map<string, string[]> = new Map(); // resourceId -> permissions

  /**
   * Check if user can access specific resource
   */
  static canAccessResource(user: User, resourceId: string, action: 'read' | 'write' | 'delete'): boolean {
    // Admin can access everything
    if (user.role === 'admin') {
      return true;
    }

    // Check if user owns the resource
    const owner = this.resourceOwners.get(resourceId);
    if (owner === user.id) {
      return true;
    }

    // Check specific permissions
    const permissions = this.resourcePermissions.get(resourceId) || [];
    const requiredPermission = `${resourceId}:${action}`;
    
    return permissions.includes(requiredPermission) && user.permissions.includes(requiredPermission);
  }

  /**
   * Set resource owner
   */
  static setResourceOwner(resourceId: string, userId: string): void {
    this.resourceOwners.set(resourceId, userId);
  }

  /**
   * Grant permission to resource
   */
  static grantResourcePermission(resourceId: string, permission: string): void {
    const existing = this.resourcePermissions.get(resourceId) || [];
    if (!existing.includes(permission)) {
      existing.push(permission);
      this.resou= 'undefined') {
  setInterval(() => {
    const cleaned = accessControl.cleanupExpiredSessions();
    if (cleaned > 0 && import.meta.env.DEV) {
      console.log(`Cleaned up ${cleaned} expired sessions`);
    }
  }, 5 * 60 * 1000);
}
// Cleanup expired sessions every 5 minutes
if (typeof window ==equiredPermission && req.user) {
        if (!accessControl.hasPermission(req.user, options.requiredPermission)) {
          return res.status(403).json({
            success: false,
            message: 'Insufficient permissions'
          });
        }
      }

      // Execute handler
      await handler(req, res);

    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Secure endpoint error:', error);
      }
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  };
};
ptions.rvalidation.valid) {
          return res.status(401).json({
            success: false,
            message: 'Invalid session'
          });
        }

        req.user = validation.user;
      }

      // Role check
      if (options.requiredRole && req.user) {
        if (!accessControl.hasRole(req.user, options.requiredRole)) {
          return res.status(403).json({
            success: false,
            message: 'Insufficient role'
          });
        }
      }

      // Permission check
      if (ocation required'
          });
        }

        const validation = accessControl.validateSession(sessionId);
        if (!mber };
  } = {}
) => {
  return async (req: any, res: any) => {
    try {
      // Rate limiting
      if (options.rateLimit) {
        const identifier = req.ip || 'unknown';
        // Implement rate limiting logic here
      }

      // Authentication check
      if (options.requireAuth !== false) {
        const sessionId = req.headers['x-session-id'] || req.cookies?.sessionId;
        
        if (!sessionId) {
          return res.status(401).json({
            success: false,
            message: 'AuthentiateLimit?: { requests: number; windowMs: nu   requireAuth?: boolean;
    requiredRole?: 'admin' | 'user' | 'guest';
    requiredPermission?: string;
    rrcePermissions.set(resourceId, existing);
    }
  }

  /**
   * Revoke permission from resource
   */
  static revokeResourcePermission(resourceId: string, permission: string): void {
    const existing = this.resourcePermissions.get(resourceId) || [];
    const filtered = existing.filter(p => p !== permission);
    this.resourcePermissions.set(resourceId, filtered);
  }
}

/**
 * Secure API endpoint wrapper
 */
export const secureEndpoint = (
  handler: (req: any, res: any) => Promise<void>,
  options: {
 