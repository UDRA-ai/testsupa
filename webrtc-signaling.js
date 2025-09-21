/**
 * WebRTC Signaling Module for Community Z
 * Handles call signaling through Supabase realtime channels
 */

class WebRTCSignaling {
  constructor() {
    this.channels = new Map();
    this.activeCall = null;
    this.signalListeners = new Set();
    this.isInitialized = false;
    this.currentUserId = null;

    // Bind methods
    this.handleSignalMessage = this.handleSignalMessage.bind(this);
    this.handleChannelError = this.handleChannelError.bind(this);
  }

  /**
   * Initialize WebRTC signaling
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

      this.currentUserId = user.id;

      // Subscribe to user's signaling channel
      await this.subscribeToUserSignaling();

      this.isInitialized = true;
      console.log('WebRTC signaling initialized successfully');
    } catch (error) {
      console.error('Failed to initialize WebRTC signaling:', error);
      throw error;
    }
  }

  /**
   * Subscribe to user's signaling channel
   */
  async subscribeToUserSignaling() {
    try {
      const client = window.SupabaseClient.getClient();
      const channelName = `webrtc-signaling-${this.currentUserId}`;

      const channel = client
        .channel(channelName)
        .on('broadcast', { event: 'call-signal' }, this.handleSignalMessage)
        .on('broadcast', { event: 'call-invitation' }, this.handleSignalMessage)
        .on('broadcast', { event: 'call-answer' }, this.handleSignalMessage)
        .on('broadcast', { event: 'call-rejection' }, this.handleSignalMessage)
        .on('broadcast', { event: 'call-end' }, this.handleSignalMessage)
        .on('broadcast', { event: 'ice-candidate' }, this.handleSignalMessage)
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            console.log('Subscribed to WebRTC signaling channel');
          } else if (status === 'CHANNEL_ERROR') {
            this.handleChannelError('Signaling channel error');
          }
        });

      this.channels.set('user-signaling', channel);
    } catch (error) {
      console.error('Failed to subscribe to user signaling:', error);
      throw error;
    }
  }

  /**
   * Create call channel for specific call
   * @param {string} callId - Unique call identifier
   * @param {Array} participants - Array of participant user IDs
   */
  async createCallChannel(callId, participants) {
    try {
      const client = window.SupabaseClient.getClient();
      const channelName = `call-${callId}`;

      const channel = client
        .channel(channelName)
        .on('broadcast', { event: 'offer' }, this.handleSignalMessage)
        .on('broadcast', { event: 'answer' }, this.handleSignalMessage)
        .on('broadcast', { event: 'ice-candidate' }, this.handleSignalMessage)
        .on('broadcast', { event: 'call-state' }, this.handleSignalMessage)
        .on('broadcast', { event: 'media-state' }, this.handleSignalMessage)
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            console.log(`Subscribed to call channel: ${callId}`);
          } else if (status === 'CHANNEL_ERROR') {
            this.handleChannelError(`Call channel error: ${callId}`);
          }
        });

      this.channels.set(callId, channel);
      return channel;
    } catch (error) {
      console.error('Failed to create call channel:', error);
      throw error;
    }
  }

  /**
   * Send call invitation
   * @param {Object} invitationData - Call invitation data
   */
  async sendCallInvitation(invitationData) {
    try {
      const {
        calleeId,
        callId,
        isVideoCall = false,
        offer = null
      } = invitationData;

      const caller = window.AuthManager.getCurrentUser();
      if (!caller) {
        throw new Error('User not authenticated');
      }

      // Create call channel
      await this.createCallChannel(callId, [caller.id, calleeId]);

      // Send invitation to callee's signaling channel
      const calleeChannelName = `webrtc-signaling-${calleeId}`;
      const client = window.SupabaseClient.getClient();

      const invitationPayload = {
        type: 'call-invitation',
        callId,
        callerId: caller.id,
        callerName: caller.displayName || caller.username || caller.email,
        callerAvatar: caller.avatarUrl,
        calleeId,
        isVideoCall,
        offer,
        timestamp: new Date().toISOString()
      };

      await client.channel(calleeChannelName).send({
        type: 'broadcast',
        event: 'call-invitation',
        payload: invitationPayload
      });

      // Store active call info
      this.activeCall = {
        callId,
        participants: [caller.id, calleeId],
        isVideoCall,
        initiator: caller.id,
        status: 'calling'
      };

      console.log('Call invitation sent:', callId);
      return { success: true, callId };
    } catch (error) {
      console.error('Failed to send call invitation:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send call answer
   * @param {Object} answerData - Call answer data
   */
  async sendCallAnswer(answerData) {
    try {
      const {
        callId,
        callerId,
        answer,
        accepted = true
      } = answerData;

      const client = window.SupabaseClient.getClient();
      const callerChannelName = `webrtc-signaling-${callerId}`;

      const answerPayload = {
        type: accepted ? 'call-answer' : 'call-rejection',
        callId,
        calleeId: this.currentUserId,
        answer: accepted ? answer : null,
        timestamp: new Date().toISOString()
      };

      await client.channel(callerChannelName).send({
        type: 'broadcast',
        event: accepted ? 'call-answer' : 'call-rejection',
        payload: answerPayload
      });

      if (accepted) {
        // Update active call info
        this.activeCall = {
          callId,
          participants: [callerId, this.currentUserId],
          isVideoCall: answerData.isVideoCall || false,
          initiator: callerId,
          status: 'connected'
        };
      }

      console.log('Call answer sent:', accepted ? 'accepted' : 'rejected');
      return { success: true };
    } catch (error) {
      console.error('Failed to send call answer:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send ICE candidate
   * @param {Object} candidateData - ICE candidate data
   */
  async sendIceCandidate(candidateData) {
    try {
      const {
        callId,
        targetUserId,
        candidate
      } = candidateData;

      if (!this.channels.has(callId)) {
        console.warn('Call channel not found for ICE candidate:', callId);
        return { success: false, error: 'Call channel not found' };
      }

      const channel = this.channels.get(callId);
      
      const candidatePayload = {
        type: 'ice-candidate',
        callId,
        fromUserId: this.currentUserId,
        targetUserId,
        candidate,
        timestamp: new Date().toISOString()
      };

      await channel.send({
        type: 'broadcast',
        event: 'ice-candidate',
        payload: candidatePayload
      });

      console.log('ICE candidate sent');
      return { success: true };
    } catch (error) {
      console.error('Failed to send ICE candidate:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send WebRTC offer
   * @param {Object} offerData - Offer data
   */
  async sendOffer(offerData) {
    try {
      const {
        callId,
        targetUserId,
        offer
      } = offerData;

      if (!this.channels.has(callId)) {
        console.warn('Call channel not found for offer:', callId);
        return { success: false, error: 'Call channel not found' };
      }

      const channel = this.channels.get(callId);
      
      const offerPayload = {
        type: 'offer',
        callId,
        fromUserId: this.currentUserId,
        targetUserId,
        offer,
        timestamp: new Date().toISOString()
      };

      await channel.send({
        type: 'broadcast',
        event: 'offer',
        payload: offerPayload
      });

      console.log('WebRTC offer sent');
      return { success: true };
    } catch (error) {
      console.error('Failed to send offer:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send WebRTC answer
   * @param {Object} answerData - Answer data
   */
  async sendAnswer(answerData) {
    try {
      const {
        callId,
        targetUserId,
        answer
      } = answerData;

      if (!this.channels.has(callId)) {
        console.warn('Call channel not found for answer:', callId);
        return { success: false, error: 'Call channel not found' };
      }

      const channel = this.channels.get(callId);
      
      const answerPayload = {
        type: 'answer',
        callId,
        fromUserId: this.currentUserId,
        targetUserId,
        answer,
        timestamp: new Date().toISOString()
      };

      await channel.send({
        type: 'broadcast',
        event: 'answer',
        payload: answerPayload
      });

      console.log('WebRTC answer sent');
      return { success: true };
    } catch (error) {
      console.error('Failed to send answer:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send call state update
   * @param {Object} stateData - Call state data
   */
  async sendCallState(stateData) {
    try {
      const {
        callId,
        state,
        reason = null
      } = stateData;

      if (!this.channels.has(callId)) {
        console.warn('Call channel not found for state update:', callId);
        return { success: false, error: 'Call channel not found' };
      }

      const channel = this.channels.get(callId);
      
      const statePayload = {
        type: 'call-state',
        callId,
        fromUserId: this.currentUserId,
        state,
        reason,
        timestamp: new Date().toISOString()
      };

      await channel.send({
        type: 'broadcast',
        event: 'call-state',
        payload: statePayload
      });

      // Update local call state
      if (this.activeCall && this.activeCall.callId === callId) {
        this.activeCall.status = state;
      }

      console.log('Call state sent:', state);
      return { success: true };
    } catch (error) {
      console.error('Failed to send call state:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send media state update (mute/unmute, video on/off)
   * @param {Object} mediaData - Media state data
   */
  async sendMediaState(mediaData) {
    try {
      const {
        callId,
        mediaType, // 'audio' or 'video'
        enabled
      } = mediaData;

      if (!this.channels.has(callId)) {
        console.warn('Call channel not found for media state:', callId);
        return { success: false, error: 'Call channel not found' };
      }

      const channel = this.channels.get(callId);
      
      const mediaPayload = {
        type: 'media-state',
        callId,
        fromUserId: this.currentUserId,
        mediaType,
        enabled,
        timestamp: new Date().toISOString()
      };

      await channel.send({
        type: 'broadcast',
        event: 'media-state',
        payload: mediaPayload
      });

      console.log('Media state sent:', mediaType, enabled);
      return { success: true };
    } catch (error) {
      console.error('Failed to send media state:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * End call and cleanup
   * @param {string} callId - Call ID
   * @param {string} reason - End reason
   */
  async endCall(callId, reason = 'user_ended') {
    try {
      // Send call end signal
      await this.sendCallState({
        callId,
        state: 'ended',
        reason
      });

      // Cleanup call channel
      await this.cleanupCallChannel(callId);

      // Clear active call
      if (this.activeCall && this.activeCall.callId === callId) {
        this.activeCall = null;
      }

      console.log('Call ended:', callId, reason);
      return { success: true };
    } catch (error) {
      console.error('Failed to end call:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Cleanup call channel
   * @param {string} callId - Call ID
   */
  async cleanupCallChannel(callId) {
    try {
      if (this.channels.has(callId)) {
        const channel = this.channels.get(callId);
        await channel.unsubscribe();
        this.channels.delete(callId);
        console.log('Call channel cleaned up:', callId);
      }
    } catch (error) {
      console.error('Failed to cleanup call channel:', error);
    }
  }

  /**
   * Handle incoming signal messages
   * @param {Object} payload - Signal message payload
   */
  handleSignalMessage(payload) {
    const message = payload.payload;
    
    console.log('Received signal message:', message.type);

    // Filter out messages from self
    if (message.fromUserId === this.currentUserId) {
      return;
    }

    // Notify listeners
    this.signalListeners.forEach(listener => {
      try {
        listener(message);
      } catch (error) {
        console.error('Error in signal listener:', error);
      }
    });
  }

  /**
   * Handle channel errors
   * @param {string} error - Error message
   */
  handleChannelError(error) {
    console.error('WebRTC signaling channel error:', error);
    
    // Notify listeners about the error
    this.signalListeners.forEach(listener => {
      try {
        listener({
          type: 'error',
          error,
          timestamp: new Date().toISOString()
        });
      } catch (listenerError) {
        console.error('Error in signal listener:', listenerError);
      }
    });
  }

  /**
   * Generate unique call ID
   * @param {string} userId1 - First user ID
   * @param {string} userId2 - Second user ID
   * @returns {string} Unique call ID
   */
  generateCallId(userId1, userId2) {
    const sortedIds = [userId1, userId2].sort();
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return `call_${sortedIds.join('_')}_${timestamp}_${random}`;
  }

  /**
   * Get active call information
   * @returns {Object|null} Active call info
   */
  getActiveCall() {
    return this.activeCall;
  }

  /**
   * Check if user is in a call
   * @returns {boolean} Whether user is in a call
   */
  isInCall() {
    return this.activeCall !== null && this.activeCall.status !== 'ended';
  }

  /**
   * Add signal listener
   * @param {Function} listener - Listener function
   */
  addSignalListener(listener) {
    this.signalListeners.add(listener);
  }

  /**
   * Remove signal listener
   * @param {Function} listener - Listener function
   */
  removeSignalListener(listener) {
    this.signalListeners.delete(listener);
  }

  /**
   * Get call statistics
   * @param {string} callId - Call ID
   * @returns {Object} Call statistics
   */
  getCallStats(callId) {
    // This would return WebRTC statistics
    // Implementation depends on RTCPeerConnection.getStats()
    return {
      callId,
      duration: this.activeCall ? Date.now() - new Date(this.activeCall.startTime).getTime() : 0,
      status: this.activeCall ? this.activeCall.status : 'unknown'
    };
  }

  /**
   * Handle connection state changes
   * @param {string} callId - Call ID
   * @param {string} connectionState - WebRTC connection state
   */
  async handleConnectionStateChange(callId, connectionState) {
    try {
      let callState;
      
      switch (connectionState) {
        case 'connecting':
          callState = 'connecting';
          break;
        case 'connected':
          callState = 'connected';
          break;
        case 'disconnected':
          callState = 'disconnected';
          break;
        case 'failed':
          callState = 'failed';
          break;
        case 'closed':
          callState = 'ended';
          break;
        default:
          callState = connectionState;
      }

      await this.sendCallState({
        callId,
        state: callState,
        reason: connectionState === 'failed' ? 'connection_failed' : null
      });

      // Auto-cleanup on failed or closed connections
      if (connectionState === 'failed' || connectionState === 'closed') {
        setTimeout(() => {
          this.cleanupCallChannel(callId);
        }, 5000); // 5 second delay for cleanup
      }
    } catch (error) {
      console.error('Failed to handle connection state change:', error);
    }
  }

  /**
   * Validate call permissions
   * @param {string} targetUserId - Target user ID
   * @returns {Promise<boolean>} Whether call is allowed
   */
  async validateCallPermissions(targetUserId) {
    try {
      // Check if users are friends
      const friendsResult = await window.RealtimeManager.getFriends();
      if (!friendsResult.success) {
        return false;
      }

      const isFriend = friendsResult.friends.some(friend => friend.id === targetUserId);
      return isFriend;
    } catch (error) {
      console.error('Failed to validate call permissions:', error);
      return false;
    }
  }

  /**
   * Cleanup all resources
   */
  async destroy() {
    try {
      // End active call
      if (this.activeCall) {
        await this.endCall(this.activeCall.callId, 'app_closed');
      }

      // Cleanup all channels
      for (const [channelId, channel] of this.channels.entries()) {
        try {
          await channel.unsubscribe();
        } catch (error) {
          console.error(`Failed to unsubscribe from channel ${channelId}:`, error);
        }
      }

      this.channels.clear();
      this.signalListeners.clear();
      this.activeCall = null;
      this.currentUserId = null;
      this.isInitialized = false;

      console.log('WebRTC signaling destroyed');
    } catch (error) {
      console.error('Failed to destroy WebRTC signaling:', error);
    }
  }
}

// Create global WebRTC signaling instance
window.WebRTCSignaling = new WebRTCSignaling();

// Initialize signaling when auth state changes
window.AuthManager.addAuthListener(async (event, user) => {
  if (event === 'signedIn' && user) {
    try {
      await window.WebRTCSignaling.initialize();
    } catch (error) {
      console.error('Failed to initialize WebRTC signaling:', error);
    }
  } else if (event === 'signedOut') {
    await window.WebRTCSignaling.destroy();
  }
});

console.log('WebRTC signaling module loaded');

