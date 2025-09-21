/**
 * Friends Page Manager for Community Z
 * Handles friend list, friend requests, user search, and friend management
 */

class FriendsPageManager {
  constructor() {
    this.currentTab = 'friends';
    this.friends = [];
    this.friendRequests = [];
    this.sentRequests = [];
    this.searchResults = [];
    this.isLoading = false;
    this.searchTimeout = null;
    this.elements = {};
    this.isInitialized = false;

    // Bind methods
    this.handleTabSwitch = this.handleTabSwitch.bind(this);
    this.handleSearch = this.handleSearch.bind(this);
    this.handleFriendAction = this.handleFriendAction.bind(this);
    this.handleRequestAction = this.handleRequestAction.bind(this);
    this.handleRealtimeUpdate = this.handleRealtimeUpdate.bind(this);
    this.handleStatusUpdate = this.handleStatusUpdate.bind(this);
  }

  /**
   * Initialize the friends page
   */
  async initialize() {
    if (this.isInitialized) {
      return;
    }

    try {
      this.cacheElements();
      this.setupEventListeners();
      await this.loadInitialData();
      this.setupRealtimeListeners();

      this.isInitialized = true;
      console.log('FriendsPageManager initialized successfully');
    } catch (error) {
      console.error('Failed to initialize FriendsPageManager:', error);
    }
  }

  /**
   * Cache DOM elements
   */
  cacheElements() {
    this.elements = {
      // Tab navigation
      tabButtons: document.querySelectorAll('.tab-button'),
      tabContents: document.querySelectorAll('.tab-content'),

      // Search
      searchInput: document.getElementById('friend-search'),
      searchClearButton: document.querySelector('.search-clear-button'),
      searchResults: document.getElementById('search-results'),

      // Content containers
      friendsList: document.getElementById('friends-list'),
      receivedRequestsList: document.getElementById('received-requests-list'),
      sentRequestsList: document.getElementById('sent-requests-list'),
      blockedList: document.getElementById('blocked-list'),

      // Loading states
      loadingSpinners: document.querySelectorAll('.loading-spinner'),
      emptyStates: document.querySelectorAll('.empty-state'),

      // Add friend form
      addFriendForm: document.getElementById('add-friend-form'),
      addFriendInput: document.getElementById('add-friend-input'),
      addFriendButton: document.getElementById('add-friend-button')
    };
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Tab switching
    this.elements.tabButtons.forEach(button => {
      button.addEventListener('click', this.handleTabSwitch);
    });

    // Search functionality
    if (this.elements.searchInput) {
      this.elements.searchInput.addEventListener('input', this.handleSearch);
      this.elements.searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          this.clearSearch();
        }
      });
    }

    if (this.elements.searchClearButton) {
      this.elements.searchClearButton.addEventListener('click', () => {
        this.clearSearch();
      });
    }

    // Add friend form
    if (this.elements.addFriendForm) {
      this.elements.addFriendForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const query = this.elements.addFriendInput.value.trim();
        if (query) {
          await this.searchUsers(query);
        }
      });
    }

    // Delegate event listeners for dynamic content
    document.addEventListener('click', (e) => {
      // Friend actions
      if (e.target.matches('.friend-action-button') || e.target.closest('.friend-action-button')) {
        this.handleFriendAction(e);
      }

      // Request actions
      if (e.target.matches('.request-action-button') || e.target.closest('.request-action-button')) {
        this.handleRequestAction(e);
      }

      // User item clicks
      if (e.target.matches('.friend-item') || e.target.closest('.friend-item')) {
        this.handleFriendClick(e);
      }
    });

    // Refresh on page visibility change
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.isInitialized) {
        this.refreshCurrentTab();
      }
    });
  }

  /**
   * Load initial data
   */
  async loadInitialData() {
    this.setLoading(true);

    try {
      // Load friends and requests in parallel
      await Promise.all([
        this.loadFriends(),
        this.loadFriendRequests(),
        this.loadSentRequests()
      ]);

      // Set initial tab
      this.setActiveTab(this.currentTab);
    } catch (error) {
      console.error('Failed to load initial data:', error);
      this.showError('Failed to load friends data. Please try again.');
    } finally {
      this.setLoading(false);
    }
  }

  /**
   * Setup realtime listeners
   */
  setupRealtimeListeners() {
    // Listen for friend updates
    window.RealtimeManager.addFriendListener(this.handleRealtimeUpdate);
    
    // Listen for status updates
    window.RealtimeManager.addStatusListener(this.handleStatusUpdate);
  }

  /**
   * Handle tab switching
   * @param {Event} event - Click event
   */
  async handleTabSwitch(event) {
    const button = event.currentTarget;
    const tabName = button.dataset.tab;

    if (tabName && tabName !== this.currentTab) {
      this.setActiveTab(tabName);
      await this.refreshCurrentTab();
    }
  }

  /**
   * Set active tab
   * @param {string} tabName - Tab name
   */
  setActiveTab(tabName) {
    this.currentTab = tabName;

    // Update tab buttons
    this.elements.tabButtons.forEach(button => {
      if (button.dataset.tab === tabName) {
        button.classList.add('active');
      } else {
        button.classList.remove('active');
      }
    });

    // Update tab contents
    this.elements.tabContents.forEach(content => {
      if (content.id === `${tabName}-tab`) {
        content.classList.add('active');
      } else {
        content.classList.remove('active');
      }
    });

    // Update badge counts
    this.updateTabBadges();
  }

  /**
   * Handle search input
   * @param {Event} event - Input event
   */
  handleSearch(event) {
    const query = event.target.value.trim();

    // Clear previous timeout
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }

    // Show/hide clear button
    if (this.elements.searchClearButton) {
      this.elements.searchClearButton.style.display = query ? 'flex' : 'none';
    }

    if (query.length === 0) {
      this.hideSearchResults();
      return;
    }

    if (query.length < 2) {
      return;
    }

    // Debounce search
    this.searchTimeout = setTimeout(async () => {
      await this.searchUsers(query);
    }, 300);
  }

  /**
   * Search users
   * @param {string} query - Search query
   */
  async searchUsers(query) {
    try {
      this.setSearchLoading(true);

      const result = await window.RealtimeManager.searchUsers(query, 10);
      
      if (result.success) {
        this.searchResults = result.users;
        this.renderSearchResults();
      } else {
        console.error('User search failed:', result.error);
        this.showSearchError('Search failed. Please try again.');
      }
    } catch (error) {
      console.error('User search error:', error);
      this.showSearchError('Search failed. Please try again.');
    } finally {
      this.setSearchLoading(false);
    }
  }

  /**
   * Clear search
   */
  clearSearch() {
    if (this.elements.searchInput) {
      this.elements.searchInput.value = '';
    }
    
    if (this.elements.searchClearButton) {
      this.elements.searchClearButton.style.display = 'none';
    }

    this.hideSearchResults();
    this.searchResults = [];
  }

  /**
   * Handle friend actions
   * @param {Event} event - Click event
   */
  async handleFriendAction(event) {
    event.preventDefault();
    event.stopPropagation();

    const button = event.target.closest('.friend-action-button');
    const action = button.dataset.action;
    const userId = button.dataset.userId;

    if (!action || !userId) return;

    try {
      button.disabled = true;

      switch (action) {
        case 'message':
          await window.Router.navigate(`/chat/${userId}`);
          break;
        case 'call':
          await window.Router.navigate(`/call/${userId}`);
          break;
        case 'remove':
          await this.removeFriend(userId);
          break;
        case 'block':
          await this.blockUser(userId);
          break;
        case 'add':
          await this.sendFriendRequest(userId);
          break;
        default:
          console.warn('Unknown friend action:', action);
      }
    } catch (error) {
      console.error('Friend action failed:', error);
      this.showError('Action failed. Please try again.');
    } finally {
      button.disabled = false;
    }
  }

  /**
   * Handle request actions
   * @param {Event} event - Click event
   */
  async handleRequestAction(event) {
    event.preventDefault();
    event.stopPropagation();

    const button = event.target.closest('.request-action-button');
    const action = button.dataset.action;
    const requestId = button.dataset.requestId;

    if (!action || !requestId) return;

    try {
      button.disabled = true;

      const result = await window.RealtimeManager.respondToFriendRequest(requestId, action);
      
      if (result.success) {
        // Remove request from UI
        const requestItem = button.closest('.request-item');
        if (requestItem) {
          requestItem.remove();
        }

        // Refresh data
        await this.refreshCurrentTab();
        
        // Show success message
        const message = action === 'accept' ? 'Friend request accepted!' : 'Friend request rejected.';
        this.showSuccess(message);
      } else {
        this.showError(result.error);
      }
    } catch (error) {
      console.error('Request action failed:', error);
      this.showError('Action failed. Please try again.');
    } finally {
      button.disabled = false;
    }
  }

  /**
   * Handle friend item click
   * @param {Event} event - Click event
   */
  handleFriendClick(event) {
    // Don't navigate if clicking on action buttons
    if (event.target.closest('.friend-action-button') || event.target.closest('.request-action-button')) {
      return;
    }

    const friendItem = event.target.closest('.friend-item');
    const userId = friendItem?.dataset.userId;

    if (userId) {
      window.Router.navigate(`/chat/${userId}`);
    }
  }

  /**
   * Handle realtime updates
   * @param {string} event - Event type
   * @param {Object} data - Event data
   */
  async handleRealtimeUpdate(event, data) {
    console.log('Friend realtime update:', event, data);

    switch (event) {
      case 'insert':
        if (data.requester_id || data.requested_id) {
          // New friend request
          await this.loadFriendRequests();
          await this.loadSentRequests();
        } else {
          // New friendship
          await this.loadFriends();
        }
        break;

      case 'update':
        // Request status changed
        await this.loadFriendRequests();
        await this.loadSentRequests();
        await this.loadFriends();
        break;

      case 'delete':
        // Friendship or request deleted
        await this.loadFriends();
        await this.loadFriendRequests();
        await this.loadSentRequests();
        break;
    }

    this.updateTabBadges();
    this.renderCurrentTab();
  }

  /**
   * Handle status updates
   * @param {string} event - Event type
   * @param {Object} profile - User profile
   */
  handleStatusUpdate(event, profile) {
    // Update friend status in UI
    const friendItems = document.querySelectorAll(`[data-user-id="${profile.id}"]`);
    friendItems.forEach(item => {
      const statusElement = item.querySelector('.user-status');
      const statusTextElement = item.querySelector('.user-status-text');

      if (statusElement) {
        statusElement.className = `user-status ${profile.is_online ? profile.status : 'offline'}`;
      }

      if (statusTextElement) {
        let statusText = 'Offline';
        if (profile.is_online) {
          switch (profile.status) {
            case 'online':
              statusText = 'Online';
              break;
            case 'away':
              statusText = 'Away';
              break;
            case 'busy':
              statusText = 'Busy';
              break;
            default:
              statusText = 'Online';
          }
        } else if (profile.last_seen) {
          const lastSeen = new Date(profile.last_seen);
          statusText = `Last seen ${this.formatLastSeen(lastSeen)}`;
        }
        statusTextElement.textContent = statusText;
      }
    });
  }

  /**
   * Load friends list
   */
  async loadFriends() {
    try {
      const result = await window.RealtimeManager.getFriends();
      
      if (result.success) {
        this.friends = result.friends;
        console.log('Loaded friends:', this.friends.length);
      } else {
        console.error('Failed to load friends:', result.error);
      }
    } catch (error) {
      console.error('Load friends error:', error);
    }
  }

  /**
   * Load friend requests (received)
   */
  async loadFriendRequests() {
    try {
      const result = await window.RealtimeManager.getFriendRequests('received');
      
      if (result.success) {
        this.friendRequests = result.requests;
        console.log('Loaded friend requests:', this.friendRequests.length);
      } else {
        console.error('Failed to load friend requests:', result.error);
      }
    } catch (error) {
      console.error('Load friend requests error:', error);
    }
  }

  /**
   * Load sent requests
   */
  async loadSentRequests() {
    try {
      const result = await window.RealtimeManager.getFriendRequests('sent');
      
      if (result.success) {
        this.sentRequests = result.requests;
        console.log('Loaded sent requests:', this.sentRequests.length);
      } else {
        console.error('Failed to load sent requests:', result.error);
      }
    } catch (error) {
      console.error('Load sent requests error:', error);
    }
  }

  /**
   * Send friend request
   * @param {string} userId - User ID
   */
  async sendFriendRequest(userId) {
    try {
      const result = await window.RealtimeManager.sendFriendRequest(userId);
      
      if (result.success) {
        this.showSuccess('Friend request sent!');
        
        // Update search results to show request sent
        this.searchResults = this.searchResults.map(user => {
          if (user.id === userId) {
            return { ...user, requestSent: true };
          }
          return user;
        });
        
        this.renderSearchResults();
      } else {
        this.showError(result.error);
      }
    } catch (error) {
      console.error('Send friend request error:', error);
      this.showError('Failed to send friend request. Please try again.');
    }
  }

  /**
   * Remove friend
   * @param {string} userId - User ID
   */
  async removeFriend(userId) {
    if (!confirm('Are you sure you want to remove this friend?')) {
      return;
    }

    try {
      // Implementation would depend on your backend API
      // For now, we'll just refresh the data
      await this.refreshCurrentTab();
      this.showSuccess('Friend removed.');
    } catch (error) {
      console.error('Remove friend error:', error);
      this.showError('Failed to remove friend. Please try again.');
    }
  }

  /**
   * Block user
   * @param {string} userId - User ID
   */
  async blockUser(userId) {
    if (!confirm('Are you sure you want to block this user?')) {
      return;
    }

    try {
      // Implementation would depend on your backend API
      // For now, we'll just refresh the data
      await this.refreshCurrentTab();
      this.showSuccess('User blocked.');
    } catch (error) {
      console.error('Block user error:', error);
      this.showError('Failed to block user. Please try again.');
    }
  }

  /**
   * Refresh current tab data
   */
  async refreshCurrentTab() {
    switch (this.currentTab) {
      case 'friends':
        await this.loadFriends();
        break;
      case 'requests':
        await this.loadFriendRequests();
        await this.loadSentRequests();
        break;
      case 'blocked':
        // Load blocked users
        break;
    }

    this.renderCurrentTab();
    this.updateTabBadges();
  }

  /**
   * Render current tab content
   */
  renderCurrentTab() {
    switch (this.currentTab) {
      case 'friends':
        this.renderFriendsList();
        break;
      case 'requests':
        this.renderRequestsList();
        break;
      case 'blocked':
        this.renderBlockedList();
        break;
    }
  }

  /**
   * Render friends list
   */
  renderFriendsList() {
    if (!this.elements.friendsList) return;

    if (this.friends.length === 0) {
      this.elements.friendsList.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">
            <span class="material-icons">people</span>
          </div>
          <h3>No friends yet</h3>
          <p>Start by searching for people to add as friends.</p>
        </div>
      `;
      return;
    }

    const friendsHTML = this.friends.map(friend => this.renderFriendItem(friend)).join('');
    this.elements.friendsList.innerHTML = friendsHTML;
  }

  /**
   * Render friend item
   * @param {Object} friend - Friend object
   * @returns {string} HTML string
   */
  renderFriendItem(friend) {
    const displayName = friend.full_name || friend.username || 'Unknown User';
    const statusText = this.getStatusText(friend);
    const avatarUrl = friend.avatar_url || '';

    return `
      <div class="friend-item" data-user-id="${friend.id}">
        <div class="user-avatar">
          ${avatarUrl ? 
            `<img src="${avatarUrl}" alt="${displayName}" class="avatar-image">` :
            `<span class="material-icons">person</span>`
          }
          <div class="user-status ${friend.is_online ? friend.status : 'offline'}"></div>
        </div>
        <div class="user-details">
          <div class="user-name">${displayName}</div>
          <div class="user-status-text">${statusText}</div>
        </div>
        <div class="user-actions">
          <button class="user-action-button primary" data-action="message" data-user-id="${friend.id}" title="Message">
            <span class="material-icons">message</span>
          </button>
          <button class="user-action-button primary" data-action="call" data-user-id="${friend.id}" title="Call">
            <span class="material-icons">call</span>
          </button>
          <button class="user-action-button danger" data-action="remove" data-user-id="${friend.id}" title="Remove Friend">
            <span class="material-icons">person_remove</span>
          </button>
        </div>
      </div>
    `;
  }

  /**
   * Render requests list
   */
  renderRequestsList() {
    const receivedContainer = this.elements.receivedRequestsList;
    const sentContainer = this.elements.sentRequestsList;

    if (receivedContainer) {
      if (this.friendRequests.length === 0) {
        receivedContainer.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon">
              <span class="material-icons">inbox</span>
            </div>
            <h3>No friend requests</h3>
            <p>You don't have any pending friend requests.</p>
          </div>
        `;
      } else {
        const requestsHTML = this.friendRequests.map(request => this.renderRequestItem(request, 'received')).join('');
        receivedContainer.innerHTML = requestsHTML;
      }
    }

    if (sentContainer) {
      if (this.sentRequests.length === 0) {
        sentContainer.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon">
              <span class="material-icons">outbox</span>
            </div>
            <h3>No sent requests</h3>
            <p>You haven't sent any friend requests.</p>
          </div>
        `;
      } else {
        const requestsHTML = this.sentRequests.map(request => this.renderRequestItem(request, 'sent')).join('');
        sentContainer.innerHTML = requestsHTML;
      }
    }
  }

  /**
   * Render request item
   * @param {Object} request - Request object
   * @param {string} type - Request type (received/sent)
   * @returns {string} HTML string
   */
  renderRequestItem(request, type) {
    const user = type === 'received' ? request.requester : request.requested;
    const displayName = user.full_name || user.username || 'Unknown User';
    const avatarUrl = user.avatar_url || '';
    const timeAgo = this.formatTimeAgo(new Date(request.created_at));

    const actions = type === 'received' ? `
      <button class="request-action-button accept" data-action="accept" data-request-id="${request.id}" title="Accept">
        <span class="material-icons">check</span>
      </button>
      <button class="request-action-button reject" data-action="reject" data-request-id="${request.id}" title="Reject">
        <span class="material-icons">close</span>
      </button>
    ` : `
      <button class="request-action-button cancel" data-action="cancel" data-request-id="${request.id}" title="Cancel">
        <span class="material-icons">close</span>
      </button>
    `;

    return `
      <div class="request-item" data-request-id="${request.id}">
        <div class="request-avatar">
          ${avatarUrl ? 
            `<img src="${avatarUrl}" alt="${displayName}" class="avatar-image">` :
            `<span class="material-icons">person</span>`
          }
        </div>
        <div class="request-info">
          <div class="request-name">${displayName}</div>
          <div class="request-username">@${user.username || 'unknown'}</div>
          <div class="request-time">${timeAgo}</div>
        </div>
        <div class="request-actions">
          ${actions}
        </div>
      </div>
    `;
  }

  /**
   * Render blocked list
   */
  renderBlockedList() {
    if (!this.elements.blockedList) return;

    // Placeholder for blocked users
    this.elements.blockedList.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">
          <span class="material-icons">block</span>
        </div>
        <h3>No blocked users</h3>
        <p>You haven't blocked anyone yet.</p>
      </div>
    `;
  }

  /**
   * Render search results
   */
  renderSearchResults() {
    if (!this.elements.searchResults) return;

    if (this.searchResults.length === 0) {
      this.elements.searchResults.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">
            <span class="material-icons">search_off</span>
          </div>
          <h3>No users found</h3>
          <p>Try searching with a different term.</p>
        </div>
      `;
    } else {
      const resultsHTML = this.searchResults.map(user => this.renderSearchResultItem(user)).join('');
      this.elements.searchResults.innerHTML = resultsHTML;
    }

    this.showSearchResults();
  }

  /**
   * Render search result item
   * @param {Object} user - User object
   * @returns {string} HTML string
   */
  renderSearchResultItem(user) {
    const displayName = user.full_name || user.username || 'Unknown User';
    const avatarUrl = user.avatar_url || '';
    const bio = user.bio || '';

    // Check if already friends or request sent
    const isFriend = this.friends.some(friend => friend.id === user.id);
    const requestSent = user.requestSent || this.sentRequests.some(request => request.requested.id === user.id);

    let actionButton = '';
    if (isFriend) {
      actionButton = `
        <button class="btn btn-sm btn-primary" data-action="message" data-user-id="${user.id}">
          Message
        </button>
      `;
    } else if (requestSent) {
      actionButton = `
        <button class="btn btn-sm btn-secondary" disabled>
          Request Sent
        </button>
      `;
    } else {
      actionButton = `
        <button class="btn btn-sm btn-primary friend-action-button" data-action="add" data-user-id="${user.id}">
          Add Friend
        </button>
      `;
    }

    return `
      <div class="search-result-item" data-user-id="${user.id}">
        <div class="search-result-avatar">
          ${avatarUrl ? 
            `<img src="${avatarUrl}" alt="${displayName}" class="avatar-image">` :
            `<span class="material-icons">person</span>`
          }
        </div>
        <div class="search-result-info">
          <div class="search-result-name">${displayName}</div>
          <div class="search-result-username">@${user.username || 'unknown'}</div>
          ${bio ? `<div class="search-result-bio">${bio}</div>` : ''}
        </div>
        <div class="search-result-actions">
          ${actionButton}
        </div>
      </div>
    `;
  }

  /**
   * Show search results
   */
  showSearchResults() {
    if (this.elements.searchResults) {
      this.elements.searchResults.style.display = 'block';
    }
  }

  /**
   * Hide search results
   */
  hideSearchResults() {
    if (this.elements.searchResults) {
      this.elements.searchResults.style.display = 'none';
    }
  }

  /**
   * Update tab badges
   */
  updateTabBadges() {
    // Update requests tab badge
    const requestsTab = document.querySelector('[data-tab="requests"] .tab-badge');
    if (requestsTab) {
      const count = this.friendRequests.length;
      if (count > 0) {
        requestsTab.textContent = count;
        requestsTab.style.display = 'inline-flex';
      } else {
        requestsTab.style.display = 'none';
      }
    }
  }

  /**
   * Get status text for user
   * @param {Object} user - User object
   * @returns {string} Status text
   */
  getStatusText(user) {
    if (user.is_online) {
      switch (user.status) {
        case 'online':
          return 'Online';
        case 'away':
          return 'Away';
        case 'busy':
          return 'Busy';
        default:
          return 'Online';
      }
    } else if (user.last_seen) {
      const lastSeen = new Date(user.last_seen);
      return `Last seen ${this.formatLastSeen(lastSeen)}`;
    }
    return 'Offline';
  }

  /**
   * Format last seen time
   * @param {Date} date - Last seen date
   * @returns {string} Formatted time
   */
  formatLastSeen(date) {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    
    return date.toLocaleDateString();
  }

  /**
   * Format time ago
   * @param {Date} date - Date to format
   * @returns {string} Formatted time
   */
  formatTimeAgo(date) {
    return this.formatLastSeen(date);
  }

  /**
   * Set loading state
   * @param {boolean} loading - Loading state
   */
  setLoading(loading) {
    this.isLoading = loading;
    
    // Update loading spinners
    this.elements.loadingSpinners.forEach(spinner => {
      spinner.style.display = loading ? 'block' : 'none';
    });
  }

  /**
   * Set search loading state
   * @param {boolean} loading - Loading state
   */
  setSearchLoading(loading) {
    if (this.elements.addFriendButton) {
      this.elements.addFriendButton.disabled = loading;
      
      const spinner = this.elements.addFriendButton.querySelector('.btn-spinner');
      if (spinner) {
        spinner.style.display = loading ? 'block' : 'none';
      }
    }
  }

  /**
   * Show error message
   * @param {string} message - Error message
   */
  showError(message) {
    // Implementation would show a toast or modal
    console.error('Friends page error:', message);
  }

  /**
   * Show success message
   * @param {string} message - Success message
   */
  showSuccess(message) {
    // Implementation would show a toast or modal
    console.log('Friends page success:', message);
  }

  /**
   * Show search error
   * @param {string} message - Error message
   */
  showSearchError(message) {
    if (this.elements.searchResults) {
      this.elements.searchResults.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">
            <span class="material-icons">error</span>
          </div>
          <h3>Search Error</h3>
          <p>${message}</p>
        </div>
      `;
      this.showSearchResults();
    }
  }

  /**
   * Cleanup resources
   */
  destroy() {
    // Remove realtime listeners
    window.RealtimeManager.removeFriendListener(this.handleRealtimeUpdate);
    window.RealtimeManager.removeStatusListener(this.handleStatusUpdate);

    // Clear timeouts
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }

    // Clear state
    this.friends = [];
    this.friendRequests = [];
    this.sentRequests = [];
    this.searchResults = [];
    this.elements = {};
    this.isInitialized = false;
  }
}

// Create global friends page manager instance
window.FriendsPageManager = new FriendsPageManager();

console.log('Friends page manager loaded');

