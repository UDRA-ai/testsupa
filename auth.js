/**
 * Authentication Module for Community Z
 * Handles user authentication, registration, and session management
 */

class AuthManager {
  constructor() {
    this.currentUser = null;
    this.authListeners = new Set();
    this.isInitialized = false;
    this.authStateSubscription = null;
    
    // Bind methods to preserve context
    this.handleAuthStateChange = this.handleAuthStateChange.bind(this);
    this.refreshUserProfile = this.refreshUserProfile.bind(this);
  }

  /**
   * Initialize the authentication manager
   */
  async initialize() {
    if (this.isInitialized) {
      return;
    }

    try {
      // Set up auth state change listener
      this.authStateSubscription = window.SupabaseClient.onAuthStateChange(this.handleAuthStateChange);
      
      // Get current session
      const session = await window.SupabaseClient.getCurrentSession();
      if (session?.user) {
        await this.refreshUserProfile(session.user);
      }

      this.isInitialized = true;
      console.log('AuthManager initialized successfully');
    } catch (error) {
      console.error('Failed to initialize AuthManager:', error);
      throw error;
    }
  }

  /**
   * Handle authentication state changes
   * @param {string} event - Auth event type
   * @param {Object} session - User session
   */
  async handleAuthStateChange(event, session) {
    console.log('Auth state change:', event);

    switch (event) {
      case 'SIGNED_IN':
        await this.refreshUserProfile(session.user);
        this.notifyListeners('signedIn', this.currentUser);
        break;
      
      case 'SIGNED_OUT':
        this.currentUser = null;
        this.notifyListeners('signedOut', null);
        break;
      
      case 'TOKEN_REFRESHED':
        await this.refreshUserProfile(session.user);
        this.notifyListeners('tokenRefreshed', this.currentUser);
        break;
      
      case 'USER_UPDATED':
        await this.refreshUserProfile(session.user);
        this.notifyListeners('userUpdated', this.currentUser);
        break;
      
      default:
        console.log('Unhandled auth event:', event);
    }
  }

  /**
   * Refresh user profile data
   * @param {Object} user - User object from Supabase
   */
  async refreshUserProfile(user) {
    if (!user) {
      this.currentUser = null;
      return;
    }

    try {
      const client = window.SupabaseClient.getClient();
      
      // Get user profile from profiles table
      const { data: profile, error } = await client
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        console.error('Error fetching user profile:', error);
      }

      // Combine auth user data with profile data
      this.currentUser = {
        id: user.id,
        email: user.email,
        phone: user.phone,
        emailConfirmed: user.email_confirmed_at !== null,
        phoneConfirmed: user.phone_confirmed_at !== null,
        lastSignIn: user.last_sign_in_at,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
        // Profile data
        username: profile?.username || null,
        fullName: profile?.full_name || null,
        avatarUrl: profile?.avatar_url || null,
        bio: profile?.bio || null,
        status: profile?.status || 'offline',
        isOnline: profile?.is_online || false,
        lastSeen: profile?.last_seen || null,
        preferences: profile?.preferences || {},
        // Computed properties
        displayName: profile?.full_name || profile?.username || user.email?.split('@')[0] || 'User',
        initials: this.getInitials(profile?.full_name || profile?.username || user.email)
      };

      console.log('User profile refreshed:', this.currentUser.displayName);
    } catch (error) {
      console.error('Failed to refresh user profile:', error);
      
      // Fallback to basic user data
      this.currentUser = {
        id: user.id,
        email: user.email,
        phone: user.phone,
        emailConfirmed: user.email_confirmed_at !== null,
        phoneConfirmed: user.phone_confirmed_at !== null,
        lastSignIn: user.last_sign_in_at,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
        displayName: user.email?.split('@')[0] || 'User',
        initials: this.getInitials(user.email)
      };
    }
  }

  /**
   * Get initials from a name or email
   * @param {string} name - Name or email
   * @returns {string} Initials
   */
  getInitials(name) {
    if (!name) return 'U';
    
    const parts = name.split(/[\s@.]+/).filter(part => part.length > 0);
    if (parts.length === 0) return 'U';
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }

  /**
   * Sign up a new user
   * @param {Object} credentials - User credentials
   * @returns {Promise<Object>} Result object
   */
  async signUp({ email, password, username, fullName, phone }) {
    try {
      const client = window.SupabaseClient.getClient();
      
      // Validate input
      if (!email || !password) {
        throw new Error('Email and password are required');
      }

      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters long');
      }

      // Check if username is available (if provided)
      if (username) {
        const { data: existingUser } = await client
          .from('profiles')
          .select('username')
          .eq('username', username.toLowerCase())
          .single();

        if (existingUser) {
          throw new Error('Username is already taken');
        }
      }

      // Sign up with Supabase Auth
      const { data, error } = await client.auth.signUp({
        email: email.toLowerCase().trim(),
        password,
        phone: phone?.trim() || undefined,
        options: {
          data: {
            username: username?.toLowerCase().trim() || null,
            full_name: fullName?.trim() || null
          }
        }
      });

      if (error) {
        throw error;
      }

      // If user is created and confirmed, create profile
      if (data.user && data.user.email_confirmed_at) {
        await this.createUserProfile(data.user, { username, fullName });
      }

      return {
        success: true,
        user: data.user,
        session: data.session,
        needsConfirmation: !data.session
      };
    } catch (error) {
      console.error('Sign up error:', error);
      return {
        success: false,
        error: window.SupabaseClient.handleError(error)
      };
    }
  }

  /**
   * Sign in an existing user
   * @param {Object} credentials - User credentials
   * @returns {Promise<Object>} Result object
   */
  async signIn({ email, password }) {
    try {
      const client = window.SupabaseClient.getClient();
      
      // Validate input
      if (!email || !password) {
        throw new Error('Email and password are required');
      }

      // Sign in with Supabase Auth
      const { data, error } = await client.auth.signInWithPassword({
        email: email.toLowerCase().trim(),
        password
      });

      if (error) {
        throw error;
      }

      // Update user's online status
      if (data.user) {
        await this.updateUserStatus('online', true);
      }

      return {
        success: true,
        user: data.user,
        session: data.session
      };
    } catch (error) {
      console.error('Sign in error:', error);
      return {
        success: false,
        error: window.SupabaseClient.handleError(error)
      };
    }
  }

  /**
   * Sign out the current user
   * @returns {Promise<Object>} Result object
   */
  async signOut() {
    try {
      const client = window.SupabaseClient.getClient();
      
      // Update user's online status before signing out
      if (this.currentUser) {
        await this.updateUserStatus('offline', false);
      }

      // Sign out with Supabase Auth
      const { error } = await client.auth.signOut();

      if (error) {
        throw error;
      }

      return {
        success: true
      };
    } catch (error) {
      console.error('Sign out error:', error);
      return {
        success: false,
        error: window.SupabaseClient.handleError(error)
      };
    }
  }

  /**
   * Send password reset email
   * @param {string} email - User email
   * @returns {Promise<Object>} Result object
   */
  async resetPassword(email) {
    try {
      const client = window.SupabaseClient.getClient();
      
      if (!email) {
        throw new Error('Email is required');
      }

      const { error } = await client.auth.resetPasswordForEmail(
        email.toLowerCase().trim(),
        {
          redirectTo: `${window.location.origin}/reset-password`
        }
      );

      if (error) {
        throw error;
      }

      return {
        success: true
      };
    } catch (error) {
      console.error('Password reset error:', error);
      return {
        success: false,
        error: window.SupabaseClient.handleError(error)
      };
    }
  }

  /**
   * Update user password
   * @param {string} newPassword - New password
   * @returns {Promise<Object>} Result object
   */
  async updatePassword(newPassword) {
    try {
      const client = window.SupabaseClient.getClient();
      
      if (!newPassword || newPassword.length < 6) {
        throw new Error('Password must be at least 6 characters long');
      }

      const { error } = await client.auth.updateUser({
        password: newPassword
      });

      if (error) {
        throw error;
      }

      return {
        success: true
      };
    } catch (error) {
      console.error('Password update error:', error);
      return {
        success: false,
        error: window.SupabaseClient.handleError(error)
      };
    }
  }

  /**
   * Update user profile
   * @param {Object} updates - Profile updates
   * @returns {Promise<Object>} Result object
   */
  async updateProfile(updates) {
    try {
      if (!this.currentUser) {
        throw new Error('User not authenticated');
      }

      const client = window.SupabaseClient.getClient();
      
      // Prepare profile updates
      const profileUpdates = {};
      
      if (updates.username !== undefined) {
        // Check if username is available
        if (updates.username && updates.username !== this.currentUser.username) {
          const { data: existingUser } = await client
            .from('profiles')
            .select('username')
            .eq('username', updates.username.toLowerCase())
            .neq('id', this.currentUser.id)
            .single();

          if (existingUser) {
            throw new Error('Username is already taken');
          }
        }
        profileUpdates.username = updates.username?.toLowerCase().trim() || null;
      }

      if (updates.fullName !== undefined) {
        profileUpdates.full_name = updates.fullName?.trim() || null;
      }

      if (updates.bio !== undefined) {
        profileUpdates.bio = updates.bio?.trim() || null;
      }

      if (updates.avatarUrl !== undefined) {
        profileUpdates.avatar_url = updates.avatarUrl || null;
      }

      if (updates.preferences !== undefined) {
        profileUpdates.preferences = updates.preferences || {};
      }

      // Update profile in database
      if (Object.keys(profileUpdates).length > 0) {
        profileUpdates.updated_at = new Date().toISOString();

        const { error } = await client
          .from('profiles')
          .upsert({
            id: this.currentUser.id,
            ...profileUpdates
          });

        if (error) {
          throw error;
        }
      }

      // Update auth metadata if needed
      const authUpdates = {};
      if (updates.email !== undefined && updates.email !== this.currentUser.email) {
        authUpdates.email = updates.email.toLowerCase().trim();
      }

      if (updates.phone !== undefined && updates.phone !== this.currentUser.phone) {
        authUpdates.phone = updates.phone?.trim() || null;
      }

      if (Object.keys(authUpdates).length > 0) {
        const { error } = await client.auth.updateUser(authUpdates);
        if (error) {
          throw error;
        }
      }

      // Refresh user profile
      const user = await window.SupabaseClient.getCurrentUser();
      if (user) {
        await this.refreshUserProfile(user);
      }

      return {
        success: true,
        user: this.currentUser
      };
    } catch (error) {
      console.error('Profile update error:', error);
      return {
        success: false,
        error: window.SupabaseClient.handleError(error)
      };
    }
  }

  /**
   * Create user profile after successful signup
   * @param {Object} user - User object from Supabase
   * @param {Object} profileData - Additional profile data
   */
  async createUserProfile(user, profileData = {}) {
    try {
      const client = window.SupabaseClient.getClient();
      
      const profile = {
        id: user.id,
        username: profileData.username?.toLowerCase().trim() || null,
        full_name: profileData.fullName?.trim() || null,
        avatar_url: null,
        bio: null,
        status: 'offline',
        is_online: false,
        last_seen: new Date().toISOString(),
        preferences: {
          theme: 'auto',
          notifications: true,
          sounds: true,
          language: 'en'
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { error } = await client
        .from('profiles')
        .insert(profile);

      if (error) {
        console.error('Error creating user profile:', error);
      } else {
        console.log('User profile created successfully');
      }
    } catch (error) {
      console.error('Failed to create user profile:', error);
    }
  }

  /**
   * Update user online status
   * @param {string} status - User status (online, away, busy, offline)
   * @param {boolean} isOnline - Whether user is online
   */
  async updateUserStatus(status = 'online', isOnline = true) {
    try {
      if (!this.currentUser) {
        return;
      }

      const client = window.SupabaseClient.getClient();
      
      const updates = {
        status,
        is_online: isOnline,
        last_seen: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { error } = await client
        .from('profiles')
        .update(updates)
        .eq('id', this.currentUser.id);

      if (error) {
        console.error('Error updating user status:', error);
      }
    } catch (error) {
      console.error('Failed to update user status:', error);
    }
  }

  /**
   * Add authentication state listener
   * @param {Function} listener - Listener function
   */
  addAuthListener(listener) {
    this.authListeners.add(listener);
  }

  /**
   * Remove authentication state listener
   * @param {Function} listener - Listener function
   */
  removeAuthListener(listener) {
    this.authListeners.delete(listener);
  }

  /**
   * Notify all authentication listeners
   * @param {string} event - Event type
   * @param {Object} data - Event data
   */
  notifyListeners(event, data) {
    this.authListeners.forEach(listener => {
      try {
        listener(event, data);
      } catch (error) {
        console.error('Error in auth listener:', error);
      }
    });
  }

  /**
   * Get current user
   * @returns {Object|null} Current user or null
   */
  getCurrentUser() {
    return this.currentUser;
  }

  /**
   * Check if user is authenticated
   * @returns {boolean} True if authenticated
   */
  isAuthenticated() {
    return this.currentUser !== null;
  }

  /**
   * Check if user has completed profile setup
   * @returns {boolean} True if profile is complete
   */
  hasCompleteProfile() {
    return this.currentUser && 
           this.currentUser.username && 
           this.currentUser.fullName;
  }

  /**
   * Cleanup resources
   */
  destroy() {
    if (this.authStateSubscription) {
      this.authStateSubscription();
      this.authStateSubscription = null;
    }
    
    this.authListeners.clear();
    this.currentUser = null;
    this.isInitialized = false;
  }
}

// Create global auth manager instance
window.AuthManager = new AuthManager();

// Handle page unload to update user status
window.addEventListener('beforeunload', () => {
  if (window.AuthManager.isAuthenticated()) {
    // Use sendBeacon for reliable status update on page unload
    const client = window.SupabaseClient.getClient();
    const user = window.AuthManager.getCurrentUser();
    
    if (user && navigator.sendBeacon) {
      const data = JSON.stringify({
        status: 'offline',
        is_online: false,
        last_seen: new Date().toISOString()
      });
      
      // Note: This would need a server endpoint to handle the beacon
      // For now, we'll just update the status normally
      window.AuthManager.updateUserStatus('offline', false);
    }
  }
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
  if (window.AuthManager.isAuthenticated()) {
    if (document.hidden) {
      window.AuthManager.updateUserStatus('away', true);
    } else {
      window.AuthManager.updateUserStatus('online', true);
    }
  }
});

// Handle online/offline events
window.addEventListener('online', () => {
  if (window.AuthManager.isAuthenticated()) {
    window.AuthManager.updateUserStatus('online', true);
  }
});

window.addEventListener('offline', () => {
  if (window.AuthManager.isAuthenticated()) {
    window.AuthManager.updateUserStatus('offline', false);
  }
});

console.log('Auth module loaded');

