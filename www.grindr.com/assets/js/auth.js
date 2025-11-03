// Authentication functionality

// Global CSRF token storage
let csrfToken = null;

// Fetch CSRF token
async function getCsrfToken() {
  if (csrfToken) return csrfToken;
  
  try {
    const response = await fetch('/api/csrf-token');
    const data = await response.json();
    csrfToken = data.csrfToken;
    return csrfToken;
  } catch (error) {
    console.error('Failed to get CSRF token:', error);
    return null;
  }
}

// Check if user is authenticated
async function checkAuth() {
  try {
    const response = await fetch('/api/check-auth');
    const data = await response.json();
    return data.authenticated;
  } catch (error) {
    console.error('Auth check failed:', error);
    return false;
  }
}

// Get current user
async function getCurrentUser() {
  try {
    const response = await fetch('/api/user');
    if (!response.ok) {
      return null;
    }
    return await response.json();
  } catch (error) {
    console.error('Failed to get user:', error);
    return null;
  }
}

// Login function
async function login(email, password) {
  try {
    const token = await getCsrfToken();
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': token,
      },
      body: JSON.stringify({ email, password }),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Login failed');
    }
    
    return data;
  } catch (error) {
    throw error;
  }
}

// Register function
async function register(email, password, firstName, lastName) {
  try {
    const token = await getCsrfToken();
    const response = await fetch('/api/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': token,
      },
      body: JSON.stringify({ email, password, firstName, lastName }),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Registration failed');
    }
    
    return data;
  } catch (error) {
    throw error;
  }
}

// Logout function
async function logout() {
  try {
    const token = await getCsrfToken();
    const response = await fetch('/api/logout', {
      method: 'POST',
      headers: {
        'X-CSRF-Token': token,
      },
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Logout failed');
    }
    
    return data;
  } catch (error) {
    throw error;
  }
}

// Show login modal
function showLoginModal() {
  document.getElementById('auth-modal').style.display = 'flex';
  document.getElementById('auth-form-title').textContent = 'Log In';
  document.getElementById('auth-submit-btn').textContent = 'Log In';
  document.getElementById('auth-toggle-text').innerHTML = 'Don\'t have an account? <a href="#" onclick="showRegisterModal(); return false;">Sign Up</a>';
  document.getElementById('name-fields').style.display = 'none';
  document.getElementById('auth-form').dataset.mode = 'login';
}

// Show register modal
function showRegisterModal() {
  document.getElementById('auth-modal').style.display = 'flex';
  document.getElementById('auth-form-title').textContent = 'Sign Up';
  document.getElementById('auth-submit-btn').textContent = 'Sign Up';
  document.getElementById('auth-toggle-text').innerHTML = 'Already have an account? <a href="#" onclick="showLoginModal(); return false;">Log In</a>';
  document.getElementById('name-fields').style.display = 'block';
  document.getElementById('auth-form').dataset.mode = 'register';
}

// Close modal
function closeAuthModal() {
  document.getElementById('auth-modal').style.display = 'none';
  document.getElementById('auth-form').reset();
  document.getElementById('auth-error').textContent = '';
}

// Handle form submission
async function handleAuthSubmit(event) {
  event.preventDefault();
  
  const form = event.target;
  const mode = form.dataset.mode;
  const email = document.getElementById('auth-email').value;
  const password = document.getElementById('auth-password').value;
  const errorEl = document.getElementById('auth-error');
  const submitBtn = document.getElementById('auth-submit-btn');
  
  errorEl.textContent = '';
  submitBtn.disabled = true;
  submitBtn.textContent = mode === 'login' ? 'Logging in...' : 'Signing up...';
  
  try {
    if (mode === 'login') {
      await login(email, password);
    } else {
      const firstName = document.getElementById('auth-firstname').value;
      const lastName = document.getElementById('auth-lastname').value;
      await register(email, password, firstName, lastName);
    }
    
    // Success - reload page to show authenticated state
    window.location.reload();
  } catch (error) {
    errorEl.textContent = error.message;
    submitBtn.disabled = false;
    submitBtn.textContent = mode === 'login' ? 'Log In' : 'Sign Up';
  }
}

// Handle logout
async function handleLogout() {
  try {
    await logout();
    window.location.reload();
  } catch (error) {
    console.error('Logout failed:', error);
    alert('Logout failed. Please try again.');
  }
}

// Update UI based on auth state
async function updateAuthUI() {
  const isAuthenticated = await checkAuth();
  
  if (isAuthenticated) {
    const user = await getCurrentUser();
    // Show logged-in state
    document.querySelectorAll('.auth-login-btn').forEach(btn => {
      btn.style.display = 'none';
    });
    
    // Show user info if available
    if (user) {
      const userInfoHtml = `
        <div class="user-info" style="color: white; padding: 10px;">
          Welcome, ${user.first_name || user.email}! 
          <a href="#" onclick="handleLogout(); return false;" style="color: #ffcc00; margin-left: 10px;">Logout</a>
        </div>
      `;
      const topBanner = document.getElementById('cta_banner');
      if (topBanner) {
        topBanner.innerHTML = userInfoHtml;
      }
    }
  }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
  updateAuthUI();
});
