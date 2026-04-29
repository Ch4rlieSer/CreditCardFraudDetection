// Authentication related JavaScript functions
// Password visibility toggle functionality
function initPasswordToggles() {
  const toggleBtns = document.querySelectorAll('.toggle-password');
  toggleBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      const wrapper = this.closest('.password-wrapper');
      const field = wrapper.querySelector('input');
      if (field.type === 'password') {
        field.type = 'text';
        this.textContent = '👁️‍🗨️';
      } else {
        field.type = 'password';
        this.textContent = '👁️';
      }
    });
  });
}

// Aggressive clear register form to prevent autofill
function clearRegisterForm() {
  const form = document.querySelector('.register-form');
  if (form) {
    const inputs = form.querySelectorAll('input');
    inputs.forEach(input => {
      input.value = '';
      // Reset element to trigger DOM update
      input.setAttribute('value', '');
      // Dispatch change event to ensure no listeners see the old value
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }
}

// Keep clearing autofill that happens after load
function preventAutofill() {
  const form = document.querySelector('.register-form');
  if (form) {
    const inputs = form.querySelectorAll('input');
    inputs.forEach(input => {
      input.addEventListener('change', function(e) {
        // If this is a registration page and field got autofilled, clear it
        if (this.value && !this.hasUserInput) {
          // Mark that user hasn't typed yet
          this.hasUserInput = false;
          // Clear autofilled value
          setTimeout(() => {
            this.value = '';
            this.dispatchEvent(new Event('input', { bubbles: true }));
          }, 0);
        }
      });
      
      input.addEventListener('input', function(e) {
        // User is actively typing
        this.hasUserInput = true;
      });
    });
  }
}

// Save login info to localStorage
function saveLoginInfo(username) {
  localStorage.setItem('savedUsername', username);
}

// Load login info from localStorage
function loadLoginInfo() {
  // Only execute on the login page to avoid fighting the register anti-autofill logic
  const isLoginForm = document.querySelector('.login-form');
  if (!isLoginForm) return;

  const username = localStorage.getItem('savedUsername');

  if (username) {
    document.getElementById('username').value = username;
  }
}

// Modal functionality for AI information
function openModal() {
  document.getElementById('aiModal').style.display = 'block';
}

function closeModal() {
  document.getElementById('aiModal').style.display = 'none';
}

// Initialize modal on page load (for login page)
function initModal() {
  // Close modal when clicking outside
  window.onclick = function(event) {
    const modal = document.getElementById('aiModal');
    if (event.target === modal) {
      closeModal();
    }
  };
}

// Initialize page based on context
document.addEventListener('DOMContentLoaded', function() {
  // Clear register form if on register page
  if (document.querySelector('.register-form')) {
    // Clear immediately
    clearRegisterForm();
    // Prevent autofill
    preventAutofill();
    // Clear again after a short delay (browser autofill happens shortly after load)
    setTimeout(clearRegisterForm, 100);
    setTimeout(clearRegisterForm, 500);
  }
});

// Form validation for authentication forms
function validateAuthForm(formType) {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const email = document.getElementById('email') ? document.getElementById('email').value.trim() : '';
  const fullName = document.getElementById('full_name') ? document.getElementById('full_name').value.trim() : '';
  const confirmPassword = document.getElementById('confirm_password') ? document.getElementById('confirm_password').value : '';

  // Username validation
  if (!username) {
    showAuthError('Username is required');
    return false;
  }

  if (username.length < 3) {
    showAuthError('Username must be at least 3 characters long');
    return false;
  }

  const usernameRegex = /^[a-z0-9]+$/;
  if (!usernameRegex.test(username)) {
    showAuthError('Username can only contain lowercase letters and numbers');
    return false;
  }

  // Email validation for registration
  if (formType === 'register') {
    if (!fullName) {
      showAuthError('Full Name is required');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      showAuthError('Email is required');
      return false;
    }

    if (!emailRegex.test(email)) {
      showAuthError('Please enter a valid email address');
      return false;
    }
  }

  // Password validation
  if (!password) {
    showAuthError('Password is required');
    return false;
  }

  if (password.length < 6) {
    showAuthError('Password must be at least 6 characters long');
    return false;
  }

  // Confirm password validation for registration
  if (formType === 'register') {
    if (!confirmPassword) {
      showAuthError('Please confirm your password');
      return false;
    }

    if (password !== confirmPassword) {
      showAuthError('Passwords do not match');
      return false;
    }
  }

  return true;
}

// Show authentication error messages
function showAuthError(message) {
  // Remove existing error messages
  const existingErrors = document.querySelectorAll('.error-message');
  existingErrors.forEach(error => error.remove());

  // Create and show new error message
  const errorDiv = document.createElement('div');
  errorDiv.className = 'error-message';
  errorDiv.textContent = message;

  // Insert after the form
  const form = document.querySelector('.login-form') || document.querySelector('.register-form');
  if (form) {
    form.parentNode.insertBefore(errorDiv, form.nextSibling);
  }
}

// Initialize authentication forms
function initAuthForms() {
  // Load saved login info
  loadLoginInfo();

  // Add form validation to login form
  const loginForm = document.querySelector('.login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
      const username = document.getElementById('username').value.trim();
      const password = document.getElementById('password').value;

      // Always save login info
      saveLoginInfo(username);

      if (!validateAuthForm('login')) {
        e.preventDefault();
      }
    });
  }

  // Add form validation to register form
  const registerForm = document.querySelector('.register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', function(e) {
      if (!validateAuthForm('register')) {
        e.preventDefault();
      }
    });
  }
}

// Initialize all authentication functionality
document.addEventListener('DOMContentLoaded', function() {
  initPasswordToggles();
  initModal();
  initAuthForms();
});