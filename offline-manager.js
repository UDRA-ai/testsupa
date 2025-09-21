/**
 * Offline Manager for Community Z
 * Handles offline data storage, synchronization, and IndexedDB operations
 */

class OfflineManager {
  constructor() {
    this.db = null;
    this.dbName = 'CommunityZDB';
    this.dbVersion = 1;
    this.isInitialized = false;
    this.syncQueue = new Map();
    this.isOnline = navigator.onLine;
    this.syncInProgress = false;

    // Bind methods
    this.handleOnline = this.handleOnline.bind(this);
    this.handleOffline = this.handleOffline.bind(this);
    this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
  }

  /**
   * Initialize the offline manager
   */
  async initialize() {
    if (this.isInitialized) {
      return;
    }

    try {
      await this.openDatabase();
      this.setupEventListeners();
      
      // Sync pending data if online
      if (this.isOnline) {
        await this.syncPendingData();
      }

      this.isInitialized = true;
      console.log('OfflineManager initialized successfully');
    } catch (error) {
      console.error('Failed to initialize OfflineManager:', error);
      throw error;
    }
  }

  /**
   * Open IndexedDB database
   */
  async openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => {
        reject(new Error('Failed to open database'));
      };

      request.onsuccess = (event) => {
        this.db = event.target.result;
        console.log('Database opened successfully');
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        this.createObjectStores(db);
      };
    });
  }

  /**
   * Create object stores for IndexedDB
   * @param {IDBDatabase} db - Database instance
   */
  createObjectStores(db) {
    // Messages store
    if (!db.objectStoreNames.contains('messages')) {
      const messagesStore = db.createObjectStore('messages', { keyPath: 'id' });
      messagesStore.createIndex('chatId', 'chatId', { unique: false });
      messagesStore.createIndex('timestamp', 'created_at', { unique: false });
      messagesStore.createIndex('senderId', 'sender_id', { unique: false });
    }

    // Pending messages store (for offline sending)
    if (!db.objectStoreNames.contains('pendingMessages')) {
      const pendingStore = db.createObjectStore('pendingMessages', { keyPath: 'tempId' });
      pendingStore.createIndex('timestamp', 'created_at', { unique: false });
    }

    // Friends store
    if (!db.objectStoreNames.contains('friends')) {
      const friendsStore = db.createObjectStore('friends', { keyPath: 'id' });
      friendsStore.createIndex('username', 'username', { unique: false });
      friendsStore.createIndex('lastSeen', 'last_seen', { unique: false });
    }

    // Friend requests store
    if (!db.objectStoreNames.contains('friendRequests')) {
      const requestsStore = db.createObjectStore('friendRequests', { keyPath: 'id' });
      requestsStore.createIndex('requesterId', 'requester_id', { unique: false });
      requestsStore.createIndex('requestedId', 'requested_id', { unique: false });
    }

    // User profiles store
    if (!db.objectStoreNames.contains('profiles')) {
      const profilesStore = db.createObjectStore('profiles', { keyPath: 'id' });
      profilesStore.createIndex('username', 'username', { unique: true });
    }

    // Pending uploads store
    if (!db.objectStoreNames.contains('pendingUploads')) {
      const uploadsStore = db.createObjectStore('pendingUploads', { keyPath: 'tempId' });
      uploadsStore.createIndex('timestamp', 'created_at', { unique: false });
    }

    // Pending status updates store
    if (!db.objectStoreNames.contains('pendingStatusUpdates')) {
      const statusStore = db.createObjectStore('pendingStatusUpdates', { keyPath: 'tempId' });
      statusStore.createIndex('timestamp', 'created_at', { unique: false });
    }

    // App settings store
    if (!db.objectStoreNames.contains('settings')) {
      db.createObjectStore('settings', { keyPath: 'key' });
    }

    // Cache metadata store
    if (!db.objectStoreNames.contains('cacheMetadata')) {
      const cacheStore = db.createObjectStore('cacheMetadata', { keyPath: 'url' });
      cacheStore.createIndex('timestamp', 'cached_at', { unique: false });
      cacheStore.createIndex('type', 'type', { unique: false });
    }

    console.log('Object stores created successfully');
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    window.addEventListener('online', this.handleOnline);
    window.addEventListener('offline', this.handleOffline);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);

    // Listen for auth state changes
    window.AuthManager.addAuthListener(async (event, user) => {
      if (event === 'signedIn' && user) {
        await this.syncUserData();
      } else if (event === 'signedOut') {
        await this.clearUserData();
      }
    });
  }

  /**
   * Handle online event
   */
  async handleOnline() {
    console.log('App is online');
    this.isOnline = true;
    
    // Sync pending data
    await this.syncPendingData();
    
    // Notify other components
    this.notifyConnectionChange(true);
  }

  /**
   * Handle offline event
   */
  handleOffline() {
    console.log('App is offline');
    this.isOnline = false;
    
    // Notify other components
    this.notifyConnectionChange(false);
  }

  /**
   * Handle visibility change
   */
  async handleVisibilityChange() {
    if (!document.hidden && this.isOnline) {
      // Sync when app becomes visible and online
      await this.syncPendingData();
    }
  }

  /**
   * Store message in IndexedDB
   * @param {Object} message - Message object
   */
  async storeMessage(message) {
    try {
      const transaction = this.db.transaction(['messages'], 'readwrite');
      const store = transaction.objectStore('messages');
      
      // Add chat ID for indexing
      const messageWithChatId = {
        ...message,
        chatId: this.getChatId(message.sender_id, message.receiver_id)
      };
      
      await this.promisifyRequest(store.put(messageWithChatId));
      console.log('Message stored offline:', message.id);
    } catch (error) {
      console.error('Failed to store message:', error);
    }
  }

  /**
   * Get messages for a chat
   * @param {string} userId - Other user ID
   * @param {number} limit - Number of messages to retrieve
   * @param {string} before - Get messages before this timestamp
   * @returns {Promise<Array>} Array of messages
   */
  async getChatMessages(userId, limit = 50, before = null) {
    try {
      const currentUserId = window.AuthManager.getCurrentUser()?.id;
      if (!currentUserId) {
        return [];
      }

      const chatId = this.getChatId(currentUserId, userId);
      const transaction = this.db.transaction(['messages'], 'readonly');
      const store = transaction.objectStore('messages');
      const index = store.index('chatId');
      
      const request = index.getAll(chatId);
      const messages = await this.promisifyRequest(request);
      
      // Filter and sort messages
      let filteredMessages = messages.filter(msg => {
        if (before && msg.created_at >= before) {
          return false;
        }
        return true;
      });
      
      // Sort by timestamp
      filteredMessages.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      
      // Limit results
      if (limit) {
        filteredMessages = filteredMessages.slice(-limit);
      }
      
      return filteredMessages;
    } catch (error) {
      console.error('Failed to get chat messages:', error);
      return [];
    }
  }

  /**
   * Store pending message for offline sending
   * @param {Object} messageData - Message data
   * @returns {Promise<string>} Temporary message ID
   */
  async storePendingMessage(messageData) {
    try {
      const tempId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const pendingMessage = {
        tempId,
        ...messageData,
        created_at: new Date().toISOString(),
        status: 'pending'
      };

      const transaction = this.db.transaction(['pendingMessages'], 'readwrite');
      const store = transaction.objectStore('pendingMessages');
      
      await this.promisifyRequest(store.put(pendingMessage));
      
      // Add to sync queue
      this.syncQueue.set(tempId, 'message');
      
      console.log('Pending message stored:', tempId);
      return tempId;
    } catch (error) {
      console.error('Failed to store pending message:', error);
      throw error;
    }
  }

  /**
   * Get pending messages
   * @returns {Promise<Array>} Array of pending messages
   */
  async getPendingMessages() {
    try {
      const transaction = this.db.transaction(['pendingMessages'], 'readonly');
      const store = transaction.objectStore('pendingMessages');
      const request = store.getAll();
      
      return await this.promisifyRequest(request);
    } catch (error) {
      console.error('Failed to get pending messages:', error);
      return [];
    }
  }

  /**
   * Remove pending message
   * @param {string} tempId - Temporary message ID
   */
  async removePendingMessage(tempId) {
    try {
      const transaction = this.db.transaction(['pendingMessages'], 'readwrite');
      const store = transaction.objectStore('pendingMessages');
      
      await this.promisifyRequest(store.delete(tempId));
      this.syncQueue.delete(tempId);
      
      console.log('Pending message removed:', tempId);
    } catch (error) {
      console.error('Failed to remove pending message:', error);
    }
  }

  /**
   * Store friends list
   * @param {Array} friends - Array of friend objects
   */
  async storeFriends(friends) {
    try {
      const transaction = this.db.transaction(['friends'], 'readwrite');
      const store = transaction.objectStore('friends');
      
      // Clear existing friends
      await this.promisifyRequest(store.clear());
      
      // Store new friends
      for (const friend of friends) {
        await this.promisifyRequest(store.put(friend));
      }
      
      console.log('Friends stored offline:', friends.length);
    } catch (error) {
      console.error('Failed to store friends:', error);
    }
  }

  /**
   * Get friends list
   * @returns {Promise<Array>} Array of friends
   */
  async getFriends() {
    try {
      const transaction = this.db.transaction(['friends'], 'readonly');
      const store = transaction.objectStore('friends');
      const request = store.getAll();
      
      return await this.promisifyRequest(request);
    } catch (error) {
      console.error('Failed to get friends:', error);
      return [];
    }
  }

  /**
   * Store friend requests
   * @param {Array} requests - Array of friend request objects
   */
  async storeFriendRequests(requests) {
    try {
      const transaction = this.db.transaction(['friendRequests'], 'readwrite');
      const store = transaction.objectStore('friendRequests');
      
      // Clear existing requests
      await this.promisifyRequest(store.clear());
      
      // Store new requests
      for (const request of requests) {
        await this.promisifyRequest(store.put(request));
      }
      
      console.log('Friend requests stored offline:', requests.length);
    } catch (error) {
      console.error('Failed to store friend requests:', error);
    }
  }

  /**
   * Get friend requests
   * @param {string} type - 'sent' or 'received'
   * @returns {Promise<Array>} Array of friend requests
   */
  async getFriendRequests(type = 'received') {
    try {
      const currentUserId = window.AuthManager.getCurrentUser()?.id;
      if (!currentUserId) {
        return [];
      }

      const transaction = this.db.transaction(['friendRequests'], 'readonly');
      const store = transaction.objectStore('friendRequests');
      const request = store.getAll();
      const allRequests = await this.promisifyRequest(request);
      
      // Filter by type
      return allRequests.filter(req => {
        if (type === 'sent') {
          return req.requester_id === currentUserId;
        } else {
          return req.requested_id === currentUserId;
        }
      });
    } catch (error) {
      console.error('Failed to get friend requests:', error);
      return [];
    }
  }

  /**
   * Store user profile
   * @param {Object} profile - User profile object
   */
  async storeProfile(profile) {
    try {
      const transaction = this.db.transaction(['profiles'], 'readwrite');
      const store = transaction.objectStore('profiles');
      
      await this.promisifyRequest(store.put(profile));
      console.log('Profile stored offline:', profile.id);
    } catch (error) {
      console.error('Failed to store profile:', error);
    }
  }

  /**
   * Get user profile
   * @param {string} userId - User ID
   * @returns {Promise<Object|null>} User profile or null
   */
  async getProfile(userId) {
    try {
      const transaction = this.db.transaction(['profiles'], 'readonly');
      const store = transaction.objectStore('profiles');
      const request = store.get(userId);
      
      return await this.promisifyRequest(request);
    } catch (error) {
      console.error('Failed to get profile:', error);
      return null;
    }
  }

  /**
   * Store pending file upload
   * @param {Object} uploadData - Upload data
   * @returns {Promise<string>} Temporary upload ID
   */
  async storePendingUpload(uploadData) {
    try {
      const tempId = `upload_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const pendingUpload = {
        tempId,
        ...uploadData,
        created_at: new Date().toISOString(),
        status: 'pending'
      };

      const transaction = this.db.transaction(['pendingUploads'], 'readwrite');
      const store = transaction.objectStore('pendingUploads');
      
      await this.promisifyRequest(store.put(pendingUpload));
      
      // Add to sync queue
      this.syncQueue.set(tempId, 'upload');
      
      console.log('Pending upload stored:', tempId);
      return tempId;
    } catch (error) {
      console.error('Failed to store pending upload:', error);
      throw error;
    }
  }

  /**
   * Get pending uploads
   * @returns {Promise<Array>} Array of pending uploads
   */
  async getPendingUploads() {
    try {
      const transaction = this.db.transaction(['pendingUploads'], 'readonly');
      const store = transaction.objectStore('pendingUploads');
      const request = store.getAll();
      
      return await this.promisifyRequest(request);
    } catch (error) {
      console.error('Failed to get pending uploads:', error);
      return [];
    }
  }

  /**
   * Remove pending upload
   * @param {string} tempId - Temporary upload ID
   */
  async removePendingUpload(tempId) {
    try {
      const transaction = this.db.transaction(['pendingUploads'], 'readwrite');
      const store = transaction.objectStore('pendingUploads');
      
      await this.promisifyRequest(store.delete(tempId));
      this.syncQueue.delete(tempId);
      
      console.log('Pending upload removed:', tempId);
    } catch (error) {
      console.error('Failed to remove pending upload:', error);
    }
  }

  /**
   * Store app setting
   * @param {string} key - Setting key
   * @param {any} value - Setting value
   */
  async storeSetting(key, value) {
    try {
      const transaction = this.db.transaction(['settings'], 'readwrite');
      const store = transaction.objectStore('settings');
      
      await this.promisifyRequest(store.put({ key, value }));
      console.log('Setting stored:', key);
    } catch (error) {
      console.error('Failed to store setting:', error);
    }
  }

  /**
   * Get app setting
   * @param {string} key - Setting key
   * @param {any} defaultValue - Default value if not found
   * @returns {Promise<any>} Setting value
   */
  async getSetting(key, defaultValue = null) {
    try {
      const transaction = this.db.transaction(['settings'], 'readonly');
      const store = transaction.objectStore('settings');
      const request = store.get(key);
      const result = await this.promisifyRequest(request);
      
      return result ? result.value : defaultValue;
    } catch (error) {
      console.error('Failed to get setting:', error);
      return defaultValue;
    }
  }

  /**
   * Sync pending data when online
   */
  async syncPendingData() {
    if (!this.isOnline || this.syncInProgress) {
      return;
    }

    this.syncInProgress = true;

    try {
      // Sync pending messages
      await this.syncPendingMessages();
      
      // Sync pending uploads
      await this.syncPendingUploads();
      
      // Sync pending status updates
      await this.syncPendingStatusUpdates();
      
      console.log('Pending data sync completed');
    } catch (error) {
      console.error('Failed to sync pending data:', error);
    } finally {
      this.syncInProgress = false;
    }
  }

  /**
   * Sync pending messages
   */
  async syncPendingMessages() {
    try {
      const pendingMessages = await this.getPendingMessages();
      
      for (const message of pendingMessages) {
        try {
          const result = await window.RealtimeManager.sendMessage({
            receiverId: message.receiver_id,
            content: message.content,
            type: message.type || 'text',
            metadata: message.metadata || {}
          });

          if (result.success) {
            // Store the actual message with real ID
            await this.storeMessage(result.message);
            
            // Remove pending message
            await this.removePendingMessage(message.tempId);
            
            console.log('Message synced successfully:', message.tempId);
          }
        } catch (error) {
          console.error('Failed to sync message:', message.tempId, error);
        }
      }
    } catch (error) {
      console.error('Failed to sync pending messages:', error);
    }
  }

  /**
   * Sync pending uploads
   */
  async syncPendingUploads() {
    try {
      const pendingUploads = await this.getPendingUploads();
      
      for (const upload of pendingUploads) {
        try {
          // This would need to be implemented based on your upload logic
          console.log('Syncing upload:', upload.tempId);
          
          // Remove pending upload on success
          await this.removePendingUpload(upload.tempId);
        } catch (error) {
          console.error('Failed to sync upload:', upload.tempId, error);
        }
      }
    } catch (error) {
      console.error('Failed to sync pending uploads:', error);
    }
  }

  /**
   * Sync pending status updates
   */
  async syncPendingStatusUpdates() {
    try {
      // Implementation would sync status updates
      console.log('Syncing status updates...');
    } catch (error) {
      console.error('Failed to sync pending status updates:', error);
    }
  }

  /**
   * Sync user data (friends, requests, etc.)
   */
  async syncUserData() {
    if (!this.isOnline) {
      return;
    }

    try {
      // Sync friends
      const friendsResult = await window.RealtimeManager.getFriends();
      if (friendsResult.success) {
        await this.storeFriends(friendsResult.friends);
      }

      // Sync friend requests
      const requestsResult = await window.RealtimeManager.getFriendRequests('received');
      if (requestsResult.success) {
        await this.storeFriendRequests(requestsResult.requests);
      }

      console.log('User data synced successfully');
    } catch (error) {
      console.error('Failed to sync user data:', error);
    }
  }

  /**
   * Clear user data on logout
   */
  async clearUserData() {
    try {
      const stores = ['messages', 'friends', 'friendRequests', 'profiles', 'pendingMessages', 'pendingUploads'];
      const transaction = this.db.transaction(stores, 'readwrite');
      
      for (const storeName of stores) {
        const store = transaction.objectStore(storeName);
        await this.promisifyRequest(store.clear());
      }
      
      this.syncQueue.clear();
      console.log('User data cleared');
    } catch (error) {
      console.error('Failed to clear user data:', error);
    }
  }

  /**
   * Get chat ID for two users
   * @param {string} userId1 - First user ID
   * @param {string} userId2 - Second user ID
   * @returns {string} Chat ID
   */
  getChatId(userId1, userId2) {
    return [userId1, userId2].sort().join('-');
  }

  /**
   * Convert IndexedDB request to Promise
   * @param {IDBRequest} request - IndexedDB request
   * @returns {Promise} Promise that resolves with request result
   */
  promisifyRequest(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Notify other components about connection changes
   * @param {boolean} isOnline - Whether app is online
   */
  notifyConnectionChange(isOnline) {
    // Dispatch custom event
    window.dispatchEvent(new CustomEvent('connectionchange', {
      detail: { isOnline }
    }));
  }

  /**
   * Get database statistics
   * @returns {Promise<Object>} Database statistics
   */
  async getDatabaseStats() {
    try {
      const stats = {};
      const storeNames = ['messages', 'friends', 'friendRequests', 'profiles', 'pendingMessages', 'pendingUploads'];
      
      for (const storeName of storeNames) {
        const transaction = this.db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        const countRequest = store.count();
        stats[storeName] = await this.promisifyRequest(countRequest);
      }
      
      return stats;
    } catch (error) {
      console.error('Failed to get database stats:', error);
      return {};
    }
  }

  /**
   * Check if app is online
   * @returns {boolean} Whether app is online
   */
  isAppOnline() {
    return this.isOnline;
  }

  /**
   * Cleanup resources
   */
  destroy() {
    window.removeEventListener('online', this.handleOnline);
    window.removeEventListener('offline', this.handleOffline);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    
    if (this.db) {
      this.db.close();
      this.db = null;
    }
    
    this.syncQueue.clear();
    this.isInitialized = false;
  }
}

// Create global offline manager instance
window.OfflineManager = new OfflineManager();

// Initialize offline manager when auth manager is ready
window.AuthManager.addAuthListener(async (event, user) => {
  if (event === 'signedIn' && user) {
    try {
      await window.OfflineManager.initialize();
    } catch (error) {
      console.error('Failed to initialize OfflineManager:', error);
    }
  } else if (event === 'signedOut') {
    window.OfflineManager.destroy();
  }
});

console.log('Offline manager loaded');

