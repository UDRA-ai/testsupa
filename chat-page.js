/**
 * Chat Page Manager for Community Z
 * Handles messaging interface, real-time chat, and message management
 */

class ChatPageManager {
  constructor() {
    this.currentChatUserId = null;
    this.currentChatUser = null;
    this.messages = [];
    this.isLoading = false;
    this.isTyping = false;
    this.typingTimeout = null;
    this.typingUsers = [];
    this.messageContainer = null;
    this.messageInput = null;
    this.elements = {};
    this.isInitialized = false;
    this.lastMessageTime = null;
    this.unreadMessages = new Map();

    // Bind methods
    this.handleMessageSubmit = this.handleMessageSubmit.bind(this);
    this.handleInputChange = this.handleInputChange.bind(this);
    this.handleInputKeyDown = this.handleInputKeyDown.bind(this);
    this.handleRealtimeMessage = this.handleRealtimeMessage.bind(this);
    this.handleTypingUpdate = this.handleTypingUpdate.bind(this);
    this.handleScroll = this.handleScroll.bind(this);
    this.handleFileSelect = this.handleFileSelect.bind(this);
    this.handleEmojiSelect = this.handleEmojiSelect.bind(this);
  }

  /**
   * Initialize the chat page
   * @param {string} userId - User ID to chat with
   */
  async initialize(userId = null) {
    try {
      this.cacheElements();
      this.setupEventListeners();
      this.setupRealtimeListeners();

      if (userId) {
        await this.openChat(userId);
      } else {
        this.showChatSelection();
      }

      this.isInitialized = true;
      console.log('ChatPageManager initialized successfully');
    } catch (error) {
      console.error('Failed to initialize ChatPageManager:', error);
    }
  }

  /**
   * Cache DOM elements
   */
  cacheElements() {
    this.elements = {
      // Chat containers
      chatSelection: document.getElementById('chat-selection'),
      chatContainer: document.getElementById('chat-container'),
      chatHeader: document.getElementById('chat-header'),
      messagesContainer: document.getElementById('messages-container'),
      messagesList: document.getElementById('messages-list'),
      
      // Chat header elements
      chatUserAvatar: document.getElementById('chat-user-avatar'),
      chatUserName: document.getElementById('chat-user-name'),
      chatUserStatus: document.getElementById('chat-user-status'),
      chatActions: document.getElementById('chat-actions'),
      
      // Message input
      messageForm: document.getElementById('message-form'),
      messageInput: document.getElementById('message-input'),
      sendButton: document.getElementById('send-button'),
      
      // Message input actions
      attachButton: document.getElementById('attach-button'),
      emojiButton: document.getElementById('emoji-button'),
      fileInput: document.getElementById('file-input'),
      
      // Typing indicator
      typingIndicator: document.getElementById('typing-indicator'),
      
      // Loading states
      loadingSpinner: document.getElementById('chat-loading'),
      
      // Sidebar (if exists)
      chatSidebar: document.getElementById('chat-sidebar'),
      recentChats: document.getElementById('recent-chats')
    };

    // Cache frequently used elements
    this.messageContainer = this.elements.messagesContainer;
    this.messageInput = this.elements.messageInput;
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Message form submission
    if (this.elements.messageForm) {
      this.elements.messageForm.addEventListener('submit', this.handleMessageSubmit);
    }

    // Message input events
    if (this.messageInput) {
      this.messageInput.addEventListener('input', this.handleInputChange);
      this.messageInput.addEventListener('keydown', this.handleInputKeyDown);
      this.messageInput.addEventListener('paste', this.handlePaste.bind(this));
    }

    // File attachment
    if (this.elements.attachButton) {
      this.elements.attachButton.addEventListener('click', () => {
        this.elements.fileInput?.click();
      });
    }

    if (this.elements.fileInput) {
      this.elements.fileInput.addEventListener('change', this.handleFileSelect);
    }

    // Emoji picker
    if (this.elements.emojiButton) {
      this.elements.emojiButton.addEventListener('click', this.toggleEmojiPicker.bind(this));
    }

    // Scroll events for loading more messages
    if (this.messageContainer) {
      this.messageContainer.addEventListener('scroll', this.handleScroll);
    }

    // Chat actions
    document.addEventListener('click', (e) => {
      if (e.target.matches('.chat-action-button') || e.target.closest('.chat-action-button')) {
        this.handleChatAction(e);
      }

      if (e.target.matches('.message-action-button') || e.target.closest('.message-action-button')) {
        this.handleMessageAction(e);
      }

      if (e.target.matches('.recent-chat-item') || e.target.closest('.recent-chat-item')) {
        this.handleRecentChatClick(e);
      }
    });

    // Handle page visibility for read receipts
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.currentChatUserId) {
        this.markMessagesAsRead();
      }
    });

    // Handle window focus for read receipts
    window.addEventListener('focus', () => {
      if (this.currentChatUserId) {
        this.markMessagesAsRead();
      }
    });
  }

  /**
   * Setup realtime listeners
   */
  setupRealtimeListeners() {
    // Listen for new messages
    window.RealtimeManager.addMessageListener(this.handleRealtimeMessage);
    
    // Listen for typing indicators
    window.RealtimeManager.addTypingListener(this.handleTypingUpdate);
  }

  /**
   * Open chat with specific user
   * @param {string} userId - User ID to chat with
   */
  async openChat(userId) {
    if (this.currentChatUserId === userId) {
      return;
    }

    try {
      this.setLoading(true);
      this.currentChatUserId = userId;

      // Get user information
      await this.loadChatUser(userId);
      
      // Load chat messages
      await this.loadMessages();
      
      // Update UI
      this.showChatContainer();
      this.updateChatHeader();
      this.renderMessages();
      
      // Mark messages as read
      await this.markMessagesAsRead();
      
      // Set current chat in realtime manager
      window.RealtimeManager.setCurrentChat(this.getChatId(userId));
      
      // Focus message input
      if (this.messageInput) {
        this.messageInput.focus();
      }

      console.log('Chat opened with user:', userId);
    } catch (error) {
      console.error('Failed to open chat:', error);
      this.showError('Failed to open chat. Please try again.');
    } finally {
      this.setLoading(false);
    }
  }

  /**
   * Load chat user information
   * @param {string} userId - User ID
   */
  async loadChatUser(userId) {
    try {
      // Get user from friends list first
      const friendsResult = await window.RealtimeManager.getFriends();
      if (friendsResult.success) {
        this.currentChatUser = friendsResult.friends.find(friend => friend.id === userId);
      }

      // If not found in friends, search for user
      if (!this.currentChatUser) {
        const searchResult = await window.RealtimeManager.searchUsers(userId, 1);
        if (searchResult.success && searchResult.users.length > 0) {
          this.currentChatUser = searchResult.users[0];
        }
      }

      // Fallback user object
      if (!this.currentChatUser) {
        this.currentChatUser = {
          id: userId,
          username: 'Unknown User',
          full_name: 'Unknown User',
          avatar_url: null,
          status: 'offline',
          is_online: false
        };
      }
    } catch (error) {
      console.error('Failed to load chat user:', error);
    }
  }

  /**
   * Load chat messages
   * @param {string} before - Load messages before this timestamp
   */
  async loadMessages(before = null) {
    try {
      const result = await window.RealtimeManager.getChatMessages(
        this.currentChatUserId,
        50,
        before
      );

      if (result.success) {
        if (before) {
          // Prepend older messages
          this.messages = [...result.messages, ...this.messages];
        } else {
          // Replace all messages
          this.messages = result.messages;
        }
        
        console.log('Loaded messages:', this.messages.length);
      } else {
        console.error('Failed to load messages:', result.error);
      }
    } catch (error) {
      console.error('Load messages error:', error);
    }
  }

  /**
   * Handle message form submission
   * @param {Event} event - Submit event
   */
  async handleMessageSubmit(event) {
    event.preventDefault();

    if (!this.messageInput || !this.currentChatUserId) {
      return;
    }

    const content = this.messageInput.value.trim();
    if (!content) {
      return;
    }

    try {
      // Clear input immediately for better UX
      this.messageInput.value = '';
      this.adjustInputHeight();

      // Send message
      const result = await window.RealtimeManager.sendMessage({
        receiverId: this.currentChatUserId,
        content,
        type: 'text'
      });

      if (!result.success) {
        // Restore message on error
        this.messageInput.value = content;
        this.showError(result.error);
      }
    } catch (error) {
      console.error('Send message error:', error);
      this.messageInput.value = content;
      this.showError('Failed to send message. Please try again.');
    }
  }

  /**
   * Handle input change for typing indicators
   * @param {Event} event - Input event
   */
  handleInputChange(event) {
    const content = event.target.value;
    
    // Adjust input height
    this.adjustInputHeight();
    
    // Handle typing indicator
    if (content.trim() && !this.isTyping) {
      this.isTyping = true;
      window.RealtimeManager.sendTypingIndicator(this.currentChatUserId, true);
    } else if (!content.trim() && this.isTyping) {
      this.isTyping = false;
      window.RealtimeManager.sendTypingIndicator(this.currentChatUserId, false);
    }

    // Clear typing timeout
    if (this.typingTimeout) {
      clearTimeout(this.typingTimeout);
    }

    // Set new timeout to stop typing indicator
    if (this.isTyping) {
      this.typingTimeout = setTimeout(() => {
        this.isTyping = false;
        window.RealtimeManager.sendTypingIndicator(this.currentChatUserId, false);
      }, 2000);
    }
  }

  /**
   * Handle input key down events
   * @param {Event} event - Keydown event
   */
  handleInputKeyDown(event) {
    // Send message on Enter (without Shift)
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.elements.messageForm?.dispatchEvent(new Event('submit'));
    }
  }

  /**
   * Handle paste events
   * @param {Event} event - Paste event
   */
  async handlePaste(event) {
    const items = event.clipboardData?.items;
    if (!items) return;

    for (const item of items) {
      if (item.type.startsWith('image/')) {
        event.preventDefault();
        const file = item.getAsFile();
        if (file) {
          await this.handleImageUpload(file);
        }
      }
    }
  }

  /**
   * Handle file selection
   * @param {Event} event - Change event
   */
  async handleFileSelect(event) {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    for (const file of files) {
      if (file.type.startsWith('image/')) {
        await this.handleImageUpload(file);
      } else {
        await this.handleFileUpload(file);
      }
    }

    // Clear file input
    event.target.value = '';
  }

  /**
   * Handle image upload
   * @param {File} file - Image file
   */
  async handleImageUpload(file) {
    try {
      this.showUploadProgress('Uploading image...');

      const result = await window.StorageManager.uploadFile(file, {
        category: 'image',
        bucket: window.StorageManager.buckets.messages
      });

      if (result.success) {
        // Send image message
        await window.RealtimeManager.sendMessage({
          receiverId: this.currentChatUserId,
          content: result.data.originalName,
          type: 'image',
          metadata: {
            url: result.data.publicUrl,
            size: result.data.size,
            fileName: result.data.fileName
          }
        });
      } else {
        this.showError(result.error);
      }
    } catch (error) {
      console.error('Image upload error:', error);
      this.showError('Failed to upload image. Please try again.');
    } finally {
      this.hideUploadProgress();
    }
  }

  /**
   * Handle file upload
   * @param {File} file - File to upload
   */
  async handleFileUpload(file) {
    try {
      this.showUploadProgress(`Uploading ${file.name}...`);

      const result = await window.StorageManager.uploadFile(file, {
        category: 'document',
        bucket: window.StorageManager.buckets.messages
      });

      if (result.success) {
        // Send file message
        await window.RealtimeManager.sendMessage({
          receiverId: this.currentChatUserId,
          content: result.data.originalName,
          type: 'file',
          metadata: {
            url: result.data.publicUrl,
            size: result.data.size,
            fileName: result.data.fileName,
            mimeType: result.data.type
          }
        });
      } else {
        this.showError(result.error);
      }
    } catch (error) {
      console.error('File upload error:', error);
      this.showError('Failed to upload file. Please try again.');
    } finally {
      this.hideUploadProgress();
    }
  }

  /**
   * Handle realtime message updates
   * @param {string} event - Event type
   * @param {Object} message - Message object
   */
  handleRealtimeMessage(event, message) {
    if (!this.currentChatUserId) return;

    // Check if message is for current chat
    const isCurrentChat = (
      (message.sender_id === this.currentChatUserId && message.receiver_id === window.AuthManager.getCurrentUser()?.id) ||
      (message.sender_id === window.AuthManager.getCurrentUser()?.id && message.receiver_id === this.currentChatUserId)
    );

    if (!isCurrentChat) return;

    switch (event) {
      case 'insert':
        this.addMessage(message);
        
        // Mark as read if message is from other user and page is visible
        if (message.sender_id === this.currentChatUserId && !document.hidden) {
          this.markMessagesAsRead();
        }
        break;

      case 'update':
        this.updateMessage(message);
        break;

      case 'delete':
        this.removeMessage(message.id);
        break;
    }
  }

  /**
   * Handle typing indicator updates
   * @param {string} chatId - Chat ID
   * @param {Array} typingUserIds - Array of typing user IDs
   */
  handleTypingUpdate(chatId, typingUserIds) {
    const currentChatId = this.getChatId(this.currentChatUserId);
    if (chatId !== currentChatId) return;

    // Filter out current user
    const currentUserId = window.AuthManager.getCurrentUser()?.id;
    this.typingUsers = typingUserIds.filter(userId => userId !== currentUserId);

    this.updateTypingIndicator();
  }

  /**
   * Handle scroll events for loading more messages
   * @param {Event} event - Scroll event
   */
  async handleScroll(event) {
    const container = event.target;
    
    // Load more messages when scrolled to top
    if (container.scrollTop === 0 && this.messages.length > 0) {
      const oldestMessage = this.messages[0];
      const scrollHeight = container.scrollHeight;
      
      await this.loadMessages(oldestMessage.created_at);
      
      // Maintain scroll position
      const newScrollHeight = container.scrollHeight;
      container.scrollTop = newScrollHeight - scrollHeight;
    }
  }

  /**
   * Add new message to the chat
   * @param {Object} message - Message object
   */
  addMessage(message) {
    // Check if message already exists
    const existingIndex = this.messages.findIndex(m => m.id === message.id);
    if (existingIndex !== -1) {
      return;
    }

    // Add message to array
    this.messages.push(message);
    
    // Sort messages by timestamp
    this.messages.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

    // Render new message
    this.renderNewMessage(message);
    
    // Scroll to bottom if user is near bottom
    this.scrollToBottomIfNeeded();
  }

  /**
   * Update existing message
   * @param {Object} message - Updated message object
   */
  updateMessage(message) {
    const index = this.messages.findIndex(m => m.id === message.id);
    if (index !== -1) {
      this.messages[index] = message;
      
      // Re-render message
      const messageElement = document.querySelector(`[data-message-id="${message.id}"]`);
      if (messageElement) {
        const newElement = this.createMessageElement(message);
        messageElement.replaceWith(newElement);
      }
    }
  }

  /**
   * Remove message from chat
   * @param {string} messageId - Message ID
   */
  removeMessage(messageId) {
    this.messages = this.messages.filter(m => m.id !== messageId);
    
    const messageElement = document.querySelector(`[data-message-id="${messageId}"]`);
    if (messageElement) {
      messageElement.remove();
    }
  }

  /**
   * Mark messages as read
   */
  async markMessagesAsRead() {
    if (!this.currentChatUserId) return;

    try {
      await window.RealtimeManager.markMessagesAsRead(this.currentChatUserId);
    } catch (error) {
      console.error('Failed to mark messages as read:', error);
    }
  }

  /**
   * Render all messages
   */
  renderMessages() {
    if (!this.elements.messagesList) return;

    const messagesHTML = this.messages.map(message => this.renderMessage(message)).join('');
    this.elements.messagesList.innerHTML = messagesHTML;

    // Scroll to bottom
    this.scrollToBottom();
  }

  /**
   * Render new message and append to list
   * @param {Object} message - Message object
   */
  renderNewMessage(message) {
    if (!this.elements.messagesList) return;

    const messageElement = this.createMessageElement(message);
    this.elements.messagesList.appendChild(messageElement);
  }

  /**
   * Render single message
   * @param {Object} message - Message object
   * @returns {string} HTML string
   */
  renderMessage(message) {
    const currentUserId = window.AuthManager.getCurrentUser()?.id;
    const isOwn = message.sender_id === currentUserId;
    const timestamp = new Date(message.created_at);
    const timeString = this.formatMessageTime(timestamp);

    let content = '';
    switch (message.type) {
      case 'text':
        content = this.renderTextMessage(message.content);
        break;
      case 'image':
        content = this.renderImageMessage(message);
        break;
      case 'file':
        content = this.renderFileMessage(message);
        break;
      default:
        content = this.renderTextMessage(message.content);
    }

    const showDateSeparator = this.shouldShowDateSeparator(message);
    const dateSeparator = showDateSeparator ? `
      <div class="date-separator">
        <span>${this.formatDateSeparator(timestamp)}</span>
      </div>
    ` : '';

    return `
      ${dateSeparator}
      <div class="message ${isOwn ? 'own' : 'other'}" data-message-id="${message.id}">
        <div class="message-content">
          ${content}
          <div class="message-meta">
            <span class="message-time">${timeString}</span>
            ${isOwn ? this.renderMessageStatus(message) : ''}
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Create message element
   * @param {Object} message - Message object
   * @returns {HTMLElement} Message element
   */
  createMessageElement(message) {
    const div = document.createElement('div');
    div.innerHTML = this.renderMessage(message);
    return div.firstElementChild;
  }

  /**
   * Render text message content
   * @param {string} content - Message content
   * @returns {string} HTML string
   */
  renderTextMessage(content) {
    // Convert URLs to links
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const linkedContent = content.replace(urlRegex, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
    
    // Convert line breaks to <br>
    const formattedContent = linkedContent.replace(/\n/g, '<br>');
    
    return `<div class="message-text">${formattedContent}</div>`;
  }

  /**
   * Render image message content
   * @param {Object} message - Message object
   * @returns {string} HTML string
   */
  renderImageMessage(message) {
    const imageUrl = message.metadata?.url || '';
    const fileName = message.metadata?.fileName || message.content;

    return `
      <div class="message-image">
        <img src="${imageUrl}" alt="${fileName}" loading="lazy" onclick="this.requestFullscreen()">
        <div class="image-overlay">
          <button class="image-action-button" onclick="window.open('${imageUrl}', '_blank')" title="Open in new tab">
            <span class="material-icons">open_in_new</span>
          </button>
        </div>
      </div>
    `;
  }

  /**
   * Render file message content
   * @param {Object} message - Message object
   * @returns {string} HTML string
   */
  renderFileMessage(message) {
    const fileUrl = message.metadata?.url || '';
    const fileName = message.metadata?.fileName || message.content;
    const fileSize = message.metadata?.size || 0;
    const mimeType = message.metadata?.mimeType || '';

    const fileIcon = this.getFileIcon(mimeType);
    const formattedSize = window.StorageManager.formatFileSize(fileSize);

    return `
      <div class="message-file">
        <div class="file-icon">
          <span class="material-icons">${fileIcon}</span>
        </div>
        <div class="file-info">
          <div class="file-name">${fileName}</div>
          <div class="file-size">${formattedSize}</div>
        </div>
        <div class="file-actions">
          <button class="file-action-button" onclick="window.open('${fileUrl}', '_blank')" title="Download">
            <span class="material-icons">download</span>
          </button>
        </div>
      </div>
    `;
  }

  /**
   * Render message status (read receipts, etc.)
   * @param {Object} message - Message object
   * @returns {string} HTML string
   */
  renderMessageStatus(message) {
    if (message.read_at) {
      return '<span class="message-status read" title="Read"><span class="material-icons">done_all</span></span>';
    } else {
      return '<span class="message-status sent" title="Sent"><span class="material-icons">done</span></span>';
    }
  }

  /**
   * Update chat header with current user info
   */
  updateChatHeader() {
    if (!this.currentChatUser) return;

    const displayName = this.currentChatUser.full_name || this.currentChatUser.username || 'Unknown User';
    const statusText = this.getStatusText(this.currentChatUser);
    const avatarUrl = this.currentChatUser.avatar_url;

    if (this.elements.chatUserName) {
      this.elements.chatUserName.textContent = displayName;
    }

    if (this.elements.chatUserStatus) {
      this.elements.chatUserStatus.textContent = statusText;
    }

    if (this.elements.chatUserAvatar) {
      if (avatarUrl) {
        this.elements.chatUserAvatar.innerHTML = `<img src="${avatarUrl}" alt="${displayName}" class="avatar-image">`;
      } else {
        this.elements.chatUserAvatar.innerHTML = `<span class="material-icons">person</span>`;
      }
    }
  }

  /**
   * Update typing indicator
   */
  updateTypingIndicator() {
    if (!this.elements.typingIndicator) return;

    if (this.typingUsers.length > 0) {
      this.elements.typingIndicator.innerHTML = `
        <div class="typing-animation">
          <span></span>
          <span></span>
          <span></span>
        </div>
        <span class="typing-text">typing...</span>
      `;
      this.elements.typingIndicator.style.display = 'flex';
    } else {
      this.elements.typingIndicator.style.display = 'none';
    }
  }

  /**
   * Show chat container
   */
  showChatContainer() {
    if (this.elements.chatSelection) {
      this.elements.chatSelection.style.display = 'none';
    }
    if (this.elements.chatContainer) {
      this.elements.chatContainer.style.display = 'flex';
    }
  }

  /**
   * Show chat selection
   */
  showChatSelection() {
    if (this.elements.chatContainer) {
      this.elements.chatContainer.style.display = 'none';
    }
    if (this.elements.chatSelection) {
      this.elements.chatSelection.style.display = 'flex';
    }
  }

  /**
   * Adjust input height based on content
   */
  adjustInputHeight() {
    if (!this.messageInput) return;

    this.messageInput.style.height = 'auto';
    const scrollHeight = this.messageInput.scrollHeight;
    const maxHeight = 120; // Max height in pixels

    this.messageInput.style.height = Math.min(scrollHeight, maxHeight) + 'px';
  }

  /**
   * Scroll to bottom of messages
   */
  scrollToBottom() {
    if (this.messageContainer) {
      this.messageContainer.scrollTop = this.messageContainer.scrollHeight;
    }
  }

  /**
   * Scroll to bottom if user is near bottom
   */
  scrollToBottomIfNeeded() {
    if (!this.messageContainer) return;

    const { scrollTop, scrollHeight, clientHeight } = this.messageContainer;
    const isNearBottom = scrollTop + clientHeight >= scrollHeight - 100;

    if (isNearBottom) {
      this.scrollToBottom();
    }
  }

  /**
   * Get chat ID for two users
   * @param {string} userId - Other user ID
   * @returns {string} Chat ID
   */
  getChatId(userId) {
    const currentUserId = window.AuthManager.getCurrentUser()?.id;
    return [currentUserId, userId].sort().join('-');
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
   * Format message time
   * @param {Date} date - Message date
   * @returns {string} Formatted time
   */
  formatMessageTime(date) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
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
   * Should show date separator
   * @param {Object} message - Message object
   * @returns {boolean} Whether to show separator
   */
  shouldShowDateSeparator(message) {
    if (!this.lastMessageTime) {
      this.lastMessageTime = new Date(message.created_at);
      return true;
    }

    const messageTime = new Date(message.created_at);
    const daysDiff = Math.floor((messageTime - this.lastMessageTime) / (1000 * 60 * 60 * 24));

    if (daysDiff > 0) {
      this.lastMessageTime = messageTime;
      return true;
    }

    return false;
  }

  /**
   * Format date separator
   * @param {Date} date - Date to format
   * @returns {string} Formatted date
   */
  formatDateSeparator(date) {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  }

  /**
   * Get file icon for mime type
   * @param {string} mimeType - File mime type
   * @returns {string} Material icon name
   */
  getFileIcon(mimeType) {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('video/')) return 'video_file';
    if (mimeType.startsWith('audio/')) return 'audio_file';
    if (mimeType === 'application/pdf') return 'picture_as_pdf';
    if (mimeType.includes('document') || mimeType.includes('word')) return 'description';
    if (mimeType.includes('sheet') || mimeType.includes('excel')) return 'table_chart';
    if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'slideshow';
    if (mimeType.startsWith('text/')) return 'text_snippet';
    return 'insert_drive_file';
  }

  /**
   * Toggle emoji picker
   */
  toggleEmojiPicker() {
    // Placeholder for emoji picker implementation
    console.log('Emoji picker toggled');
  }

  /**
   * Show upload progress
   * @param {string} message - Progress message
   */
  showUploadProgress(message) {
    // Implementation would show upload progress indicator
    console.log('Upload progress:', message);
  }

  /**
   * Hide upload progress
   */
  hideUploadProgress() {
    // Implementation would hide upload progress indicator
    console.log('Upload progress hidden');
  }

  /**
   * Set loading state
   * @param {boolean} loading - Loading state
   */
  setLoading(loading) {
    this.isLoading = loading;
    
    if (this.elements.loadingSpinner) {
      this.elements.loadingSpinner.style.display = loading ? 'block' : 'none';
    }
  }

  /**
   * Show error message
   * @param {string} message - Error message
   */
  showError(message) {
    // Implementation would show error toast or modal
    console.error('Chat error:', message);
  }

  /**
   * Handle chat actions (call, video call, etc.)
   * @param {Event} event - Click event
   */
  async handleChatAction(event) {
    const button = event.target.closest('.chat-action-button');
    const action = button.dataset.action;

    switch (action) {
      case 'call':
        await window.Router.navigate(`/call/${this.currentChatUserId}`);
        break;
      case 'video-call':
        await window.Router.navigate(`/call/${this.currentChatUserId}?video=true`);
        break;
      case 'info':
        this.showUserInfo();
        break;
      default:
        console.warn('Unknown chat action:', action);
    }
  }

  /**
   * Handle message actions (reply, delete, etc.)
   * @param {Event} event - Click event
   */
  handleMessageAction(event) {
    const button = event.target.closest('.message-action-button');
    const action = button.dataset.action;
    const messageId = button.dataset.messageId;

    switch (action) {
      case 'reply':
        this.replyToMessage(messageId);
        break;
      case 'delete':
        this.deleteMessage(messageId);
        break;
      case 'copy':
        this.copyMessage(messageId);
        break;
      default:
        console.warn('Unknown message action:', action);
    }
  }

  /**
   * Handle recent chat click
   * @param {Event} event - Click event
   */
  async handleRecentChatClick(event) {
    const chatItem = event.target.closest('.recent-chat-item');
    const userId = chatItem.dataset.userId;

    if (userId) {
      await this.openChat(userId);
    }
  }

  /**
   * Show user info modal
   */
  showUserInfo() {
    // Implementation would show user info modal
    console.log('Show user info for:', this.currentChatUser);
  }

  /**
   * Reply to message
   * @param {string} messageId - Message ID
   */
  replyToMessage(messageId) {
    // Implementation would set up reply context
    console.log('Reply to message:', messageId);
  }

  /**
   * Delete message
   * @param {string} messageId - Message ID
   */
  deleteMessage(messageId) {
    // Implementation would delete message
    console.log('Delete message:', messageId);
  }

  /**
   * Copy message content
   * @param {string} messageId - Message ID
   */
  copyMessage(messageId) {
    const message = this.messages.find(m => m.id === messageId);
    if (message && message.type === 'text') {
      navigator.clipboard.writeText(message.content);
    }
  }

  /**
   * Cleanup resources
   */
  destroy() {
    // Remove realtime listeners
    window.RealtimeManager.removeMessageListener(this.handleRealtimeMessage);
    window.RealtimeManager.removeTypingListener(this.handleTypingUpdate);

    // Clear timeouts
    if (this.typingTimeout) {
      clearTimeout(this.typingTimeout);
    }

    // Clear state
    this.currentChatUserId = null;
    this.currentChatUser = null;
    this.messages = [];
    this.typingUsers = [];
    this.elements = {};
    this.isInitialized = false;
  }
}

// Create global chat page manager instance
window.ChatPageManager = new ChatPageManager();

console.log('Chat page manager loaded');

