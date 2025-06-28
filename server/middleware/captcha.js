// Cloudflare Turnstile verification middleware
const verifyTurnstile = async (req, res, next) => {
  try {
    const { 'cf-turnstile-response': turnstileResponse } = req.body;
    
    console.log('Turnstile Verification Debug:');
    console.log('- Turnstile response provided:', turnstileResponse ? 'Yes' : 'No');
    console.log('- Request IP:', req.ip || req.connection.remoteAddress);
    
    // Check if Turnstile response is provided
    if (!turnstileResponse) {
      console.log('- Error: No Turnstile response provided');
      return res.status(400).json({
        success: false,
        message: 'Security verification is required'
      });
    }
    
    // Get secret key from environment variable
    const secretKey = process.env.TURNSTILE_SECRET_KEY || '1x0000000000000000000000000000000AA';
    
    if (!secretKey) {
      console.log('- Error: Turnstile secret key not configured');
      return res.status(500).json({
        success: false,
        message: 'Server configuration error'
      });
    }
    
    // Prepare verification data
    const verificationData = new URLSearchParams({
      secret: secretKey,
      response: turnstileResponse,
      remoteip: req.ip || req.connection.remoteAddress || ''
    });
    
    console.log('- Making Turnstile verification request...');
    
    // Verify with Cloudflare Turnstile API
    const verificationResponse = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: verificationData
    });
    
    if (!verificationResponse.ok) {
      console.log('- Error: Failed to reach Turnstile verification API');
      return res.status(500).json({
        success: false,
        message: 'Verification service unavailable. Please try again.'
      });
    }
    
    const verificationResult = await verificationResponse.json();
    
    console.log('- Turnstile verification result:', verificationResult);
    
    if (!verificationResult.success) {
      console.log('- Error: Turnstile verification failed');
      console.log('- Error codes:', verificationResult['error-codes']);
      
      let errorMessage = 'Security verification failed. Please try again.';
      
      // Handle specific error codes
      if (verificationResult['error-codes']) {
        const errorCodes = verificationResult['error-codes'];
        if (errorCodes.includes('timeout-or-duplicate')) {
          errorMessage = 'Verification expired. Please refresh and try again.';
        } else if (errorCodes.includes('invalid-input-response')) {
          errorMessage = 'Invalid verification. Please refresh and try again.';
        }
      }
      
      return res.status(400).json({
        success: false,
        message: errorMessage
      });
    }
    
    // Verification successful
    console.log('- Success: Turnstile verification passed');
    console.log('- Challenge timestamp:', verificationResult.challenge_ts);
    console.log('- Hostname:', verificationResult.hostname);
    
    // Add verification details to request for potential use in routes
    req.turnstileVerification = verificationResult;
    
    next();
    
  } catch (error) {
    console.error('Turnstile verification error:', error);
    return res.status(500).json({
      success: false,
      message: 'Security verification error. Please try again.'
    });
  }
};

// Backward compatibility alias
const verifyCaptcha = verifyTurnstile;

module.exports = {
  verifyTurnstile,
  verifyCaptcha // Keep for backward compatibility
}; 