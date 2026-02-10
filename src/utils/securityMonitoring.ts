/**
 * ADVANCED SECURITY MONITORING SYSTEM
 * Real-time threat detection and automated response
 */

import { createSecurityIncident, sendSecurityNotification, SecurityIncident } from './securityNotification';

export interface SecurityMetrics {
  totalThreats: number;
  blockedThreats: number;
  criticalThreats: number;
  highThreats: number;
  mediumThreats: number;
  lowThreats: number;
  lastThreatTime: string | null;
  threatsByType: Record<string, number>;
  threatsByHour: Record<string, number>;
  topAttackVectors: Array<{ vector: string; count: number }>;
}

export class SecurityMonitor {
  private static instance: SecurityMonitor;
  private incidents: SecurityIncident[] = [];
  private metrics: SecurityMetrics = {
    totalThreats: 0,
    blockedThreats: 0,
    criticalThreats: 0,
    highThreats: 0,
    mediumThreats: 0,
    lowThreats: 0,
    lastThreatTime: null,
    threatsByType: {},
    threatsByHour: {},
    topAttackVectors: []
  };
  
  private alertThresholds = {
    criticalThreatsPerHour: 5,
    totalThreatsPerHour: 20,
    sameIPAttemptsPerHour: 10,
    sameAttackTypePerHour: 15
  };
  
  private constructor() {
    // Initialize monitoring
    this.startPeriodicReporting();
  }
  
  public static getInstance(): SecurityMonitor {
    if (!SecurityMonitor.instance) {
      SecurityMonitor.instance = new SecurityMonitor();
    }
    return SecurityMonitor.instance;
  }
  
  // Record security incident
  public recordIncident(incident: SecurityIncident): void {
    this.incidents.push(incident);
    this.updateMetrics(incident);
    this.checkAlertThresholds();
    
    // Auto-send notification for critical incidents
    if (incident.severity === 'CRITICAL') {
      sendSecurityNotification(incident);
    }
    
    // Store in localStorage for persistence
    this.persistIncidents();
  }
  
  // Update security metrics
  private updateMetrics(incident: SecurityIncident): void {
    this.metrics.totalThreats++;
    
    if (incident.blocked) {
      this.metrics.blockedThreats++;
    }
    
    // Update severity counts
    switch (incident.severity) {
      case 'CRITICAL':
        this.metrics.criticalThreats++;
        break;
      case 'HIGH':
        this.metrics.highThreats++;
        break;
      case 'MEDIUM':
        this.metrics.mediumThreats++;
        break;
      case 'LOW':
        this.metrics.lowThreats++;
        break;
    }
    
    // Update threat by type
    this.metrics.threatsByType[incident.type] = (this.metrics.threatsByType[incident.type] || 0) + 1;
    
    // Update threat by hour
    const hour = new Date(incident.timestamp).getHours().toString();
    this.metrics.threatsByHour[hour] = (this.metrics.threatsByHour[hour] || 0) + 1;
    
    // Update last threat time
    this.metrics.lastThreatTime = incident.timestamp;
    
    // Update top attack vectors
    this.updateTopAttackVectors();
  }
  
  // Update top attack vectors
  private updateTopAttackVectors(): void {
    const vectors = Object.entries(this.metrics.threatsByType)
      .map(([vector, count]) => ({ vector, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
    
    this.metrics.topAttackVectors = vectors;
  }
  
  // Check alert thresholds
  private checkAlertThresholds(): void {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    
    const recentIncidents = this.incidents.filter(
      incident => new Date(incident.timestamp) > oneHourAgo
    );
    
    const criticalIncidents = recentIncidents.filter(i => i.severity === 'CRITICAL');
    const totalIncidents = recentIncidents.length;
    
    // Check critical threats threshold
    if (criticalIncidents.length >= this.alertThresholds.criticalThreatsPerHour) {
      this.sendThresholdAlert('CRITICAL_THRESHOLD_EXCEEDED', {
        count: criticalIncidents.length,
        threshold: this.alertThresholds.criticalThreatsPerHour,
        timeframe: '1 hour'
      });
    }
    
    // Check total threats threshold
    if (totalIncidents >= this.alertThresholds.totalThreatsPerHour) {
      this.sendThresholdAlert('TOTAL_THREATS_THRESHOLD_EXCEEDED', {
        count: totalIncidents,
        threshold: this.alertThresholds.totalThreatsPerHour,
        timeframe: '1 hour'
      });
    }
    
    // Check same IP attacks
    const ipCounts: Record<string, number> = {};
    recentIncidents.forEach(incident => {
      if (incident.ip) {
        ipCounts[incident.ip] = (ipCounts[incident.ip] || 0) + 1;
      }
    });
    
    Object.entries(ipCounts).forEach(([ip, count]) => {
      if (count >= this.alertThresholds.sameIPAttemptsPerHour) {
        this.sendThresholdAlert('SAME_IP_THRESHOLD_EXCEEDED', {
          ip,
          count,
          threshold: this.alertThresholds.sameIPAttemptsPerHour,
          timeframe: '1 hour'
        });
      }
    });
  }
  
  // Send threshold alert
  private sendThresholdAlert(type: string, data: any): void {
    const incident = createSecurityIncident({
      type,
      severity: 'HIGH',
      details: `Security threshold exceeded: ${JSON.stringify(data)}`,
      blocked: false,
      attackVector: 'Monitoring System'
    });
    
    sendSecurityNotification(incident);
  }
  
  // Get current metrics
  public getMetrics(): SecurityMetrics {
    return { ...this.metrics };
  }
  
  // Get recent incidents
  public getRecentIncidents(hours: number = 24): SecurityIncident[] {
    const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
    return this.incidents.filter(incident => new Date(incident.timestamp) > cutoff);
  }
  
  // Get incidents by severity
  public getIncidentsBySeverity(severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'): SecurityIncident[] {
    return this.incidents.filter(incident => incident.severity === severity);
  }
  
  // Get incidents by type
  public getIncidentsByType(type: string): SecurityIncident[] {
    return this.incidents.filter(incident => incident.type === type);
  }
  
  // Generate security report
  public generateSecurityReport(hours: number = 24): {
    summary: SecurityMetrics;
    recentIncidents: SecurityIncident[];
    recommendations: string[];
  } {
    const recentIncidents = this.getRecentIncidents(hours);
    const recommendations: string[] = [];
    
    // Generate recommendations based on metrics
    if (this.metrics.criticalThreats > 0) {
      recommendations.push('Review and investigate all critical security incidents immediately');
    }
    
    if (this.metrics.totalThreats > 50) {
      recommendations.push('Consider implementing additional security measures');
    }
    
    const topAttack = this.metrics.topAttackVectors[0];
    if (topAttack && topAttack.count > 10) {
      recommendations.push(`Focus on preventing ${topAttack.vector} attacks (${topAttack.count} incidents)`);
    }
    
    if (recommendations.length === 0) {
      recommendations.push('Security posture is good. Continue monitoring.');
    }
    
    return {
      summary: this.getMetrics(),
      recentIncidents,
      recommendations
    };
  }
  
  // Persist incidents to localStorage
  private persistIncidents(): void {
    try {
      const data = {
        incidents: this.incidents.slice(-1000), // Keep last 1000 incidents
        metrics: this.metrics,
        lastUpdated: new Date().toISOString()
      };
      localStorage.setItem('fusionify_security_data', JSON.stringify(data));
    } catch (error) {
      if (import.meta.env.DEV) {
        console.warn('Failed to persist security data:', error);
      }
    }
  }
  
  // Load incidents from localStorage
  private loadPersistedIncidents(): void {
    try {
      const data = localStorage.getItem('fusionify_security_data');
      if (data) {
        const parsed = JSON.parse(data);
        this.incidents = parsed.incidents || [];
        this.metrics = parsed.metrics || this.metrics;
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.warn('Failed to load persisted security data:', error);
      }
    }
  }
  
  // Start periodic reporting
  private startPeriodicReporting(): void {
    // Load persisted data
    this.loadPersistedIncidents();
    
    // Send daily security report
    setInterval(() => {
      this.sendDailySecurityReport();
    }, 24 * 60 * 60 * 1000); // 24 hours
    
    // Send hourly summary if there are incidents
    setInterval(() => {
      const recentIncidents = this.getRecentIncidents(1);
      if (recentIncidents.length > 0) {
        this.sendHourlySummary(recentIncidents);
      }
    }, 60 * 60 * 1000); // 1 hour
  }
  
  // Send daily security report
  private sendDailySecurityReport(): void {
    const report = this.generateSecurityReport(24);
    
    const incident = createSecurityIncident({
      type: 'DAILY_SECURITY_REPORT',
      severity: 'LOW',
      details: `Daily security report: ${report.summary.totalThreats} total threats, ${report.summary.blockedThreats} blocked, ${report.summary.criticalThreats} critical`,
      blocked: false,
      attackVector: 'Monitoring System'
    });
    
    sendSecurityNotification(incident);
  }
  
  // Send hourly summary
  private sendHourlySummary(incidents: SecurityIncident[]): void {
    const criticalCount = incidents.filter(i => i.severity === 'CRITICAL').length;
    const highCount = incidents.filter(i => i.severity === 'HIGH').length;
    
    if (criticalCount > 0 || highCount > 3) {
      const incident = createSecurityIncident({
        type: 'HOURLY_SECURITY_SUMMARY',
        severity: criticalCount > 0 ? 'HIGH' : 'MEDIUM',
        details: `Hourly summary: ${incidents.length} incidents (${criticalCount} critical, ${highCount} high)`,
        blocked: false,
        attackVector: 'Monitoring System'
      });
      
      sendSecurityNotification(incident);
    }
  }
  
  // Clear old incidents (keep last 30 days)
  public clearOldIncidents(): void {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    this.incidents = this.incidents.filter(
      incident => new Date(incident.timestamp) > thirtyDaysAgo
    );
    this.persistIncidents();
  }
}

// Global security monitor instance
export const securityMonitor = SecurityMonitor.getInstance();

// Helper function to record security incident
export const recordSecurityIncident = (params: {
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  details: string;
  ip?: string;
  userAgent?: string;
  url?: string;
  blocked?: boolean;
  attackVector?: string;
}): void => {
  const incident = createSecurityIncident(params);
  securityMonitor.recordIncident(incident);
};

// Helper function to get security dashboard data
export const getSecurityDashboardData = () => {
  return {
    metrics: securityMonitor.getMetrics(),
    recentIncidents: securityMonitor.getRecentIncidents(24),
    report: securityMonitor.generateSecurityReport(24)
  };
};