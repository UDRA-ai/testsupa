/**
 * Supabase Client Configuration for Community Z
 * Handles initialization and configuration of Supabase client
 */

// Supabase configuration
const SUPABASE_CONFIG = {
  url: 'YOUR_SUPABASE_URL', // Replace with your Supabase project URL
  anonKey: 'YOUR_SUPABASE_ANON_KEY', // Replace with your Supabase anon key
  options: {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      storage: window.localStorage,
      storageKey: 'community-z-auth',
      flowType: 'pkce'
    },
    realtime: {
      params: {
        eventsPerSecond: 10
      }
    },
    global: {
      headers: {
        'X-Client-Info': 'community-z@1.0.0'
      }
    }
  }
};

// Initialize Supabase client
let supabaseClient = null;

/**
 * Initialize Supabase client
 * @returns {Object} Supabase client instance
 */
function initializeSupabase() {
  if (supabaseClient) {
    return supabaseClient;
  }

  try {
    // Check if Supabase is available
    if (typeof supabase === 'undefined') {
      throw new Error('Supabase library not loaded. Please include the Supabase CDN script.');
    }

    // Create Supabase client
    supabaseClient = supabase.createClient(
      SUPABASE_CONFIG.url,
      SUPABASE_CONFIG.anonKey,
      SUPABASE_CONFIG.options
    );

    console.log('Supabase client initialized successfully');
    return supabaseClient;
  } catch (error) {
    console.error('Failed to initialize Supabase client:', error);
    throw error;
  }
}

/**
 * Get Supabase client instance
 * @returns {Object} Supabase client instance
 */
function getSupabaseClient() {
  if (!supabaseClient) {
    return initializeSupabase();
  }
  return supabaseClient;
}

/**
 * Check if Supabase is properly configured
 * @returns {boolean} True if configured, false otherwise
 */
function isSupabaseConfigured() {
  return (
    SUPABASE_CONFIG.url !== 'YOUR_SUPABASE_URL' &&
    SUPABASE_CONFIG.anonKey !== 'YOUR_SUPABASE_ANON_KEY' &&
    SUPABASE_CONFIG.url.startsWith('https://') &&
    SUPABASE_CONFIG.anonKey.length > 50
  );
}

/**
 * Get current user session
 * @returns {Promise<Object|null>} User session or null
 */
async function getCurrentSession() {
  try {
    const client = getSupabaseClient();
    const { data: { session }, error } = await client.auth.getSession();
    
    if (error) {
      console.error('Error getting session:', error);
      return null;
    }
    
    return session;
  } catch (error) {
    console.error('Failed to get current session:', error);
    return null;
  }
}

/**
 * Get current user
 * @returns {Promise<Object|null>} User object or null
 */
async function getCurrentUser() {
  try {
    const client = getSupabaseClient();
    const { data: { user }, error } = await client.auth.getUser();
    
    if (error) {
      console.error('Error getting user:', error);
      return null;
    }
    
    return user;
  } catch (error) {
    console.error('Failed to get current user:', error);
    return null;
  }
}

/**
 * Check if user is authenticated
 * @returns {Promise<boolean>} True if authenticated, false otherwise
 */
async function isAuthenticated() {
  try {
    const session = await getCurrentSession();
    return session !== null && session.user !== null;
  } catch (error) {
    console.error('Failed to check authentication status:', error);
    return false;
  }
}

/**
 * Set up authentication state change listener
 * @param {Function} callback - Callback function to handle auth state changes
 * @returns {Function} Unsubscribe function
 */
function onAuthStateChange(callback) {
  try {
    const client = getSupabaseClient();
    const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
      console.log('Auth state changed:', event, session?.user?.email);
      callback(event, session);
    });

    return () => {
      subscription.unsubscribe();
    };
  } catch (error) {
    console.error('Failed to set up auth state listener:', error);
    return () => {};
  }
}

/**
 * Handle Supabase errors
 * @param {Object} error - Supabase error object
 * @returns {string} User-friendly error message
 */
function handleSupabaseError(error) {
  if (!error) return 'An unknown error occurred';

  // Map common Supabase errors to user-friendly messages
  const errorMessages = {
    'Invalid login credentials': 'Invalid email or password. Please try again.',
    'Email not confirmed': 'Please check your email and click the confirmation link.',
    'User already registered': 'An account with this email already exists.',
    'Password should be at least 6 characters': 'Password must be at least 6 characters long.',
    'Unable to validate email address: invalid format': 'Please enter a valid email address.',
    'signup_disabled': 'New user registration is currently disabled.',
    'email_address_invalid': 'Please enter a valid email address.',
    'password_too_short': 'Password must be at least 6 characters long.',
    'weak_password': 'Password is too weak. Please choose a stronger password.',
    'email_address_not_authorized': 'This email address is not authorized to sign up.',
    'too_many_requests': 'Too many requests. Please wait a moment and try again.',
    'network_error': 'Network error. Please check your internet connection.',
    'service_unavailable': 'Service is temporarily unavailable. Please try again later.'
  };

  // Check for specific error messages
  const errorMessage = error.message || error.error_description || error.error || '';
  
  for (const [key, message] of Object.entries(errorMessages)) {
    if (errorMessage.toLowerCase().includes(key.toLowerCase())) {
      return message;
    }
  }

  // Return original message if no mapping found
  return errorMessage || 'An unexpected error occurred. Please try again.';
}

/**
 * Test Supabase connection
 * @returns {Promise<boolean>} True if connection successful, false otherwise
 */
async function testConnection() {
  try {
    if (!isSupabaseConfigured()) {
      console.warn('Supabase is not properly configured');
      return false;
    }

    const client = getSupabaseClient();
    
    // Try to get the current session (this will test the connection)
    const { data, error } = await client.auth.getSession();
    
    if (error && error.message !== 'Invalid JWT') {
      console.error('Supabase connection test failed:', error);
      return false;
    }

    console.log('Supabase connection test successful');
    return true;
  } catch (error) {
    console.error('Supabase connection test failed:', error);
    return false;
  }
}

/**
 * Get Supabase client version info
 * @returns {Object} Version information
 */
function getClientInfo() {
  return {
    configured: isSupabaseConfigured(),
    url: SUPABASE_CONFIG.url,
    hasClient: !!supabaseClient,
    timestamp: new Date().toISOString()
  };
}

/**
 * Initialize Supabase with error handling
 * @returns {Promise<Object|null>} Supabase client or null if failed
 */
async function initializeSupabaseWithErrorHandling() {
  try {
    if (!isSupabaseConfigured()) {
      console.warn('Supabase configuration is incomplete. Please update SUPABASE_CONFIG with your project details.');
      return null;
    }

    const client = initializeSupabase();
    
    // Test the connection
    const connectionOk = await testConnection();
    if (!connectionOk) {
      console.error('Supabase connection test failed');
      return null;
    }

    return client;
  } catch (error) {
    console.error('Failed to initialize Supabase:', error);
    return null;
  }
}

/**
 * Retry function for handling temporary failures
 * @param {Function} fn - Function to retry
 * @param {number} maxRetries - Maximum number of retries
 * @param {number} delay - Delay between retries in milliseconds
 * @returns {Promise<any>} Result of the function
 */
async function retryOperation(fn, maxRetries = 3, delay = 1000) {
  let lastError;
  
  for (let i = 0; i <= maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      
      if (i === maxRetries) {
        break;
      }
      
      console.warn(`Operation failed (attempt ${i + 1}/${maxRetries + 1}):`, error.message);
      await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
    }
  }
  
  throw lastError;
}

/**
 * Create a rate-limited function
 * @param {Function} fn - Function to rate limit
 * @param {number} limit - Maximum calls per window
 * @param {number} window - Time window in milliseconds
 * @returns {Function} Rate-limited function
 */
function rateLimit(fn, limit = 10, window = 60000) {
  const calls = [];
  
  return async function(...args) {
    const now = Date.now();
    
    // Remove old calls outside the window
    while (calls.length > 0 && calls[0] <= now - window) {
      calls.shift();
    }
    
    // Check if we've exceeded the limit
    if (calls.length >= limit) {
      const oldestCall = calls[0];
      const waitTime = window - (now - oldestCall);
      throw new Error(`Rate limit exceeded. Please wait ${Math.ceil(waitTime / 1000)} seconds.`);
    }
    
    calls.push(now);
    return await fn.apply(this, args);
  };
}

// Export functions for use in other modules
window.SupabaseClient = {
  initialize: initializeSupabaseWithErrorHandling,
  getClient: getSupabaseClient,
  getCurrentSession,
  getCurrentUser,
  isAuthenticated,
  onAuthStateChange,
  handleError: handleSupabaseError,
  testConnection,
  getClientInfo,
  retryOperation,
  rateLimit,
  isConfigured: isSupabaseConfigured
};

// Auto-initialize when the script loads
document.addEventListener('DOMContentLoaded', async () => {
  console.log('Initializing Supabase client...');
  await initializeSupabaseWithErrorHandling();
});

// Handle page visibility changes to refresh auth state
document.addEventListener('visibilitychange', async () => {
  if (!document.hidden && supabaseClient) {
    try {
      // Refresh the session when the page becomes visible
      await supabaseClient.auth.getSession();
    } catch (error) {
      console.warn('Failed to refresh session on visibility change:', error);
    }
  }
});

// Handle online/offline events
window.addEventListener('online', async () => {
  console.log('Connection restored, testing Supabase connection...');
  if (supabaseClient) {
    await testConnection();
  }
});

window.addEventListener('offline', () => {
  console.log('Connection lost');
});

// Global error handler for unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  if (event.reason && event.reason.message && event.reason.message.includes('supabase')) {
    console.error('Unhandled Supabase error:', event.reason);
    event.preventDefault(); // Prevent the error from being logged to console
  }
});

console.log('Supabase client module loaded');

