/**
 * SECURITY NOTIFICATION SYSTEM
 * Real-time email alerts for security incidents and attacks
 */

export interface SecurityIncident {
  id: string;
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  timestamp: string;
  details: string;
  ip?: string;
  userAgent?: string;
  url?: string;
  blocked: boolean;
  attackVector?: string;
  threatLevel?: number;
  location?: string;
}

export interface SecurityAlert {
  incident: SecurityIncident;
  alertLevel: 'INFO' | 'WARNING' | 'DANGER' | 'CRITICAL';
  requiresImmedateAction: boolean;
  recommendedActions: string[];
}

// Security incident classification
export const classifySecurityIncident = (incident: SecurityIncident): SecurityAlert => {
  let alertLevel: 'INFO' | 'WARNING' | 'DANGER' | 'CRITICAL' = 'INFO';
  let requiresImmedateAction = false;
  const recommendedActions: string[] = [];
  
  // Classify based on severity and type
  switch (incident.severity) {
    case 'CRITICAL':
      alertLevel = 'CRITICAL';
      requiresImmedateAction = true;
      recommendedActions.push('Immediate investigation required');
      recommendedActions.push('Consider blocking IP address');
      recommendedActions.push('Review system logs');
      recommendedActions.push('Notify security team');
      break;
      
    case 'HIGH':
      alertLevel = 'DANGER';
      requiresImmedateAction = true;
      recommendedActions.push('Investigate within 1 hour');
      recommendedActions.push('Monitor for additional attempts');
      recommendedActions.push('Review security policies');
      break;
      
    case 'MEDIUM':
      alertLevel = 'WARNING';
      recommendedActions.push('Monitor for patterns');
      recommendedActions.push('Review within 24 hours');
      break;
      
    case 'LOW':
      alertLevel = 'INFO';
      recommendedActions.push('Log for analysis');
      break;
  }
  
  // Additional classification based on attack type
  const criticalAttacks = [
    'RCE_ATTEMPT',
    'COMMAND_INJECTION',
    'SQL_INJECTION',
    'REMOTE_FILE_INCLUSION',
    'BEEF_FRAMEWORK',
    'MALWARE_RANSOMWARE_ATTEMPT',
    'ZERO_DAY_EXPLOIT'
  ];
  
  if (criticalAttacks.includes(incident.type)) {
    alertLevel = 'CRITICAL';
    requiresImmedateAction = true;
    recommendedActions.unshift('IMMEDIATE ACTION REQUIRED');
  }
  
  return {
    incident,
    alertLevel,
    requiresImmedateAction,
    recommendedActions
  };
};

// Generate security email content
export const generateSecurityEmailContent = (alert: SecurityAlert): {
  subject: string;
  html: string;
  text: string;
} => {
  const { incident, alertLevel, requiresImmedateAction, recommendedActions } = alert;
  
  const alertEmoji = {
    'INFO': '🔵',
    'WARNING': '🟡',
    'DANGER': '🟠',
    'CRITICAL': '🔴'
  };
  
  const subject = `${alertEmoji[alertLevel]} SECURITY ALERT [${alertLevel}] - ${incident.type} - Fusionify.biz.id`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Security Alert - Fusionify</title>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 20px; background: #f5f5f5; }
        .container { max-width: 800px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #dc2626, #991b1b); color: white; padding: 30px; text-align: center; }
        .header.critical { background: linear-gradient(135deg, #dc2626, #7f1d1d); }
        .header.danger { background: linear-gradient(135deg, #ea580c, #c2410c); }
        .header.warning { background: linear-gradient(135deg, #d97706, #a16207); }
        .header.info { background: linear-gradient(135deg, #2563eb, #1d4ed8); }
        .alert-badge { display: inline-block; padding: 8px 16px; background: rgba(255,255,255,0.2); border-radius: 20px; font-size: 14px; margin-bottom: 10px; }
        .incident-details { padding: 30px; }
        .detail-row { display: flex; margin-bottom: 15px; border-bottom: 1px solid #e5e7eb; padding-bottom: 15px; }
        .detail-label { font-weight: bold; color: #374151; min-width: 150px; }
        .detail-value { flex: 1; color: #6b7280; word-break: break-all; }
        .severity-critical { color: #dc2626; font-weight: bold; }
        .severity-high { color: #ea580c; font-weight: bold; }
        .severity-medium { color: #d97706; font-weight: bold; }
        .severity-low { color: #059669; font-weight: bold; }
        .actions { background: #f9fafb; padding: 25px; border-top: 3px solid #e5e7eb; }
        .action-item { background: white; padding: 12px 16px; margin: 8px 0; border-left: 4px solid #3b82f6; border-radius: 4px; }
        .urgent { border-left-color: #dc2626; background: #fef2f2; }
        .footer { text-align: center; padding: 20px; background: #f3f4f6; color: #6b7280; font-size: 14px; }
        .timestamp { font-family: 'Courier New', monospace; background: #f3f4f6; padding: 4px 8px; border-radius: 4px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header ${alertLevel.toLowerCase()}">
          <div class="alert-badge">${alertEmoji[alertLevel]} SECURITY ALERT</div>
          <h1>${incident.type.replace(/_/g, ' ')}</h1>
          <p>Website: fusionify.biz.id</p>
          ${requiresImmedateAction ? '<p style="font-size: 18px; margin-top: 15px;">⚠️ IMMEDIATE ACTION REQUIRED</p>' : ''}
        </div>
        
        <div class="incident-details">
          <h2>🔍 Incident Details</h2>
          
          <div class="detail-row">
            <div class="detail-label">Incident ID:</div>
            <div class="detail-value"><span class="timestamp">${incident.id}</span></div>
          </div>
          
          <div class="detail-row">
            <div class="detail-label">Timestamp:</div>
            <div class="detail-value"><span class="timestamp">${new Date(incident.timestamp).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })}</span></div>
          </div>
          
          <div class="detail-row">
            <div class="detail-label">Severity:</div>
            <div class="detail-value"><span class="severity-${incident.severity.toLowerCase()}">${incident.severity}</span></div>
          </div>
          
          <div class="detail-row">
            <div class="detail-label">Attack Type:</div>
            <div class="detail-value">${incident.type.replace(/_/g, ' ')}</div>
          </div>
          
          <div class="detail-row">
            <div class="detail-label">Status:</div>
            <div class="detail-value">${incident.blocked ? '🛡️ BLOCKED' : '⚠️ DETECTED'}</div>
          </div>
          
          ${incident.ip ? `
          <div class="detail-row">
            <div class="detail-label">Source IP:</div>
            <div class="detail-value">${incident.ip}</div>
          </div>
          ` : ''}
          
          ${incident.url ? `
          <div class="detail-row">
            <div class="detail-label">Target URL:</div>
            <div class="detail-value">${incident.url}</div>
          </div>
          ` : ''}
          
          ${incident.userAgent ? `
          <div class="detail-row">
            <div class="detail-label">User Agent:</div>
            <div class="detail-value">${incident.userAgent.substring(0, 200)}${incident.userAgent.length > 200 ? '...' : ''}</div>
          </div>
          ` : ''}
          
          <div class="detail-row">
            <div class="detail-label">Details:</div>
            <div class="detail-value">${incident.details}</div>
          </div>
        </div>
        
        <div class="actions">
          <h3>📋 Recommended Actions</h3>
          ${recommendedActions.map(action => 
            `<div class="action-item ${requiresImmedateAction ? 'urgent' : ''}">${action}</div>`
          ).join('')}
        </div>
        
        <div class="footer">
          <p><strong>Fusionify Security Operations Center</strong></p>
          <p>This alert was generated automatically by the Fusionify security monitoring system.</p>
          <p>For immediate assistance, contact: security@fusionify.biz.id</p>
          <p>Generated at: ${new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })}</p>
        </div>
      </div>
    </body>
    </html>
  `;
  
  const text = `
SECURITY ALERT [${alertLevel}] - ${incident.type}
Website: fusionify.biz.id
${requiresImmedateAction ? 'IMMEDIATE ACTION REQUIRED' : ''}

INCIDENT DETAILS:
- ID: ${incident.id}
- Timestamp: ${new Date(incident.timestamp).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })}
- Severity: ${incident.severity}
- Attack Type: ${incident.type.replace(/_/g, ' ')}
- Status: ${incident.blocked ? 'BLOCKED' : 'DETECTED'}
${incident.ip ? `- Source IP: ${incident.ip}` : ''}
${incident.url ? `- Target URL: ${incident.url}` : ''}
${incident.userAgent ? `- User Agent: ${incident.userAgent.substring(0, 200)}` : ''}
- Details: ${incident.details}

RECOMMENDED ACTIONS:
${recommendedActions.map(action => `- ${action}`).join('\n')}

---
Fusionify Security Operations Center
Generated: ${new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })}
Contact: security@fusionify.biz.id
  `.trim();
  
  return { subject, html, text };
};

// Send security notification
export const sendSecurityNotification = async (incident: SecurityIncident): Promise<boolean> => {
  try {
    const alert = classifySecurityIncident(incident);
    const emailContent = generateSecurityEmailContent(alert);
    
    // Send to backend API
    const response = await fetch('/api/security-alert', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        incident,
        alert,
        emailContent
      })
    });
    
    if (!response.ok) {
      throw new Error(`Failed to send security notification: ${response.statusText}`);
    }
    
    if (import.meta.env.DEV) {
      console.log(`🚨 Security notification sent for incident: ${incident.id}`);
    }
    return true;
    
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('Failed to send security notification:', error);
    }
    return false;
  }
};

// Create security incident
export const createSecurityIncident = (params: {
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  details: string;
  ip?: string;
  userAgent?: string;
  url?: string;
  blocked?: boolean;
  attackVector?: string;
}): SecurityIncident => {
  return {
    id: `SEC_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
    timestamp: new Date().toISOString(),
    blocked: true,
    ...params
  };
};

// Batch security notifications for multiple incidents
export const sendBatchSecurityNotifications = async (incidents: SecurityIncident[]): Promise<void> => {
  const criticalIncidents = incidents.filter(i => i.severity === 'CRITICAL');
  const highIncidents = incidents.filter(i => i.severity === 'HIGH');
  
  // Send critical incidents immediately
  for (const incident of criticalIncidents) {
    await sendSecurityNotification(incident);
  }
  
  // Send high severity incidents
  for (const incident of highIncidents) {
    await sendSecurityNotification(incident);
  }
  
  // Batch send medium and low severity incidents
  const otherIncidents = incidents.filter(i => i.severity === 'MEDIUM' || i.severity === 'LOW');
  if (otherIncidents.length > 0) {
    // Create summary incident for batch notification
    const summaryIncident = createSecurityIncident({
      type: 'SECURITY_SUMMARY',
      severity: 'MEDIUM',
      details: `${otherIncidents.length} security incidents detected: ${otherIncidents.map(i => i.type).join(', ')}`,
      blocked: true
    });
    
    await sendSecurityNotification(summaryIncident);
  }
};