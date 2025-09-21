/**
 * Authentication Page Manager for Community Z
 * Handles login, signup, and password reset functionality
 */

class AuthPageManager {
  constructor() {
    this.currentMode = 'signin';
    this.isLoading = false;
    this.elements = {};
    this.validators = {};
    this.isInitialized = false;

    // Bind methods
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleModeSwitch = this.handleModeSwitch.bind(this);
    this.handleInputChange = this.handleInputChange.bind(this);
    this.togglePasswordVisibility = this.togglePasswordVisibility.bind(this);
  }

  /**
   * Initialize the authentication page
   */
  initialize() {
    if (this.isInitialized) {
      return;
    }

    try {
      this.cacheElements();
      this.setupEventListeners();
      this.setupValidators();
      this.setMode(this.currentMode);

      this.isInitialized = true;
      console.log('AuthPageManager initialized successfully');
    } catch (error) {
      console.error('Failed to initialize AuthPageManager:', error);
    }
  }

  /**
   * Cache DOM elements
   */
  cacheElements() {
    this.elements = {
      // Forms
      signinForm: document.getElementById('signin-form'),
      signupForm: document.getElementById('signup-form'),
      resetForm: document.getElementById('reset-form'),

      // Form containers
      authForms: document.querySelector('.auth-forms'),

      // Input fields
      signinEmail: document.getElementById('signin-email'),
      signinPassword: document.getElementById('signin-password'),
      signinRemember: document.getElementById('signin-remember'),

      signupEmail: document.getElementById('signup-email'),
      signupPassword: document.getElementById('signup-password'),
      signupConfirmPassword: document.getElementById('signup-confirm-password'),
      signupUsername: document.getElementById('signup-username'),
      signupFullName: document.getElementById('signup-full-name'),
      signupTerms: document.getElementById('signup-terms'),

      resetEmail: document.getElementById('reset-email'),

      // Buttons
      signinSubmit: document.getElementById('signin-submit'),
      signupSubmit: document.getElementById('signup-submit'),
      resetSubmit: document.getElementById('reset-submit'),

      // Mode switch links
      showSignup: document.getElementById('show-signup'),
      showSignin: document.getElementById('show-signin'),
      showReset: document.getElementById('show-reset'),
      backToSignin: document.getElementById('back-to-signin'),

      // Password toggles
      passwordToggles: document.querySelectorAll('.password-toggle'),

      // Error containers
      errorContainers: document.querySelectorAll('.auth-error'),

      // Loading elements
      loadingSpinners: document.querySelectorAll('.btn-spinner')
    };
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Form submissions
    if (this.elements.signinForm) {
      this.elements.signinForm.addEventListener('submit', this.handleFormSubmit);
    }
    if (this.elements.signupForm) {
      this.elements.signupForm.addEventListener('submit', this.handleFormSubmit);
    }
    if (this.elements.resetForm) {
      this.elements.resetForm.addEventListener('submit', this.handleFormSubmit);
    }

    // Mode switching
    if (this.elements.showSignup) {
      this.elements.showSignup.addEventListener('click', (e) => {
        e.preventDefault();
        this.setMode('signup');
      });
    }
    if (this.elements.showSignin) {
      this.elements.showSignin.addEventListener('click', (e) => {
        e.preventDefault();
        this.setMode('signin');
      });
    }
    if (this.elements.showReset) {
      this.elements.showReset.addEventListener('click', (e) => {
        e.preventDefault();
        this.setMode('reset');
      });
    }
    if (this.elements.backToSignin) {
      this.elements.backToSignin.addEventListener('click', (e) => {
        e.preventDefault();
        this.setMode('signin');
      });
    }

    // Password visibility toggles
    this.elements.passwordToggles.forEach(toggle => {
      toggle.addEventListener('click', this.togglePasswordVisibility);
    });

    // Input validation
    const inputs = document.querySelectorAll('.auth-form input');
    inputs.forEach(input => {
      input.addEventListener('input', this.handleInputChange);
      input.addEventListener('blur', this.handleInputChange);
    });

    // Enter key handling for better UX
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.matches('.auth-form input')) {
        const form = e.target.closest('form');
        if (form) {
          const submitButton = form.querySelector('button[type="submit"]');
          if (submitButton && !submitButton.disabled) {
            submitButton.click();
          }
        }
      }
    });
  }

  /**
   * Setup form validators
   */
  setupValidators() {
    this.validators = {
      email: (value) => {
        if (!value) return 'Email is required';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) return 'Please enter a valid email address';
        return null;
      },

      password: (value) => {
        if (!value) return 'Password is required';
        if (value.length < 6) return 'Password must be at least 6 characters long';
        return null;
      },

      confirmPassword: (value, password) => {
        if (!value) return 'Please confirm your password';
        if (value !== password) return 'Passwords do not match';
        return null;
      },

      username: (value) => {
        if (!value) return null; // Username is optional
        if (value.length < 3) return 'Username must be at least 3 characters long';
        if (value.length > 20) return 'Username must be less than 20 characters';
        if (!/^[a-zA-Z0-9_]+$/.test(value)) return 'Username can only contain letters, numbers, and underscores';
        return null;
      },

      fullName: (value) => {
        if (!value) return null; // Full name is optional
        if (value.length > 50) return 'Full name must be less than 50 characters';
        return null;
      }
    };
  }

  /**
   * Set authentication mode
   * @param {string} mode - Authentication mode (signin, signup, reset)
   */
  setMode(mode) {
    this.currentMode = mode;
    this.clearErrors();

    // Hide all forms
    const forms = document.querySelectorAll('.auth-form');
    forms.forEach(form => {
      form.classList.remove('active');
    });

    // Show current form
    const currentForm = document.getElementById(`${mode}-form`);
    if (currentForm) {
      currentForm.classList.add('active');
      
      // Add slide animation
      if (mode === 'signup') {
        currentForm.classList.add('slide-in-right');
      } else {
        currentForm.classList.add('slide-in-left');
      }

      // Focus first input
      setTimeout(() => {
        const firstInput = currentForm.querySelector('input');
        if (firstInput) {
          firstInput.focus();
        }
      }, 100);
    }

    // Update URL without triggering navigation
    const newPath = mode === 'signin' ? '/auth' : `/auth/${mode}`;
    if (window.location.pathname !== newPath) {
      window.history.replaceState(null, '', newPath);
    }

    console.log('Auth mode set to:', mode);
  }

  /**
   * Handle form submission
   * @param {Event} event - Submit event
   */
  async handleFormSubmit(event) {
    event.preventDefault();

    if (this.isLoading) {
      return;
    }

    const form = event.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    // Validate form
    const validation = this.validateForm(this.currentMode, data);
    if (!validation.isValid) {
      this.showErrors(validation.errors);
      return;
    }

    this.setLoading(true);
    this.clearErrors();

    try {
      let result;

      switch (this.currentMode) {
        case 'signin':
          result = await this.handleSignIn(data);
          break;
        case 'signup':
          result = await this.handleSignUp(data);
          break;
        case 'reset':
          result = await this.handlePasswordReset(data);
          break;
        default:
          throw new Error('Invalid authentication mode');
      }

      if (result.success) {
        await this.handleAuthSuccess(result, this.currentMode);
      } else {
        this.showError(result.error);
      }
    } catch (error) {
      console.error('Auth form submission failed:', error);
      this.showError('An unexpected error occurred. Please try again.');
    } finally {
      this.setLoading(false);
    }
  }

  /**
   * Handle sign in
   * @param {Object} data - Form data
   * @returns {Promise<Object>} Sign in result
   */
  async handleSignIn(data) {
    const result = await window.AuthManager.signIn({
      email: data.email,
      password: data.password
    });

    return result;
  }

  /**
   * Handle sign up
   * @param {Object} data - Form data
   * @returns {Promise<Object>} Sign up result
   */
  async handleSignUp(data) {
    const result = await window.AuthManager.signUp({
      email: data.email,
      password: data.password,
      username: data.username || null,
      fullName: data.fullName || null
    });

    return result;
  }

  /**
   * Handle password reset
   * @param {Object} data - Form data
   * @returns {Promise<Object>} Password reset result
   */
  async handlePasswordReset(data) {
    const result = await window.AuthManager.resetPassword(data.email);
    return result;
  }

  /**
   * Handle authentication success
   * @param {Object} result - Auth result
   * @param {string} mode - Auth mode
   */
  async handleAuthSuccess(result, mode) {
    switch (mode) {
      case 'signin':
        // Redirect to friends page
        await window.Router.navigate('/friends');
        break;

      case 'signup':
        if (result.needsConfirmation) {
          this.showSuccess('Please check your email and click the confirmation link to complete your registration.');
        } else {
          // Redirect to friends page
          await window.Router.navigate('/friends');
        }
        break;

      case 'reset':
        this.showSuccess('Password reset email sent. Please check your inbox and follow the instructions.');
        setTimeout(() => {
          this.setMode('signin');
        }, 3000);
        break;
    }
  }

  /**
   * Validate form data
   * @param {string} mode - Auth mode
   * @param {Object} data - Form data
   * @returns {Object} Validation result
   */
  validateForm(mode, data) {
    const errors = {};

    switch (mode) {
      case 'signin':
        const emailError = this.validators.email(data.email);
        if (emailError) errors.email = emailError;

        const passwordError = this.validators.password(data.password);
        if (passwordError) errors.password = passwordError;
        break;

      case 'signup':
        const signupEmailError = this.validators.email(data.email);
        if (signupEmailError) errors.email = signupEmailError;

        const signupPasswordError = this.validators.password(data.password);
        if (signupPasswordError) errors.password = signupPasswordError;

        const confirmPasswordError = this.validators.confirmPassword(data.confirmPassword, data.password);
        if (confirmPasswordError) errors.confirmPassword = confirmPasswordError;

        const usernameError = this.validators.username(data.username);
        if (usernameError) errors.username = usernameError;

        const fullNameError = this.validators.fullName(data.fullName);
        if (fullNameError) errors.fullName = fullNameError;

        if (!data.terms) {
          errors.terms = 'You must agree to the terms and conditions';
        }
        break;

      case 'reset':
        const resetEmailError = this.validators.email(data.email);
        if (resetEmailError) errors.email = resetEmailError;
        break;
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  /**
   * Handle input change for real-time validation
   * @param {Event} event - Input event
   */
  handleInputChange(event) {
    const input = event.target;
    const fieldName = input.name;
    const value = input.value;

    // Clear previous error
    this.clearFieldError(fieldName);

    // Validate field
    let error = null;
    switch (fieldName) {
      case 'email':
        error = this.validators.email(value);
        break;
      case 'password':
        error = this.validators.password(value);
        break;
      case 'confirmPassword':
        const passwordField = document.querySelector('input[name="password"]');
        error = this.validators.confirmPassword(value, passwordField?.value);
        break;
      case 'username':
        error = this.validators.username(value);
        break;
      case 'fullName':
        error = this.validators.fullName(value);
        break;
    }

    // Show error if validation fails
    if (error && event.type === 'blur') {
      this.showFieldError(fieldName, error);
    }

    // Update field state
    if (error) {
      input.classList.add('is-invalid');
      input.classList.remove('is-valid');
    } else if (value) {
      input.classList.remove('is-invalid');
      input.classList.add('is-valid');
    } else {
      input.classList.remove('is-invalid', 'is-valid');
    }
  }

  /**
   * Toggle password visibility
   * @param {Event} event - Click event
   */
  togglePasswordVisibility(event) {
    event.preventDefault();
    
    const button = event.currentTarget;
    const input = button.parentElement.querySelector('input');
    const icon = button.querySelector('.material-icons');

    if (input.type === 'password') {
      input.type = 'text';
      icon.textContent = 'visibility_off';
    } else {
      input.type = 'password';
      icon.textContent = 'visibility';
    }
  }

  /**
   * Set loading state
   * @param {boolean} loading - Loading state
   */
  setLoading(loading) {
    this.isLoading = loading;

    // Update submit buttons
    const submitButtons = document.querySelectorAll('.auth-form button[type="submit"]');
    submitButtons.forEach(button => {
      const spinner = button.querySelector('.btn-spinner');
      const text = button.querySelector('.btn-text');

      if (loading) {
        button.disabled = true;
        button.classList.add('loading');
        if (spinner) spinner.style.display = 'block';
        if (text) text.style.opacity = '0';
      } else {
        button.disabled = false;
        button.classList.remove('loading');
        if (spinner) spinner.style.display = 'none';
        if (text) text.style.opacity = '1';
      }
    });

    // Disable form inputs
    const inputs = document.querySelectorAll('.auth-form input');
    inputs.forEach(input => {
      input.disabled = loading;
    });
  }

  /**
   * Show error message
   * @param {string} message - Error message
   */
  showError(message) {
    const errorContainer = document.querySelector('.auth-error');
    if (errorContainer) {
      errorContainer.innerHTML = `
        <div class="auth-error-icon">
          <span class="material-icons">error</span>
        </div>
        <div class="auth-error-content">
          <div class="auth-error-title">Error</div>
          <div class="auth-error-message">${message}</div>
        </div>
      `;
      errorContainer.style.display = 'flex';
    }
  }

  /**
   * Show multiple errors
   * @param {Object} errors - Field errors
   */
  showErrors(errors) {
    Object.keys(errors).forEach(field => {
      this.showFieldError(field, errors[field]);
    });
  }

  /**
   * Show field-specific error
   * @param {string} fieldName - Field name
   * @param {string} message - Error message
   */
  showFieldError(fieldName, message) {
    const input = document.querySelector(`input[name="${fieldName}"]`);
    if (!input) return;

    const container = input.closest('.form-group');
    if (!container) return;

    // Remove existing error
    const existingError = container.querySelector('.form-error');
    if (existingError) {
      existingError.remove();
    }

    // Add new error
    const errorElement = document.createElement('div');
    errorElement.className = 'form-error';
    errorElement.innerHTML = `
      <span class="material-icons">error</span>
      ${message}
    `;

    container.appendChild(errorElement);
    input.classList.add('is-invalid');
  }

  /**
   * Clear field error
   * @param {string} fieldName - Field name
   */
  clearFieldError(fieldName) {
    const input = document.querySelector(`input[name="${fieldName}"]`);
    if (!input) return;

    const container = input.closest('.form-group');
    if (!container) return;

    const errorElement = container.querySelector('.form-error');
    if (errorElement) {
      errorElement.remove();
    }

    input.classList.remove('is-invalid');
  }

  /**
   * Clear all errors
   */
  clearErrors() {
    // Clear general error
    const errorContainer = document.querySelector('.auth-error');
    if (errorContainer) {
      errorContainer.style.display = 'none';
    }

    // Clear field errors
    const fieldErrors = document.querySelectorAll('.form-error');
    fieldErrors.forEach(error => error.remove());

    // Clear input states
    const inputs = document.querySelectorAll('.auth-form input');
    inputs.forEach(input => {
      input.classList.remove('is-invalid', 'is-valid');
    });
  }

  /**
   * Show success message
   * @param {string} message - Success message
   */
  showSuccess(message) {
    const successContainer = document.createElement('div');
    successContainer.className = 'auth-success';
    successContainer.innerHTML = `
      <div class="auth-success-icon">
        <span class="material-icons">check_circle</span>
      </div>
      <h3>Success!</h3>
      <p>${message}</p>
    `;

    const authForms = document.querySelector('.auth-forms');
    if (authForms) {
      authForms.innerHTML = '';
      authForms.appendChild(successContainer);
    }
  }

  /**
   * Get current mode
   * @returns {string} Current auth mode
   */
  getCurrentMode() {
    return this.currentMode;
  }

  /**
   * Cleanup resources
   */
  destroy() {
    // Remove event listeners
    if (this.elements.signinForm) {
      this.elements.signinForm.removeEventListener('submit', this.handleFormSubmit);
    }
    if (this.elements.signupForm) {
      this.elements.signupForm.removeEventListener('submit', this.handleFormSubmit);
    }
    if (this.elements.resetForm) {
      this.elements.resetForm.removeEventListener('submit', this.handleFormSubmit);
    }

    this.elements.passwordToggles.forEach(toggle => {
      toggle.removeEventListener('click', this.togglePasswordVisibility);
    });

    // Clear state
    this.elements = {};
    this.validators = {};
    this.currentMode = 'signin';
    this.isLoading = false;
    this.isInitialized = false;
  }
}

// Create global auth page manager instance
window.AuthPageManager = new AuthPageManager();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('auth-page')) {
    window.AuthPageManager.initialize();
  }
});

console.log('Auth page manager loaded');

