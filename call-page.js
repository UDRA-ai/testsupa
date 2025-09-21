/**
 * Call Page Manager for Community Z
 * Handles audio/video calling interface and WebRTC functionality
 */

class CallPageManager {
  constructor() {
    this.currentCallUserId = null;
    this.currentCallUser = null;
    this.isVideoCall = false;
    this.isInCall = false;
    this.isCallInitiator = false;
    this.callState = 'idle'; // idle, calling, ringing, connected, ended
    this.localStream = null;
    this.remoteStream = null;
    this.peerConnection = null;
    this.elements = {};
    this.isInitialized = false;
    this.callStartTime = null;
    this.callTimer = null;
    this.audioDevices = [];
    this.videoDevices = [];

    // WebRTC configuration
    this.rtcConfiguration = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    };

    // Bind methods
    this.handleCallAction = this.handleCallAction.bind(this);
    this.handleIncomingCall = this.handleIncomingCall.bind(this);
    this.handleCallSignaling = this.handleCallSignaling.bind(this);
    this.handleDeviceChange = this.handleDeviceChange.bind(this);
  }

  /**
   * Initialize the call page
   * @param {string} userId - User ID to call
   */
  async initialize(userId = null) {
    try {
      this.cacheElements();
      this.setupEventListeners();
      await this.setupMediaDevices();

      // Check for video call parameter
      const urlParams = new URLSearchParams(window.location.search);
      this.isVideoCall = urlParams.get('video') === 'true';

      if (userId) {
        await this.initiateCall(userId);
      } else {
        this.showCallSelection();
      }

      this.isInitialized = true;
      console.log('CallPageManager initialized successfully');
    } catch (error) {
      console.error('Failed to initialize CallPageManager:', error);
    }
  }

  /**
   * Cache DOM elements
   */
  cacheElements() {
    this.elements = {
      // Call containers
      callSelection: document.getElementById('call-selection'),
      callContainer: document.getElementById('call-container'),
      
      // Call header
      callHeader: document.getElementById('call-header'),
      callUserName: document.getElementById('call-user-name'),
      callStatus: document.getElementById('call-status'),
      callTimer: document.getElementById('call-timer'),
      
      // Video elements
      localVideo: document.getElementById('local-video'),
      remoteVideo: document.getElementById('remote-video'),
      videoContainer: document.getElementById('video-container'),
      
      // Audio elements
      localAudio: document.getElementById('local-audio'),
      remoteAudio: document.getElementById('remote-audio'),
      
      // Call controls
      callControls: document.getElementById('call-controls'),
      muteButton: document.getElementById('mute-button'),
      videoButton: document.getElementById('video-button'),
      speakerButton: document.getElementById('speaker-button'),
      endCallButton: document.getElementById('end-call-button'),
      answerButton: document.getElementById('answer-button'),
      rejectButton: document.getElementById('reject-button'),
      
      // Device selection
      audioDeviceSelect: document.getElementById('audio-device-select'),
      videoDeviceSelect: document.getElementById('video-device-select'),
      
      // Call history
      callHistory: document.getElementById('call-history'),
      recentCalls: document.getElementById('recent-calls'),
      
      // Loading and error states
      loadingSpinner: document.getElementById('call-loading'),
      errorMessage: document.getElementById('call-error')
    };
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Call control buttons
    if (this.elements.muteButton) {
      this.elements.muteButton.addEventListener('click', () => this.toggleMute());
    }
    
    if (this.elements.videoButton) {
      this.elements.videoButton.addEventListener('click', () => this.toggleVideo());
    }
    
    if (this.elements.speakerButton) {
      this.elements.speakerButton.addEventListener('click', () => this.toggleSpeaker());
    }
    
    if (this.elements.endCallButton) {
      this.elements.endCallButton.addEventListener('click', () => this.endCall());
    }
    
    if (this.elements.answerButton) {
      this.elements.answerButton.addEventListener('click', () => this.answerCall());
    }
    
    if (this.elements.rejectButton) {
      this.elements.rejectButton.addEventListener('click', () => this.rejectCall());
    }

    // Device selection
    if (this.elements.audioDeviceSelect) {
      this.elements.audioDeviceSelect.addEventListener('change', this.handleDeviceChange);
    }
    
    if (this.elements.videoDeviceSelect) {
      this.elements.videoDeviceSelect.addEventListener('change', this.handleDeviceChange);
    }

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (this.isInCall) {
        switch (e.key) {
          case 'm':
          case 'M':
            if (e.ctrlKey || e.metaKey) {
              e.preventDefault();
              this.toggleMute();
            }
            break;
          case 'v':
          case 'V':
            if (e.ctrlKey || e.metaKey) {
              e.preventDefault();
              this.toggleVideo();
            }
            break;
          case 'Escape':
            e.preventDefault();
            this.endCall();
            break;
        }
      }
    });

    // Handle page visibility changes
    document.addEventListener('visibilitychange', () => {
      if (this.isInCall && document.hidden) {
        // Optionally pause video when page is hidden
        this.pauseVideoOnHidden();
      } else if (this.isInCall && !document.hidden) {
        // Resume video when page is visible
        this.resumeVideoOnVisible();
      }
    });

    // Handle beforeunload to clean up call
    window.addEventListener('beforeunload', () => {
      if (this.isInCall) {
        this.endCall();
      }
    });
  }

  /**
   * Setup media devices
   */
  async setupMediaDevices() {
    try {
      // Get available media devices
      const devices = await navigator.mediaDevices.enumerateDevices();
      
      this.audioDevices = devices.filter(device => device.kind === 'audioinput');
      this.videoDevices = devices.filter(device => device.kind === 'videoinput');

      // Populate device selectors
      this.populateDeviceSelectors();

      // Listen for device changes
      navigator.mediaDevices.addEventListener('devicechange', async () => {
        await this.setupMediaDevices();
      });

      console.log('Media devices setup completed');
    } catch (error) {
      console.error('Failed to setup media devices:', error);
    }
  }

  /**
   * Populate device selector dropdowns
   */
  populateDeviceSelectors() {
    // Populate audio devices
    if (this.elements.audioDeviceSelect) {
      this.elements.audioDeviceSelect.innerHTML = '';
      this.audioDevices.forEach(device => {
        const option = document.createElement('option');
        option.value = device.deviceId;
        option.textContent = device.label || `Microphone ${device.deviceId.slice(0, 5)}`;
        this.elements.audioDeviceSelect.appendChild(option);
      });
    }

    // Populate video devices
    if (this.elements.videoDeviceSelect) {
      this.elements.videoDeviceSelect.innerHTML = '';
      this.videoDevices.forEach(device => {
        const option = document.createElement('option');
        option.value = device.deviceId;
        option.textContent = device.label || `Camera ${device.deviceId.slice(0, 5)}`;
        this.elements.videoDeviceSelect.appendChild(option);
      });
    }
  }

  /**
   * Initiate a call to a user
   * @param {string} userId - User ID to call
   */
  async initiateCall(userId) {
    try {
      this.currentCallUserId = userId;
      this.isCallInitiator = true;
      this.callState = 'calling';

      // Load user information
      await this.loadCallUser(userId);

      // Get user media
      await this.getUserMedia();

      // Create peer connection
      await this.createPeerConnection();

      // Show call interface
      this.showCallContainer();
      this.updateCallUI();

      // Send call invitation through signaling
      await this.sendCallInvitation();

      console.log('Call initiated to user:', userId);
    } catch (error) {
      console.error('Failed to initiate call:', error);
      this.showError('Failed to start call. Please check your camera and microphone permissions.');
      this.endCall();
    }
  }

  /**
   * Load call user information
   * @param {string} userId - User ID
   */
  async loadCallUser(userId) {
    try {
      // Get user from friends list first
      const friendsResult = await window.RealtimeManager.getFriends();
      if (friendsResult.success) {
        this.currentCallUser = friendsResult.friends.find(friend => friend.id === userId);
      }

      // If not found in friends, search for user
      if (!this.currentCallUser) {
        const searchResult = await window.RealtimeManager.searchUsers(userId, 1);
        if (searchResult.success && searchResult.users.length > 0) {
          this.currentCallUser = searchResult.users[0];
        }
      }

      // Fallback user object
      if (!this.currentCallUser) {
        this.currentCallUser = {
          id: userId,
          username: 'Unknown User',
          full_name: 'Unknown User',
          avatar_url: null
        };
      }
    } catch (error) {
      console.error('Failed to load call user:', error);
    }
  }

  /**
   * Get user media (camera/microphone)
   */
  async getUserMedia() {
    try {
      const constraints = {
        audio: {
          deviceId: this.elements.audioDeviceSelect?.value || undefined,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        },
        video: this.isVideoCall ? {
          deviceId: this.elements.videoDeviceSelect?.value || undefined,
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 }
        } : false
      };

      this.localStream = await navigator.mediaDevices.getUserMedia(constraints);

      // Display local video/audio
      if (this.isVideoCall && this.elements.localVideo) {
        this.elements.localVideo.srcObject = this.localStream;
        this.elements.localVideo.muted = true; // Prevent echo
      }

      console.log('User media obtained successfully');
    } catch (error) {
      console.error('Failed to get user media:', error);
      throw new Error('Camera or microphone access denied. Please allow permissions and try again.');
    }
  }

  /**
   * Create WebRTC peer connection
   */
  async createPeerConnection() {
    try {
      this.peerConnection = new RTCPeerConnection(this.rtcConfiguration);

      // Add local stream tracks
      if (this.localStream) {
        this.localStream.getTracks().forEach(track => {
          this.peerConnection.addTrack(track, this.localStream);
        });
      }

      // Handle remote stream
      this.peerConnection.ontrack = (event) => {
        console.log('Received remote track');
        this.remoteStream = event.streams[0];
        
        if (this.isVideoCall && this.elements.remoteVideo) {
          this.elements.remoteVideo.srcObject = this.remoteStream;
        } else if (this.elements.remoteAudio) {
          this.elements.remoteAudio.srcObject = this.remoteStream;
        }
      };

      // Handle ICE candidates
      this.peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          this.sendSignalingMessage({
            type: 'ice-candidate',
            candidate: event.candidate
          });
        }
      };

      // Handle connection state changes
      this.peerConnection.onconnectionstatechange = () => {
        console.log('Connection state:', this.peerConnection.connectionState);
        
        switch (this.peerConnection.connectionState) {
          case 'connected':
            this.callState = 'connected';
            this.isInCall = true;
            this.startCallTimer();
            this.updateCallUI();
            break;
          case 'disconnected':
          case 'failed':
          case 'closed':
            this.endCall();
            break;
        }
      };

      console.log('Peer connection created successfully');
    } catch (error) {
      console.error('Failed to create peer connection:', error);
      throw error;
    }
  }

  /**
   * Send call invitation
   */
  async sendCallInvitation() {
    try {
      // Create offer
      const offer = await this.peerConnection.createOffer();
      await this.peerConnection.setLocalDescription(offer);

      // Send invitation through signaling
      await this.sendSignalingMessage({
        type: 'call-invitation',
        offer: offer,
        isVideoCall: this.isVideoCall,
        callerId: window.AuthManager.getCurrentUser()?.id,
        callerName: window.AuthManager.getCurrentUser()?.displayName
      });

      console.log('Call invitation sent');
    } catch (error) {
      console.error('Failed to send call invitation:', error);
      throw error;
    }
  }

  /**
   * Handle incoming call
   * @param {Object} callData - Call invitation data
   */
  async handleIncomingCall(callData) {
    try {
      this.currentCallUserId = callData.callerId;
      this.isCallInitiator = false;
      this.isVideoCall = callData.isVideoCall;
      this.callState = 'ringing';

      // Load caller information
      await this.loadCallUser(callData.callerId);

      // Show incoming call UI
      this.showIncomingCallUI();

      console.log('Incoming call from:', callData.callerName);
    } catch (error) {
      console.error('Failed to handle incoming call:', error);
    }
  }

  /**
   * Answer incoming call
   */
  async answerCall() {
    try {
      this.callState = 'connecting';
      this.updateCallUI();

      // Get user media
      await this.getUserMedia();

      // Create peer connection
      await this.createPeerConnection();

      // Set remote description from offer
      // This would come from the signaling data
      
      // Create answer
      const answer = await this.peerConnection.createAnswer();
      await this.peerConnection.setLocalDescription(answer);

      // Send answer through signaling
      await this.sendSignalingMessage({
        type: 'call-answer',
        answer: answer
      });

      this.showCallContainer();
      console.log('Call answered');
    } catch (error) {
      console.error('Failed to answer call:', error);
      this.showError('Failed to answer call. Please try again.');
      this.endCall();
    }
  }

  /**
   * Reject incoming call
   */
  async rejectCall() {
    try {
      await this.sendSignalingMessage({
        type: 'call-rejected'
      });

      this.callState = 'ended';
      this.showCallSelection();
      
      console.log('Call rejected');
    } catch (error) {
      console.error('Failed to reject call:', error);
    }
  }

  /**
   * End current call
   */
  async endCall() {
    try {
      // Send end call signal
      if (this.isInCall) {
        await this.sendSignalingMessage({
          type: 'call-ended'
        });
      }

      // Stop call timer
      this.stopCallTimer();

      // Close peer connection
      if (this.peerConnection) {
        this.peerConnection.close();
        this.peerConnection = null;
      }

      // Stop local stream
      if (this.localStream) {
        this.localStream.getTracks().forEach(track => track.stop());
        this.localStream = null;
      }

      // Clear remote stream
      this.remoteStream = null;

      // Reset state
      this.callState = 'ended';
      this.isInCall = false;
      this.isCallInitiator = false;
      this.currentCallUserId = null;
      this.currentCallUser = null;

      // Show call selection
      this.showCallSelection();

      console.log('Call ended');
    } catch (error) {
      console.error('Failed to end call:', error);
    }
  }

  /**
   * Toggle microphone mute
   */
  toggleMute() {
    if (this.localStream) {
      const audioTrack = this.localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        this.updateMuteButton(!audioTrack.enabled);
      }
    }
  }

  /**
   * Toggle video on/off
   */
  toggleVideo() {
    if (this.localStream) {
      const videoTrack = this.localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        this.updateVideoButton(!videoTrack.enabled);
      }
    }
  }

  /**
   * Toggle speaker on/off
   */
  toggleSpeaker() {
    // This would typically control audio output device
    // Implementation depends on browser support
    console.log('Speaker toggle - implementation depends on browser support');
  }

  /**
   * Handle device change
   * @param {Event} event - Change event
   */
  async handleDeviceChange(event) {
    try {
      const select = event.target;
      const deviceId = select.value;

      if (this.localStream) {
        // Stop current tracks
        this.localStream.getTracks().forEach(track => track.stop());

        // Get new media with selected device
        const constraints = {
          audio: select === this.elements.audioDeviceSelect ? { deviceId } : true,
          video: this.isVideoCall && select === this.elements.videoDeviceSelect ? { deviceId } : this.isVideoCall
        };

        this.localStream = await navigator.mediaDevices.getUserMedia(constraints);

        // Update local video
        if (this.isVideoCall && this.elements.localVideo) {
          this.elements.localVideo.srcObject = this.localStream;
        }

        // Replace tracks in peer connection
        if (this.peerConnection) {
          const senders = this.peerConnection.getSenders();
          this.localStream.getTracks().forEach(track => {
            const sender = senders.find(s => s.track && s.track.kind === track.kind);
            if (sender) {
              sender.replaceTrack(track);
            }
          });
        }
      }
    } catch (error) {
      console.error('Failed to change device:', error);
    }
  }

  /**
   * Send signaling message
   * @param {Object} message - Signaling message
   */
  async sendSignalingMessage(message) {
    try {
      // This would use Supabase realtime or a signaling server
      // For now, we'll use Supabase's broadcast feature
      const client = window.SupabaseClient.getClient();
      
      const channel = client.channel(`call-${this.currentCallUserId}`);
      await channel.send({
        type: 'broadcast',
        event: 'call-signal',
        payload: {
          ...message,
          from: window.AuthManager.getCurrentUser()?.id,
          to: this.currentCallUserId,
          timestamp: new Date().toISOString()
        }
      });

      console.log('Signaling message sent:', message.type);
    } catch (error) {
      console.error('Failed to send signaling message:', error);
    }
  }

  /**
   * Handle call signaling messages
   * @param {Object} message - Signaling message
   */
  async handleCallSignaling(message) {
    try {
      switch (message.type) {
        case 'call-invitation':
          await this.handleIncomingCall(message);
          break;

        case 'call-answer':
          if (this.peerConnection) {
            await this.peerConnection.setRemoteDescription(message.answer);
          }
          break;

        case 'ice-candidate':
          if (this.peerConnection) {
            await this.peerConnection.addIceCandidate(message.candidate);
          }
          break;

        case 'call-rejected':
          this.showCallRejected();
          this.endCall();
          break;

        case 'call-ended':
          this.endCall();
          break;

        default:
          console.warn('Unknown signaling message type:', message.type);
      }
    } catch (error) {
      console.error('Failed to handle signaling message:', error);
    }
  }

  /**
   * Start call timer
   */
  startCallTimer() {
    this.callStartTime = new Date();
    this.callTimer = setInterval(() => {
      this.updateCallTimer();
    }, 1000);
  }

  /**
   * Stop call timer
   */
  stopCallTimer() {
    if (this.callTimer) {
      clearInterval(this.callTimer);
      this.callTimer = null;
    }
    this.callStartTime = null;
  }

  /**
   * Update call timer display
   */
  updateCallTimer() {
    if (!this.callStartTime || !this.elements.callTimer) return;

    const elapsed = new Date() - this.callStartTime;
    const minutes = Math.floor(elapsed / 60000);
    const seconds = Math.floor((elapsed % 60000) / 1000);

    this.elements.callTimer.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  /**
   * Update call UI based on current state
   */
  updateCallUI() {
    if (!this.currentCallUser) return;

    // Update user name
    if (this.elements.callUserName) {
      const displayName = this.currentCallUser.full_name || this.currentCallUser.username || 'Unknown User';
      this.elements.callUserName.textContent = displayName;
    }

    // Update call status
    if (this.elements.callStatus) {
      let statusText = '';
      switch (this.callState) {
        case 'calling':
          statusText = 'Calling...';
          break;
        case 'ringing':
          statusText = 'Incoming call';
          break;
        case 'connecting':
          statusText = 'Connecting...';
          break;
        case 'connected':
          statusText = this.isVideoCall ? 'Video call' : 'Voice call';
          break;
        case 'ended':
          statusText = 'Call ended';
          break;
        default:
          statusText = '';
      }
      this.elements.callStatus.textContent = statusText;
    }

    // Show/hide appropriate controls
    this.updateCallControls();
  }

  /**
   * Update call controls visibility
   */
  updateCallControls() {
    const showAnswerReject = this.callState === 'ringing' && !this.isCallInitiator;
    const showCallControls = this.callState === 'connected' || this.callState === 'calling';

    // Answer/Reject buttons
    if (this.elements.answerButton) {
      this.elements.answerButton.style.display = showAnswerReject ? 'flex' : 'none';
    }
    if (this.elements.rejectButton) {
      this.elements.rejectButton.style.display = showAnswerReject ? 'flex' : 'none';
    }

    // Call control buttons
    if (this.elements.muteButton) {
      this.elements.muteButton.style.display = showCallControls ? 'flex' : 'none';
    }
    if (this.elements.videoButton) {
      this.elements.videoButton.style.display = showCallControls && this.isVideoCall ? 'flex' : 'none';
    }
    if (this.elements.speakerButton) {
      this.elements.speakerButton.style.display = showCallControls ? 'flex' : 'none';
    }
    if (this.elements.endCallButton) {
      this.elements.endCallButton.style.display = showCallControls ? 'flex' : 'none';
    }
  }

  /**
   * Update mute button state
   * @param {boolean} isMuted - Whether audio is muted
   */
  updateMuteButton(isMuted) {
    if (this.elements.muteButton) {
      const icon = this.elements.muteButton.querySelector('.material-icons');
      if (icon) {
        icon.textContent = isMuted ? 'mic_off' : 'mic';
      }
      this.elements.muteButton.classList.toggle('active', isMuted);
    }
  }

  /**
   * Update video button state
   * @param {boolean} isVideoOff - Whether video is off
   */
  updateVideoButton(isVideoOff) {
    if (this.elements.videoButton) {
      const icon = this.elements.videoButton.querySelector('.material-icons');
      if (icon) {
        icon.textContent = isVideoOff ? 'videocam_off' : 'videocam';
      }
      this.elements.videoButton.classList.toggle('active', isVideoOff);
    }
  }

  /**
   * Show call container
   */
  showCallContainer() {
    if (this.elements.callSelection) {
      this.elements.callSelection.style.display = 'none';
    }
    if (this.elements.callContainer) {
      this.elements.callContainer.style.display = 'flex';
    }

    // Show/hide video container based on call type
    if (this.elements.videoContainer) {
      this.elements.videoContainer.style.display = this.isVideoCall ? 'block' : 'none';
    }
  }

  /**
   * Show call selection
   */
  showCallSelection() {
    if (this.elements.callContainer) {
      this.elements.callContainer.style.display = 'none';
    }
    if (this.elements.callSelection) {
      this.elements.callSelection.style.display = 'flex';
    }
  }

  /**
   * Show incoming call UI
   */
  showIncomingCallUI() {
    this.showCallContainer();
    this.updateCallUI();

    // Play ringtone (if available)
    this.playRingtone();
  }

  /**
   * Show call rejected message
   */
  showCallRejected() {
    if (this.elements.callStatus) {
      this.elements.callStatus.textContent = 'Call rejected';
    }
    
    setTimeout(() => {
      this.showCallSelection();
    }, 2000);
  }

  /**
   * Play ringtone
   */
  playRingtone() {
    // Implementation would play ringtone sound
    console.log('Playing ringtone...');
  }

  /**
   * Stop ringtone
   */
  stopRingtone() {
    // Implementation would stop ringtone sound
    console.log('Stopping ringtone...');
  }

  /**
   * Pause video when page is hidden
   */
  pauseVideoOnHidden() {
    if (this.localStream && this.isVideoCall) {
      const videoTrack = this.localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = false;
      }
    }
  }

  /**
   * Resume video when page is visible
   */
  resumeVideoOnVisible() {
    if (this.localStream && this.isVideoCall) {
      const videoTrack = this.localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = true;
      }
    }
  }

  /**
   * Show error message
   * @param {string} message - Error message
   */
  showError(message) {
    if (this.elements.errorMessage) {
      this.elements.errorMessage.textContent = message;
      this.elements.errorMessage.style.display = 'block';
      
      setTimeout(() => {
        this.elements.errorMessage.style.display = 'none';
      }, 5000);
    }
    
    console.error('Call error:', message);
  }

  /**
   * Set loading state
   * @param {boolean} loading - Loading state
   */
  setLoading(loading) {
    if (this.elements.loadingSpinner) {
      this.elements.loadingSpinner.style.display = loading ? 'block' : 'none';
    }
  }

  /**
   * Cleanup resources
   */
  destroy() {
    // End any active call
    if (this.isInCall) {
      this.endCall();
    }

    // Stop call timer
    this.stopCallTimer();

    // Close peer connection
    if (this.peerConnection) {
      this.peerConnection.close();
      this.peerConnection = null;
    }

    // Stop local stream
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }

    // Clear state
    this.currentCallUserId = null;
    this.currentCallUser = null;
    this.remoteStream = null;
    this.elements = {};
    this.isInitialized = false;
  }
}

// Create global call page manager instance
window.CallPageManager = new CallPageManager();

console.log('Call page manager loaded');

