import express from 'express';
import session from 'express-session';
import bodyParser from 'body-parser';
import connectPg from 'connect-pg-simple';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDatabase, pool } from './db.js';
import { registerUser, loginUser, getUserById } from './auth.js';
import { csrfProtection, verifyCsrfToken } from './csrf.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Session configuration
// NOTE: SESSION_SECRET should be set via environment variable in production
if (!process.env.SESSION_SECRET && process.env.NODE_ENV === 'production') {
  console.error('WARNING: SESSION_SECRET environment variable not set in production!');
}

const PgSession = connectPg(session);
app.use(session({
  store: new PgSession({
    pool: pool,
    createTableIfMissing: false,
  }),
  secret: process.env.SESSION_SECRET || 'grindr-session-secret-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 1 week
    sameSite: 'lax', // Defense-in-depth CSRF protection
  },
}));

// CSRF protection middleware
app.use(csrfProtection);

// Auth middleware
function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

// CSRF token endpoint
app.get('/api/csrf-token', (req, res) => {
  res.json({ csrfToken: req.csrfToken() });
});

// API Routes - Protected with CSRF verification
app.post('/api/register', verifyCsrfToken, async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    
    const user = await registerUser(email, password, firstName, lastName);
    req.session.userId = user.id;
    res.json({ success: true, user });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/login', verifyCsrfToken, async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    
    const user = await loginUser(email, password);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    
    req.session.userId = user.id;
    res.json({ success: true, user });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

app.post('/api/logout', verifyCsrfToken, (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Logout failed' });
    }
    res.json({ success: true });
  });
});

app.get('/api/user', requireAuth, async (req, res) => {
  try {
    const user = await getUserById(req.session.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

app.get('/api/check-auth', (req, res) => {
  if (req.session.userId) {
    res.json({ authenticated: true });
  } else {
    res.json({ authenticated: false });
  }
});

// Serve static files from www.grindr.com directory
app.use(express.static(path.join(__dirname, '../www.grindr.com')));

// For any other route, serve index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../www.grindr.com/index.html'));
});

// Initialize database and start server
async function start() {
  try {
    await initDatabase();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on http://0.0.0.0:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
