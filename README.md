# Community Z - Modern WhatsApp-like Messaging Application

**Author:** Manus AI  
**Version:** 1.0.0  
**License:** MIT  
**Last Updated:** December 2024

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Technology Stack](#technology-stack)
4. [Prerequisites](#prerequisites)
5. [Quick Start](#quick-start)
6. [Detailed Setup](#detailed-setup)
7. [Configuration](#configuration)
8. [Database Setup](#database-setup)
9. [Development](#development)
10. [Deployment](#deployment)
11. [API Reference](#api-reference)
12. [Architecture](#architecture)
13. [Security](#security)
14. [Performance](#performance)
15. [Troubleshooting](#troubleshooting)
16. [Contributing](#contributing)
17. [License](#license)

## Overview

Community Z is a modern, feature-rich messaging and calling application built with vanilla JavaScript, HTML5, and CSS3. It provides a WhatsApp-like user experience with real-time messaging, audio/video calling, file sharing, and offline functionality. The application leverages Supabase for backend services, WebRTC for peer-to-peer communication, and Progressive Web App (PWA) technologies for a native app-like experience.

This comprehensive implementation includes a complete frontend application, robust backend integration, database schema with Row Level Security (RLS), and deployment-ready configuration. The application is designed to be scalable, secure, and maintainable while providing an exceptional user experience across all devices.

### Key Highlights

Community Z represents a modern approach to web-based communication applications, combining the latest web technologies with proven architectural patterns. The application demonstrates advanced frontend development techniques, including single-page application (SPA) routing, real-time data synchronization, offline-first architecture, and progressive enhancement. The backend integration showcases sophisticated database design, security implementation, and API optimization.

The application's architecture emphasizes performance, security, and user experience. Every component has been carefully designed to work seamlessly together, from the responsive user interface to the real-time communication infrastructure. The implementation includes comprehensive error handling, loading states, accessibility features, and cross-browser compatibility.

## Features

### Core Messaging Features

Community Z provides a comprehensive messaging experience that rivals modern communication platforms. The messaging system supports rich text formatting, emoji reactions, message threading, and read receipts. Users can send various types of content including text messages, images, videos, audio files, and documents. The application maintains conversation history with efficient pagination and search capabilities.

The real-time messaging infrastructure ensures instant message delivery and synchronization across all user devices. Messages are encrypted in transit and stored securely in the database with proper access controls. The system supports both direct messages between friends and group conversations with multiple participants.

Message features include reply functionality, message editing and deletion, typing indicators, and delivery status tracking. Users can react to messages with emojis, creating an engaging and interactive communication experience. The application also supports message forwarding, copying, and sharing capabilities.

### Advanced Communication

The application includes sophisticated audio and video calling capabilities powered by WebRTC technology. Users can initiate voice calls or video calls directly from their conversations, with support for call waiting, call transfer, and conference calling. The calling system includes advanced features such as noise cancellation, echo suppression, and adaptive bitrate streaming.

Call management features include call history tracking, missed call notifications, and call quality metrics. Users can switch between audio and video modes during calls, mute/unmute their microphone, and control camera settings. The application supports multiple audio and video devices, allowing users to select their preferred input and output devices.

The calling infrastructure includes robust connection management, automatic reconnection on network issues, and graceful degradation for poor network conditions. Call signaling is handled through Supabase real-time channels, ensuring reliable call establishment and management.

### Social Features

Community Z implements a comprehensive friend management system that allows users to discover, connect with, and manage their social connections. The friend system includes friend requests, acceptance/rejection workflows, and friend status tracking. Users can search for other users by username, email, or display name, with privacy controls to limit discoverability.

The application supports user profiles with customizable information including profile pictures, status messages, and personal details. Users can set their availability status (online, away, busy, offline) and control their privacy settings to manage who can see their information and contact them.

Social features extend to group management capabilities, where users can create group conversations, manage participants, and assign administrative roles. Group features include member management, conversation settings, and group information customization.

### File and Media Management

The application provides comprehensive file sharing and media management capabilities. Users can upload and share various file types including images, videos, audio files, and documents. The system includes automatic image compression, thumbnail generation, and progressive loading for optimal performance.

Media viewing features include full-screen image viewing, video playback controls, and audio player integration. The application supports drag-and-drop file uploads, clipboard image pasting, and batch file selection. File management includes organization, search, and sharing controls.

The file storage system integrates with Supabase Storage, providing secure, scalable file hosting with proper access controls. Files are automatically organized by user and conversation, with efficient deduplication and storage optimization.

### Progressive Web App Features

Community Z is built as a Progressive Web App (PWA), providing a native app-like experience on all platforms. The PWA implementation includes app installation prompts, offline functionality, background synchronization, and push notifications. Users can install the application on their devices and use it like a native app.

The offline functionality ensures that users can continue using the application even without an internet connection. Offline features include viewing recent messages, browsing friend lists, composing messages (which sync when online), and accessing cached user profiles. The application uses IndexedDB for local data storage and implements intelligent caching strategies.

Push notification support keeps users informed of new messages, friend requests, and calls even when the application is not actively open. Notifications include action buttons for quick responses and deep linking to relevant conversations.

### Accessibility and Internationalization

The application is designed with accessibility in mind, following WCAG 2.1 guidelines for inclusive design. Accessibility features include keyboard navigation support, screen reader compatibility, high contrast mode, and reduced motion options. The interface includes proper ARIA labels, semantic HTML structure, and focus management.

Internationalization support allows the application to be used in multiple languages and regions. The system includes localization for text content, date/time formatting, and cultural preferences. The application automatically detects user language preferences and provides appropriate localization.

## Technology Stack

### Frontend Technologies

The frontend is built using modern web technologies that provide excellent performance, maintainability, and user experience. The core technologies include HTML5 for semantic markup, CSS3 for styling and animations, and vanilla JavaScript for application logic and interactivity.

**HTML5** provides the semantic foundation of the application with proper document structure, accessibility features, and modern web standards compliance. The HTML implementation uses semantic elements, proper heading hierarchy, and ARIA attributes for enhanced accessibility.

**CSS3** powers the visual design and user interface with advanced features including CSS Grid, Flexbox, custom properties (CSS variables), and modern layout techniques. The CSS architecture follows BEM methodology for maintainable and scalable styling. Advanced CSS features include animations, transitions, media queries for responsive design, and CSS containment for performance optimization.

**JavaScript (ES2020+)** implements all application logic using modern JavaScript features including modules, async/await, destructuring, and arrow functions. The JavaScript architecture follows object-oriented programming principles with class-based components and modular design patterns.

### Backend Integration

The application integrates with Supabase, a modern Backend-as-a-Service (BaaS) platform that provides comprehensive backend functionality. Supabase offers PostgreSQL database, real-time subscriptions, authentication, file storage, and edge functions.

**Supabase Database** provides a PostgreSQL database with advanced features including Row Level Security (RLS), triggers, functions, and views. The database schema is carefully designed for optimal performance and security, with proper indexing and constraints.

**Supabase Auth** handles user authentication and authorization with support for email/password, social logins, and multi-factor authentication. The authentication system includes session management, password recovery, and user profile management.

**Supabase Realtime** enables real-time data synchronization using WebSocket connections. The real-time system supports database changes, custom events, and presence tracking for live user status updates.

**Supabase Storage** provides secure file storage with automatic CDN distribution, image transformations, and access control policies. The storage system integrates seamlessly with the application's file sharing features.

### Communication Technologies

Real-time communication is powered by WebRTC (Web Real-Time Communication) technology, which enables peer-to-peer audio and video calling directly in the browser. WebRTC provides low-latency, high-quality communication with built-in security features.

The WebRTC implementation includes comprehensive signaling infrastructure using Supabase real-time channels for call establishment, ICE candidate exchange, and call management. The system supports multiple codecs, adaptive bitrate streaming, and network resilience features.

### Development Tools and Build Process

The application uses modern development tools and practices for efficient development and deployment. The build process includes code minification, asset optimization, and progressive enhancement techniques.

Development tools include live reload servers, code linting, and automated testing frameworks. The application follows modern web development best practices including code splitting, lazy loading, and performance optimization.

## Prerequisites

### System Requirements

Before setting up Community Z, ensure your development environment meets the following requirements. These prerequisites are essential for proper application functionality and development workflow.

**Operating System:** The application can be developed and deployed on any modern operating system including Windows 10+, macOS 10.15+, or Linux distributions (Ubuntu 18.04+, CentOS 7+, etc.). The application is platform-agnostic and uses web standards that work across all operating systems.

**Node.js and npm:** While the application is built with vanilla JavaScript and doesn't require Node.js for runtime, development tools and local server setup benefit from Node.js 16.0 or higher. npm (Node Package Manager) is used for managing development dependencies and build tools.

**Web Browser:** A modern web browser is required for development and testing. Recommended browsers include Chrome 90+, Firefox 88+, Safari 14+, or Edge 90+. These browsers provide full support for modern web APIs including WebRTC, Service Workers, and IndexedDB.

**Text Editor or IDE:** Any modern code editor or IDE can be used for development. Recommended options include Visual Studio Code, WebStorm, Sublime Text, or Atom. The editor should support JavaScript, HTML, CSS, and SQL syntax highlighting.

### Supabase Account Setup

Community Z requires a Supabase account for backend services. Supabase provides the database, authentication, real-time functionality, and file storage required by the application.

**Account Creation:** Visit [supabase.com](https://supabase.com) and create a free account. The free tier provides generous limits suitable for development and small-scale production deployments. You can upgrade to paid plans as your application scales.

**Project Creation:** After account creation, create a new Supabase project. Choose a project name, database password, and region closest to your target users. The project creation process takes a few minutes to provision the database and services.

**API Keys and Configuration:** Once your project is created, you'll need to collect the following information from your Supabase dashboard:
- Project URL (found in Settings > API)
- Anonymous/Public API Key (anon key)
- Service Role API Key (for administrative operations)
- Database connection details (if needed for direct access)

### Development Environment

Setting up a proper development environment ensures smooth development workflow and consistent results across different machines and team members.

**Local Web Server:** While modern browsers support file:// protocol for basic functionality, many features require HTTPS or proper origin handling. Set up a local web server using tools like Python's http.server, Node.js http-server, or VS Code Live Server extension.

**HTTPS Setup:** WebRTC features require HTTPS in production and some development scenarios. For local development, you can use tools like mkcert to generate local SSL certificates or use ngrok for secure tunneling.

**Database Tools:** Install a PostgreSQL client for database management and debugging. Recommended tools include pgAdmin, DBeaver, or command-line psql client. These tools help with database schema management, query testing, and troubleshooting.

**Version Control:** Set up Git for version control and collaboration. Initialize a Git repository in your project directory and consider using GitHub, GitLab, or similar platforms for remote repository hosting.

## Quick Start

This quick start guide will get Community Z running in your local development environment within minutes. Follow these steps to set up a basic working installation that you can use for development and testing.

### Step 1: Download and Extract

Download the Community Z source code and extract it to your desired development directory. The application structure includes all necessary files for immediate setup and deployment.

```bash
# Extract the application files
unzip community-z.zip
cd community-z

# Verify the directory structure
ls -la
```

The extracted directory should contain all application files including HTML, CSS, JavaScript, SQL migrations, and configuration files. The directory structure is organized for easy navigation and development.

### Step 2: Supabase Project Setup

Create and configure your Supabase project to provide backend services for Community Z. This step involves creating the database schema and configuring authentication settings.

**Create Supabase Project:**
1. Log in to your Supabase dashboard
2. Click "New Project" and provide project details
3. Wait for project provisioning to complete
4. Navigate to the project dashboard

**Run Database Migrations:**
1. Go to SQL Editor in your Supabase dashboard
2. Open the file `sql/001_initial_schema.sql`
3. Copy the entire content and paste it into the SQL Editor
4. Click "Run" to execute the schema migration
5. Repeat the process with `sql/002_rls_policies.sql`

**Configure Authentication:**
1. Navigate to Authentication > Settings in Supabase
2. Enable email authentication
3. Configure email templates (optional)
4. Set up any additional authentication providers as needed

### Step 3: Application Configuration

Configure the application to connect to your Supabase project by updating the configuration files with your project-specific settings.

**Update Supabase Configuration:**
Open `js/supabase-client.js` and update the configuration object with your Supabase project details:

```javascript
const SUPABASE_CONFIG = {
    url: 'YOUR_SUPABASE_PROJECT_URL',
    anonKey: 'YOUR_SUPABASE_ANON_KEY',
    // Additional configuration options
};
```

Replace `YOUR_SUPABASE_PROJECT_URL` and `YOUR_SUPABASE_ANON_KEY` with the actual values from your Supabase project dashboard.

### Step 4: Local Development Server

Start a local development server to run Community Z in your browser. The application requires a proper HTTP server for full functionality, especially WebRTC features.

**Using Python (if installed):**
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

**Using Node.js http-server:**
```bash
# Install http-server globally
npm install -g http-server

# Start the server
http-server -p 8000 -c-1
```

**Using VS Code Live Server:**
If you're using Visual Studio Code, install the Live Server extension and right-click on `index.html` to select "Open with Live Server."

### Step 5: Access the Application

Open your web browser and navigate to `http://localhost:8000` (or the port specified by your server). You should see the Community Z login/signup page.

**First Time Setup:**
1. Click "Sign Up" to create a new account
2. Enter your email address and password
3. Check your email for verification (if enabled)
4. Complete your profile setup
5. Start exploring the application features

The application should now be fully functional with real-time messaging, friend management, and all core features available for testing and development.

## Detailed Setup

This section provides comprehensive setup instructions for different deployment scenarios and advanced configuration options. Follow these detailed steps for production deployments or complex development environments.

### Development Environment Setup

Setting up a proper development environment ensures consistent behavior across different machines and team members. This setup includes all necessary tools, configurations, and best practices for Community Z development.

**Directory Structure Organization:**
The Community Z application follows a well-organized directory structure that separates concerns and makes the codebase maintainable. Understanding this structure is crucial for effective development and customization.

```
community-z/
├── index.html              # Main application entry point
├── offline.html            # Offline fallback page
├── manifest.json           # PWA manifest file
├── sw.js                   # Service worker for offline functionality
├── css/                    # Stylesheets directory
│   ├── styles.css          # Main CSS file (imports all others)
│   ├── variables.css       # CSS custom properties and design tokens
│   ├── reset.css           # CSS reset for cross-browser consistency
│   ├── base.css            # Base typography and layout styles
│   ├── components.css      # Reusable UI component styles
│   ├── layout.css          # Application layout and grid systems
│   ├── auth.css            # Authentication page styles
│   ├── friends.css         # Friends management page styles
│   ├── chat.css            # Chat interface styles
│   ├── call.css            # Calling interface styles
│   ├── responsive.css      # Responsive design and media queries
│   ├── animations.css      # Animations and transitions
│   └── themes.css          # Theme support (dark/light modes)
├── js/                     # JavaScript modules directory
│   ├── app.js              # Main application initialization
│   ├── supabase-client.js  # Supabase client configuration
│   ├── auth.js             # Authentication management
│   ├── realtime.js         # Real-time messaging and events
│   ├── storage.js          # File storage and media management
│   ├── router.js           # Single-page application routing
│   ├── webrtc-signaling.js # WebRTC signaling for calls
│   ├── offline-manager.js  # Offline functionality and IndexedDB
│   └── pages/              # Page-specific JavaScript modules
│       ├── auth-page.js    # Authentication page logic
│       ├── friends-page.js # Friends management logic
│       ├── chat-page.js    # Chat interface logic
│       └── call-page.js    # Calling interface logic
├── assets/                 # Static assets directory
│   ├── icons/              # Application icons for PWA
│   ├── images/             # Static images and graphics
│   └── screenshots/        # App screenshots for PWA manifest
├── sql/                    # Database migration files
│   ├── 001_initial_schema.sql  # Initial database schema
│   └── 002_rls_policies.sql    # Row Level Security policies
└── README.md               # This documentation file
```

**Environment Configuration:**
Create environment-specific configuration files to manage different deployment scenarios (development, staging, production). This approach ensures secure credential management and environment-specific optimizations.

Create a `config/` directory with environment-specific files:

```javascript
// config/development.js
export const config = {
    supabase: {
        url: 'your-dev-supabase-url',
        anonKey: 'your-dev-anon-key'
    },
    app: {
        name: 'Community Z (Dev)',
        version: '1.0.0-dev',
        debug: true,
        logLevel: 'debug'
    },
    features: {
        enableAnalytics: false,
        enablePushNotifications: false,
        enableVideoCall: true
    }
};
```

**Development Tools Setup:**
Install and configure development tools that enhance productivity and code quality. These tools provide linting, formatting, testing, and debugging capabilities.

```bash
# Initialize npm project for development dependencies
npm init -y

# Install development dependencies
npm install --save-dev eslint prettier live-server concurrently

# Install optional testing frameworks
npm install --save-dev jest cypress

# Create package.json scripts
```

Add the following scripts to your `package.json`:

```json
{
  "scripts": {
    "dev": "live-server --port=8000 --no-browser",
    "lint": "eslint js/ --ext .js",
    "format": "prettier --write js/ css/ *.html *.md",
    "test": "jest",
    "test:e2e": "cypress open"
  }
}
```

**Code Quality Configuration:**
Set up ESLint and Prettier for consistent code formatting and quality. Create configuration files that enforce coding standards and catch potential issues.

Create `.eslintrc.json`:

```json
{
  "env": {
    "browser": true,
    "es2021": true
  },
  "extends": ["eslint:recommended"],
  "parserOptions": {
    "ecmaVersion": 12,
    "sourceType": "module"
  },
  "rules": {
    "no-console": "warn",
    "no-unused-vars": "error",
    "prefer-const": "error",
    "no-var": "error"
  }
}
```

Create `.prettierrc`:

```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2
}
```

### Production Environment Setup

Production deployment requires additional considerations for security, performance, and scalability. This section covers production-specific setup requirements and optimizations.

**Security Hardening:**
Production deployments must implement proper security measures to protect user data and prevent unauthorized access. Security hardening includes HTTPS enforcement, content security policies, and secure headers.

**HTTPS Configuration:**
Community Z requires HTTPS in production for WebRTC functionality and security. Configure your web server or hosting platform to enforce HTTPS and redirect HTTP traffic.

For Apache servers, add to `.htaccess`:

```apache
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# Security headers
Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
Header always set X-Content-Type-Options nosniff
Header always set X-Frame-Options DENY
Header always set X-XSS-Protection "1; mode=block"
```

For Nginx servers, add to server configuration:

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    # SSL configuration
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    
    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options nosniff always;
    add_header X-Frame-Options DENY always;
    add_header X-XSS-Protection "1; mode=block" always;
    
    location / {
        root /path/to/community-z;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
}
```

**Content Security Policy:**
Implement a Content Security Policy (CSP) to prevent XSS attacks and unauthorized resource loading. Add the following meta tag to your `index.html`:

```html
<meta http-equiv="Content-Security-Policy" content="
    default-src 'self';
    script-src 'self' 'unsafe-inline' https://*.supabase.co;
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    font-src 'self' https://fonts.gstatic.com;
    img-src 'self' data: https://*.supabase.co;
    media-src 'self' https://*.supabase.co;
    connect-src 'self' https://*.supabase.co wss://*.supabase.co;
    worker-src 'self';
    manifest-src 'self';
">
```

**Performance Optimization:**
Production deployments should include performance optimizations to ensure fast loading times and smooth user experience. Optimizations include asset minification, compression, and caching strategies.

**Asset Minification:**
Minify CSS and JavaScript files to reduce file sizes and improve loading performance. Use build tools or online minifiers to process your assets.

```bash
# Install minification tools
npm install --save-dev terser clean-css-cli html-minifier

# Add build scripts to package.json
"scripts": {
    "build:css": "cleancss -o dist/css/styles.min.css css/styles.css",
    "build:js": "terser js/app.js -o dist/js/app.min.js",
    "build:html": "html-minifier --collapse-whitespace --remove-comments --minify-css --minify-js -o dist/index.html index.html",
    "build": "npm run build:css && npm run build:js && npm run build:html"
}
```

**Compression and Caching:**
Configure your web server to enable gzip compression and set appropriate cache headers for static assets.

For Apache (`.htaccess`):

```apache
# Enable compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/plain
    AddOutputFilterByType DEFLATE text/html
    AddOutputFilterByType DEFLATE text/xml
    AddOutputFilterByType DEFLATE text/css
    AddOutputFilterByType DEFLATE application/xml
    AddOutputFilterByType DEFLATE application/xhtml+xml
    AddOutputFilterByType DEFLATE application/rss+xml
    AddOutputFilterByType DEFLATE application/javascript
    AddOutputFilterByType DEFLATE application/x-javascript
</IfModule>

# Set cache headers
<IfModule mod_expires.c>
    ExpiresActive on
    ExpiresByType text/css "access plus 1 year"
    ExpiresByType application/javascript "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType image/jpg "access plus 1 year"
    ExpiresByType image/jpeg "access plus 1 year"
    ExpiresByType image/gif "access plus 1 year"
    ExpiresByType image/svg+xml "access plus 1 year"
</IfModule>
```

For Nginx:

```nginx
# Enable compression
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

# Set cache headers
location ~* \.(css|js|png|jpg|jpeg|gif|ico|svg)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

## Configuration

Community Z offers extensive configuration options to customize the application behavior, appearance, and functionality. This section covers all available configuration options and their usage.

### Application Configuration

The main application configuration is managed through JavaScript configuration objects that control various aspects of the application behavior. These configurations can be customized for different environments and deployment scenarios.

**Core Application Settings:**
The core application settings control fundamental application behavior including debugging, logging, and feature flags. These settings are typically defined in the main configuration file and can be overridden for different environments.

```javascript
// js/config.js
export const AppConfig = {
    // Application metadata
    name: 'Community Z',
    version: '1.0.0',
    description: 'Modern WhatsApp-like messaging application',
    
    // Debug and logging settings
    debug: false,
    logLevel: 'info', // 'debug', 'info', 'warn', 'error'
    enableConsoleLogging: true,
    enableRemoteLogging: false,
    
    // Feature flags
    features: {
        enableVideoCall: true,
        enableAudioCall: true,
        enableFileSharing: true,
        enableGroupChat: true,
        enablePushNotifications: true,
        enableOfflineMode: true,
        enableThemeCustomization: true,
        enableAnalytics: false
    },
    
    // Performance settings
    performance: {
        messageLoadLimit: 50,
        imageCompressionQuality: 0.8,
        maxFileSize: 50 * 1024 * 1024, // 50MB
        cacheTimeout: 24 * 60 * 60 * 1000, // 24 hours
        realtimeReconnectDelay: 5000
    },
    
    // UI/UX settings
    ui: {
        defaultTheme: 'auto', // 'light', 'dark', 'auto'
        animationDuration: 300,
        enableAnimations: true,
        enableSoundEffects: true,
        compactMode: false,
        showOnlineStatus: true,
        showTypingIndicators: true,
        showReadReceipts: true
    }
};
```

**Theme Configuration:**
Community Z supports extensive theme customization through CSS custom properties and JavaScript theme management. The theme system allows for light/dark modes and custom color schemes.

```css
/* css/variables.css - Theme configuration */
:root {
    /* Primary color palette */
    --color-primary: #007bff;
    --color-primary-dark: #0056b3;
    --color-primary-light: #66b3ff;
    
    /* Secondary color palette */
    --color-secondary: #6c757d;
    --color-secondary-dark: #495057;
    --color-secondary-light: #adb5bd;
    
    /* Success, warning, and error colors */
    --color-success: #28a745;
    --color-warning: #ffc107;
    --color-error: #dc3545;
    --color-info: #17a2b8;
    
    /* Background colors */
    --color-background: #ffffff;
    --color-background-secondary: #f8f9fa;
    --color-background-tertiary: #e9ecef;
    
    /* Text colors */
    --color-text-primary: #212529;
    --color-text-secondary: #6c757d;
    --color-text-muted: #adb5bd;
    
    /* Border and shadow colors */
    --color-border: #dee2e6;
    --color-shadow: rgba(0, 0, 0, 0.1);
    
    /* Typography settings */
    --font-family-primary: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    --font-family-monospace: 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, monospace;
    
    /* Spacing scale */
    --spacing-xs: 0.25rem;
    --spacing-sm: 0.5rem;
    --spacing-md: 1rem;
    --spacing-lg: 1.5rem;
    --spacing-xl: 2rem;
    --spacing-xxl: 3rem;
    
    /* Border radius scale */
    --radius-sm: 0.25rem;
    --radius-md: 0.5rem;
    --radius-lg: 1rem;
    --radius-xl: 1.5rem;
    --radius-full: 50%;
    
    /* Animation settings */
    --transition-fast: 0.15s ease;
    --transition-normal: 0.3s ease;
    --transition-slow: 0.5s ease;
}

/* Dark theme overrides */
[data-theme="dark"] {
    --color-background: #1a1a1a;
    --color-background-secondary: #2d2d2d;
    --color-background-tertiary: #404040;
    --color-text-primary: #ffffff;
    --color-text-secondary: #cccccc;
    --color-text-muted: #999999;
    --color-border: #404040;
    --color-shadow: rgba(0, 0, 0, 0.3);
}
```

**Responsive Design Configuration:**
The application includes comprehensive responsive design configuration that adapts to different screen sizes and device types. The responsive system uses CSS custom properties for consistent breakpoints and spacing.

```css
/* css/responsive.css - Responsive configuration */
:root {
    /* Breakpoint definitions */
    --breakpoint-xs: 0;
    --breakpoint-sm: 576px;
    --breakpoint-md: 768px;
    --breakpoint-lg: 992px;
    --breakpoint-xl: 1200px;
    --breakpoint-xxl: 1400px;
    
    /* Container max-widths */
    --container-sm: 540px;
    --container-md: 720px;
    --container-lg: 960px;
    --container-xl: 1140px;
    --container-xxl: 1320px;
    
    /* Grid system */
    --grid-columns: 12;
    --grid-gutter: 1.5rem;
    
    /* Mobile-specific adjustments */
    --mobile-header-height: 56px;
    --mobile-footer-height: 60px;
    --mobile-sidebar-width: 280px;
    
    /* Desktop-specific adjustments */
    --desktop-header-height: 64px;
    --desktop-sidebar-width: 320px;
    --desktop-content-max-width: 1200px;
}
```

### Supabase Configuration

Supabase configuration includes database connection settings, authentication options, real-time subscriptions, and storage configuration. Proper Supabase configuration is crucial for application functionality and security.

**Database Configuration:**
The database configuration includes connection parameters, query optimization settings, and Row Level Security (RLS) configuration. These settings ensure optimal database performance and security.

```javascript
// js/supabase-client.js - Database configuration
const SUPABASE_CONFIG = {
    // Connection settings
    url: process.env.SUPABASE_URL || 'your-supabase-project-url',
    anonKey: process.env.SUPABASE_ANON_KEY || 'your-supabase-anon-key',
    
    // Client options
    auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        flowType: 'pkce'
    },
    
    // Database options
    db: {
        schema: 'public',
        queryTimeout: 30000,
        maxRetries: 3,
        retryDelay: 1000
    },
    
    // Real-time options
    realtime: {
        params: {
            eventsPerSecond: 10
        },
        heartbeatIntervalMs: 30000,
        reconnectAfterMs: function(tries) {
            return Math.min(tries * 1000, 30000);
        }
    },
    
    // Storage options
    storage: {
        buckets: {
            avatars: 'avatars',
            messages: 'messages',
            documents: 'documents'
        },
        uploadOptions: {
            cacheControl: '3600',
            upsert: false
        }
    }
};
```

**Authentication Configuration:**
Authentication configuration includes provider settings, session management, and security options. The authentication system supports multiple providers and advanced security features.

```javascript
// Authentication provider configuration
const AUTH_CONFIG = {
    // Email authentication
    email: {
        enabled: true,
        requireEmailConfirmation: true,
        allowSignups: true,
        minimumPasswordLength: 8,
        requirePasswordComplexity: true
    },
    
    // Social authentication providers
    providers: {
        google: {
            enabled: false,
            clientId: process.env.GOOGLE_CLIENT_ID,
            scopes: ['email', 'profile']
        },
        github: {
            enabled: false,
            clientId: process.env.GITHUB_CLIENT_ID,
            scopes: ['user:email']
        },
        discord: {
            enabled: false,
            clientId: process.env.DISCORD_CLIENT_ID,
            scopes: ['identify', 'email']
        }
    },
    
    // Session management
    session: {
        expiryMargin: 60, // seconds
        refreshThreshold: 300, // seconds
        storageKey: 'supabase.auth.token',
        autoRefresh: true
    },
    
    // Security settings
    security: {
        enableMFA: false,
        passwordPolicy: {
            minLength: 8,
            requireUppercase: true,
            requireLowercase: true,
            requireNumbers: true,
            requireSpecialChars: false
        },
        sessionTimeout: 24 * 60 * 60 * 1000, // 24 hours
        maxConcurrentSessions: 5
    }
};
```

### WebRTC Configuration

WebRTC configuration includes STUN/TURN servers, codec preferences, and connection parameters. Proper WebRTC configuration ensures reliable audio and video calling functionality.

**Connection Configuration:**
WebRTC connection configuration includes ICE servers, connection constraints, and media settings. These settings directly impact call quality and connection reliability.

```javascript
// js/webrtc-signaling.js - WebRTC configuration
const WEBRTC_CONFIG = {
    // ICE servers configuration
    iceServers: [
        // Google STUN servers
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' },
        
        // Custom TURN servers (if available)
        // {
        //     urls: 'turn:your-turn-server.com:3478',
        //     username: 'your-username',
        //     credential: 'your-password'
        // }
    ],
    
    // Connection constraints
    connectionConstraints: {
        optional: [
            { DtlsSrtpKeyAgreement: true },
            { googIPv6: true }
        ]
    },
    
    // Media constraints
    mediaConstraints: {
        audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
            googEchoCancellation: true,
            googAutoGainControl: true,
            googNoiseSuppression: true,
            googHighpassFilter: true,
            googTypingNoiseDetection: true
        },
        video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            frameRate: { ideal: 30 },
            facingMode: 'user'
        }
    },
    
    // Codec preferences
    codecPreferences: {
        audio: ['opus', 'PCMU', 'PCMA'],
        video: ['VP8', 'VP9', 'H264']
    },
    
    // Connection settings
    connection: {
        iceConnectionTimeout: 30000,
        iceGatheringTimeout: 10000,
        reconnectAttempts: 3,
        reconnectDelay: 5000
    }
};
```

**Media Device Configuration:**
Media device configuration includes device selection, quality settings, and fallback options. These settings ensure optimal audio and video quality across different devices and network conditions.

```javascript
// Media device configuration
const MEDIA_CONFIG = {
    // Audio settings
    audio: {
        defaultDeviceId: 'default',
        sampleRate: 48000,
        channelCount: 2,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        volume: 1.0,
        muted: false
    },
    
    // Video settings
    video: {
        defaultDeviceId: 'default',
        resolution: {
            width: 1280,
            height: 720
        },
        frameRate: 30,
        bitrate: 1000000, // 1 Mbps
        enabled: true
    },
    
    // Quality adaptation
    qualityAdaptation: {
        enabled: true,
        minBitrate: 100000, // 100 Kbps
        maxBitrate: 2000000, // 2 Mbps
        adaptationSteps: [
            { width: 320, height: 240, bitrate: 200000 },
            { width: 640, height: 480, bitrate: 500000 },
            { width: 1280, height: 720, bitrate: 1000000 }
        ]
    },
    
    // Device enumeration
    deviceEnumeration: {
        autoRefresh: true,
        refreshInterval: 5000,
        requestPermissions: true
    }
};
```

This comprehensive configuration system allows Community Z to be customized for different deployment scenarios, user preferences, and technical requirements. The modular configuration approach ensures that settings can be easily modified without affecting other parts of the application.


## Database Setup

The database setup process involves creating the Supabase project, running migrations, configuring Row Level Security (RLS) policies, and setting up storage buckets. This section provides detailed instructions for each step of the database setup process.

### Supabase Project Creation

Creating a Supabase project is the first step in setting up the backend infrastructure for Community Z. The project creation process involves selecting the appropriate region, configuring the database, and obtaining the necessary API keys and connection details.

**Project Creation Process:**
Begin by logging into your Supabase account at [supabase.com](https://supabase.com). If you don't have an account, create one using your preferred authentication method. The free tier provides generous limits that are suitable for development and small-scale production deployments.

Once logged in, navigate to the dashboard and click the "New Project" button. You'll be prompted to provide several pieces of information that will configure your project:

**Project Name:** Choose a descriptive name for your project, such as "Community Z Production" or "Community Z Development." The project name is used for identification in the dashboard and doesn't affect the application functionality.

**Organization:** Select the organization under which to create the project. If you're working individually, you'll typically use your personal organization. For team projects, create or select the appropriate team organization.

**Database Password:** Create a strong password for the database administrator account. This password is used for direct database access and should be stored securely. The password must meet Supabase's security requirements including minimum length and complexity.

**Region Selection:** Choose the region closest to your target users to minimize latency. Supabase offers multiple regions including US East, US West, Europe, and Asia-Pacific. Consider your user base distribution when selecting the region, as this choice cannot be changed after project creation.

**Pricing Tier:** Select the appropriate pricing tier based on your needs. The free tier includes 500MB database storage, 1GB file storage, and 2GB bandwidth per month. Paid tiers offer increased limits and additional features such as daily backups and priority support.

After providing all required information, click "Create new project" and wait for the provisioning process to complete. This typically takes 2-3 minutes, during which Supabase creates your PostgreSQL database, sets up the API endpoints, and configures the real-time infrastructure.

**Project Configuration:**
Once your project is created, you'll need to collect several pieces of information from the project dashboard. Navigate to the "Settings" section and then to the "API" tab to find your project configuration details:

**Project URL:** This is the base URL for all API requests to your Supabase project. It follows the format `https://your-project-id.supabase.co`. This URL is used by the Supabase client to connect to your project.

**API Keys:** Supabase provides two main API keys:
- **anon (public) key:** This key is safe to use in client-side code and provides access to public data and authenticated user data based on RLS policies.
- **service_role (secret) key:** This key bypasses RLS policies and should only be used in server-side code or administrative scripts.

**JWT Secret:** This secret is used to sign and verify JWT tokens. It's typically not needed for client-side applications but may be required for custom authentication implementations.

Store these configuration values securely and update your application configuration files with the appropriate values. Never commit secret keys to version control or expose them in client-side code.

### Database Schema Migration

The database schema migration process creates all necessary tables, indexes, constraints, and functions required by Community Z. The migration files are designed to be idempotent, meaning they can be run multiple times without causing errors or data loss.

**Running the Initial Schema Migration:**
The initial schema migration (`sql/001_initial_schema.sql`) creates the complete database structure for Community Z. This migration includes all tables, relationships, indexes, and stored functions required for the application to function properly.

To run the migration:

1. Open your Supabase project dashboard
2. Navigate to the "SQL Editor" section
3. Create a new query by clicking "New query"
4. Open the `sql/001_initial_schema.sql` file from your local Community Z directory
5. Copy the entire contents of the file
6. Paste the SQL code into the Supabase SQL Editor
7. Click "Run" to execute the migration

The migration process will create the following database objects:

**Core Tables:**
- `profiles`: Extended user profiles with additional information beyond the default auth.users table
- `friendships`: Manages friend relationships and requests between users
- `conversations`: Stores conversation metadata for both direct and group chats
- `conversation_participants`: Tracks user participation in conversations with roles and permissions
- `messages`: Stores all chat messages with support for different message types and metadata
- `message_reactions`: Handles emoji reactions on messages
- `message_read_receipts`: Tracks when users have read specific messages

**Communication Tables:**
- `calls`: Stores call history and metadata for audio/video calls
- `typing_indicators`: Manages real-time typing status indicators
- `notifications`: Handles push notifications and in-app notifications

**System Tables:**
- `blocked_users`: Manages user blocking relationships
- `user_sessions`: Tracks user sessions and device information
- `file_uploads`: Stores metadata for uploaded files and media
- `user_preferences`: Stores user-specific settings and preferences
- `audit_logs`: Tracks important user actions for security and debugging

**Database Functions and Views:**
The migration also creates several utility functions and views that simplify common operations:

- `get_user_friends()`: Retrieves a user's friend list with status information
- `get_conversation_messages()`: Fetches conversation messages with pagination
- `mark_messages_as_read()`: Marks messages as read and updates read receipts
- `get_unread_message_count()`: Calculates unread message counts per conversation

**Indexes and Performance Optimization:**
The schema includes comprehensive indexing strategies to ensure optimal query performance. Indexes are created on frequently queried columns and foreign key relationships. The migration also includes partial indexes for specific use cases, such as unread messages and online users.

**Monitoring Migration Execution:**
During migration execution, monitor the SQL Editor output for any errors or warnings. The migration includes extensive error handling and will provide detailed feedback about the creation process. Successful execution should show confirmation messages for each created object.

If you encounter errors during migration, review the error messages carefully. Common issues include:
- Insufficient permissions (ensure you're using an account with database creation privileges)
- Existing objects (if running the migration multiple times, some objects may already exist)
- Syntax errors (ensure the SQL file was copied completely and correctly)

### Row Level Security (RLS) Configuration

Row Level Security (RLS) is a critical security feature that controls access to database rows based on user identity and relationships. The RLS configuration ensures that users can only access data they're authorized to see, providing comprehensive data protection at the database level.

**Understanding RLS Policies:**
RLS policies are SQL expressions that determine whether a user can perform specific operations (SELECT, INSERT, UPDATE, DELETE) on specific rows. Community Z implements a comprehensive set of RLS policies that enforce business rules and security requirements.

The RLS policies in Community Z are based on several key principles:

**Ownership-based Access:** Users can always access and modify their own data, including their profile, messages they've sent, and files they've uploaded.

**Relationship-based Access:** Users can access data related to their social connections, such as viewing profiles of friends, reading messages in conversations they participate in, and seeing call history with their contacts.

**Role-based Access:** In group conversations, users with administrative roles have additional permissions to manage participants and conversation settings.

**Privacy Respect:** The policies respect user privacy settings and blocking relationships, ensuring that blocked users cannot access each other's data.

**Running the RLS Migration:**
The RLS migration (`sql/002_rls_policies.sql`) must be run after the initial schema migration. This migration enables RLS on all tables and creates the necessary policies.

To run the RLS migration:

1. Ensure the initial schema migration has completed successfully
2. Open the `sql/002_rls_policies.sql` file
3. Copy the entire contents to the Supabase SQL Editor
4. Execute the migration by clicking "Run"
5. Verify that all policies have been created successfully

**Key RLS Policies:**

**Profile Access Policies:**
- Users can view their own profile and profiles of friends
- Users can view profiles of people they've interacted with (sent/received friend requests, shared conversations)
- Users can only update their own profile information
- Profile deletion is handled automatically through auth.users cascade

**Friendship Policies:**
- Users can view friendships they're involved in (as requester or requested)
- Users can create friend requests to non-blocked users
- Users can accept/reject friend requests directed to them
- Users can remove friendships they're part of

**Message Access Policies:**
- Users can view messages in conversations they participate in
- Users can send messages to conversations they're members of
- Direct messages are restricted to friends only
- Users can edit/delete their own messages
- Conversation admins can delete any message in their conversations

**File and Media Policies:**
- Users can upload files and control their visibility
- File access is granted based on message visibility rules
- Public files are accessible to all authenticated users
- Private files are only accessible to authorized users

**Call and Communication Policies:**
- Users can view call history for calls they participated in
- Call creation is restricted to friends only
- Typing indicators are visible to conversation participants
- Notifications are only visible to the intended recipient

**Testing RLS Policies:**
After implementing RLS policies, it's crucial to test them thoroughly to ensure they work as expected. Create test user accounts and verify that:

- Users cannot access data they shouldn't have access to
- All legitimate access patterns work correctly
- Policy performance doesn't significantly impact query speed
- Edge cases (blocked users, removed friends, etc.) are handled properly

### Storage Bucket Configuration

Supabase Storage provides secure, scalable file storage with built-in CDN distribution and image transformations. Community Z uses three storage buckets for different types of content, each with specific access policies and configuration.

**Storage Bucket Creation:**
The RLS migration automatically creates the necessary storage buckets, but you may need to configure additional settings through the Supabase dashboard.

**Avatars Bucket:**
The avatars bucket stores user profile pictures and is configured for public access with size and format restrictions.

Configuration:
- **Bucket Name:** `avatars`
- **Public Access:** Enabled (files are publicly readable)
- **File Size Limit:** 5MB
- **Allowed MIME Types:** image/jpeg, image/png, image/webp, image/gif
- **File Naming:** `{user_id}/{filename}`

Access Policies:
- Anyone can view avatar images (public read access)
- Users can only upload/update/delete their own avatars
- File uploads are automatically organized by user ID

**Messages Bucket:**
The messages bucket stores files shared in conversations with restricted access based on conversation participation.

Configuration:
- **Bucket Name:** `messages`
- **Public Access:** Disabled (access controlled by RLS policies)
- **File Size Limit:** 50MB
- **Allowed MIME Types:** images, videos, audio, documents
- **File Naming:** `{user_id}/{conversation_id}/{filename}`

Access Policies:
- Users can view files in conversations they participate in
- Users can upload files to conversations they're members of
- File access is automatically managed based on conversation membership
- Files are organized by user and conversation for easy management

**Documents Bucket:**
The documents bucket stores user documents and files with private access control.

Configuration:
- **Bucket Name:** `documents`
- **Public Access:** Disabled
- **File Size Limit:** 100MB
- **Allowed MIME Types:** PDF, Word documents, text files
- **File Naming:** `{user_id}/documents/{filename}`

Access Policies:
- Users can only access their own documents
- Document sharing is handled through message attachments
- Files are organized by user for privacy and organization

**Storage Configuration Verification:**
After running the migrations, verify that the storage buckets have been created correctly:

1. Navigate to Storage in your Supabase dashboard
2. Confirm that all three buckets (avatars, messages, documents) exist
3. Check that the bucket policies are active and correctly configured
4. Test file upload functionality through the application
5. Verify that access restrictions work as expected

**Storage Optimization:**
Configure additional storage settings for optimal performance:

**Image Transformations:** Enable automatic image transformations for avatars and message images to provide optimized versions for different screen sizes and network conditions.

**CDN Configuration:** Ensure that CDN distribution is enabled for faster file delivery to users worldwide.

**Backup and Retention:** Configure backup policies for important files and set retention periods based on your data governance requirements.

## Development

The development section covers the development workflow, coding standards, testing procedures, and debugging techniques for Community Z. This information is essential for developers working on the application or customizing it for specific needs.

### Development Workflow

The development workflow for Community Z follows modern web development best practices with emphasis on code quality, testing, and collaborative development. The workflow is designed to support both individual developers and team environments.

**Local Development Setup:**
Begin by setting up your local development environment with all necessary tools and dependencies. The development environment should closely mirror the production environment to ensure consistency and reduce deployment issues.

**Environment Preparation:**
Create a dedicated development directory and clone or extract the Community Z source code. Set up your development tools including a code editor, browser developer tools, and command-line utilities.

```bash
# Create development directory
mkdir ~/development/community-z
cd ~/development/community-z

# Extract or clone the source code
# Set up development environment
npm install  # If using npm for development tools

# Start development server
npm run dev  # or use your preferred local server
```

**Development Server Configuration:**
Configure your development server to support all Community Z features including HTTPS (required for WebRTC), proper MIME types, and SPA routing. The development server should also support live reload for efficient development.

For VS Code users, the Live Server extension provides an excellent development server with automatic reload:

1. Install the Live Server extension
2. Right-click on `index.html`
3. Select "Open with Live Server"
4. The application will open in your default browser with live reload enabled

For command-line users, several options are available:

```bash
# Using Python (built-in)
python -m http.server 8000

# Using Node.js http-server
npx http-server -p 8000 -c-1

# Using PHP (if available)
php -S localhost:8000
```

**HTTPS Development Setup:**
WebRTC features require HTTPS even in development. Set up local HTTPS using one of these methods:

**Method 1: mkcert (Recommended)**
```bash
# Install mkcert
# On macOS: brew install mkcert
# On Windows: choco install mkcert
# On Linux: Follow mkcert installation instructions

# Create local CA
mkcert -install

# Generate certificates
mkcert localhost 127.0.0.1 ::1

# Use certificates with your development server
```

**Method 2: ngrok (Cloud tunneling)**
```bash
# Install ngrok
# Start your local server on port 8000
python -m http.server 8000

# In another terminal, create secure tunnel
ngrok http 8000

# Use the provided HTTPS URL for development
```

**Code Organization and Structure:**
Community Z follows a modular architecture that separates concerns and promotes maintainability. Understanding the code organization is crucial for effective development.

**JavaScript Module Structure:**
The JavaScript code is organized into modules that handle specific functionality:

- **Core Modules:** Handle fundamental application functionality (app.js, router.js)
- **Service Modules:** Manage external service integration (supabase-client.js, auth.js, realtime.js)
- **Feature Modules:** Implement specific features (webrtc-signaling.js, offline-manager.js)
- **Page Modules:** Handle page-specific logic (auth-page.js, chat-page.js, etc.)

**CSS Architecture:**
The CSS follows a modular approach with clear separation of concerns:

- **Foundation:** Variables, reset, and base styles
- **Components:** Reusable UI components
- **Layout:** Application layout and grid systems
- **Pages:** Page-specific styles
- **Utilities:** Helper classes and responsive design

**Development Best Practices:**
Follow these best practices during development to maintain code quality and consistency:

**Code Style and Formatting:**
- Use consistent indentation (2 spaces recommended)
- Follow JavaScript naming conventions (camelCase for variables and functions, PascalCase for classes)
- Use meaningful variable and function names
- Add comments for complex logic and business rules
- Keep functions small and focused on single responsibilities

**Error Handling:**
- Implement comprehensive error handling for all asynchronous operations
- Provide user-friendly error messages
- Log errors appropriately for debugging
- Use try-catch blocks for error-prone operations
- Implement fallback behavior for failed operations

**Performance Considerations:**
- Minimize DOM manipulation and use efficient query selectors
- Implement lazy loading for images and non-critical resources
- Use event delegation for dynamic content
- Optimize database queries and implement proper pagination
- Cache frequently accessed data appropriately

**Security Practices:**
- Validate all user input on both client and server sides
- Use parameterized queries to prevent SQL injection
- Implement proper authentication and authorization checks
- Sanitize user-generated content before display
- Follow OWASP security guidelines

### Testing and Quality Assurance

Testing is a critical aspect of Community Z development, ensuring that all features work correctly across different browsers, devices, and network conditions. The testing strategy includes unit testing, integration testing, and end-to-end testing.

**Testing Strategy:**
Community Z employs a comprehensive testing strategy that covers all aspects of the application:

**Unit Testing:** Tests individual functions and modules in isolation to ensure they work correctly with various inputs and edge cases.

**Integration Testing:** Tests the interaction between different modules and services to ensure they work together properly.

**End-to-End Testing:** Tests complete user workflows to ensure the application works correctly from the user's perspective.

**Cross-Browser Testing:** Ensures compatibility across different browsers and versions.

**Device Testing:** Verifies functionality on various devices and screen sizes.

**Performance Testing:** Measures application performance under different conditions and loads.

**Unit Testing Implementation:**
Set up unit testing using Jest or similar testing frameworks:

```bash
# Install Jest
npm install --save-dev jest

# Add test script to package.json
"scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage"
}
```

Create test files for each module:

```javascript
// tests/auth.test.js
import { AuthManager } from '../js/auth.js';

describe('AuthManager', () => {
    let authManager;
    
    beforeEach(() => {
        authManager = new AuthManager();
    });
    
    test('should validate email addresses correctly', () => {
        expect(authManager.validateEmail('test@example.com')).toBe(true);
        expect(authManager.validateEmail('invalid-email')).toBe(false);
    });
    
    test('should validate password strength', () => {
        expect(authManager.validatePassword('password123')).toBe(false);
        expect(authManager.validatePassword('StrongP@ssw0rd')).toBe(true);
    });
    
    // Add more tests for authentication functionality
});
```

**Integration Testing:**
Test the interaction between different components:

```javascript
// tests/integration/messaging.test.js
import { RealtimeManager } from '../js/realtime.js';
import { OfflineManager } from '../js/offline-manager.js';

describe('Messaging Integration', () => {
    test('should sync offline messages when connection is restored', async () => {
        // Test offline message queuing and synchronization
        const offlineManager = new OfflineManager();
        const realtimeManager = new RealtimeManager();
        
        // Simulate offline message creation
        await offlineManager.storePendingMessage({
            content: 'Test message',
            receiverId: 'test-user-id'
        });
        
        // Simulate connection restoration
        await realtimeManager.syncPendingMessages();
        
        // Verify message was sent
        // Add assertions here
    });
});
```

**End-to-End Testing:**
Use Cypress or Playwright for end-to-end testing:

```bash
# Install Cypress
npm install --save-dev cypress

# Add Cypress scripts
"scripts": {
    "test:e2e": "cypress open",
    "test:e2e:headless": "cypress run"
}
```

Create end-to-end test scenarios:

```javascript
// cypress/integration/messaging.spec.js
describe('Messaging Functionality', () => {
    beforeEach(() => {
        cy.visit('/');
        cy.login('test@example.com', 'password');
    });
    
    it('should send and receive messages', () => {
        cy.get('[data-testid="friend-list"]').contains('Test Friend').click();
        cy.get('[data-testid="message-input"]').type('Hello, this is a test message');
        cy.get('[data-testid="send-button"]').click();
        
        cy.get('[data-testid="message-list"]')
            .should('contain', 'Hello, this is a test message');
    });
    
    it('should show typing indicators', () => {
        cy.get('[data-testid="friend-list"]').contains('Test Friend').click();
        cy.get('[data-testid="message-input"]').type('Test typing...');
        
        // Verify typing indicator appears for other users
        // This would require setting up a second user session
    });
});
```

**Manual Testing Checklist:**
Create comprehensive manual testing checklists for different features:

**Authentication Testing:**
- [ ] User registration with valid email
- [ ] User registration with invalid email
- [ ] Login with correct credentials
- [ ] Login with incorrect credentials
- [ ] Password reset functionality
- [ ] Email verification process
- [ ] Session persistence across browser restarts
- [ ] Logout functionality

**Messaging Testing:**
- [ ] Send text messages
- [ ] Send image messages
- [ ] Send file attachments
- [ ] Message delivery confirmation
- [ ] Read receipts functionality
- [ ] Typing indicators
- [ ] Message editing and deletion
- [ ] Emoji reactions
- [ ] Message search functionality

**Calling Testing:**
- [ ] Audio call initiation
- [ ] Video call initiation
- [ ] Call acceptance and rejection
- [ ] Call quality and stability
- [ ] Mute/unmute functionality
- [ ] Video on/off toggle
- [ ] Device switching (microphone/camera)
- [ ] Call history tracking

**Offline Functionality Testing:**
- [ ] Message composition while offline
- [ ] Message synchronization when online
- [ ] Cached data availability offline
- [ ] Service worker installation
- [ ] Push notification delivery
- [ ] App installation (PWA)

### Debugging and Troubleshooting

Effective debugging is essential for maintaining and improving Community Z. This section covers debugging techniques, common issues, and troubleshooting procedures.

**Browser Developer Tools:**
Modern browsers provide excellent developer tools for debugging web applications. Familiarize yourself with these tools and their capabilities:

**Console Debugging:**
Use console methods for debugging and monitoring application behavior:

```javascript
// Different console methods for various purposes
console.log('General information');
console.info('Informational messages');
console.warn('Warning messages');
console.error('Error messages');
console.debug('Debug information');

// Structured logging
console.group('User Authentication');
console.log('Attempting login for:', userEmail);
console.log('Authentication result:', result);
console.groupEnd();

// Performance monitoring
console.time('Message Loading');
await loadMessages();
console.timeEnd('Message Loading');

// Object inspection
console.table(userData);
console.dir(complexObject);
```

**Network Debugging:**
Monitor network requests to identify issues with API calls, file uploads, and real-time connections:

1. Open browser developer tools (F12)
2. Navigate to the Network tab
3. Reload the application or perform actions
4. Inspect failed requests, slow responses, or unexpected behavior
5. Check request headers, response codes, and payload data

**WebRTC Debugging:**
WebRTC debugging requires special attention due to its complexity:

```javascript
// Enable WebRTC debugging
const pc = new RTCPeerConnection(configuration);

// Monitor connection state changes
pc.onconnectionstatechange = () => {
    console.log('Connection state:', pc.connectionState);
};

pc.oniceconnectionstatechange = () => {
    console.log('ICE connection state:', pc.iceConnectionState);
};

// Log ICE candidates
pc.onicecandidate = (event) => {
    if (event.candidate) {
        console.log('ICE candidate:', event.candidate);
    }
};

// Monitor data channel state
dataChannel.onopen = () => console.log('Data channel opened');
dataChannel.onclose = () => console.log('Data channel closed');
dataChannel.onerror = (error) => console.error('Data channel error:', error);
```

**Database Debugging:**
Debug database-related issues using Supabase dashboard tools:

1. Use the SQL Editor to run test queries
2. Monitor real-time subscriptions in the API logs
3. Check RLS policy effectiveness with test queries
4. Review database performance metrics
5. Analyze slow queries and optimize as needed

**Common Issues and Solutions:**

**Authentication Issues:**
- **Problem:** Users cannot log in despite correct credentials
- **Debugging:** Check network requests, verify Supabase configuration, review RLS policies
- **Solution:** Ensure Supabase URL and keys are correct, verify email confirmation settings

**Real-time Connection Issues:**
- **Problem:** Messages not appearing in real-time
- **Debugging:** Monitor WebSocket connections, check subscription status
- **Solution:** Verify real-time configuration, check network connectivity, review subscription filters

**WebRTC Call Issues:**
- **Problem:** Calls fail to connect or have poor quality
- **Debugging:** Check ICE candidate exchange, monitor connection states, test STUN/TURN servers
- **Solution:** Configure proper STUN/TURN servers, check firewall settings, verify media permissions

**Performance Issues:**
- **Problem:** Application is slow or unresponsive
- **Debugging:** Use browser performance profiler, monitor memory usage, analyze network requests
- **Solution:** Optimize database queries, implement proper caching, reduce bundle size

**Offline Functionality Issues:**
- **Problem:** Offline features not working correctly
- **Debugging:** Check service worker installation, monitor IndexedDB operations, verify cache strategies
- **Solution:** Update service worker registration, fix cache policies, test offline scenarios

**Debugging Tools and Utilities:**
Implement debugging utilities within the application:

```javascript
// Debug utility class
class DebugUtils {
    static enableDebugMode() {
        window.DEBUG = true;
        console.log('Debug mode enabled');
    }
    
    static logUserAction(action, data) {
        if (window.DEBUG) {
            console.group(`User Action: ${action}`);
            console.log('Timestamp:', new Date().toISOString());
            console.log('Data:', data);
            console.trace();
            console.groupEnd();
        }
    }
    
    static logApiCall(endpoint, method, data, response) {
        if (window.DEBUG) {
            console.group(`API Call: ${method} ${endpoint}`);
            console.log('Request data:', data);
            console.log('Response:', response);
            console.groupEnd();
        }
    }
    
    static exportLogs() {
        // Export debug logs for analysis
        const logs = this.getStoredLogs();
        const blob = new Blob([JSON.stringify(logs, null, 2)], 
                             { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `community-z-logs-${Date.now()}.json`;
        a.click();
    }
}

// Usage in application code
DebugUtils.logUserAction('sendMessage', { messageContent, receiverId });
```

**Error Tracking and Monitoring:**
Implement error tracking for production environments:

```javascript
// Error tracking utility
class ErrorTracker {
    static trackError(error, context = {}) {
        const errorData = {
            message: error.message,
            stack: error.stack,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href,
            context
        };
        
        // Log locally
        console.error('Tracked error:', errorData);
        
        // Send to error tracking service (if configured)
        if (window.ERROR_TRACKING_ENABLED) {
            this.sendToErrorService(errorData);
        }
        
        // Store locally for debugging
        this.storeErrorLocally(errorData);
    }
    
    static sendToErrorService(errorData) {
        // Implementation depends on your error tracking service
        // Examples: Sentry, LogRocket, Bugsnag
    }
    
    static storeErrorLocally(errorData) {
        const errors = JSON.parse(localStorage.getItem('app_errors') || '[]');
        errors.push(errorData);
        
        // Keep only last 100 errors
        if (errors.length > 100) {
            errors.shift();
        }
        
        localStorage.setItem('app_errors', JSON.stringify(errors));
    }
}

// Global error handler
window.addEventListener('error', (event) => {
    ErrorTracker.trackError(event.error, {
        type: 'javascript_error',
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno
    });
});

// Promise rejection handler
window.addEventListener('unhandledrejection', (event) => {
    ErrorTracker.trackError(new Error(event.reason), {
        type: 'unhandled_promise_rejection'
    });
});
```

This comprehensive development section provides the foundation for effective Community Z development, testing, and debugging. Following these practices ensures high code quality, reliable functionality, and maintainable codebase.


## Deployment

Community Z supports multiple deployment strategies ranging from simple static hosting to advanced cloud deployments with CDN integration. This section covers various deployment options, configuration requirements, and best practices for production environments.

### Static Hosting Deployment

Static hosting is the simplest and most cost-effective deployment option for Community Z. Since the application is built with vanilla JavaScript and doesn't require server-side processing, it can be deployed to any static hosting provider.

**Deployment Preparation:**
Before deploying to static hosting, prepare your application for production by optimizing assets and configuring environment-specific settings.

**Asset Optimization:**
Optimize your assets for production deployment to improve loading performance and reduce bandwidth usage:

```bash
# Install build tools
npm install --save-dev terser clean-css-cli html-minifier

# Create build directory
mkdir dist

# Minify CSS
cleancss -o dist/css/styles.min.css css/styles.css

# Minify JavaScript
terser js/app.js -o dist/js/app.min.js --compress --mangle

# Minify HTML
html-minifier --collapse-whitespace --remove-comments --minify-css --minify-js -o dist/index.html index.html

# Copy other assets
cp -r assets/ dist/
cp manifest.json dist/
cp sw.js dist/
```

**Environment Configuration:**
Update your configuration files for production deployment:

```javascript
// js/config.js - Production configuration
export const AppConfig = {
    name: 'Community Z',
    version: '1.0.0',
    debug: false,
    logLevel: 'error',
    
    supabase: {
        url: 'https://your-project.supabase.co',
        anonKey: 'your-production-anon-key'
    },
    
    features: {
        enableAnalytics: true,
        enablePushNotifications: true,
        enableErrorTracking: true
    }
};
```

**Netlify Deployment:**
Netlify provides excellent static hosting with automatic deployments, form handling, and edge functions.

**Deployment Steps:**
1. Create a Netlify account at [netlify.com](https://netlify.com)
2. Connect your Git repository or prepare for manual deployment
3. Configure build settings (if using a build process)
4. Set environment variables for sensitive configuration
5. Deploy your application

**Netlify Configuration File (`netlify.toml`):**
```toml
[build]
  publish = "dist"
  command = "npm run build"

[build.environment]
  NODE_VERSION = "16"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-XSS-Protection = "1; mode=block"
    X-Content-Type-Options = "nosniff"
    Strict-Transport-Security = "max-age=31536000; includeSubDomains"

[[headers]]
  for = "/sw.js"
  [headers.values]
    Cache-Control = "no-cache"

[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000"
```

**Vercel Deployment:**
Vercel offers fast global CDN deployment with automatic HTTPS and excellent performance.

**Deployment Steps:**
1. Install Vercel CLI: `npm install -g vercel`
2. Run `vercel` in your project directory
3. Follow the deployment prompts
4. Configure environment variables through the Vercel dashboard

**Vercel Configuration File (`vercel.json`):**
```json
{
  "version": 2,
  "builds": [
    {
      "src": "**/*",
      "use": "@vercel/static"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/sw.js",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "no-cache"
        }
      ]
    },
    {
      "source": "/assets/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000"
        }
      ]
    }
  ]
}
```

**GitHub Pages Deployment:**
GitHub Pages provides free static hosting directly from your GitHub repository.

**Deployment Steps:**
1. Push your code to a GitHub repository
2. Go to repository Settings > Pages
3. Select source branch (usually `main` or `gh-pages`)
4. Configure custom domain (optional)
5. Enable HTTPS enforcement

**GitHub Actions Workflow (`.github/workflows/deploy.yml`):**
```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '16'
        
    - name: Install dependencies
      run: npm install
      
    - name: Build application
      run: npm run build
      
    - name: Deploy to GitHub Pages
      uses: peaceiris/actions-gh-pages@v3
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./dist
```

### Cloud Platform Deployment

Cloud platform deployment provides advanced features such as serverless functions, edge computing, and global CDN distribution. These platforms are ideal for high-traffic applications requiring optimal performance and scalability.

**AWS S3 + CloudFront Deployment:**
Amazon Web Services provides robust hosting with S3 for storage and CloudFront for global content delivery.

**S3 Bucket Setup:**
1. Create an S3 bucket with a unique name
2. Enable static website hosting
3. Configure bucket policy for public read access
4. Upload your application files

**Bucket Policy Example:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::your-bucket-name/*"
    }
  ]
}
```

**CloudFront Distribution Setup:**
1. Create a CloudFront distribution
2. Set S3 bucket as origin
3. Configure caching behaviors
4. Set up custom error pages for SPA routing
5. Configure SSL certificate

**CloudFront Configuration:**
- **Origin Domain:** Your S3 bucket website endpoint
- **Viewer Protocol Policy:** Redirect HTTP to HTTPS
- **Allowed HTTP Methods:** GET, HEAD, OPTIONS, PUT, POST, PATCH, DELETE
- **Cache Behaviors:** Configure different caching for static assets vs. HTML
- **Error Pages:** Configure 404 errors to return index.html for SPA routing

**Google Cloud Platform Deployment:**
Google Cloud Platform offers Firebase Hosting, which is optimized for modern web applications.

**Firebase Hosting Setup:**
1. Install Firebase CLI: `npm install -g firebase-tools`
2. Initialize Firebase in your project: `firebase init hosting`
3. Configure hosting settings
4. Deploy: `firebase deploy`

**Firebase Configuration (`firebase.json`):**
```json
{
  "hosting": {
    "public": "dist",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "headers": [
      {
        "source": "/sw.js",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "no-cache"
          }
        ]
      },
      {
        "source": "**/*.@(css|js|png|jpg|jpeg|gif|ico|svg|woff|woff2)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=31536000"
          }
        ]
      }
    ]
  }
}
```

### Custom Server Deployment

For organizations requiring full control over the hosting environment, custom server deployment provides maximum flexibility and customization options.

**Apache Server Configuration:**
Apache HTTP Server is a popular choice for hosting static web applications with extensive configuration options.

**Virtual Host Configuration:**
```apache
<VirtualHost *:80>
    ServerName yourdomain.com
    DocumentRoot /var/www/community-z
    
    # Redirect HTTP to HTTPS
    RewriteEngine On
    RewriteCond %{HTTPS} off
    RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
</VirtualHost>

<VirtualHost *:443>
    ServerName yourdomain.com
    DocumentRoot /var/www/community-z
    
    # SSL Configuration
    SSLEngine on
    SSLCertificateFile /path/to/certificate.crt
    SSLCertificateKeyFile /path/to/private.key
    
    # Security Headers
    Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
    Header always set X-Content-Type-Options nosniff
    Header always set X-Frame-Options DENY
    Header always set X-XSS-Protection "1; mode=block"
    
    # Compression
    LoadModule deflate_module modules/mod_deflate.so
    <Location />
        SetOutputFilter DEFLATE
        SetEnvIfNoCase Request_URI \
            \.(?:gif|jpe?g|png)$ no-gzip dont-vary
        SetEnvIfNoCase Request_URI \
            \.(?:exe|t?gz|zip|bz2|sit|rar)$ no-gzip dont-vary
    </Location>
    
    # Caching
    <LocationMatch "\.(css|js|png|jpg|jpeg|gif|ico|svg)$">
        ExpiresActive On
        ExpiresDefault "access plus 1 year"
    </LocationMatch>
    
    # SPA Routing
    RewriteEngine On
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule . /index.html [L]
</VirtualHost>
```

**Nginx Server Configuration:**
Nginx provides excellent performance and is particularly well-suited for serving static content.

**Nginx Configuration (`/etc/nginx/sites-available/community-z`):**
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    root /var/www/community-z;
    index index.html;
    
    # SSL Configuration
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    
    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options nosniff always;
    add_header X-Frame-Options DENY always;
    add_header X-XSS-Protection "1; mode=block" always;
    
    # Compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
    
    # Static Asset Caching
    location ~* \.(css|js|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        access_log off;
    }
    
    # Service Worker (no cache)
    location = /sw.js {
        expires off;
        add_header Cache-Control "no-cache, no-store, must-revalidate";
    }
    
    # SPA Routing
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # API Proxy (if needed)
    location /api/ {
        proxy_pass https://your-api-server.com/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

**Docker Deployment:**
Docker provides consistent deployment across different environments and simplifies server management.

**Dockerfile:**
```dockerfile
# Use official nginx image
FROM nginx:alpine

# Copy application files
COPY dist/ /usr/share/nginx/html/

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
```

**Docker Compose Configuration (`docker-compose.yml`):**
```yaml
version: '3.8'

services:
  community-z:
    build: .
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./ssl:/etc/nginx/ssl:ro
    restart: unless-stopped
    
  # Optional: Add reverse proxy
  reverse-proxy:
    image: traefik:v2.5
    command:
      - --api.insecure=true
      - --providers.docker=true
      - --entrypoints.web.address=:80
      - --entrypoints.websecure.address=:443
    ports:
      - "80:80"
      - "443:443"
      - "8080:8080"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
```

## API Reference

Community Z integrates with Supabase APIs for backend functionality. This section provides comprehensive documentation of all API interactions, including authentication, database operations, real-time subscriptions, and file storage.

### Authentication API

The authentication API handles user registration, login, session management, and profile operations. All authentication operations use Supabase Auth with additional custom logic for user profiles and social features.

**User Registration:**
User registration creates a new account in Supabase Auth and automatically creates an associated profile in the profiles table.

```javascript
// Register new user
async function registerUser(email, password, userData = {}) {
    try {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    username: userData.username,
                    full_name: userData.fullName
                }
            }
        });
        
        if (error) throw error;
        
        return {
            success: true,
            user: data.user,
            session: data.session
        };
    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
}
```

**User Login:**
User login authenticates existing users and establishes a session.

```javascript
// Login user
async function loginUser(email, password) {
    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });
        
        if (error) throw error;
        
        // Update user status to online
        await updateUserStatus('online');
        
        return {
            success: true,
            user: data.user,
            session: data.session
        };
    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
}
```

**Session Management:**
Session management handles automatic token refresh and session persistence.

```javascript
// Get current session
function getCurrentSession() {
    return supabase.auth.getSession();
}

// Listen for auth state changes
supabase.auth.onAuthStateChange((event, session) => {
    switch (event) {
        case 'SIGNED_IN':
            handleUserSignIn(session);
            break;
        case 'SIGNED_OUT':
            handleUserSignOut();
            break;
        case 'TOKEN_REFRESHED':
            handleTokenRefresh(session);
            break;
    }
});

// Logout user
async function logoutUser() {
    try {
        // Update user status to offline
        await updateUserStatus('offline');
        
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        
        return { success: true };
    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
}
```

**Profile Management:**
Profile management handles user profile operations including updates and status management.

```javascript
// Get user profile
async function getUserProfile(userId) {
    try {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();
            
        if (error) throw error;
        return { success: true, profile: data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Update user profile
async function updateUserProfile(userId, updates) {
    try {
        const { data, error } = await supabase
            .from('profiles')
            .update(updates)
            .eq('id', userId)
            .select()
            .single();
            
        if (error) throw error;
        return { success: true, profile: data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Update user status
async function updateUserStatus(status) {
    try {
        const user = supabase.auth.getUser();
        if (!user) throw new Error('No authenticated user');
        
        const { error } = await supabase
            .from('profiles')
            .update({
                status,
                is_online: status === 'online',
                last_seen: new Date().toISOString()
            })
            .eq('id', user.id);
            
        if (error) throw error;
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}
```

### Database API

The database API provides methods for interacting with all database tables including friends, conversations, messages, and other application data.

**Friends Management:**
Friends management API handles friend requests, acceptance, and relationship management.

```javascript
// Send friend request
async function sendFriendRequest(requestedUserId) {
    try {
        const currentUser = await supabase.auth.getUser();
        
        const { data, error } = await supabase
            .from('friendships')
            .insert({
                requester_id: currentUser.data.user.id,
                requested_id: requestedUserId,
                status: 'pending'
            })
            .select()
            .single();
            
        if (error) throw error;
        return { success: true, friendship: data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Accept friend request
async function acceptFriendRequest(friendshipId) {
    try {
        const { data, error } = await supabase
            .from('friendships')
            .update({ status: 'accepted' })
            .eq('id', friendshipId)
            .select()
            .single();
            
        if (error) throw error;
        return { success: true, friendship: data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Get user's friends
async function getUserFriends(userId) {
    try {
        const { data, error } = await supabase
            .rpc('get_user_friends', { user_uuid: userId });
            
        if (error) throw error;
        return { success: true, friends: data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Search users
async function searchUsers(query, limit = 10) {
    try {
        const { data, error } = await supabase
            .from('profiles')
            .select('id, username, full_name, avatar_url')
            .or(`username.ilike.%${query}%,full_name.ilike.%${query}%`)
            .limit(limit);
            
        if (error) throw error;
        return { success: true, users: data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}
```

**Conversation Management:**
Conversation management API handles creating, updating, and managing conversations.

```javascript
// Create direct conversation
async function createDirectConversation(otherUserId) {
    try {
        const { data, error } = await supabase
            .rpc('create_direct_conversation', { other_user_id: otherUserId });
            
        if (error) throw error;
        return { success: true, conversationId: data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Get user conversations
async function getUserConversations(userId) {
    try {
        const { data, error } = await supabase
            .from('conversation_details')
            .select('*')
            .eq('participant_user_id', userId)
            .eq('is_active', true)
            .order('last_message_at', { ascending: false });
            
        if (error) throw error;
        return { success: true, conversations: data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Add participant to conversation
async function addConversationParticipant(conversationId, userId, role = 'member') {
    try {
        const { data, error } = await supabase
            .from('conversation_participants')
            .insert({
                conversation_id: conversationId,
                user_id: userId,
                role
            })
            .select()
            .single();
            
        if (error) throw error;
        return { success: true, participant: data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}
```

**Message Management:**
Message management API handles sending, receiving, and managing messages.

```javascript
// Send message
async function sendMessage(conversationId, content, type = 'text', metadata = {}) {
    try {
        const currentUser = await supabase.auth.getUser();
        
        const { data, error } = await supabase
            .from('messages')
            .insert({
                conversation_id: conversationId,
                sender_id: currentUser.data.user.id,
                content,
                type,
                metadata
            })
            .select()
            .single();
            
        if (error) throw error;
        
        // Update conversation last message
        await supabase
            .from('conversations')
            .update({
                last_message_id: data.id,
                last_message_at: data.created_at
            })
            .eq('id', conversationId);
            
        return { success: true, message: data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Get conversation messages
async function getConversationMessages(conversationId, limit = 50, beforeTimestamp = null) {
    try {
        const currentUser = await supabase.auth.getUser();
        
        const { data, error } = await supabase
            .rpc('get_conversation_messages', {
                conversation_uuid: conversationId,
                user_uuid: currentUser.data.user.id,
                message_limit: limit,
                before_timestamp: beforeTimestamp
            });
            
        if (error) throw error;
        return { success: true, messages: data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Mark messages as read
async function markMessagesAsRead(conversationId, upToMessageId = null) {
    try {
        const currentUser = await supabase.auth.getUser();
        
        const { data, error } = await supabase
            .rpc('mark_messages_as_read', {
                conversation_uuid: conversationId,
                user_uuid: currentUser.data.user.id,
                up_to_message_id: upToMessageId
            });
            
        if (error) throw error;
        return { success: true, markedCount: data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Edit message
async function editMessage(messageId, newContent) {
    try {
        const { data, error } = await supabase
            .from('messages')
            .update({
                content: newContent,
                is_edited: true,
                edited_at: new Date().toISOString()
            })
            .eq('id', messageId)
            .select()
            .single();
            
        if (error) throw error;
        return { success: true, message: data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Delete message
async function deleteMessage(messageId) {
    try {
        const { data, error } = await supabase
            .from('messages')
            .update({
                is_deleted: true,
                deleted_at: new Date().toISOString()
            })
            .eq('id', messageId)
            .select()
            .single();
            
        if (error) throw error;
        return { success: true, message: data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}
```

### Real-time API

The real-time API enables live updates for messages, typing indicators, user status, and other dynamic content using Supabase real-time subscriptions.

**Message Subscriptions:**
Real-time message subscriptions provide instant message delivery and updates.

```javascript
// Subscribe to conversation messages
function subscribeToConversationMessages(conversationId, callback) {
    const subscription = supabase
        .channel(`conversation:${conversationId}`)
        .on('postgres_changes', {
            event: 'INSERT',
            schema: 'public',
            table: 'messages',
            filter: `conversation_id=eq.${conversationId}`
        }, (payload) => {
            callback({
                type: 'message_inserted',
                message: payload.new
            });
        })
        .on('postgres_changes', {
            event: 'UPDATE',
            schema: 'public',
            table: 'messages',
            filter: `conversation_id=eq.${conversationId}`
        }, (payload) => {
            callback({
                type: 'message_updated',
                message: payload.new,
                oldMessage: payload.old
            });
        })
        .subscribe();
        
    return subscription;
}

// Subscribe to typing indicators
function subscribeToTypingIndicators(conversationId, callback) {
    const subscription = supabase
        .channel(`typing:${conversationId}`)
        .on('postgres_changes', {
            event: '*',
            schema: 'public',
            table: 'typing_indicators',
            filter: `conversation_id=eq.${conversationId}`
        }, (payload) => {
            callback({
                type: payload.eventType,
                indicator: payload.new || payload.old
            });
        })
        .subscribe();
        
    return subscription;
}

// Send typing indicator
async function sendTypingIndicator(conversationId, isTyping = true) {
    try {
        const currentUser = await supabase.auth.getUser();
        
        if (isTyping) {
            const { error } = await supabase
                .from('typing_indicators')
                .upsert({
                    conversation_id: conversationId,
                    user_id: currentUser.data.user.id,
                    is_typing: true
                });
                
            if (error) throw error;
        } else {
            const { error } = await supabase
                .from('typing_indicators')
                .delete()
                .eq('conversation_id', conversationId)
                .eq('user_id', currentUser.data.user.id);
                
            if (error) throw error;
        }
        
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}
```

**User Status Subscriptions:**
Real-time user status subscriptions track online/offline status and presence information.

```javascript
// Subscribe to friend status updates
function subscribeToFriendStatus(friendIds, callback) {
    const subscription = supabase
        .channel('friend_status')
        .on('postgres_changes', {
            event: 'UPDATE',
            schema: 'public',
            table: 'profiles',
            filter: `id=in.(${friendIds.join(',')})`
        }, (payload) => {
            callback({
                type: 'status_updated',
                userId: payload.new.id,
                status: payload.new.status,
                isOnline: payload.new.is_online,
                lastSeen: payload.new.last_seen
            });
        })
        .subscribe();
        
    return subscription;
}

// Subscribe to friendship changes
function subscribeToFriendshipChanges(userId, callback) {
    const subscription = supabase
        .channel(`friendships:${userId}`)
        .on('postgres_changes', {
            event: '*',
            schema: 'public',
            table: 'friendships',
            filter: `or(requester_id.eq.${userId},requested_id.eq.${userId})`
        }, (payload) => {
            callback({
                type: payload.eventType,
                friendship: payload.new || payload.old
            });
        })
        .subscribe();
        
    return subscription;
}
```

### Storage API

The storage API handles file uploads, downloads, and management using Supabase Storage with proper access control and optimization.

**File Upload:**
File upload API handles various file types with validation, compression, and security checks.

```javascript
// Upload file
async function uploadFile(file, bucket, path, options = {}) {
    try {
        // Validate file
        const validation = validateFile(file, options);
        if (!validation.valid) {
            throw new Error(validation.error);
        }
        
        // Compress image if needed
        let processedFile = file;
        if (file.type.startsWith('image/') && options.compress) {
            processedFile = await compressImage(file, options.quality || 0.8);
        }
        
        // Generate unique filename
        const fileName = `${Date.now()}-${file.name}`;
        const fullPath = `${path}/${fileName}`;
        
        // Upload file
        const { data, error } = await supabase.storage
            .from(bucket)
            .upload(fullPath, processedFile, {
                cacheControl: '3600',
                upsert: false,
                ...options.uploadOptions
            });
            
        if (error) throw error;
        
        // Get public URL
        const { data: urlData } = supabase.storage
            .from(bucket)
            .getPublicUrl(fullPath);
            
        // Store file metadata
        const fileRecord = await storeFileMetadata({
            filename: fileName,
            original_filename: file.name,
            file_path: fullPath,
            file_url: urlData.publicUrl,
            file_size: processedFile.size,
            mime_type: processedFile.type,
            category: options.category || 'general'
        });
        
        return {
            success: true,
            file: fileRecord,
            url: urlData.publicUrl,
            path: fullPath
        };
    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
}

// Store file metadata
async function storeFileMetadata(fileData) {
    try {
        const currentUser = await supabase.auth.getUser();
        
        const { data, error } = await supabase
            .from('file_uploads')
            .insert({
                ...fileData,
                user_id: currentUser.data.user.id
            })
            .select()
            .single();
            
        if (error) throw error;
        return data;
    } catch (error) {
        throw new Error(`Failed to store file metadata: ${error.message}`);
    }
}

// Validate file
function validateFile(file, options = {}) {
    const maxSize = options.maxSize || 50 * 1024 * 1024; // 50MB default
    const allowedTypes = options.allowedTypes || [];
    
    if (file.size > maxSize) {
        return {
            valid: false,
            error: `File size exceeds maximum allowed size of ${maxSize / 1024 / 1024}MB`
        };
    }
    
    if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
        return {
            valid: false,
            error: `File type ${file.type} is not allowed`
        };
    }
    
    return { valid: true };
}

// Compress image
async function compressImage(file, quality = 0.8) {
    return new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        
        img.onload = () => {
            // Calculate new dimensions
            const maxWidth = 1920;
            const maxHeight = 1080;
            let { width, height } = img;
            
            if (width > maxWidth || height > maxHeight) {
                const ratio = Math.min(maxWidth / width, maxHeight / height);
                width *= ratio;
                height *= ratio;
            }
            
            canvas.width = width;
            canvas.height = height;
            
            // Draw and compress
            ctx.drawImage(img, 0, 0, width, height);
            canvas.toBlob(resolve, file.type, quality);
        };
        
        img.src = URL.createObjectURL(file);
    });
}
```

**File Download and Management:**
File download and management API provides methods for retrieving and managing uploaded files.

```javascript
// Download file
async function downloadFile(bucket, path) {
    try {
        const { data, error } = await supabase.storage
            .from(bucket)
            .download(path);
            
        if (error) throw error;
        
        return {
            success: true,
            blob: data
        };
    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
}

// Delete file
async function deleteFile(bucket, path) {
    try {
        const { error } = await supabase.storage
            .from(bucket)
            .remove([path]);
            
        if (error) throw error;
        
        // Remove from file_uploads table
        await supabase
            .from('file_uploads')
            .delete()
            .eq('file_path', path);
            
        return { success: true };
    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
}

// Get file metadata
async function getFileMetadata(fileId) {
    try {
        const { data, error } = await supabase
            .from('file_uploads')
            .select('*')
            .eq('id', fileId)
            .single();
            
        if (error) throw error;
        return { success: true, file: data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// List user files
async function listUserFiles(category = null, limit = 50) {
    try {
        const currentUser = await supabase.auth.getUser();
        
        let query = supabase
            .from('file_uploads')
            .select('*')
            .eq('user_id', currentUser.data.user.id)
            .order('created_at', { ascending: false })
            .limit(limit);
            
        if (category) {
            query = query.eq('category', category);
        }
        
        const { data, error } = await query;
        
        if (error) throw error;
        return { success: true, files: data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}
```

## Architecture

Community Z follows a modern, modular architecture that emphasizes separation of concerns, maintainability, and scalability. This section provides detailed information about the application architecture, design patterns, and technical decisions.

### Application Architecture Overview

Community Z is built as a Single Page Application (SPA) using vanilla JavaScript with a modular architecture that separates different concerns into distinct layers. The architecture follows the Model-View-Controller (MVC) pattern with additional service layers for external integrations.

**Architectural Layers:**

**Presentation Layer:** Handles user interface rendering, user interactions, and visual feedback. This layer includes HTML templates, CSS styles, and JavaScript modules responsible for DOM manipulation and user experience.

**Application Layer:** Contains the core application logic, routing, state management, and coordination between different modules. This layer orchestrates user interactions and manages application flow.

**Service Layer:** Provides abstraction for external services including Supabase integration, WebRTC functionality, and browser APIs. This layer handles all external communications and data transformations.

**Data Layer:** Manages data persistence, caching, and synchronization between local storage (IndexedDB) and remote storage (Supabase). This layer ensures data consistency and availability.

**Infrastructure Layer:** Handles cross-cutting concerns such as error handling, logging, performance monitoring, and security. This layer provides foundational services used throughout the application.

### Frontend Architecture

The frontend architecture emphasizes modularity, reusability, and maintainability through a component-based approach and clear separation of concerns.

**Module Organization:**
Community Z uses ES6 modules to organize code into logical units with clear dependencies and interfaces. Each module has a specific responsibility and exposes a well-defined API.

**Core Modules:**
- **App Module (`app.js`):** Application initialization, global configuration, and lifecycle management
- **Router Module (`router.js`):** Client-side routing, navigation, and URL management
- **State Manager:** Application state management and data flow coordination
- **Event Manager:** Event handling, custom events, and inter-module communication

**Service Modules:**
- **Supabase Client (`supabase-client.js`):** Database connectivity and API abstraction
- **Auth Manager (`auth.js`):** Authentication and session management
- **Realtime Manager (`realtime.js`):** Real-time data synchronization and subscriptions
- **Storage Manager (`storage.js`):** File upload, download, and management
- **WebRTC Manager (`webrtc-signaling.js`):** Peer-to-peer communication and signaling
- **Offline Manager (`offline-manager.js`):** Offline functionality and data synchronization

**Page Modules:**
- **Auth Page (`auth-page.js`):** Login, registration, and password reset functionality
- **Friends Page (`friends-page.js`):** Friend management and social features
- **Chat Page (`chat-page.js`):** Messaging interface and conversation management
- **Call Page (`call-page.js`):** Audio/video calling interface and controls

**Component Architecture:**
Each page module follows a consistent component architecture with clear lifecycle methods and state management:

```javascript
// Example component architecture
class PageComponent {
    constructor(container, options = {}) {
        this.container = container;
        this.options = options;
        this.state = {};
        this.eventListeners = [];
        
        this.init();
    }
    
    // Lifecycle methods
    init() {
        this.render();
        this.bindEvents();
        this.loadData();
    }
    
    render() {
        // DOM rendering logic
    }
    
    bindEvents() {
        // Event listener setup
    }
    
    loadData() {
        // Data loading and initialization
    }
    
    update(newState) {
        // State updates and re-rendering
    }
    
    destroy() {
        // Cleanup and resource deallocation
    }
}
```

**State Management:**
Community Z implements a lightweight state management system that provides centralized state storage with reactive updates:

```javascript
// State management implementation
class StateManager {
    constructor() {
        this.state = {};
        this.subscribers = new Map();
    }
    
    setState(key, value) {
        const oldValue = this.state[key];
        this.state[key] = value;
        
        // Notify subscribers
        if (this.subscribers.has(key)) {
            this.subscribers.get(key).forEach(callback => {
                callback(value, oldValue);
            });
        }
    }
    
    getState(key) {
        return this.state[key];
    }
    
    subscribe(key, callback) {
        if (!this.subscribers.has(key)) {
            this.subscribers.set(key, new Set());
        }
        this.subscribers.get(key).add(callback);
        
        // Return unsubscribe function
        return () => {
            this.subscribers.get(key).delete(callback);
        };
    }
}
```

### Backend Architecture

The backend architecture leverages Supabase as a Backend-as-a-Service (BaaS) platform, providing a comprehensive backend infrastructure without the need for custom server development.

**Database Architecture:**
The database architecture uses PostgreSQL with a carefully designed schema that supports all application features while maintaining data integrity and performance.

**Table Relationships:**
- **Users and Profiles:** One-to-one relationship between auth.users and profiles tables
- **Friendships:** Many-to-many relationship between users with status tracking
- **Conversations:** Support for both direct (two-user) and group conversations
- **Messages:** Hierarchical structure supporting replies and different message types
- **Files:** Centralized file metadata storage with relationship to messages and users

**Database Functions:**
Custom PostgreSQL functions provide optimized queries for common operations:

```sql
-- Example: Get user friends with status
CREATE OR REPLACE FUNCTION get_user_friends(user_uuid UUID)
RETURNS TABLE (
    friend_id UUID,
    username VARCHAR(50),
    full_name VARCHAR(100),
    avatar_url TEXT,
    status VARCHAR(20),
    is_online BOOLEAN,
    last_seen TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        CASE 
            WHEN f.requester_id = user_uuid THEN f.requested_id
            ELSE f.requester_id
        END AS friend_id,
        p.username,
        p.full_name,
        p.avatar_url,
        p.status,
        p.is_online,
        p.last_seen
    FROM friendships f
    JOIN profiles p ON (
        CASE 
            WHEN f.requester_id = user_uuid THEN f.requested_id
            ELSE f.requester_id
        END = p.id
    )
    WHERE (f.requester_id = user_uuid OR f.requested_id = user_uuid)
    AND f.status = 'accepted'
    ORDER BY p.is_online DESC, p.last_seen DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

**Row Level Security (RLS):**
Comprehensive RLS policies ensure data security and privacy:

```sql
-- Example: Message access policy
CREATE POLICY "Users can view conversation messages" ON messages
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM conversation_participants cp
            WHERE cp.conversation_id = messages.conversation_id
            AND cp.user_id = auth.uid()
            AND cp.is_active = true
        )
        AND NOT is_deleted
    );
```

**Real-time Architecture:**
Supabase Realtime provides WebSocket-based real-time functionality with channel-based subscriptions:

```javascript
// Real-time subscription architecture
class RealtimeManager {
    constructor() {
        this.subscriptions = new Map();
        this.channels = new Map();
    }
    
    subscribeToTable(table, filter, callback) {
        const channelName = `${table}:${filter}`;
        
        if (this.channels.has(channelName)) {
            return this.channels.get(channelName);
        }
        
        const channel = supabase
            .channel(channelName)
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table,
                filter
            }, callback)
            .subscribe();
            
        this.channels.set(channelName, channel);
        return channel;
    }
    
    unsubscribe(channelName) {
        if (this.channels.has(channelName)) {
            const channel = this.channels.get(channelName);
            supabase.removeChannel(channel);
            this.channels.delete(channelName);
        }
    }
}
```

### Data Flow Architecture

Community Z implements a unidirectional data flow architecture that ensures predictable state management and data consistency across the application.

**Data Flow Patterns:**

**User Actions → State Updates → UI Re-rendering:**
User interactions trigger actions that update application state, which in turn triggers UI updates through reactive subscriptions.

**External Events → State Synchronization → UI Updates:**
External events (real-time updates, WebRTC signals) are processed through the same state management system to ensure consistency.

**Offline → Online Synchronization:**
Offline actions are queued and synchronized when connectivity is restored, maintaining data integrity across network interruptions.

**Data Synchronization Strategy:**
Community Z implements a sophisticated data synchronization strategy that handles offline scenarios, conflict resolution, and real-time updates:

```javascript
// Data synchronization implementation
class DataSyncManager {
    constructor() {
        this.pendingOperations = [];
        this.syncInProgress = false;
        this.conflictResolver = new ConflictResolver();
    }
    
    async queueOperation(operation) {
        // Add to pending operations
        this.pendingOperations.push({
            ...operation,
            timestamp: Date.now(),
            id: generateUUID()
        });
        
        // Store in IndexedDB for persistence
        await this.storePendingOperation(operation);
        
        // Attempt immediate sync if online
        if (navigator.onLine && !this.syncInProgress) {
            this.syncPendingOperations();
        }
    }
    
    async syncPendingOperations() {
        if (this.syncInProgress || this.pendingOperations.length === 0) {
            return;
        }
        
        this.syncInProgress = true;
        
        try {
            for (const operation of this.pendingOperations) {
                await this.executeOperation(operation);
            }
            
            // Clear pending operations
            this.pendingOperations = [];
            await this.clearPendingOperations();
            
        } catch (error) {
            console.error('Sync failed:', error);
            // Handle sync failure
        } finally {
            this.syncInProgress = false;
        }
    }
    
    async executeOperation(operation) {
        try {
            switch (operation.type) {
                case 'send_message':
                    return await this.syncMessage(operation);
                case 'update_profile':
                    return await this.syncProfile(operation);
                case 'upload_file':
                    return await this.syncFile(operation);
                default:
                    throw new Error(`Unknown operation type: ${operation.type}`);
            }
        } catch (error) {
            // Handle conflicts and retries
            if (error.code === 'CONFLICT') {
                return await this.conflictResolver.resolve(operation, error);
            }
            throw error;
        }
    }
}
```

This comprehensive architecture ensures that Community Z is scalable, maintainable, and provides excellent performance across all supported platforms and devices.


## Security

Security is a fundamental aspect of Community Z, implemented through multiple layers of protection including authentication, authorization, data encryption, and privacy controls. This section details the comprehensive security measures implemented throughout the application.

### Authentication and Authorization

Community Z implements robust authentication and authorization mechanisms to ensure that only authorized users can access the application and that users can only access data they're permitted to see.

**Multi-Factor Authentication (MFA):**
While the current implementation focuses on email/password authentication, the architecture supports multi-factor authentication through Supabase Auth. MFA can be enabled by configuring additional authentication factors:

```javascript
// MFA implementation example
async function enableMFA(userId) {
    try {
        const { data, error } = await supabase.auth.mfa.enroll({
            factorType: 'totp',
            friendlyName: 'Community Z MFA'
        });
        
        if (error) throw error;
        
        return {
            success: true,
            qrCode: data.qr_code,
            secret: data.secret
        };
    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
}

async function verifyMFA(factorId, challengeId, code) {
    try {
        const { data, error } = await supabase.auth.mfa.verify({
            factorId,
            challengeId,
            code
        });
        
        if (error) throw error;
        return { success: true, session: data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}
```

**Session Management:**
Secure session management prevents unauthorized access and ensures proper session lifecycle management:

```javascript
// Secure session management
class SecureSessionManager {
    constructor() {
        this.sessionTimeout = 24 * 60 * 60 * 1000; // 24 hours
        this.inactivityTimeout = 30 * 60 * 1000; // 30 minutes
        this.lastActivity = Date.now();
        
        this.setupInactivityMonitoring();
    }
    
    setupInactivityMonitoring() {
        // Monitor user activity
        const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
        
        events.forEach(event => {
            document.addEventListener(event, () => {
                this.updateLastActivity();
            }, true);
        });
        
        // Check for inactivity
        setInterval(() => {
            this.checkInactivity();
        }, 60000); // Check every minute
    }
    
    updateLastActivity() {
        this.lastActivity = Date.now();
    }
    
    checkInactivity() {
        const now = Date.now();
        const inactiveTime = now - this.lastActivity;
        
        if (inactiveTime > this.inactivityTimeout) {
            this.handleInactiveSession();
        }
    }
    
    async handleInactiveSession() {
        // Show warning dialog
        const continueSession = await this.showInactivityWarning();
        
        if (!continueSession) {
            await this.logoutUser();
        } else {
            this.updateLastActivity();
        }
    }
    
    async showInactivityWarning() {
        return new Promise((resolve) => {
            // Show modal dialog with timeout
            const modal = document.createElement('div');
            modal.className = 'inactivity-warning-modal';
            modal.innerHTML = `
                <div class="modal-content">
                    <h3>Session Timeout Warning</h3>
                    <p>Your session will expire due to inactivity. Continue?</p>
                    <button id="continue-session">Continue Session</button>
                    <button id="logout-now">Logout</button>
                </div>
            `;
            
            document.body.appendChild(modal);
            
            // Auto-logout after 2 minutes if no response
            const autoLogout = setTimeout(() => {
                resolve(false);
                document.body.removeChild(modal);
            }, 120000);
            
            // Handle user response
            modal.querySelector('#continue-session').addEventListener('click', () => {
                clearTimeout(autoLogout);
                resolve(true);
                document.body.removeChild(modal);
            });
            
            modal.querySelector('#logout-now').addEventListener('click', () => {
                clearTimeout(autoLogout);
                resolve(false);
                document.body.removeChild(modal);
            });
        });
    }
}
```

### Data Protection and Privacy

Community Z implements comprehensive data protection measures to ensure user privacy and comply with data protection regulations such as GDPR and CCPA.

**Data Encryption:**
All data transmission is encrypted using HTTPS/TLS, and sensitive data is encrypted at rest in the database:

```javascript
// Client-side encryption for sensitive data
class DataEncryption {
    constructor() {
        this.algorithm = 'AES-GCM';
        this.keyLength = 256;
    }
    
    async generateKey() {
        return await crypto.subtle.generateKey(
            {
                name: this.algorithm,
                length: this.keyLength
            },
            true,
            ['encrypt', 'decrypt']
        );
    }
    
    async encryptData(data, key) {
        const encoder = new TextEncoder();
        const encodedData = encoder.encode(JSON.stringify(data));
        
        const iv = crypto.getRandomValues(new Uint8Array(12));
        
        const encryptedData = await crypto.subtle.encrypt(
            {
                name: this.algorithm,
                iv: iv
            },
            key,
            encodedData
        );
        
        return {
            encryptedData: Array.from(new Uint8Array(encryptedData)),
            iv: Array.from(iv)
        };
    }
    
    async decryptData(encryptedData, iv, key) {
        const decryptedData = await crypto.subtle.decrypt(
            {
                name: this.algorithm,
                iv: new Uint8Array(iv)
            },
            key,
            new Uint8Array(encryptedData)
        );
        
        const decoder = new TextDecoder();
        const jsonString = decoder.decode(decryptedData);
        return JSON.parse(jsonString);
    }
}
```

**Privacy Controls:**
Users have granular control over their privacy settings and data visibility:

```javascript
// Privacy settings management
class PrivacyManager {
    constructor() {
        this.defaultSettings = {
            showOnlineStatus: true,
            showLastSeen: true,
            allowFriendRequests: true,
            showProfileToFriends: true,
            showProfileToPublic: false,
            allowCallsFromFriends: true,
            allowCallsFromAnyone: false,
            shareReadReceipts: true,
            shareTypingIndicators: true
        };
    }
    
    async updatePrivacySettings(userId, settings) {
        try {
            const { data, error } = await supabase
                .from('user_preferences')
                .upsert({
                    user_id: userId,
                    preference_key: 'privacy_settings',
                    preference_value: settings
                })
                .select()
                .single();
                
            if (error) throw error;
            
            // Update local cache
            this.cachePrivacySettings(userId, settings);
            
            return { success: true, settings: data.preference_value };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    async getPrivacySettings(userId) {
        try {
            const { data, error } = await supabase
                .from('user_preferences')
                .select('preference_value')
                .eq('user_id', userId)
                .eq('preference_key', 'privacy_settings')
                .single();
                
            if (error && error.code !== 'PGRST116') throw error;
            
            return {
                success: true,
                settings: data?.preference_value || this.defaultSettings
            };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    canUserSeeProfile(viewerId, targetUserId, privacySettings) {
        if (viewerId === targetUserId) return true;
        
        if (privacySettings.showProfileToPublic) return true;
        
        if (privacySettings.showProfileToFriends) {
            return this.areUsersFriends(viewerId, targetUserId);
        }
        
        return false;
    }
    
    canUserCall(callerId, targetUserId, privacySettings) {
        if (privacySettings.allowCallsFromAnyone) return true;
        
        if (privacySettings.allowCallsFromFriends) {
            return this.areUsersFriends(callerId, targetUserId);
        }
        
        return false;
    }
}
```

**Data Anonymization and Deletion:**
Community Z provides comprehensive data management features including data export and deletion:

```javascript
// Data management and GDPR compliance
class DataManager {
    async exportUserData(userId) {
        try {
            // Collect all user data
            const userData = await this.collectUserData(userId);
            
            // Create exportable format
            const exportData = {
                profile: userData.profile,
                messages: userData.messages.map(msg => ({
                    content: msg.content,
                    timestamp: msg.created_at,
                    conversation: msg.conversation_id
                })),
                friends: userData.friends,
                calls: userData.calls,
                files: userData.files.map(file => ({
                    filename: file.original_filename,
                    upload_date: file.created_at,
                    size: file.file_size
                }))
            };
            
            // Generate download
            const blob = new Blob([JSON.stringify(exportData, null, 2)], {
                type: 'application/json'
            });
            
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `community-z-data-${userId}-${Date.now()}.json`;
            a.click();
            
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    async deleteUserData(userId, deleteType = 'soft') {
        try {
            if (deleteType === 'hard') {
                // Permanent deletion (GDPR right to be forgotten)
                await this.hardDeleteUserData(userId);
            } else {
                // Soft deletion (deactivate account)
                await this.softDeleteUserData(userId);
            }
            
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    async hardDeleteUserData(userId) {
        // Delete in correct order to respect foreign key constraints
        const tables = [
            'message_reactions',
            'message_read_receipts',
            'typing_indicators',
            'messages',
            'conversation_participants',
            'calls',
            'friendships',
            'blocked_users',
            'notifications',
            'file_uploads',
            'user_preferences',
            'user_sessions',
            'profiles'
        ];
        
        for (const table of tables) {
            await supabase
                .from(table)
                .delete()
                .eq('user_id', userId);
        }
        
        // Delete from auth.users (this will cascade)
        await supabase.auth.admin.deleteUser(userId);
    }
}
```

### Content Security and Validation

Community Z implements comprehensive input validation and content security measures to prevent XSS attacks, injection vulnerabilities, and malicious content.

**Input Validation and Sanitization:**
All user input is validated and sanitized before processing or storage:

```javascript
// Input validation and sanitization
class InputValidator {
    constructor() {
        this.emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        this.usernameRegex = /^[a-zA-Z0-9_]{3,30}$/;
        this.phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    }
    
    validateEmail(email) {
        if (!email || typeof email !== 'string') return false;
        return this.emailRegex.test(email.trim());
    }
    
    validateUsername(username) {
        if (!username || typeof username !== 'string') return false;
        return this.usernameRegex.test(username.trim());
    }
    
    validatePassword(password) {
        if (!password || typeof password !== 'string') return false;
        
        const minLength = 8;
        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumbers = /\d/.test(password);
        const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
        
        return password.length >= minLength && 
               hasUpperCase && 
               hasLowerCase && 
               hasNumbers;
    }
    
    sanitizeHtml(input) {
        if (!input || typeof input !== 'string') return '';
        
        // Remove script tags and event handlers
        const cleaned = input
            .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
            .replace(/on\w+="[^"]*"/gi, '')
            .replace(/on\w+='[^']*'/gi, '')
            .replace(/javascript:/gi, '');
        
        // Create temporary element to decode HTML entities
        const temp = document.createElement('div');
        temp.innerHTML = cleaned;
        
        return temp.textContent || temp.innerText || '';
    }
    
    validateFileUpload(file, allowedTypes = [], maxSize = 50 * 1024 * 1024) {
        const errors = [];
        
        if (!file) {
            errors.push('No file provided');
            return { valid: false, errors };
        }
        
        // Check file size
        if (file.size > maxSize) {
            errors.push(`File size exceeds maximum of ${maxSize / 1024 / 1024}MB`);
        }
        
        // Check file type
        if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
            errors.push(`File type ${file.type} is not allowed`);
        }
        
        // Check for malicious file names
        const dangerousPatterns = [
            /\.exe$/i, /\.bat$/i, /\.cmd$/i, /\.scr$/i,
            /\.vbs$/i, /\.js$/i, /\.jar$/i, /\.com$/i
        ];
        
        if (dangerousPatterns.some(pattern => pattern.test(file.name))) {
            errors.push('File type not allowed for security reasons');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
}
```

**Content Filtering and Moderation:**
Community Z implements content filtering to prevent spam, harassment, and inappropriate content:

```javascript
// Content moderation system
class ContentModerator {
    constructor() {
        this.profanityFilter = new Set([
            // Add profanity words here
        ]);
        
        this.spamPatterns = [
            /(.)\1{10,}/g, // Repeated characters
            /https?:\/\/[^\s]+/g, // URLs (can be configured)
            /\b\d{10,}\b/g // Long numbers (phone numbers, etc.)
        ];
    }
    
    moderateMessage(content) {
        const result = {
            allowed: true,
            filtered: content,
            flags: []
        };
        
        // Check for profanity
        if (this.containsProfanity(content)) {
            result.flags.push('profanity');
            result.filtered = this.filterProfanity(content);
        }
        
        // Check for spam patterns
        if (this.isSpam(content)) {
            result.flags.push('spam');
            result.allowed = false;
        }
        
        // Check message length
        if (content.length > 5000) {
            result.flags.push('too_long');
            result.allowed = false;
        }
        
        return result;
    }
    
    containsProfanity(text) {
        const words = text.toLowerCase().split(/\s+/);
        return words.some(word => this.profanityFilter.has(word));
    }
    
    filterProfanity(text) {
        let filtered = text;
        this.profanityFilter.forEach(word => {
            const regex = new RegExp(`\\b${word}\\b`, 'gi');
            filtered = filtered.replace(regex, '*'.repeat(word.length));
        });
        return filtered;
    }
    
    isSpam(text) {
        return this.spamPatterns.some(pattern => pattern.test(text));
    }
    
    reportContent(contentId, contentType, reason, reporterId) {
        // Store content report for manual review
        return supabase
            .from('content_reports')
            .insert({
                content_id: contentId,
                content_type: contentType,
                reason,
                reporter_id: reporterId,
                status: 'pending'
            });
    }
}
```

## Performance

Performance optimization is crucial for providing an excellent user experience in Community Z. This section covers performance monitoring, optimization techniques, and best practices implemented throughout the application.

### Frontend Performance Optimization

Community Z implements numerous frontend performance optimizations to ensure fast loading times, smooth interactions, and efficient resource usage.

**Code Splitting and Lazy Loading:**
The application uses dynamic imports and lazy loading to reduce initial bundle size and improve loading performance:

```javascript
// Dynamic module loading
class ModuleLoader {
    constructor() {
        this.loadedModules = new Map();
        this.loadingPromises = new Map();
    }
    
    async loadModule(moduleName) {
        // Return cached module if already loaded
        if (this.loadedModules.has(moduleName)) {
            return this.loadedModules.get(moduleName);
        }
        
        // Return existing promise if already loading
        if (this.loadingPromises.has(moduleName)) {
            return this.loadingPromises.get(moduleName);
        }
        
        // Start loading module
        const loadingPromise = this.dynamicImport(moduleName);
        this.loadingPromises.set(moduleName, loadingPromise);
        
        try {
            const module = await loadingPromise;
            this.loadedModules.set(moduleName, module);
            this.loadingPromises.delete(moduleName);
            return module;
        } catch (error) {
            this.loadingPromises.delete(moduleName);
            throw error;
        }
    }
    
    async dynamicImport(moduleName) {
        switch (moduleName) {
            case 'chat':
                return await import('./pages/chat-page.js');
            case 'call':
                return await import('./pages/call-page.js');
            case 'friends':
                return await import('./pages/friends-page.js');
            default:
                throw new Error(`Unknown module: ${moduleName}`);
        }
    }
}

// Usage in router
class Router {
    async navigateToPage(pageName) {
        // Show loading indicator
        this.showLoadingIndicator();
        
        try {
            // Load page module dynamically
            const pageModule = await this.moduleLoader.loadModule(pageName);
            
            // Initialize page
            const page = new pageModule.default(this.container);
            
            // Hide loading indicator
            this.hideLoadingIndicator();
            
            return page;
        } catch (error) {
            this.handleLoadingError(error);
        }
    }
}
```

**Image Optimization and Lazy Loading:**
Images are optimized and loaded lazily to improve performance:

```javascript
// Image optimization and lazy loading
class ImageOptimizer {
    constructor() {
        this.observer = new IntersectionObserver(
            this.handleIntersection.bind(this),
            {
                rootMargin: '50px 0px',
                threshold: 0.01
            }
        );
        
        this.loadedImages = new Set();
    }
    
    optimizeImage(file, maxWidth = 1920, maxHeight = 1080, quality = 0.8) {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            
            img.onload = () => {
                // Calculate optimal dimensions
                let { width, height } = img;
                
                if (width > maxWidth || height > maxHeight) {
                    const ratio = Math.min(maxWidth / width, maxHeight / height);
                    width *= ratio;
                    height *= ratio;
                }
                
                canvas.width = width;
                canvas.height = height;
                
                // Draw and compress
                ctx.drawImage(img, 0, 0, width, height);
                canvas.toBlob(resolve, file.type, quality);
            };
            
            img.src = URL.createObjectURL(file);
        });
    }
    
    lazyLoadImage(img) {
        if (this.loadedImages.has(img)) return;
        
        img.loading = 'lazy';
        this.observer.observe(img);
    }
    
    handleIntersection(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                this.loadImage(img);
                this.observer.unobserve(img);
            }
        });
    }
    
    loadImage(img) {
        if (this.loadedImages.has(img)) return;
        
        const src = img.dataset.src;
        if (src) {
            img.src = src;
            img.removeAttribute('data-src');
        }
        
        this.loadedImages.add(img);
    }
    
    generateThumbnail(file, size = 200) {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            
            img.onload = () => {
                canvas.width = size;
                canvas.height = size;
                
                // Calculate crop dimensions for square thumbnail
                const minDimension = Math.min(img.width, img.height);
                const x = (img.width - minDimension) / 2;
                const y = (img.height - minDimension) / 2;
                
                ctx.drawImage(img, x, y, minDimension, minDimension, 0, 0, size, size);
                canvas.toBlob(resolve, 'image/jpeg', 0.8);
            };
            
            img.src = URL.createObjectURL(file);
        });
    }
}
```

**Virtual Scrolling for Large Lists:**
Virtual scrolling is implemented for large message lists and friend lists to maintain performance:

```javascript
// Virtual scrolling implementation
class VirtualScrollList {
    constructor(container, options = {}) {
        this.container = container;
        this.itemHeight = options.itemHeight || 60;
        this.bufferSize = options.bufferSize || 5;
        this.items = [];
        this.visibleItems = [];
        this.scrollTop = 0;
        this.containerHeight = 0;
        
        this.setupScrolling();
    }
    
    setupScrolling() {
        this.container.addEventListener('scroll', this.handleScroll.bind(this));
        
        // Create viewport and spacer elements
        this.viewport = document.createElement('div');
        this.viewport.className = 'virtual-scroll-viewport';
        
        this.topSpacer = document.createElement('div');
        this.bottomSpacer = document.createElement('div');
        
        this.container.appendChild(this.topSpacer);
        this.container.appendChild(this.viewport);
        this.container.appendChild(this.bottomSpacer);
    }
    
    setItems(items) {
        this.items = items;
        this.updateVisibleItems();
    }
    
    handleScroll() {
        this.scrollTop = this.container.scrollTop;
        this.updateVisibleItems();
    }
    
    updateVisibleItems() {
        const containerHeight = this.container.clientHeight;
        const totalHeight = this.items.length * this.itemHeight;
        
        // Calculate visible range
        const startIndex = Math.floor(this.scrollTop / this.itemHeight);
        const endIndex = Math.min(
            startIndex + Math.ceil(containerHeight / this.itemHeight) + this.bufferSize,
            this.items.length
        );
        
        const visibleStartIndex = Math.max(0, startIndex - this.bufferSize);
        const visibleEndIndex = endIndex;
        
        // Update spacer heights
        this.topSpacer.style.height = `${visibleStartIndex * this.itemHeight}px`;
        this.bottomSpacer.style.height = `${(this.items.length - visibleEndIndex) * this.itemHeight}px`;
        
        // Render visible items
        this.renderVisibleItems(visibleStartIndex, visibleEndIndex);
    }
    
    renderVisibleItems(startIndex, endIndex) {
        // Clear viewport
        this.viewport.innerHTML = '';
        
        // Render items in visible range
        for (let i = startIndex; i < endIndex; i++) {
            const item = this.items[i];
            if (item) {
                const element = this.renderItem(item, i);
                this.viewport.appendChild(element);
            }
        }
    }
    
    renderItem(item, index) {
        // Override this method to customize item rendering
        const element = document.createElement('div');
        element.className = 'virtual-scroll-item';
        element.style.height = `${this.itemHeight}px`;
        element.textContent = item.toString();
        return element;
    }
}
```

### Database Performance Optimization

Database performance is optimized through proper indexing, query optimization, and caching strategies.

**Query Optimization:**
Database queries are optimized for performance using proper indexing and query structure:

```sql
-- Optimized query examples with proper indexing

-- Index for message retrieval by conversation
CREATE INDEX CONCURRENTLY idx_messages_conversation_created 
ON messages (conversation_id, created_at DESC) 
WHERE is_deleted = false;

-- Index for friend lookups
CREATE INDEX CONCURRENTLY idx_friendships_user_status 
ON friendships (requester_id, requested_id, status);

-- Index for unread message counts
CREATE INDEX CONCURRENTLY idx_messages_unread 
ON messages (conversation_id, sender_id, created_at) 
WHERE is_deleted = false;

-- Composite index for user search
CREATE INDEX CONCURRENTLY idx_profiles_search 
ON profiles USING gin(to_tsvector('english', username || ' ' || full_name));
```

**Connection Pooling and Caching:**
Database connections are pooled and results are cached to improve performance:

```javascript
// Database connection and caching optimization
class DatabaseOptimizer {
    constructor() {
        this.queryCache = new Map();
        this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
        this.connectionPool = new ConnectionPool();
    }
    
    async executeQuery(query, params = [], cacheKey = null) {
        // Check cache first
        if (cacheKey && this.queryCache.has(cacheKey)) {
            const cached = this.queryCache.get(cacheKey);
            if (Date.now() - cached.timestamp < this.cacheTimeout) {
                return cached.data;
            }
            this.queryCache.delete(cacheKey);
        }
        
        try {
            // Execute query
            const result = await supabase
                .from(query.table)
                .select(query.select)
                .match(params);
                
            // Cache result if cache key provided
            if (cacheKey && result.data) {
                this.queryCache.set(cacheKey, {
                    data: result.data,
                    timestamp: Date.now()
                });
            }
            
            return result.data;
        } catch (error) {
            console.error('Query execution failed:', error);
            throw error;
        }
    }
    
    invalidateCache(pattern) {
        // Invalidate cache entries matching pattern
        for (const [key] of this.queryCache) {
            if (key.includes(pattern)) {
                this.queryCache.delete(key);
            }
        }
    }
    
    optimizeBatchOperations(operations) {
        // Group operations by type for batch processing
        const batches = new Map();
        
        operations.forEach(op => {
            if (!batches.has(op.type)) {
                batches.set(op.type, []);
            }
            batches.get(op.type).push(op);
        });
        
        // Execute batches
        const promises = Array.from(batches.entries()).map(([type, ops]) => {
            return this.executeBatch(type, ops);
        });
        
        return Promise.all(promises);
    }
}
```

### Real-time Performance Optimization

Real-time features are optimized to minimize latency and resource usage:

```javascript
// Real-time performance optimization
class RealtimeOptimizer {
    constructor() {
        this.subscriptions = new Map();
        this.messageQueue = [];
        this.batchTimeout = null;
        this.batchSize = 10;
        this.batchDelay = 100; // ms
    }
    
    optimizeSubscriptions() {
        // Consolidate similar subscriptions
        const consolidatedSubs = new Map();
        
        for (const [key, sub] of this.subscriptions) {
            const baseKey = this.getBaseSubscriptionKey(key);
            if (!consolidatedSubs.has(baseKey)) {
                consolidatedSubs.set(baseKey, []);
            }
            consolidatedSubs.get(baseKey).push(sub);
        }
        
        // Create consolidated subscriptions
        for (const [baseKey, subs] of consolidatedSubs) {
            if (subs.length > 1) {
                this.createConsolidatedSubscription(baseKey, subs);
            }
        }
    }
    
    batchRealtimeUpdates(update) {
        this.messageQueue.push(update);
        
        if (this.messageQueue.length >= this.batchSize) {
            this.processBatch();
        } else if (!this.batchTimeout) {
            this.batchTimeout = setTimeout(() => {
                this.processBatch();
            }, this.batchDelay);
        }
    }
    
    processBatch() {
        if (this.messageQueue.length === 0) return;
        
        const batch = this.messageQueue.splice(0, this.batchSize);
        
        // Group updates by type
        const groupedUpdates = batch.reduce((groups, update) => {
            if (!groups[update.type]) {
                groups[update.type] = [];
            }
            groups[update.type].push(update);
            return groups;
        }, {});
        
        // Process each group
        Object.entries(groupedUpdates).forEach(([type, updates]) => {
            this.processUpdateGroup(type, updates);
        });
        
        // Clear timeout
        if (this.batchTimeout) {
            clearTimeout(this.batchTimeout);
            this.batchTimeout = null;
        }
        
        // Process remaining messages if any
        if (this.messageQueue.length > 0) {
            this.batchTimeout = setTimeout(() => {
                this.processBatch();
            }, this.batchDelay);
        }
    }
    
    processUpdateGroup(type, updates) {
        switch (type) {
            case 'message':
                this.processMessageUpdates(updates);
                break;
            case 'typing':
                this.processTypingUpdates(updates);
                break;
            case 'status':
                this.processStatusUpdates(updates);
                break;
        }
    }
}
```

## Troubleshooting

This section provides comprehensive troubleshooting guidance for common issues that may arise when setting up, developing, or deploying Community Z.

### Common Setup Issues

**Supabase Connection Issues:**

*Problem:* Application fails to connect to Supabase or shows authentication errors.

*Symptoms:*
- "Failed to fetch" errors in browser console
- Authentication requests timing out
- Database queries returning unauthorized errors

*Solutions:*
1. Verify Supabase configuration in `js/supabase-client.js`
2. Check that the Supabase URL and API keys are correct
3. Ensure the Supabase project is active and not paused
4. Verify network connectivity and firewall settings
5. Check browser console for CORS errors

```javascript
// Debug Supabase connection
async function debugSupabaseConnection() {
    try {
        console.log('Testing Supabase connection...');
        
        // Test basic connectivity
        const { data, error } = await supabase
            .from('profiles')
            .select('count')
            .limit(1);
            
        if (error) {
            console.error('Supabase connection failed:', error);
            return false;
        }
        
        console.log('Supabase connection successful');
        return true;
    } catch (error) {
        console.error('Connection test failed:', error);
        return false;
    }
}
```

**Database Migration Issues:**

*Problem:* Database migrations fail to execute or create incomplete schema.

*Symptoms:*
- SQL execution errors in Supabase dashboard
- Missing tables or functions
- RLS policy errors

*Solutions:*
1. Run migrations in correct order (001_initial_schema.sql first, then 002_rls_policies.sql)
2. Check for syntax errors in SQL files
3. Ensure sufficient database permissions
4. Verify PostgreSQL version compatibility
5. Check for existing objects that might conflict

```sql
-- Check migration status
SELECT schemaname, tablename 
FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY tablename;

-- Verify RLS policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE schemaname = 'public';
```

### Runtime Issues

**WebRTC Connection Problems:**

*Problem:* Audio/video calls fail to connect or have poor quality.

*Symptoms:*
- Calls fail to establish connection
- One-way audio/video
- Poor call quality or frequent disconnections
- ICE connection failures

*Solutions:*
1. Verify HTTPS is enabled (WebRTC requires secure context)
2. Check STUN/TURN server configuration
3. Test with different networks (corporate firewalls may block WebRTC)
4. Verify media permissions are granted
5. Check browser compatibility and versions

```javascript
// Debug WebRTC connection
class WebRTCDebugger {
    static async testICEConnectivity() {
        const pc = new RTCPeerConnection({
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' }
            ]
        });
        
        return new Promise((resolve) => {
            const candidates = [];
            
            pc.onicecandidate = (event) => {
                if (event.candidate) {
                    candidates.push(event.candidate);
                } else {
                    resolve(candidates);
                }
            };
            
            // Create data channel to trigger ICE gathering
            pc.createDataChannel('test');
            pc.createOffer().then(offer => pc.setLocalDescription(offer));
        });
    }
    
    static async testMediaDevices() {
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            console.log('Available media devices:', devices);
            
            const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true
            });
            
            console.log('Media access granted');
            stream.getTracks().forEach(track => track.stop());
            return true;
        } catch (error) {
            console.error('Media access failed:', error);
            return false;
        }
    }
}
```

**Real-time Synchronization Issues:**

*Problem:* Messages not appearing in real-time or synchronization delays.

*Symptoms:*
- Messages appear with delay
- Typing indicators not working
- Status updates not reflecting immediately
- WebSocket connection errors

*Solutions:*
1. Check network connectivity and stability
2. Verify Supabase real-time configuration
3. Monitor WebSocket connection status
4. Check for subscription conflicts or duplicates
5. Verify RLS policies allow real-time access

```javascript
// Debug real-time connections
class RealtimeDebugger {
    static monitorConnection() {
        const channel = supabase.channel('debug');
        
        channel
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'messages'
            }, (payload) => {
                console.log('Real-time update received:', payload);
            })
            .subscribe((status) => {
                console.log('Subscription status:', status);
            });
            
        // Test connection health
        setInterval(() => {
            console.log('Channel state:', channel.state);
        }, 5000);
        
        return channel;
    }
    
    static testRealtimeLatency() {
        const startTime = Date.now();
        
        const channel = supabase.channel('latency-test');
        
        channel
            .on('broadcast', { event: 'test' }, (payload) => {
                const latency = Date.now() - payload.timestamp;
                console.log(`Real-time latency: ${latency}ms`);
            })
            .subscribe();
            
        // Send test message
        channel.send({
            type: 'broadcast',
            event: 'test',
            payload: { timestamp: startTime }
        });
    }
}
```

### Performance Issues

**Slow Loading Times:**

*Problem:* Application takes too long to load or becomes unresponsive.

*Symptoms:*
- Long initial loading times
- Slow page transitions
- Unresponsive UI during data loading
- High memory usage

*Solutions:*
1. Enable browser caching and compression
2. Optimize images and media files
3. Implement lazy loading for non-critical resources
4. Use virtual scrolling for large lists
5. Profile performance using browser dev tools

```javascript
// Performance monitoring
class PerformanceMonitor {
    static measurePageLoad() {
        window.addEventListener('load', () => {
            const perfData = performance.getEntriesByType('navigation')[0];
            
            console.log('Performance metrics:', {
                domContentLoaded: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
                loadComplete: perfData.loadEventEnd - perfData.loadEventStart,
                totalTime: perfData.loadEventEnd - perfData.fetchStart
            });
        });
    }
    
    static profileFunction(fn, name) {
        return async (...args) => {
            const start = performance.now();
            const result = await fn(...args);
            const end = performance.now();
            
            console.log(`${name} took ${end - start} milliseconds`);
            return result;
        };
    }
    
    static monitorMemoryUsage() {
        if ('memory' in performance) {
            setInterval(() => {
                const memory = performance.memory;
                console.log('Memory usage:', {
                    used: Math.round(memory.usedJSHeapSize / 1024 / 1024) + ' MB',
                    total: Math.round(memory.totalJSHeapSize / 1024 / 1024) + ' MB',
                    limit: Math.round(memory.jsHeapSizeLimit / 1024 / 1024) + ' MB'
                });
            }, 30000); // Every 30 seconds
        }
    }
}
```

### Deployment Issues

**HTTPS and SSL Certificate Problems:**

*Problem:* SSL certificate errors or HTTPS redirection issues.

*Symptoms:*
- Browser security warnings
- Mixed content errors
- WebRTC features not working
- Service worker registration failures

*Solutions:*
1. Ensure valid SSL certificate is installed
2. Configure proper HTTPS redirects
3. Update all HTTP links to HTTPS
4. Check certificate expiration dates
5. Verify certificate chain completeness

**Service Worker Issues:**

*Problem:* Service worker fails to register or update properly.

*Symptoms:*
- Offline functionality not working
- Push notifications not received
- Cache not updating
- Service worker registration errors

*Solutions:*
1. Check service worker file accessibility
2. Verify HTTPS requirement is met
3. Clear browser cache and service worker registration
4. Check for JavaScript errors in service worker
5. Verify service worker scope configuration

```javascript
// Debug service worker
class ServiceWorkerDebugger {
    static async debugRegistration() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('/sw.js');
                console.log('Service worker registered:', registration);
                
                registration.addEventListener('updatefound', () => {
                    console.log('Service worker update found');
                });
                
                return registration;
            } catch (error) {
                console.error('Service worker registration failed:', error);
            }
        } else {
            console.log('Service workers not supported');
        }
    }
    
    static monitorServiceWorker() {
        navigator.serviceWorker.addEventListener('message', (event) => {
            console.log('Message from service worker:', event.data);
        });
        
        navigator.serviceWorker.addEventListener('controllerchange', () => {
            console.log('Service worker controller changed');
        });
    }
}
```

## Contributing

Community Z welcomes contributions from developers, designers, and users who want to help improve the application. This section provides guidelines for contributing to the project.

### Development Guidelines

**Code Style and Standards:**
- Follow JavaScript ES6+ standards and best practices
- Use consistent indentation (2 spaces)
- Write meaningful variable and function names
- Add comments for complex logic and business rules
- Follow the existing architectural patterns

**Git Workflow:**
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes and commit them (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

**Testing Requirements:**
- Write unit tests for new functionality
- Ensure all existing tests pass
- Test across different browsers and devices
- Include integration tests for complex features

**Documentation:**
- Update README.md for significant changes
- Add inline code documentation
- Update API documentation for new endpoints
- Include examples for new features

### Bug Reports and Feature Requests

**Bug Reports:**
When reporting bugs, please include:
- Detailed description of the issue
- Steps to reproduce the problem
- Expected vs. actual behavior
- Browser and device information
- Screenshots or error messages if applicable

**Feature Requests:**
For feature requests, please provide:
- Clear description of the proposed feature
- Use case and benefits
- Potential implementation approach
- Mockups or wireframes if applicable

## License

Community Z is released under the MIT License. This license allows for free use, modification, and distribution of the software, subject to the following conditions:

```
MIT License

Copyright (c) 2024 Manus AI

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Third-Party Licenses

Community Z uses several third-party libraries and services, each with their own licenses:

- **Supabase:** Apache License 2.0
- **Modern browsers' WebRTC implementation:** Various (typically BSD/MIT)
- **CSS Reset:** Public Domain
- **Inter Font:** SIL Open Font License 1.1

### Attribution

When using Community Z in your projects, attribution is appreciated but not required. If you choose to provide attribution, please include:

"Powered by Community Z - Modern messaging application by Manus AI"

---

**Community Z** represents a comprehensive, modern approach to web-based communication applications. Built with performance, security, and user experience in mind, it provides a solid foundation for messaging and calling applications while demonstrating best practices in modern web development.

For support, questions, or contributions, please visit our project repository or contact the development team.

**Version:** 1.0.0  
**Last Updated:** December 2024  
**Author:** Manus AI

