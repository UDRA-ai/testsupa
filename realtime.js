/**
 * Real-time Module for Community Z
 * Handles real-time messaging, friend management, and live updates
 */

class RealtimeManager {
  constructor() {
    this.subscriptions = new Map();
    this.messageListeners = new Set();
    this.friendListeners = new Set();
    this.statusListeners = new Set();
    this.typingListeners = new Set();
    this.isInitialized = false;
    this.currentChatId = null;
    this.typingUsers = new Map();
    this.typingTimeouts = new Map();

    // Bind methods
    this.handleMessage = this.handleMessage.bind(this);
    this.handleFriendUpdate = this.handleFriendUpdate.bind(this);
    this.handleStatusUpdate = this.handleStatusUpdate.bind(this);
    this.handleTypingUpdate = this.handleTypingUpdate.bind(this);
  }

  /**
   * Initialize the realtime manager
   */
  async initialize() {
    if (this.isInitialized) {
      return;
    }

    try {
      const user = window.AuthManager.getCurrentUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      // Subscribe to user's messages
      await this.subscribeToMessages(user.id);
      
      // Subscribe to friend requests and updates
      await this.subscribeToFriends(user.id);
      
      // Subscribe to user status updates
      await this.subscribeToUserStatus();
      
      // Subscribe to typing indicators
      await this.subscribeToTyping();

      this.isInitialized = true;
      console.log('RealtimeManager initialized successfully');
    } catch (error) {
      console.error('Failed to initialize RealtimeManager:', error);
      throw error;
    }
  }

  /**
   * Subscribe to messages for the current user
   * @param {string} userId - Current user ID
   */
  async subscribeToMessages(userId) {
    try {
      const client = window.SupabaseClient.getClient();
      
      // Subscribe to messages where user is sender or receiver
      const subscription = client
        .channel('messages')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'messages',
            filter: `or(sender_id.eq.${userId},receiver_id.eq.${userId})`
          },
          this.handleMessage
        )
        .subscribe();

      this.subscriptions.set('messages', subscription);
      console.log('Subscribed to messages');
    } catch (error) {
      console.error('Failed to subscribe to messages:', error);
    }
  }

  /**
   * Subscribe to friend requests and updates
   * @param {string} userId - Current user ID
   */
  async subscribeToFriends(userId) {
    try {
      const client = window.SupabaseClient.getClient();
      
      // Subscribe to friend requests
      const friendRequestsSubscription = client
        .channel('friend_requests')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'friend_requests',
            filter: `or(requester_id.eq.${userId},requested_id.eq.${userId})`
          },
          this.handleFriendUpdate
        )
        .subscribe();

      // Subscribe to friendships
      const friendshipsSubscription = client
        .channel('friendships')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'friendships',
            filter: `or(user1_id.eq.${userId},user2_id.eq.${userId})`
          },
          this.handleFriendUpdate
        )
        .subscribe();

      this.subscriptions.set('friend_requests', friendRequestsSubscription);
      this.subscriptions.set('friendships', friendshipsSubscription);
      console.log('Subscribed to friend updates');
    } catch (error) {
      console.error('Failed to subscribe to friend updates:', error);
    }
  }

  /**
   * Subscribe to user status updates
   */
  async subscribeToUserStatus() {
    try {
      const client = window.SupabaseClient.getClient();
      
      const subscription = client
        .channel('user_status')
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'profiles'
          },
          this.handleStatusUpdate
        )
        .subscribe();

      this.subscriptions.set('user_status', subscription);
      console.log('Subscribed to user status updates');
    } catch (error) {
      console.error('Failed to subscribe to user status updates:', error);
    }
  }

  /**
   * Subscribe to typing indicators
   */
  async subscribeToTyping() {
    try {
      const client = window.SupabaseClient.getClient();
      
      const subscription = client
        .channel('typing_indicators')
        .on('broadcast', { event: 'typing' }, this.handleTypingUpdate)
        .subscribe();

      this.subscriptions.set('typing', subscription);
      console.log('Subscribed to typing indicators');
    } catch (error) {
      console.error('Failed to subscribe to typing indicators:', error);
    }
  }

  /**
   * Handle incoming message updates
   * @param {Object} payload - Message payload
   */
  handleMessage(payload) {
    console.log('Message update:', payload.eventType, payload.new);
    
    const message = payload.new || payload.old;
    const event = payload.eventType.toLowerCase();
    
    // Notify message listeners
    this.messageListeners.forEach(listener => {
      try {
        listener(event, message);
      } catch (error) {
        console.error('Error in message listener:', error);
      }
    });
  }

  /**
   * Handle friend request/friendship updates
   * @param {Object} payload - Friend update payload
   */
  handleFriendUpdate(payload) {
    console.log('Friend update:', payload.eventType, payload.new);
    
    const data = payload.new || payload.old;
    const event = payload.eventType.toLowerCase();
    
    // Notify friend listeners
    this.friendListeners.forEach(listener => {
      try {
        listener(event, data);
      } catch (error) {
        console.error('Error in friend listener:', error);
      }
    });
  }

  /**
   * Handle user status updates
   * @param {Object} payload - Status update payload
   */
  handleStatusUpdate(payload) {
    const profile = payload.new;
    if (!profile) return;
    
    console.log('Status update:', profile.id, profile.status, profile.is_online);
    
    // Notify status listeners
    this.statusListeners.forEach(listener => {
      try {
        listener('status_update', profile);
      } catch (error) {
        console.error('Error in status listener:', error);
      }
    });
  }

  /**
   * Handle typing indicator updates
   * @param {Object} payload - Typing update payload
   */
  handleTypingUpdate(payload) {
    const { user_id, chat_id, is_typing, timestamp } = payload.payload;
    
    console.log('Typing update:', user_id, chat_id, is_typing);
    
    // Update typing users map
    const key = `${chat_id}-${user_id}`;
    
    if (is_typing) {
      this.typingUsers.set(key, { user_id, chat_id, timestamp });
      
      // Clear existing timeout
      if (this.typingTimeouts.has(key)) {
        clearTimeout(this.typingTimeouts.get(key));
      }
      
      // Set timeout to clear typing indicator
      const timeout = setTimeout(() => {
        this.typingUsers.delete(key);
        this.typingTimeouts.delete(key);
        this.notifyTypingListeners(chat_id);
      }, 3000); // 3 seconds timeout
      
      this.typingTimeouts.set(key, timeout);
    } else {
      this.typingUsers.delete(key);
      if (this.typingTimeouts.has(key)) {
        clearTimeout(this.typingTimeouts.get(key));
        this.typingTimeouts.delete(key);
      }
    }
    
    this.notifyTypingListeners(chat_id);
  }

  /**
   * Notify typing listeners
   * @param {string} chatId - Chat ID
   */
  notifyTypingListeners(chatId) {
    const typingUsers = Array.from(this.typingUsers.values())
      .filter(typing => typing.chat_id === chatId)
      .map(typing => typing.user_id);
    
    this.typingListeners.forEach(listener => {
      try {
        listener(chatId, typingUsers);
      } catch (error) {
        console.error('Error in typing listener:', error);
      }
    });
  }

  /**
   * Send a message
   * @param {Object} messageData - Message data
   * @returns {Promise<Object>} Result object
   */
  async sendMessage({ receiverId, content, type = 'text', metadata = {} }) {
    try {
      const user = window.AuthManager.getCurrentUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const client = window.SupabaseClient.getClient();
      
      const message = {
        sender_id: user.id,
        receiver_id: receiverId,
        content: content.trim(),
        type,
        metadata,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await client
        .from('messages')
        .insert(message)
        .select()
        .single();

      if (error) {
        throw error;
      }

      // Stop typing indicator
      await this.sendTypingIndicator(receiverId, false);

      return {
        success: true,
        message: data
      };
    } catch (error) {
      console.error('Failed to send message:', error);
      return {
        success: false,
        error: window.SupabaseClient.handleError(error)
      };
    }
  }

  /**
   * Mark messages as read
   * @param {string} senderId - Sender ID
   * @returns {Promise<Object>} Result object
   */
  async markMessagesAsRead(senderId) {
    try {
      const user = window.AuthManager.getCurrentUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const client = window.SupabaseClient.getClient();
      
      const { error } = await client
        .from('messages')
        .update({ 
          read_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('sender_id', senderId)
        .eq('receiver_id', user.id)
        .is('read_at', null);

      if (error) {
        throw error;
      }

      return {
        success: true
      };
    } catch (error) {
      console.error('Failed to mark messages as read:', error);
      return {
        success: false,
        error: window.SupabaseClient.handleError(error)
      };
    }
  }

  /**
   * Get chat messages
   * @param {string} userId - Other user ID
   * @param {number} limit - Number of messages to fetch
   * @param {string} before - Fetch messages before this timestamp
   * @returns {Promise<Object>} Result object
   */
  async getChatMessages(userId, limit = 50, before = null) {
    try {
      const user = window.AuthManager.getCurrentUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const client = window.SupabaseClient.getClient();
      
      let query = client
        .from('messages')
        .select(`
          *,
          sender:profiles!messages_sender_id_fkey(id, username, full_name, avatar_url),
          receiver:profiles!messages_receiver_id_fkey(id, username, full_name, avatar_url)
        `)
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${userId}),and(sender_id.eq.${userId},receiver_id.eq.${user.id})`)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (before) {
        query = query.lt('created_at', before);
      }

      const { data, error } = await query;

      if (error) {
        throw error;
      }

      return {
        success: true,
        messages: data.reverse() // Reverse to get chronological order
      };
    } catch (error) {
      console.error('Failed to get chat messages:', error);
      return {
        success: false,
        error: window.SupabaseClient.handleError(error)
      };
    }
  }

  /**
   * Send typing indicator
   * @param {string} receiverId - Receiver ID
   * @param {boolean} isTyping - Whether user is typing
   */
  async sendTypingIndicator(receiverId, isTyping) {
    try {
      const user = window.AuthManager.getCurrentUser();
      if (!user) return;

      const client = window.SupabaseClient.getClient();
      const chatId = [user.id, receiverId].sort().join('-');
      
      const subscription = this.subscriptions.get('typing');
      if (subscription) {
        await subscription.send({
          type: 'broadcast',
          event: 'typing',
          payload: {
            user_id: user.id,
            chat_id: chatId,
            is_typing: isTyping,
            timestamp: new Date().toISOString()
          }
        });
      }
    } catch (error) {
      console.error('Failed to send typing indicator:', error);
    }
  }

  /**
   * Send friend request
   * @param {string} userId - User ID to send request to
   * @returns {Promise<Object>} Result object
   */
  async sendFriendRequest(userId) {
    try {
      const user = window.AuthManager.getCurrentUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      if (user.id === userId) {
        throw new Error('Cannot send friend request to yourself');
      }

      const client = window.SupabaseClient.getClient();
      
      // Check if request already exists
      const { data: existingRequest } = await client
        .from('friend_requests')
        .select('*')
        .or(`and(requester_id.eq.${user.id},requested_id.eq.${userId}),and(requester_id.eq.${userId},requested_id.eq.${user.id})`)
        .single();

      if (existingRequest) {
        throw new Error('Friend request already exists');
      }

      // Check if already friends
      const { data: existingFriendship } = await client
        .from('friendships')
        .select('*')
        .or(`and(user1_id.eq.${user.id},user2_id.eq.${userId}),and(user1_id.eq.${userId},user2_id.eq.${user.id})`)
        .single();

      if (existingFriendship) {
        throw new Error('Already friends with this user');
      }

      // Send friend request
      const { data, error } = await client
        .from('friend_requests')
        .insert({
          requester_id: user.id,
          requested_id: userId,
          status: 'pending',
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        throw error;
      }

      return {
        success: true,
        request: data
      };
    } catch (error) {
      console.error('Failed to send friend request:', error);
      return {
        success: false,
        error: window.SupabaseClient.handleError(error)
      };
    }
  }

  /**
   * Respond to friend request
   * @param {string} requestId - Friend request ID
   * @param {string} action - 'accept' or 'reject'
   * @returns {Promise<Object>} Result object
   */
  async respondToFriendRequest(requestId, action) {
    try {
      const user = window.AuthManager.getCurrentUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const client = window.SupabaseClient.getClient();
      
      // Get the friend request
      const { data: request, error: requestError } = await client
        .from('friend_requests')
        .select('*')
        .eq('id', requestId)
        .eq('requested_id', user.id)
        .eq('status', 'pending')
        .single();

      if (requestError || !request) {
        throw new Error('Friend request not found');
      }

      if (action === 'accept') {
        // Create friendship
        const { error: friendshipError } = await client
          .from('friendships')
          .insert({
            user1_id: request.requester_id,
            user2_id: request.requested_id,
            created_at: new Date().toISOString()
          });

        if (friendshipError) {
          throw friendshipError;
        }

        // Update request status
        const { error: updateError } = await client
          .from('friend_requests')
          .update({ 
            status: 'accepted',
            updated_at: new Date().toISOString()
          })
          .eq('id', requestId);

        if (updateError) {
          throw updateError;
        }
      } else if (action === 'reject') {
        // Update request status
        const { error: updateError } = await client
          .from('friend_requests')
          .update({ 
            status: 'rejected',
            updated_at: new Date().toISOString()
          })
          .eq('id', requestId);

        if (updateError) {
          throw updateError;
        }
      } else {
        throw new Error('Invalid action. Must be "accept" or "reject"');
      }

      return {
        success: true,
        action
      };
    } catch (error) {
      console.error('Failed to respond to friend request:', error);
      return {
        success: false,
        error: window.SupabaseClient.handleError(error)
      };
    }
  }

  /**
   * Get friends list
   * @returns {Promise<Object>} Result object
   */
  async getFriends() {
    try {
      const user = window.AuthManager.getCurrentUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const client = window.SupabaseClient.getClient();
      
      const { data, error } = await client
        .from('friendships')
        .select(`
          *,
          user1:profiles!friendships_user1_id_fkey(id, username, full_name, avatar_url, status, is_online, last_seen),
          user2:profiles!friendships_user2_id_fkey(id, username, full_name, avatar_url, status, is_online, last_seen)
        `)
        .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`);

      if (error) {
        throw error;
      }

      // Map to get the friend (not the current user)
      const friends = data.map(friendship => {
        const friend = friendship.user1_id === user.id ? friendship.user2 : friendship.user1;
        return {
          ...friend,
          friendshipId: friendship.id,
          friendsSince: friendship.created_at
        };
      });

      return {
        success: true,
        friends
      };
    } catch (error) {
      console.error('Failed to get friends:', error);
      return {
        success: false,
        error: window.SupabaseClient.handleError(error)
      };
    }
  }

  /**
   * Get friend requests
   * @param {string} type - 'sent' or 'received'
   * @returns {Promise<Object>} Result object
   */
  async getFriendRequests(type = 'received') {
    try {
      const user = window.AuthManager.getCurrentUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const client = window.SupabaseClient.getClient();
      
      let query = client
        .from('friend_requests')
        .select(`
          *,
          requester:profiles!friend_requests_requester_id_fkey(id, username, full_name, avatar_url),
          requested:profiles!friend_requests_requested_id_fkey(id, username, full_name, avatar_url)
        `)
        .eq('status', 'pending');

      if (type === 'sent') {
        query = query.eq('requester_id', user.id);
      } else {
        query = query.eq('requested_id', user.id);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      return {
        success: true,
        requests: data
      };
    } catch (error) {
      console.error('Failed to get friend requests:', error);
      return {
        success: false,
        error: window.SupabaseClient.handleError(error)
      };
    }
  }

  /**
   * Search users
   * @param {string} query - Search query
   * @param {number} limit - Number of results to return
   * @returns {Promise<Object>} Result object
   */
  async searchUsers(query, limit = 10) {
    try {
      const user = window.AuthManager.getCurrentUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const client = window.SupabaseClient.getClient();
      
      const { data, error } = await client
        .from('profiles')
        .select('id, username, full_name, avatar_url, bio')
        .neq('id', user.id)
        .or(`username.ilike.%${query}%,full_name.ilike.%${query}%`)
        .limit(limit);

      if (error) {
        throw error;
      }

      return {
        success: true,
        users: data
      };
    } catch (error) {
      console.error('Failed to search users:', error);
      return {
        success: false,
        error: window.SupabaseClient.handleError(error)
      };
    }
  }

  /**
   * Add message listener
   * @param {Function} listener - Listener function
   */
  addMessageListener(listener) {
    this.messageListeners.add(listener);
  }

  /**
   * Remove message listener
   * @param {Function} listener - Listener function
   */
  removeMessageListener(listener) {
    this.messageListeners.delete(listener);
  }

  /**
   * Add friend listener
   * @param {Function} listener - Listener function
   */
  addFriendListener(listener) {
    this.friendListeners.add(listener);
  }

  /**
   * Remove friend listener
   * @param {Function} listener - Listener function
   */
  removeFriendListener(listener) {
    this.friendListeners.delete(listener);
  }

  /**
   * Add status listener
   * @param {Function} listener - Listener function
   */
  addStatusListener(listener) {
    this.statusListeners.add(listener);
  }

  /**
   * Remove status listener
   * @param {Function} listener - Listener function
   */
  removeStatusListener(listener) {
    this.statusListeners.delete(listener);
  }

  /**
   * Add typing listener
   * @param {Function} listener - Listener function
   */
  addTypingListener(listener) {
    this.typingListeners.add(listener);
  }

  /**
   * Remove typing listener
   * @param {Function} listener - Listener function
   */
  removeTypingListener(listener) {
    this.typingListeners.delete(listener);
  }

  /**
   * Set current chat
   * @param {string} chatId - Chat ID
   */
  setCurrentChat(chatId) {
    this.currentChatId = chatId;
  }

  /**
   * Get current chat
   * @returns {string|null} Current chat ID
   */
  getCurrentChat() {
    return this.currentChatId;
  }

  /**
   * Cleanup resources
   */
  destroy() {
    // Unsubscribe from all subscriptions
    this.subscriptions.forEach((subscription, key) => {
      try {
        subscription.unsubscribe();
      } catch (error) {
        console.error(`Failed to unsubscribe from ${key}:`, error);
      }
    });
    
    this.subscriptions.clear();
    
    // Clear all listeners
    this.messageListeners.clear();
    this.friendListeners.clear();
    this.statusListeners.clear();
    this.typingListeners.clear();
    
    // Clear typing timeouts
    this.typingTimeouts.forEach(timeout => clearTimeout(timeout));
    this.typingTimeouts.clear();
    this.typingUsers.clear();
    
    this.isInitialized = false;
    this.currentChatId = null;
  }
}

// Create global realtime manager instance
window.RealtimeManager = new RealtimeManager();

// Initialize realtime manager when auth state changes
window.AuthManager.addAuthListener(async (event, user) => {
  if (event === 'signedIn' && user) {
    try {
      await window.RealtimeManager.initialize();
    } catch (error) {
      console.error('Failed to initialize RealtimeManager:', error);
    }
  } else if (event === 'signedOut') {
    window.RealtimeManager.destroy();
  }
});

console.log('Realtime module loaded');

