import crypto from 'crypto';

// Generate a random CSRF token
export function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

// Middleware to set CSRF token cookie and make it available
export function csrfProtection(req, res, next) {
  // If no CSRF token exists in session, create one
  if (!req.session.csrfToken) {
    req.session.csrfToken = generateToken();
  }
  
  // Make token available to the request
  req.csrfToken = () => req.session.csrfToken;
  
  next();
}

// Middleware to verify CSRF token on state-changing requests
export function verifyCsrfToken(req, res, next) {
  // Skip verification for GET, HEAD, OPTIONS
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }
  
  // Get token from request header or body
  const token = req.headers['x-csrf-token'] || req.body._csrf;
  
  // Verify token matches session
  if (!token || token !== req.session.csrfToken) {
    return res.status(403).json({ error: 'Invalid CSRF token' });
  }
  
  next();
}
