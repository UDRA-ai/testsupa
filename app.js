/**
 * Community Z - Main Application Entry Point
 * 
 * This file initializes the Community Z application, sets up global configuration,
 * manages application lifecycle, and coordinates between different modules.
 * 
 * @author Manus AI
 * @version 1.0.0
 */

import { SupabaseClient } from './supabase-client.js';
import { AuthManager } from './auth.js';
import { RealtimeManager } from './realtime.js';
import { StorageManager } from './storage.js';
import { Router } from './router.js';
import { OfflineManager } from './offline-manager.js';

/**
 * Application Configuration
 */
const APP_CONFIG = {
    name: 'Community Z',
    version: '1.0.0',
    debug: false,
    
    // Feature flags
    features: {
        enableOfflineMode: true,
        enablePushNotifications: true,
        enableVideoCall: true,
        enableAudioCall: true,
        enableFileSharing: true,
        enableGroupChat: true,
        enableThemeCustomization: true
    },
    
    // Performance settings
    performance: {
        messageLoadLimit: 50,
        imageCompressionQuality: 0.8,
        maxFileSize: 50 * 1024 * 1024, // 50MB
        cacheTimeout: 24 * 60 * 60 * 1000, // 24 hours
        realtimeReconnectDelay: 5000
    },
    
    // UI settings
    ui: {
        defaultTheme: 'auto',
        animationDuration: 300,
        enableAnimations: true,
        enableSoundEffects: true,
        compactMode: false
    }
};

/**
 * Main Application Class
 * 
 * Manages the overall application lifecycle, coordinates between modules,
 * and handles global application state.
 */
class CommunityZApp {
    constructor() {
        this.config = APP_CONFIG;
        this.isInitialized = false;
        this.modules = {};
        this.eventListeners = [];
        
        // Bind methods
        this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
        this.handleOnlineStatusChange = this.handleOnlineStatusChange.bind(this);
        this.handleBeforeUnload = this.handleBeforeUnload.bind(this);
        this.handleError = this.handleError.bind(this);
    }
    
    /**
     * Initialize the application
     */
    async init() {
        try {
            console.log(`Initializing ${this.config.name} v${this.config.version}`);
            
            // Show loading screen
            this.showLoadingScreen();
            
            // Initialize core modules
            await this.initializeModules();
            
            // Set up global event listeners
            this.setupGlobalEventListeners();
            
            // Initialize router and start application
            await this.startApplication();
            
            // Hide loading screen
            this.hideLoadingScreen();
            
            this.isInitialized = true;
            console.log('Application initialized successfully');
            
            // Emit initialization complete event
            this.emit('app:initialized');
            
        } catch (error) {
            console.error('Application initialization failed:', error);
            this.handleInitializationError(error);
        }
    }
    
    /**
     * Initialize core application modules
     */
    async initializeModules() {
        try {
            // Initialize Supabase client
            this.modules.supabase = new SupabaseClient();
            await this.modules.supabase.init();
            
            // Initialize authentication manager
            this.modules.auth = new AuthManager(this.modules.supabase);
            await this.modules.auth.init();
            
            // Initialize storage manager
            this.modules.storage = new StorageManager(this.modules.supabase);
            
            // Initialize offline manager
            if (this.config.features.enableOfflineMode) {
                this.modules.offline = new OfflineManager();
                await this.modules.offline.init();
            }
            
            // Initialize realtime manager (after auth)
            this.modules.realtime = new RealtimeManager(this.modules.supabase);
            
            // Initialize router
            this.modules.router = new Router({
                auth: this.modules.auth,
                realtime: this.modules.realtime,
                storage: this.modules.storage,
                offline: this.modules.offline
            });
            
            console.log('All modules initialized successfully');
            
        } catch (error) {
            console.error('Module initialization failed:', error);
            throw error;
        }
    }
    
    /**
     * Set up global event listeners
     */
    setupGlobalEventListeners() {
        // Visibility change (tab focus/blur)
        document.addEventListener('visibilitychange', this.handleVisibilityChange);
        
        // Online/offline status
        window.addEventListener('online', this.handleOnlineStatusChange);
        window.addEventListener('offline', this.handleOnlineStatusChange);
        
        // Before unload (cleanup)
        window.addEventListener('beforeunload', this.handleBeforeUnload);
        
        // Global error handling
        window.addEventListener('error', this.handleError);
        window.addEventListener('unhandledrejection', this.handleError);
        
        // Authentication state changes
        this.modules.auth.on('auth:stateChange', this.handleAuthStateChange.bind(this));
        
        // Connection status changes
        if (this.modules.realtime) {
            this.modules.realtime.on('connection:statusChange', this.handleConnectionStatusChange.bind(this));
        }
        
        // Theme changes
        this.setupThemeHandling();
        
        console.log('Global event listeners set up');
    }
    
    /**
     * Start the main application
     */
    async startApplication() {
        try {
            // Check authentication status
            const session = await this.modules.auth.getSession();
            
            if (session) {
                // User is authenticated, initialize realtime connections
                await this.modules.realtime.connect();
                
                // Navigate to main app
                this.modules.router.navigate('/friends');
            } else {
                // User not authenticated, show auth page
                this.modules.router.navigate('/auth');
            }
            
            // Start router
            this.modules.router.start();
            
        } catch (error) {
            console.error('Failed to start application:', error);
            throw error;
        }
    }
    
    /**
     * Handle visibility change (tab focus/blur)
     */
    handleVisibilityChange() {
        if (document.hidden) {
            // Tab is hidden
            this.emit('app:hidden');
            
            // Update user status to away after delay
            setTimeout(() => {
                if (document.hidden && this.modules.auth.isAuthenticated()) {
                    this.modules.auth.updateUserStatus('away');
                }
            }, 60000); // 1 minute
            
        } else {
            // Tab is visible
            this.emit('app:visible');
            
            // Update user status to online
            if (this.modules.auth.isAuthenticated()) {
                this.modules.auth.updateUserStatus('online');
            }
            
            // Sync offline data if available
            if (this.modules.offline) {
                this.modules.offline.syncPendingOperations();
            }
        }
    }
    
    /**
     * Handle online/offline status changes
     */
    handleOnlineStatusChange() {
        const isOnline = navigator.onLine;
        
        console.log(`Network status changed: ${isOnline ? 'online' : 'offline'}`);
        
        this.emit('app:networkStatusChange', { isOnline });
        
        if (isOnline) {
            // Reconnect realtime if needed
            if (this.modules.realtime) {
                this.modules.realtime.reconnect();
            }
            
            // Sync offline data
            if (this.modules.offline) {
                this.modules.offline.syncPendingOperations();
            }
            
            // Update UI to show online status
            this.showNetworkStatus('online');
            
        } else {
            // Handle offline mode
            this.showNetworkStatus('offline');
        }
    }
    
    /**
     * Handle authentication state changes
     */
    handleAuthStateChange(event, session) {
        console.log('Auth state changed:', event);
        
        switch (event) {
            case 'SIGNED_IN':
                this.handleUserSignIn(session);
                break;
                
            case 'SIGNED_OUT':
                this.handleUserSignOut();
                break;
                
            case 'TOKEN_REFRESHED':
                console.log('Token refreshed successfully');
                break;
                
            case 'PASSWORD_RECOVERY':
                this.modules.router.navigate('/auth/reset-password');
                break;
        }
    }
    
    /**
     * Handle user sign in
     */
    async handleUserSignIn(session) {
        try {
            console.log('User signed in:', session.user.email);
            
            // Initialize realtime connections
            await this.modules.realtime.connect();
            
            // Update user status to online
            await this.modules.auth.updateUserStatus('online');
            
            // Navigate to main app
            this.modules.router.navigate('/friends');
            
            // Show welcome notification
            this.showNotification('Welcome back!', 'success');
            
            this.emit('app:userSignedIn', session);
            
        } catch (error) {
            console.error('Error handling user sign in:', error);
            this.showNotification('Sign in completed with some issues', 'warning');
        }
    }
    
    /**
     * Handle user sign out
     */
    async handleUserSignOut() {
        try {
            console.log('User signed out');
            
            // Disconnect realtime connections
            if (this.modules.realtime) {
                this.modules.realtime.disconnect();
            }
            
            // Clear offline data
            if (this.modules.offline) {
                await this.modules.offline.clearUserData();
            }
            
            // Navigate to auth page
            this.modules.router.navigate('/auth');
            
            // Show sign out notification
            this.showNotification('Signed out successfully', 'info');
            
            this.emit('app:userSignedOut');
            
        } catch (error) {
            console.error('Error handling user sign out:', error);
        }
    }
    
    /**
     * Handle connection status changes
     */
    handleConnectionStatusChange(status) {
        console.log('Connection status changed:', status);
        
        switch (status) {
            case 'connected':
                this.showNetworkStatus('connected');
                break;
                
            case 'disconnected':
                this.showNetworkStatus('disconnected');
                break;
                
            case 'reconnecting':
                this.showNetworkStatus('reconnecting');
                break;
        }
        
        this.emit('app:connectionStatusChange', status);
    }
    
    /**
     * Handle before unload (cleanup)
     */
    handleBeforeUnload(event) {
        // Update user status to offline
        if (this.modules.auth && this.modules.auth.isAuthenticated()) {
            // Use sendBeacon for reliable delivery
            const data = JSON.stringify({
                action: 'updateStatus',
                status: 'offline'
            });
            
            navigator.sendBeacon('/api/user/status', data);
        }
        
        // Clean up resources
        this.cleanup();
    }
    
    /**
     * Handle global errors
     */
    handleError(event) {
        let error;
        
        if (event.type === 'error') {
            error = event.error || new Error(event.message);
        } else if (event.type === 'unhandledrejection') {
            error = event.reason;
        }
        
        console.error('Global error caught:', error);
        
        // Log error for debugging
        this.logError(error, {
            type: event.type,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href
        });
        
        // Show user-friendly error message
        this.showNotification('An unexpected error occurred', 'error');
        
        this.emit('app:error', error);
    }
    
    /**
     * Handle initialization errors
     */
    handleInitializationError(error) {
        console.error('Initialization error:', error);
        
        // Hide loading screen
        this.hideLoadingScreen();
        
        // Show error screen
        this.showErrorScreen(error);
    }
    
    /**
     * Set up theme handling
     */
    setupThemeHandling() {
        // Detect system theme preference
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        
        // Apply initial theme
        this.applyTheme(this.getPreferredTheme());
        
        // Listen for system theme changes
        mediaQuery.addEventListener('change', () => {
            if (this.config.ui.defaultTheme === 'auto') {
                this.applyTheme(this.getPreferredTheme());
            }
        });
        
        // Listen for manual theme changes
        this.on('app:themeChange', (theme) => {
            this.config.ui.defaultTheme = theme;
            this.applyTheme(theme);
            
            // Save preference
            localStorage.setItem('community-z-theme', theme);
        });
    }
    
    /**
     * Get preferred theme
     */
    getPreferredTheme() {
        const savedTheme = localStorage.getItem('community-z-theme');
        if (savedTheme && savedTheme !== 'auto') {
            return savedTheme;
        }
        
        if (this.config.ui.defaultTheme === 'auto') {
            return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        
        return this.config.ui.defaultTheme;
    }
    
    /**
     * Apply theme
     */
    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        
        // Update meta theme-color
        const metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (metaThemeColor) {
            metaThemeColor.content = theme === 'dark' ? '#1a1a1a' : '#ffffff';
        }
        
        console.log(`Theme applied: ${theme}`);
    }
    
    /**
     * Show loading screen
     */
    showLoadingScreen() {
        const loadingScreen = document.createElement('div');
        loadingScreen.id = 'loading-screen';
        loadingScreen.innerHTML = `
            <div class="loading-content">
                <div class="loading-logo">
                    <h1>Community Z</h1>
                </div>
                <div class="loading-spinner"></div>
                <div class="loading-text">Initializing...</div>
            </div>
        `;
        
        document.body.appendChild(loadingScreen);
    }
    
    /**
     * Hide loading screen
     */
    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.classList.add('fade-out');
            setTimeout(() => {
                loadingScreen.remove();
            }, 300);
        }
    }
    
    /**
     * Show error screen
     */
    showErrorScreen(error) {
        const errorScreen = document.createElement('div');
        errorScreen.id = 'error-screen';
        errorScreen.innerHTML = `
            <div class="error-content">
                <div class="error-icon">⚠️</div>
                <h2>Oops! Something went wrong</h2>
                <p>We're sorry, but Community Z failed to initialize properly.</p>
                <details>
                    <summary>Technical Details</summary>
                    <pre>${error.message}\n\n${error.stack}</pre>
                </details>
                <button onclick="window.location.reload()" class="retry-button">
                    Try Again
                </button>
            </div>
        `;
        
        document.body.appendChild(errorScreen);
    }
    
    /**
     * Show network status
     */
    showNetworkStatus(status) {
        let statusBar = document.getElementById('network-status');
        
        if (!statusBar) {
            statusBar = document.createElement('div');
            statusBar.id = 'network-status';
            document.body.appendChild(statusBar);
        }
        
        statusBar.className = `network-status ${status}`;
        
        const messages = {
            online: 'Back online',
            offline: 'You\'re offline',
            connected: 'Connected',
            disconnected: 'Connection lost',
            reconnecting: 'Reconnecting...'
        };
        
        statusBar.textContent = messages[status] || status;
        
        // Auto-hide positive status messages
        if (status === 'online' || status === 'connected') {
            setTimeout(() => {
                statusBar.classList.add('fade-out');
                setTimeout(() => statusBar.remove(), 300);
            }, 3000);
        }
    }
    
    /**
     * Show notification
     */
    showNotification(message, type = 'info', duration = 5000) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-message">${message}</span>
                <button class="notification-close">&times;</button>
            </div>
        `;
        
        // Add to container
        let container = document.getElementById('notifications');
        if (!container) {
            container = document.createElement('div');
            container.id = 'notifications';
            document.body.appendChild(container);
        }
        
        container.appendChild(notification);
        
        // Auto-remove after duration
        const timer = setTimeout(() => {
            this.removeNotification(notification);
        }, duration);
        
        // Manual close
        notification.querySelector('.notification-close').addEventListener('click', () => {
            clearTimeout(timer);
            this.removeNotification(notification);
        });
    }
    
    /**
     * Remove notification
     */
    removeNotification(notification) {
        notification.classList.add('fade-out');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }
    
    /**
     * Log error for debugging
     */
    logError(error, context = {}) {
        const errorData = {
            message: error.message,
            stack: error.stack,
            context,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href
        };
        
        // Store in local storage for debugging
        const errors = JSON.parse(localStorage.getItem('community-z-errors') || '[]');
        errors.push(errorData);
        
        // Keep only last 50 errors
        if (errors.length > 50) {
            errors.shift();
        }
        
        localStorage.setItem('community-z-errors', JSON.stringify(errors));
        
        // Send to error tracking service if configured
        if (window.ERROR_TRACKING_ENABLED) {
            this.sendErrorToService(errorData);
        }
    }
    
    /**
     * Send error to tracking service
     */
    sendErrorToService(errorData) {
        // Implementation depends on error tracking service
        // Example: Sentry, LogRocket, Bugsnag
        console.log('Error sent to tracking service:', errorData);
    }
    
    /**
     * Event emitter methods
     */
    on(event, callback) {
        if (!this.eventListeners[event]) {
            this.eventListeners[event] = [];
        }
        this.eventListeners[event].push(callback);
    }
    
    off(event, callback) {
        if (this.eventListeners[event]) {
            const index = this.eventListeners[event].indexOf(callback);
            if (index > -1) {
                this.eventListeners[event].splice(index, 1);
            }
        }
    }
    
    emit(event, ...args) {
        if (this.eventListeners[event]) {
            this.eventListeners[event].forEach(callback => {
                try {
                    callback(...args);
                } catch (error) {
                    console.error(`Error in event listener for ${event}:`, error);
                }
            });
        }
    }
    
    /**
     * Cleanup resources
     */
    cleanup() {
        // Remove event listeners
        document.removeEventListener('visibilitychange', this.handleVisibilityChange);
        window.removeEventListener('online', this.handleOnlineStatusChange);
        window.removeEventListener('offline', this.handleOnlineStatusChange);
        window.removeEventListener('beforeunload', this.handleBeforeUnload);
        window.removeEventListener('error', this.handleError);
        window.removeEventListener('unhandledrejection', this.handleError);
        
        // Cleanup modules
        Object.values(this.modules).forEach(module => {
            if (module && typeof module.cleanup === 'function') {
                module.cleanup();
            }
        });
        
        console.log('Application cleanup completed');
    }
    
    /**
     * Get application info
     */
    getInfo() {
        return {
            name: this.config.name,
            version: this.config.version,
            isInitialized: this.isInitialized,
            modules: Object.keys(this.modules),
            features: this.config.features
        };
    }
}

/**
 * Initialize and start the application
 */
document.addEventListener('DOMContentLoaded', async () => {
    try {
        // Create global app instance
        window.CommunityZ = new CommunityZApp();
        
        // Initialize application
        await window.CommunityZ.init();
        
        console.log('Community Z is ready!');
        
    } catch (error) {
        console.error('Failed to start Community Z:', error);
        
        // Show basic error message if app initialization fails
        document.body.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: center; height: 100vh; font-family: Arial, sans-serif;">
                <div style="text-align: center; max-width: 500px; padding: 2rem;">
                    <h1 style="color: #dc3545;">Community Z</h1>
                    <h2>Failed to Start</h2>
                    <p>We're sorry, but Community Z failed to initialize. Please try refreshing the page.</p>
                    <button onclick="window.location.reload()" style="padding: 0.5rem 1rem; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">
                        Refresh Page
                    </button>
                </div>
            </div>
        `;
    }
});

// Export for module usage
export { CommunityZApp, APP_CONFIG };

