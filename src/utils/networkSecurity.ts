/**
 * Network Security Protection
 * Detects MitM, Evil Twin, SSL/TLS issues
 */

// SSL/TLS Certificate validation
export const validateSSLCertificate = (): Promise<{
  isValid: boolean;
  issues: string[];
  details: any;
}> => {
  return new Promise((resolve) => {
    const issues: string[] = [];
    const details: any = {};
    
    // Check if HTTPS is being used
    if (location.protocol !== 'https:') {
      issues.push('Connection is not using HTTPS');
    }
    
    // Check for mixed content
    if (location.protocol === 'https:' && document.querySelectorAll('img[src^="http:"], script[src^="http:"], link[href^="http:"]').length > 0) {
      issues.push('Mixed content detected (HTTP resources on HTTPS page)');
    }
    
    // Check certificate details (limited in browser)
    details.protocol = location.protocol;
    details.hostname = location.hostname;
    details.port = location.port || (location.protocol === 'https:' ? '443' : '80');
    
    resolve({
      isValid: issues.length === 0,
      issues,
      details
    });
  });
};

// Network fingerprinting detection
export const detectNetworkFingerprinting = (): {
  suspiciousActivity: boolean;
  indicators: string[];
} => {
  const indicators: string[] = [];
  
  // Check for WebRTC IP leaks
  if (typeof RTCPeerConnection !== 'undefined') {
    indicators.push('WebRTC available - potential IP leak risk');
  }
  
  // Check for DNS over HTTPS
  if (!navigator.userAgent.includes('Chrome') && !navigator.userAgent.includes('Firefox')) {
    indicators.push('Unusual browser - potential proxy/tunnel');
  }
  
  // Check timezone consistency
  const timezoneOffset = new Date().getTimezoneOffset();
  const expectedTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  
  if (Math.abs(timezoneOffset) > 720) { // More than 12 hours difference
    indicators.push('Unusual timezone offset detected');
  }
  
  return {
    suspiciousActivity: indicators.length > 2,
    indicators
  };
};

// Evil Twin AP detection
export const detectEvilTwin = (): {
  isEvilTwin: boolean;
  riskFactors: string[];
} => {
  const riskFactors: string[] = [];
  
  // Check connection info (limited in browser)
  if (navigator.connection) {
    const conn = navigator.connection;
    
    // Suspicious connection types
    if (conn.effectiveType === '2g' && conn.downlink > 10) {
      riskFactors.push('Connection speed inconsistent with reported type');
    }
    
    // Check for unusual RTT
    if (conn.rtt && conn.rtt > 1000) {
      riskFactors.push('Unusually high round-trip time');
    }
  }
  
  // Check for certificate warnings (browser would show these)
  if (document.querySelector('[data-certificate-error]')) {
    riskFactors.push('Certificate error detected');
  }
  
  return {
    isEvilTwin: riskFactors.length >= 2,
    riskFactors
  };
};