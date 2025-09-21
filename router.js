/**
 * SPA Router for Community Z
 * Handles client-side routing and navigation
 */

class Router {
  constructor() {
    this.routes = new Map();
    this.currentRoute = null;
    this.currentParams = {};
    this.beforeRouteChangeCallbacks = [];
    this.afterRouteChangeCallbacks = [];
    this.isInitialized = false;
    this.defaultRoute = '/auth';
    this.protectedRoutes = ['/friends', '/chat', '/call'];
    
    // Bind methods
    this.handlePopState = this.handlePopState.bind(this);
    this.handleLinkClick = this.handleLinkClick.bind(this);
  }

  /**
   * Initialize the router
   */
  initialize() {
    if (this.isInitialized) {
      return;
    }

    // Set up event listeners
    window.addEventListener('popstate', this.handlePopState);
    document.addEventListener('click', this.handleLinkClick);

    // Define routes
    this.defineRoutes();

    // Handle initial route
    this.handleInitialRoute();

    this.isInitialized = true;
    console.log('Router initialized successfully');
  }

  /**
   * Define application routes
   */
  defineRoutes() {
    // Authentication routes
    this.addRoute('/auth', {
      title: 'Sign In - Community Z',
      component: 'auth-page',
      requiresAuth: false,
      handler: () => this.showAuthPage()
    });

    this.addRoute('/auth/signin', {
      title: 'Sign In - Community Z',
      component: 'auth-page',
      requiresAuth: false,
      handler: () => this.showAuthPage('signin')
    });

    this.addRoute('/auth/signup', {
      title: 'Sign Up - Community Z',
      component: 'auth-page',
      requiresAuth: false,
      handler: () => this.showAuthPage('signup')
    });

    this.addRoute('/auth/reset', {
      title: 'Reset Password - Community Z',
      component: 'auth-page',
      requiresAuth: false,
      handler: () => this.showAuthPage('reset')
    });

    // Main application routes
    this.addRoute('/friends', {
      title: 'Friends - Community Z',
      component: 'friends-page',
      requiresAuth: true,
      handler: () => this.showFriendsPage()
    });

    this.addRoute('/chat', {
      title: 'Chats - Community Z',
      component: 'chat-page',
      requiresAuth: true,
      handler: () => this.showChatPage()
    });

    this.addRoute('/chat/:userId', {
      title: 'Chat - Community Z',
      component: 'chat-page',
      requiresAuth: true,
      handler: (params) => this.showChatPage(params.userId)
    });

    this.addRoute('/call', {
      title: 'Calls - Community Z',
      component: 'call-page',
      requiresAuth: true,
      handler: () => this.showCallPage()
    });

    this.addRoute('/call/:userId', {
      title: 'Call - Community Z',
      component: 'call-page',
      requiresAuth: true,
      handler: (params) => this.showCallPage(params.userId)
    });

    this.addRoute('/profile', {
      title: 'Profile - Community Z',
      component: 'profile-page',
      requiresAuth: true,
      handler: () => this.showProfilePage()
    });

    this.addRoute('/settings', {
      title: 'Settings - Community Z',
      component: 'settings-page',
      requiresAuth: true,
      handler: () => this.showSettingsPage()
    });

    // Default/404 route
    this.addRoute('*', {
      title: 'Page Not Found - Community Z',
      component: 'not-found-page',
      requiresAuth: false,
      handler: () => this.showNotFoundPage()
    });
  }

  /**
   * Add a route to the router
   * @param {string} path - Route path
   * @param {Object} config - Route configuration
   */
  addRoute(path, config) {
    this.routes.set(path, {
      path,
      title: config.title || 'Community Z',
      component: config.component,
      requiresAuth: config.requiresAuth !== false,
      handler: config.handler,
      beforeEnter: config.beforeEnter,
      afterEnter: config.afterEnter
    });
  }

  /**
   * Navigate to a route
   * @param {string} path - Route path
   * @param {Object} options - Navigation options
   */
  async navigate(path, options = {}) {
    const { replace = false, state = null } = options;

    try {
      // Run before route change callbacks
      const canNavigate = await this.runBeforeRouteChangeCallbacks(path);
      if (!canNavigate) {
        return false;
      }

      // Update browser history
      if (replace) {
        window.history.replaceState(state, '', path);
      } else {
        window.history.pushState(state, '', path);
      }

      // Handle the route
      await this.handleRoute(path);

      // Run after route change callbacks
      await this.runAfterRouteChangeCallbacks(path);

      return true;
    } catch (error) {
      console.error('Navigation failed:', error);
      return false;
    }
  }

  /**
   * Handle the current route
   * @param {string} path - Route path
   */
  async handleRoute(path = window.location.pathname) {
    try {
      const route = this.matchRoute(path);
      const params = this.extractParams(route.path, path);

      // Check authentication requirements
      if (route.requiresAuth && !window.AuthManager.isAuthenticated()) {
        await this.navigate('/auth', { replace: true });
        return;
      }

      // Redirect authenticated users away from auth pages
      if (!route.requiresAuth && window.AuthManager.isAuthenticated() && path.startsWith('/auth')) {
        await this.navigate('/friends', { replace: true });
        return;
      }

      // Update current route
      this.currentRoute = route;
      this.currentParams = params;

      // Update page title
      document.title = route.title;

      // Run before enter callback
      if (route.beforeEnter) {
        const canEnter = await route.beforeEnter(params);
        if (!canEnter) {
          return;
        }
      }

      // Execute route handler
      if (route.handler) {
        await route.handler(params);
      }

      // Run after enter callback
      if (route.afterEnter) {
        await route.afterEnter(params);
      }

      // Update active navigation items
      this.updateActiveNavigation(path);

      console.log('Route handled:', path, route.component);
    } catch (error) {
      console.error('Route handling failed:', error);
      this.showErrorPage(error);
    }
  }

  /**
   * Match a path to a route
   * @param {string} path - Path to match
   * @returns {Object} Matched route
   */
  matchRoute(path) {
    // Try exact match first
    if (this.routes.has(path)) {
      return this.routes.get(path);
    }

    // Try pattern matching
    for (const [routePath, route] of this.routes.entries()) {
      if (routePath.includes(':')) {
        const pattern = this.pathToRegex(routePath);
        if (pattern.test(path)) {
          return route;
        }
      }
    }

    // Return 404 route
    return this.routes.get('*');
  }

  /**
   * Convert path pattern to regex
   * @param {string} path - Path pattern
   * @returns {RegExp} Regular expression
   */
  pathToRegex(path) {
    const pattern = path
      .replace(/\//g, '\\/')
      .replace(/:\w+/g, '([^/]+)');
    return new RegExp(`^${pattern}$`);
  }

  /**
   * Extract parameters from path
   * @param {string} routePath - Route path pattern
   * @param {string} actualPath - Actual path
   * @returns {Object} Extracted parameters
   */
  extractParams(routePath, actualPath) {
    const params = {};
    
    if (!routePath.includes(':')) {
      return params;
    }

    const routeParts = routePath.split('/');
    const pathParts = actualPath.split('/');

    routeParts.forEach((part, index) => {
      if (part.startsWith(':')) {
        const paramName = part.slice(1);
        params[paramName] = pathParts[index];
      }
    });

    return params;
  }

  /**
   * Handle initial route on page load
   */
  async handleInitialRoute() {
    const path = window.location.pathname;
    
    // Wait for auth state to be determined
    if (!window.AuthManager.isInitialized) {
      await new Promise(resolve => {
        const checkAuth = () => {
          if (window.AuthManager.isInitialized) {
            resolve();
          } else {
            setTimeout(checkAuth, 100);
          }
        };
        checkAuth();
      });
    }

    await this.handleRoute(path);
  }

  /**
   * Handle browser back/forward navigation
   * @param {PopStateEvent} event - Pop state event
   */
  async handlePopState(event) {
    await this.handleRoute(window.location.pathname);
  }

  /**
   * Handle link clicks for SPA navigation
   * @param {Event} event - Click event
   */
  handleLinkClick(event) {
    const link = event.target.closest('a[href]');
    
    if (!link) return;
    
    const href = link.getAttribute('href');
    
    // Skip external links and hash links
    if (!href || href.startsWith('http') || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
      return;
    }

    // Skip if has target attribute
    if (link.hasAttribute('target')) {
      return;
    }

    // Skip if has download attribute
    if (link.hasAttribute('download')) {
      return;
    }

    // Skip if ctrl/cmd/shift key is pressed
    if (event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }

    event.preventDefault();
    this.navigate(href);
  }

  /**
   * Show authentication page
   * @param {string} mode - Auth mode (signin, signup, reset)
   */
  async showAuthPage(mode = 'signin') {
    this.hideAllPages();
    
    const authPage = document.getElementById('auth-page');
    if (authPage) {
      authPage.classList.add('active');
      
      // Initialize auth page with mode
      if (window.AuthPageManager) {
        window.AuthPageManager.setMode(mode);
      }
    }
  }

  /**
   * Show friends page
   */
  async showFriendsPage() {
    this.hideAllPages();
    
    const friendsPage = document.getElementById('friends-page');
    if (friendsPage) {
      friendsPage.classList.add('active');
      
      // Initialize friends page
      if (window.FriendsPageManager) {
        await window.FriendsPageManager.initialize();
      }
    }
  }

  /**
   * Show chat page
   * @param {string} userId - User ID to chat with
   */
  async showChatPage(userId = null) {
    this.hideAllPages();
    
    const chatPage = document.getElementById('chat-page');
    if (chatPage) {
      chatPage.classList.add('active');
      
      // Initialize chat page
      if (window.ChatPageManager) {
        await window.ChatPageManager.initialize(userId);
      }
    }
  }

  /**
   * Show call page
   * @param {string} userId - User ID to call
   */
  async showCallPage(userId = null) {
    this.hideAllPages();
    
    const callPage = document.getElementById('call-page');
    if (callPage) {
      callPage.classList.add('active');
      
      // Initialize call page
      if (window.CallPageManager) {
        await window.CallPageManager.initialize(userId);
      }
    }
  }

  /**
   * Show profile page
   */
  async showProfilePage() {
    this.hideAllPages();
    
    const profilePage = document.getElementById('profile-page');
    if (profilePage) {
      profilePage.classList.add('active');
      
      // Initialize profile page
      if (window.ProfilePageManager) {
        await window.ProfilePageManager.initialize();
      }
    }
  }

  /**
   * Show settings page
   */
  async showSettingsPage() {
    this.hideAllPages();
    
    const settingsPage = document.getElementById('settings-page');
    if (settingsPage) {
      settingsPage.classList.add('active');
      
      // Initialize settings page
      if (window.SettingsPageManager) {
        await window.SettingsPageManager.initialize();
      }
    }
  }

  /**
   * Show 404 page
   */
  showNotFoundPage() {
    this.hideAllPages();
    
    let notFoundPage = document.getElementById('not-found-page');
    if (!notFoundPage) {
      notFoundPage = this.createNotFoundPage();
    }
    
    notFoundPage.classList.add('active');
  }

  /**
   * Show error page
   * @param {Error} error - Error object
   */
  showErrorPage(error) {
    this.hideAllPages();
    
    let errorPage = document.getElementById('error-page');
    if (!errorPage) {
      errorPage = this.createErrorPage(error);
    }
    
    errorPage.classList.add('active');
  }

  /**
   * Hide all pages
   */
  hideAllPages() {
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => {
      page.classList.remove('active');
    });
  }

  /**
   * Update active navigation items
   * @param {string} path - Current path
   */
  updateActiveNavigation(path) {
    // Update bottom navigation
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      const href = item.getAttribute('href') || item.dataset.href;
      if (href && path.startsWith(href)) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Update sidebar navigation
    const sidebarLinks = document.querySelectorAll('.sidebar-nav-link');
    sidebarLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href && path.startsWith(href)) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  /**
   * Create 404 page
   * @returns {HTMLElement} Not found page element
   */
  createNotFoundPage() {
    const page = document.createElement('div');
    page.id = 'not-found-page';
    page.className = 'page';
    page.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">
          <span class="material-icons">error_outline</span>
        </div>
        <h3>Page Not Found</h3>
        <p>The page you're looking for doesn't exist.</p>
        <button class="btn btn-primary" onclick="window.Router.navigate('/friends')">
          Go to Friends
        </button>
      </div>
    `;
    
    document.querySelector('.main-content').appendChild(page);
    return page;
  }

  /**
   * Create error page
   * @param {Error} error - Error object
   * @returns {HTMLElement} Error page element
   */
  createErrorPage(error) {
    const page = document.createElement('div');
    page.id = 'error-page';
    page.className = 'page';
    page.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">
          <span class="material-icons">error</span>
        </div>
        <h3>Something went wrong</h3>
        <p>${error.message || 'An unexpected error occurred.'}</p>
        <button class="btn btn-primary" onclick="window.location.reload()">
          Reload Page
        </button>
      </div>
    `;
    
    document.querySelector('.main-content').appendChild(page);
    return page;
  }

  /**
   * Add before route change callback
   * @param {Function} callback - Callback function
   */
  beforeRouteChange(callback) {
    this.beforeRouteChangeCallbacks.push(callback);
  }

  /**
   * Add after route change callback
   * @param {Function} callback - Callback function
   */
  afterRouteChange(callback) {
    this.afterRouteChangeCallbacks.push(callback);
  }

  /**
   * Run before route change callbacks
   * @param {string} path - Target path
   * @returns {Promise<boolean>} Whether navigation should continue
   */
  async runBeforeRouteChangeCallbacks(path) {
    for (const callback of this.beforeRouteChangeCallbacks) {
      try {
        const result = await callback(path, this.currentRoute);
        if (result === false) {
          return false;
        }
      } catch (error) {
        console.error('Before route change callback failed:', error);
      }
    }
    return true;
  }

  /**
   * Run after route change callbacks
   * @param {string} path - Current path
   */
  async runAfterRouteChangeCallbacks(path) {
    for (const callback of this.afterRouteChangeCallbacks) {
      try {
        await callback(path, this.currentRoute);
      } catch (error) {
        console.error('After route change callback failed:', error);
      }
    }
  }

  /**
   * Get current route
   * @returns {Object} Current route
   */
  getCurrentRoute() {
    return this.currentRoute;
  }

  /**
   * Get current parameters
   * @returns {Object} Current parameters
   */
  getCurrentParams() {
    return this.currentParams;
  }

  /**
   * Check if route requires authentication
   * @param {string} path - Route path
   * @returns {boolean} Whether route requires auth
   */
  requiresAuth(path) {
    const route = this.matchRoute(path);
    return route.requiresAuth;
  }

  /**
   * Cleanup resources
   */
  destroy() {
    window.removeEventListener('popstate', this.handlePopState);
    document.removeEventListener('click', this.handleLinkClick);
    
    this.routes.clear();
    this.beforeRouteChangeCallbacks = [];
    this.afterRouteChangeCallbacks = [];
    this.currentRoute = null;
    this.currentParams = {};
    this.isInitialized = false;
  }
}

// Create global router instance
window.Router = new Router();

// Initialize router when auth manager is ready
window.AuthManager.addAuthListener((event, user) => {
  if (event === 'signedIn') {
    // Redirect to friends page if on auth page
    if (window.location.pathname.startsWith('/auth')) {
      window.Router.navigate('/friends', { replace: true });
    }
  } else if (event === 'signedOut') {
    // Redirect to auth page
    window.Router.navigate('/auth', { replace: true });
  }
});

// Initialize router when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.Router.initialize();
});

console.log('Router module loaded');

