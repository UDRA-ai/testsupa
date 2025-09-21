/**
 * Storage Module for Community Z
 * Handles file uploads, media management, and Supabase storage integration
 */

class StorageManager {
  constructor() {
    this.uploadListeners = new Set();
    this.isInitialized = false;
    this.buckets = {
      avatars: 'avatars',
      messages: 'message-attachments',
      temp: 'temp-uploads'
    };
    this.maxFileSizes = {
      avatar: 5 * 1024 * 1024, // 5MB
      image: 10 * 1024 * 1024, // 10MB
      video: 100 * 1024 * 1024, // 100MB
      audio: 50 * 1024 * 1024, // 50MB
      document: 25 * 1024 * 1024 // 25MB
    };
    this.allowedTypes = {
      avatar: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
      image: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'],
      video: ['video/mp4', 'video/webm', 'video/ogg', 'video/avi', 'video/mov'],
      audio: ['audio/mp3', 'audio/wav', 'audio/ogg', 'audio/aac', 'audio/m4a'],
      document: [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'text/plain',
        'text/csv'
      ]
    };
  }

  /**
   * Initialize the storage manager
   */
  async initialize() {
    if (this.isInitialized) {
      return;
    }

    try {
      const client = window.SupabaseClient.getClient();
      
      // Test storage access
      const { data, error } = await client.storage.listBuckets();
      if (error) {
        console.warn('Storage access test failed:', error);
      } else {
        console.log('Storage buckets available:', data.map(b => b.name));
      }

      this.isInitialized = true;
      console.log('StorageManager initialized successfully');
    } catch (error) {
      console.error('Failed to initialize StorageManager:', error);
      throw error;
    }
  }

  /**
   * Validate file before upload
   * @param {File} file - File to validate
   * @param {string} category - File category (avatar, image, video, audio, document)
   * @returns {Object} Validation result
   */
  validateFile(file, category = 'image') {
    const errors = [];

    // Check if file exists
    if (!file) {
      errors.push('No file selected');
      return { valid: false, errors };
    }

    // Check file size
    const maxSize = this.maxFileSizes[category];
    if (file.size > maxSize) {
      const maxSizeMB = (maxSize / (1024 * 1024)).toFixed(1);
      errors.push(`File size must be less than ${maxSizeMB}MB`);
    }

    // Check file type
    const allowedTypes = this.allowedTypes[category];
    if (!allowedTypes.includes(file.type)) {
      errors.push(`File type ${file.type} is not allowed for ${category}`);
    }

    // Additional checks for images
    if (category === 'avatar' || category === 'image') {
      if (!file.type.startsWith('image/')) {
        errors.push('File must be an image');
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Generate unique file name
   * @param {File} file - Original file
   * @param {string} prefix - File name prefix
   * @returns {string} Unique file name
   */
  generateFileName(file, prefix = '') {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    const extension = file.name.split('.').pop();
    
    return `${prefix}${prefix ? '_' : ''}${timestamp}_${random}.${extension}`;
  }

  /**
   * Get file path for storage
   * @param {string} bucket - Storage bucket
   * @param {string} fileName - File name
   * @param {string} userId - User ID
   * @returns {string} File path
   */
  getFilePath(bucket, fileName, userId = null) {
    const user = userId || window.AuthManager.getCurrentUser()?.id;
    
    switch (bucket) {
      case this.buckets.avatars:
        return `${user}/${fileName}`;
      case this.buckets.messages:
        return `${user}/${new Date().getFullYear()}/${new Date().getMonth() + 1}/${fileName}`;
      case this.buckets.temp:
        return `${user}/temp/${fileName}`;
      default:
        return `${user}/${fileName}`;
    }
  }

  /**
   * Upload file to storage
   * @param {File} file - File to upload
   * @param {Object} options - Upload options
   * @returns {Promise<Object>} Upload result
   */
  async uploadFile(file, options = {}) {
    try {
      const {
        bucket = this.buckets.messages,
        category = 'image',
        prefix = '',
        onProgress = null,
        metadata = {}
      } = options;

      const user = window.AuthManager.getCurrentUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      // Validate file
      const validation = this.validateFile(file, category);
      if (!validation.valid) {
        throw new Error(validation.errors.join(', '));
      }

      const client = window.SupabaseClient.getClient();
      const fileName = this.generateFileName(file, prefix);
      const filePath = this.getFilePath(bucket, fileName);

      // Notify upload start
      this.notifyUploadListeners('start', { file, fileName, filePath });

      // Create upload options
      const uploadOptions = {
        cacheControl: '3600',
        upsert: false,
        ...metadata
      };

      // Upload file
      const { data, error } = await client.storage
        .from(bucket)
        .upload(filePath, file, uploadOptions);

      if (error) {
        throw error;
      }

      // Get public URL
      const { data: urlData } = client.storage
        .from(bucket)
        .getPublicUrl(filePath);

      const result = {
        success: true,
        data: {
          path: data.path,
          fullPath: data.fullPath,
          publicUrl: urlData.publicUrl,
          fileName,
          originalName: file.name,
          size: file.size,
          type: file.type,
          bucket,
          uploadedAt: new Date().toISOString(),
          uploadedBy: user.id
        }
      };

      // Notify upload complete
      this.notifyUploadListeners('complete', result.data);

      return result;
    } catch (error) {
      console.error('File upload failed:', error);
      
      // Notify upload error
      this.notifyUploadListeners('error', { error: error.message });

      return {
        success: false,
        error: window.SupabaseClient.handleError(error)
      };
    }
  }

  /**
   * Upload multiple files
   * @param {FileList|Array} files - Files to upload
   * @param {Object} options - Upload options
   * @returns {Promise<Object>} Upload results
   */
  async uploadMultipleFiles(files, options = {}) {
    try {
      const fileArray = Array.from(files);
      const results = [];
      const errors = [];

      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i];
        const fileOptions = {
          ...options,
          prefix: options.prefix ? `${options.prefix}_${i + 1}` : `file_${i + 1}`
        };

        const result = await this.uploadFile(file, fileOptions);
        
        if (result.success) {
          results.push(result.data);
        } else {
          errors.push({
            file: file.name,
            error: result.error
          });
        }
      }

      return {
        success: errors.length === 0,
        results,
        errors,
        totalFiles: fileArray.length,
        successCount: results.length,
        errorCount: errors.length
      };
    } catch (error) {
      console.error('Multiple file upload failed:', error);
      return {
        success: false,
        error: window.SupabaseClient.handleError(error)
      };
    }
  }

  /**
   * Upload avatar image
   * @param {File} file - Avatar image file
   * @returns {Promise<Object>} Upload result
   */
  async uploadAvatar(file) {
    try {
      const user = window.AuthManager.getCurrentUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      // Delete existing avatar first
      await this.deleteAvatar();

      // Upload new avatar
      const result = await this.uploadFile(file, {
        bucket: this.buckets.avatars,
        category: 'avatar',
        prefix: 'avatar'
      });

      if (result.success) {
        // Update user profile with new avatar URL
        const updateResult = await window.AuthManager.updateProfile({
          avatarUrl: result.data.publicUrl
        });

        if (!updateResult.success) {
          console.warn('Failed to update profile with new avatar URL:', updateResult.error);
        }
      }

      return result;
    } catch (error) {
      console.error('Avatar upload failed:', error);
      return {
        success: false,
        error: window.SupabaseClient.handleError(error)
      };
    }
  }

  /**
   * Delete user's avatar
   * @returns {Promise<Object>} Delete result
   */
  async deleteAvatar() {
    try {
      const user = window.AuthManager.getCurrentUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const client = window.SupabaseClient.getClient();
      
      // List existing avatar files
      const { data: files, error: listError } = await client.storage
        .from(this.buckets.avatars)
        .list(user.id);

      if (listError) {
        console.warn('Failed to list avatar files:', listError);
        return { success: true }; // Not a critical error
      }

      if (files && files.length > 0) {
        // Delete all avatar files
        const filePaths = files.map(file => `${user.id}/${file.name}`);
        const { error: deleteError } = await client.storage
          .from(this.buckets.avatars)
          .remove(filePaths);

        if (deleteError) {
          console.warn('Failed to delete avatar files:', deleteError);
        }
      }

      return { success: true };
    } catch (error) {
      console.error('Avatar deletion failed:', error);
      return {
        success: false,
        error: window.SupabaseClient.handleError(error)
      };
    }
  }

  /**
   * Delete file from storage
   * @param {string} bucket - Storage bucket
   * @param {string} filePath - File path
   * @returns {Promise<Object>} Delete result
   */
  async deleteFile(bucket, filePath) {
    try {
      const client = window.SupabaseClient.getClient();
      
      const { error } = await client.storage
        .from(bucket)
        .remove([filePath]);

      if (error) {
        throw error;
      }

      return { success: true };
    } catch (error) {
      console.error('File deletion failed:', error);
      return {
        success: false,
        error: window.SupabaseClient.handleError(error)
      };
    }
  }

  /**
   * Get file download URL
   * @param {string} bucket - Storage bucket
   * @param {string} filePath - File path
   * @param {number} expiresIn - URL expiration time in seconds
   * @returns {Promise<Object>} Download URL result
   */
  async getDownloadUrl(bucket, filePath, expiresIn = 3600) {
    try {
      const client = window.SupabaseClient.getClient();
      
      const { data, error } = await client.storage
        .from(bucket)
        .createSignedUrl(filePath, expiresIn);

      if (error) {
        throw error;
      }

      return {
        success: true,
        url: data.signedUrl,
        expiresAt: new Date(Date.now() + expiresIn * 1000).toISOString()
      };
    } catch (error) {
      console.error('Failed to get download URL:', error);
      return {
        success: false,
        error: window.SupabaseClient.handleError(error)
      };
    }
  }

  /**
   * Compress image before upload
   * @param {File} file - Image file
   * @param {Object} options - Compression options
   * @returns {Promise<File>} Compressed image file
   */
  async compressImage(file, options = {}) {
    return new Promise((resolve, reject) => {
      const {
        maxWidth = 1920,
        maxHeight = 1080,
        quality = 0.8,
        format = 'jpeg'
      } = options;

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img;
        
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        
        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }

        // Set canvas dimensions
        canvas.width = width;
        canvas.height = height;

        // Draw and compress image
        ctx.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name, {
                type: `image/${format}`,
                lastModified: Date.now()
              });
              resolve(compressedFile);
            } else {
              reject(new Error('Failed to compress image'));
            }
          },
          `image/${format}`,
          quality
        );
      };

      img.onerror = () => {
        reject(new Error('Failed to load image for compression'));
      };

      img.src = URL.createObjectURL(file);
    });
  }

  /**
   * Generate thumbnail for image
   * @param {File} file - Image file
   * @param {Object} options - Thumbnail options
   * @returns {Promise<File>} Thumbnail file
   */
  async generateThumbnail(file, options = {}) {
    const {
      width = 150,
      height = 150,
      quality = 0.7
    } = options;

    return this.compressImage(file, {
      maxWidth: width,
      maxHeight: height,
      quality,
      format: 'jpeg'
    });
  }

  /**
   * Create file preview
   * @param {File} file - File to preview
   * @returns {Promise<Object>} Preview data
   */
  async createFilePreview(file) {
    return new Promise((resolve) => {
      const preview = {
        name: file.name,
        size: file.size,
        type: file.type,
        lastModified: file.lastModified,
        url: null,
        thumbnail: null
      };

      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          preview.url = e.target.result;
          preview.thumbnail = e.target.result;
          resolve(preview);
        };
        reader.readAsDataURL(file);
      } else if (file.type.startsWith('video/')) {
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.onloadedmetadata = () => {
          video.currentTime = 1; // Seek to 1 second for thumbnail
        };
        video.onseeked = () => {
          const canvas = document.createElement('canvas');
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(video, 0, 0);
          preview.thumbnail = canvas.toDataURL();
          URL.revokeObjectURL(video.src);
          resolve(preview);
        };
        video.src = URL.createObjectURL(file);
      } else {
        resolve(preview);
      }
    });
  }

  /**
   * Get file type category
   * @param {string} mimeType - File MIME type
   * @returns {string} File category
   */
  getFileCategory(mimeType) {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (mimeType === 'application/pdf') return 'document';
    if (mimeType.includes('document') || mimeType.includes('sheet') || mimeType.includes('presentation')) return 'document';
    if (mimeType.startsWith('text/')) return 'document';
    return 'file';
  }

  /**
   * Format file size
   * @param {number} bytes - File size in bytes
   * @returns {string} Formatted file size
   */
  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Add upload listener
   * @param {Function} listener - Listener function
   */
  addUploadListener(listener) {
    this.uploadListeners.add(listener);
  }

  /**
   * Remove upload listener
   * @param {Function} listener - Listener function
   */
  removeUploadListener(listener) {
    this.uploadListeners.delete(listener);
  }

  /**
   * Notify upload listeners
   * @param {string} event - Event type
   * @param {Object} data - Event data
   */
  notifyUploadListeners(event, data) {
    this.uploadListeners.forEach(listener => {
      try {
        listener(event, data);
      } catch (error) {
        console.error('Error in upload listener:', error);
      }
    });
  }

  /**
   * Cleanup resources
   */
  destroy() {
    this.uploadListeners.clear();
    this.isInitialized = false;
  }
}

// Create global storage manager instance
window.StorageManager = new StorageManager();

// Initialize storage manager when auth state changes
window.AuthManager.addAuthListener(async (event, user) => {
  if (event === 'signedIn' && user) {
    try {
      await window.StorageManager.initialize();
    } catch (error) {
      console.error('Failed to initialize StorageManager:', error);
    }
  } else if (event === 'signedOut') {
    window.StorageManager.destroy();
  }
});

console.log('Storage module loaded');

