/**
 * Service Worker for Community Z
 * Handles offline functionality, caching, and background sync
 */

const CACHE_NAME = 'community-z-v1.0.0';
const RUNTIME_CACHE = 'community-z-runtime';
const OFFLINE_URL = '/offline.html';

// Files to cache on install
const STATIC_CACHE_FILES = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.json',
  
  // CSS files
  '/css/styles.css',
  '/css/variables.css',
  '/css/reset.css',
  '/css/base.css',
  '/css/components.css',
  '/css/layout.css',
  '/css/auth.css',
  '/css/friends.css',
  '/css/chat.css',
  '/css/call.css',
  '/css/responsive.css',
  '/css/animations.css',
  '/css/themes.css',
  
  // JavaScript files
  '/js/supabase-client.js',
  '/js/auth.js',
  '/js/realtime.js',
  '/js/storage.js',
  '/js/router.js',
  '/js/webrtc-signaling.js',
  '/js/pages/auth-page.js',
  '/js/pages/friends-page.js',
  '/js/pages/chat-page.js',
  '/js/pages/call-page.js',
  '/js/offline-manager.js',
  '/js/app.js',
  
  // External dependencies
  'https://unpkg.com/@supabase/supabase-js@2',
  'https://fonts.googleapis.com/icon?family=Material+Icons',
  'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap'
];

// Network-first resources (always try network first)
const NETWORK_FIRST_PATTERNS = [
  /\/api\//,
  /supabase\.co/,
  /\.supabase\.co/
];

// Cache-first resources (try cache first, fallback to network)
const CACHE_FIRST_PATTERNS = [
  /\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/,
  /\.(?:woff|woff2|ttf|eot)$/,
  /\.(?:css|js)$/
];

// Runtime cache configuration
const RUNTIME_CACHE_CONFIG = {
  maxEntries: 100,
  maxAgeSeconds: 24 * 60 * 60, // 24 hours
  purgeOnQuotaError: true
};

/**
 * Install event - cache static resources
 */
self.addEventListener('install', (event) => {
  console.log('Service Worker installing...');
  
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(CACHE_NAME);
        
        // Cache static files
        await cache.addAll(STATIC_CACHE_FILES);
        
        console.log('Static files cached successfully');
        
        // Skip waiting to activate immediately
        self.skipWaiting();
      } catch (error) {
        console.error('Failed to cache static files:', error);
      }
    })()
  );
});

/**
 * Activate event - cleanup old caches
 */
self.addEventListener('activate', (event) => {
  console.log('Service Worker activating...');
  
  event.waitUntil(
    (async () => {
      try {
        // Clean up old caches
        const cacheNames = await caches.keys();
        const deletePromises = cacheNames
          .filter(name => name !== CACHE_NAME && name !== RUNTIME_CACHE)
          .map(name => caches.delete(name));
        
        await Promise.all(deletePromises);
        
        // Take control of all clients
        await self.clients.claim();
        
        console.log('Service Worker activated successfully');
      } catch (error) {
        console.error('Failed to activate service worker:', error);
      }
    })()
  );
});

/**
 * Fetch event - handle network requests
 */
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }
  
  // Skip chrome-extension and other non-http requests
  if (!url.protocol.startsWith('http')) {
    return;
  }
  
  event.respondWith(handleFetch(request));
});

/**
 * Handle fetch requests with appropriate caching strategy
 * @param {Request} request - The fetch request
 * @returns {Promise<Response>} The response
 */
async function handleFetch(request) {
  const url = new URL(request.url);
  
  try {
    // Network-first strategy for API calls
    if (NETWORK_FIRST_PATTERNS.some(pattern => pattern.test(url.href))) {
      return await networkFirst(request);
    }
    
    // Cache-first strategy for static assets
    if (CACHE_FIRST_PATTERNS.some(pattern => pattern.test(url.pathname))) {
      return await cacheFirst(request);
    }
    
    // Stale-while-revalidate for HTML pages
    if (request.headers.get('accept')?.includes('text/html')) {
      return await staleWhileRevalidate(request);
    }
    
    // Default to network-first
    return await networkFirst(request);
  } catch (error) {
    console.error('Fetch handler error:', error);
    return await handleOffline(request);
  }
}

/**
 * Network-first caching strategy
 * @param {Request} request - The request
 * @returns {Promise<Response>} The response
 */
async function networkFirst(request) {
  try {
    const networkResponse = await fetch(request);
    
    // Cache successful responses
    if (networkResponse.ok) {
      const cache = await caches.open(RUNTIME_CACHE);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    // Fallback to cache
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    throw error;
  }
}

/**
 * Cache-first caching strategy
 * @param {Request} request - The request
 * @returns {Promise<Response>} The response
 */
async function cacheFirst(request) {
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }
  
  try {
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      const cache = await caches.open(RUNTIME_CACHE);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    throw error;
  }
}

/**
 * Stale-while-revalidate caching strategy
 * @param {Request} request - The request
 * @returns {Promise<Response>} The response
 */
async function staleWhileRevalidate(request) {
  const cachedResponse = await caches.match(request);
  
  // Start fetch in background
  const fetchPromise = fetch(request).then(async (networkResponse) => {
    if (networkResponse.ok) {
      const cache = await caches.open(RUNTIME_CACHE);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  }).catch(error => {
    console.warn('Background fetch failed:', error);
    return null;
  });
  
  // Return cached response immediately if available
  if (cachedResponse) {
    return cachedResponse;
  }
  
  // Wait for network response if no cache
  return await fetchPromise;
}

/**
 * Handle offline scenarios
 * @param {Request} request - The request
 * @returns {Promise<Response>} The offline response
 */
async function handleOffline(request) {
  const url = new URL(request.url);
  
  // Return offline page for HTML requests
  if (request.headers.get('accept')?.includes('text/html')) {
    const offlineResponse = await caches.match(OFFLINE_URL);
    if (offlineResponse) {
      return offlineResponse;
    }
  }
  
  // Return cached version if available
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }
  
  // Return generic offline response
  return new Response(
    JSON.stringify({
      error: 'Offline',
      message: 'This content is not available offline'
    }),
    {
      status: 503,
      statusText: 'Service Unavailable',
      headers: {
        'Content-Type': 'application/json'
      }
    }
  );
}

/**
 * Background sync event
 */
self.addEventListener('sync', (event) => {
  console.log('Background sync triggered:', event.tag);
  
  switch (event.tag) {
    case 'send-message':
      event.waitUntil(syncMessages());
      break;
    case 'upload-file':
      event.waitUntil(syncFileUploads());
      break;
    case 'update-status':
      event.waitUntil(syncStatusUpdates());
      break;
    default:
      console.log('Unknown sync tag:', event.tag);
  }
});

/**
 * Sync pending messages
 */
async function syncMessages() {
  try {
    // Get pending messages from IndexedDB
    const pendingMessages = await getPendingMessages();
    
    for (const message of pendingMessages) {
      try {
        // Attempt to send message
        await sendMessage(message);
        
        // Remove from pending queue on success
        await removePendingMessage(message.id);
        
        console.log('Message synced successfully:', message.id);
      } catch (error) {
        console.error('Failed to sync message:', message.id, error);
      }
    }
  } catch (error) {
    console.error('Message sync failed:', error);
  }
}

/**
 * Sync pending file uploads
 */
async function syncFileUploads() {
  try {
    // Get pending uploads from IndexedDB
    const pendingUploads = await getPendingUploads();
    
    for (const upload of pendingUploads) {
      try {
        // Attempt to upload file
        await uploadFile(upload);
        
        // Remove from pending queue on success
        await removePendingUpload(upload.id);
        
        console.log('File upload synced successfully:', upload.id);
      } catch (error) {
        console.error('Failed to sync file upload:', upload.id, error);
      }
    }
  } catch (error) {
    console.error('File upload sync failed:', error);
  }
}

/**
 * Sync status updates
 */
async function syncStatusUpdates() {
  try {
    // Get pending status updates from IndexedDB
    const pendingUpdates = await getPendingStatusUpdates();
    
    for (const update of pendingUpdates) {
      try {
        // Attempt to update status
        await updateUserStatus(update);
        
        // Remove from pending queue on success
        await removePendingStatusUpdate(update.id);
        
        console.log('Status update synced successfully:', update.id);
      } catch (error) {
        console.error('Failed to sync status update:', update.id, error);
      }
    }
  } catch (error) {
    console.error('Status update sync failed:', error);
  }
}

/**
 * Push notification event
 */
self.addEventListener('push', (event) => {
  console.log('Push notification received');
  
  let notificationData = {
    title: 'Community Z',
    body: 'You have a new message',
    icon: '/assets/icons/icon-192x192.png',
    badge: '/assets/icons/badge-72x72.png',
    tag: 'default',
    requireInteraction: false,
    silent: false
  };
  
  if (event.data) {
    try {
      const data = event.data.json();
      notificationData = { ...notificationData, ...data };
    } catch (error) {
      console.error('Failed to parse push data:', error);
    }
  }
  
  event.waitUntil(
    self.registration.showNotification(notificationData.title, {
      body: notificationData.body,
      icon: notificationData.icon,
      badge: notificationData.badge,
      tag: notificationData.tag,
      requireInteraction: notificationData.requireInteraction,
      silent: notificationData.silent,
      data: notificationData.data || {},
      actions: [
        {
          action: 'reply',
          title: 'Reply',
          icon: '/assets/icons/action-reply.png'
        },
        {
          action: 'view',
          title: 'View',
          icon: '/assets/icons/action-view.png'
        }
      ]
    })
  );
});

/**
 * Notification click event
 */
self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event.action);
  
  event.notification.close();
  
  const urlToOpen = event.notification.data?.url || '/';
  
  event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((clients) => {
      // Check if app is already open
      for (const client of clients) {
        if (client.url === urlToOpen && 'focus' in client) {
          return client.focus();
        }
      }
      
      // Open new window if app is not open
      if (self.clients.openWindow) {
        return self.clients.openWindow(urlToOpen);
      }
    })
  );
});

/**
 * Message event - handle messages from main thread
 */
self.addEventListener('message', (event) => {
  console.log('Service Worker received message:', event.data);
  
  const { type, payload } = event.data;
  
  switch (type) {
    case 'SKIP_WAITING':
      self.skipWaiting();
      break;
    case 'CACHE_URLS':
      event.waitUntil(cacheUrls(payload.urls));
      break;
    case 'CLEAR_CACHE':
      event.waitUntil(clearCache(payload.cacheName));
      break;
    case 'GET_CACHE_SIZE':
      event.waitUntil(getCacheSize().then(size => {
        event.ports[0].postMessage({ type: 'CACHE_SIZE', size });
      }));
      break;
    default:
      console.log('Unknown message type:', type);
  }
});

/**
 * Cache additional URLs
 * @param {Array} urls - URLs to cache
 */
async function cacheUrls(urls) {
  try {
    const cache = await caches.open(RUNTIME_CACHE);
    await cache.addAll(urls);
    console.log('Additional URLs cached:', urls.length);
  } catch (error) {
    console.error('Failed to cache additional URLs:', error);
  }
}

/**
 * Clear specific cache
 * @param {string} cacheName - Name of cache to clear
 */
async function clearCache(cacheName) {
  try {
    const deleted = await caches.delete(cacheName);
    console.log('Cache cleared:', cacheName, deleted);
  } catch (error) {
    console.error('Failed to clear cache:', error);
  }
}

/**
 * Get total cache size
 * @returns {Promise<number>} Cache size in bytes
 */
async function getCacheSize() {
  try {
    let totalSize = 0;
    const cacheNames = await caches.keys();
    
    for (const cacheName of cacheNames) {
      const cache = await caches.open(cacheName);
      const requests = await cache.keys();
      
      for (const request of requests) {
        const response = await cache.match(request);
        if (response) {
          const blob = await response.blob();
          totalSize += blob.size;
        }
      }
    }
    
    return totalSize;
  } catch (error) {
    console.error('Failed to calculate cache size:', error);
    return 0;
  }
}

/**
 * Placeholder functions for IndexedDB operations
 * These would be implemented in the offline-manager.js file
 */
async function getPendingMessages() {
  // Implementation would retrieve pending messages from IndexedDB
  return [];
}

async function removePendingMessage(messageId) {
  // Implementation would remove message from IndexedDB
  console.log('Remove pending message:', messageId);
}

async function sendMessage(message) {
  // Implementation would send message via API
  console.log('Send message:', message);
}

async function getPendingUploads() {
  // Implementation would retrieve pending uploads from IndexedDB
  return [];
}

async function removePendingUpload(uploadId) {
  // Implementation would remove upload from IndexedDB
  console.log('Remove pending upload:', uploadId);
}

async function uploadFile(upload) {
  // Implementation would upload file via API
  console.log('Upload file:', upload);
}

async function getPendingStatusUpdates() {
  // Implementation would retrieve pending status updates from IndexedDB
  return [];
}

async function removePendingStatusUpdate(updateId) {
  // Implementation would remove status update from IndexedDB
  console.log('Remove pending status update:', updateId);
}

async function updateUserStatus(update) {
  // Implementation would update user status via API
  console.log('Update user status:', update);
}

console.log('Service Worker loaded successfully');

