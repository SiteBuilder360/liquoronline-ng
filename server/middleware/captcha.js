// CAPTCHA verification middleware
const verifyCaptcha = (req, res, next) => {
  try {
    const { captcha } = req.body;
    
    console.log('CAPTCHA Verification Debug:');
    console.log('- Captcha provided:', captcha ? 'Yes' : 'No');
    console.log('- Session exists:', req.session ? 'Yes' : 'No');
    console.log('- Session captcha:', req.session?.captcha || 'None');
    console.log('- Session ID:', req.sessionID || 'None');
    
    // Check if CAPTCHA is provided
    if (!captcha) {
      console.log('- Error: No CAPTCHA provided');
      return res.status(400).json({
        success: false,
        message: 'CAPTCHA verification is required'
      });
    }
    
    // Check if session exists
    if (!req.session) {
      console.log('- Error: No session found');
      return res.status(400).json({
        success: false,
        message: 'CAPTCHA session expired. Please refresh the page and try again.'
      });
    }
    
    // Check if CAPTCHA text exists in session
    if (!req.session.captcha) {
      console.log('- Error: No CAPTCHA in session');
      return res.status(400).json({
        success: false,
        message: 'CAPTCHA session expired. Please refresh the CAPTCHA and try again.'
      });
    }
    
    // Verify CAPTCHA (case-insensitive)
    const providedCaptcha = captcha.toLowerCase().trim();
    const sessionCaptcha = req.session.captcha.toLowerCase().trim();
    
    console.log('- Provided CAPTCHA (normalized):', providedCaptcha);
    console.log('- Session CAPTCHA (normalized):', sessionCaptcha);
    console.log('- Match:', providedCaptcha === sessionCaptcha);
    
    if (providedCaptcha !== sessionCaptcha) {
      console.log('- Error: CAPTCHA mismatch');
      // Clear the CAPTCHA from session after failed attempt
      delete req.session.captcha;
      return res.status(400).json({
        success: false,
        message: 'CAPTCHA verification failed. Please refresh and try again.'
      });
    }
    
    // CAPTCHA is valid, clear it from session and proceed
    console.log('- Success: CAPTCHA verified');
    delete req.session.captcha;
    next();
    
  } catch (error) {
    console.error('CAPTCHA verification error:', error);
    return res.status(500).json({
      success: false,
      message: 'CAPTCHA verification error. Please try again.'
    });
  }
};

module.exports = {
  verifyCaptcha
}; 