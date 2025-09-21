-- =====================================================
-- Community Z Database Schema Migration
-- Version: 001 - Initial Schema
-- Description: Creates all necessary tables, indexes, and constraints for Community Z application
-- =====================================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =====================================================
-- PROFILES TABLE
-- Extends Supabase auth.users with additional profile information
-- =====================================================

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    full_name VARCHAR(100),
    bio TEXT,
    avatar_url TEXT,
    phone VARCHAR(20),
    date_of_birth DATE,
    location VARCHAR(100),
    website VARCHAR(255),
    status VARCHAR(20) DEFAULT 'offline' CHECK (status IN ('online', 'away', 'busy', 'offline')),
    is_online BOOLEAN DEFAULT FALSE,
    last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    privacy_settings JSONB DEFAULT '{}',
    notification_settings JSONB DEFAULT '{}',
    theme_preference VARCHAR(10) DEFAULT 'auto' CHECK (theme_preference IN ('light', 'dark', 'auto')),
    language VARCHAR(10) DEFAULT 'en',
    timezone VARCHAR(50) DEFAULT 'UTC',
    is_verified BOOLEAN DEFAULT FALSE,
    is_premium BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for profiles table
CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);
CREATE INDEX IF NOT EXISTS idx_profiles_full_name ON public.profiles(full_name);
CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles(status);
CREATE INDEX IF NOT EXISTS idx_profiles_is_online ON public.profiles(is_online);
CREATE INDEX IF NOT EXISTS idx_profiles_last_seen ON public.profiles(last_seen);
CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON public.profiles(created_at);

-- Add trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at 
    BEFORE UPDATE ON public.profiles 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- FRIENDSHIPS TABLE
-- Manages friend relationships between users
-- =====================================================

CREATE TABLE IF NOT EXISTS public.friendships (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    requester_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    requested_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'blocked')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure users can't friend themselves and prevent duplicate requests
    CONSTRAINT no_self_friendship CHECK (requester_id != requested_id),
    CONSTRAINT unique_friendship UNIQUE (requester_id, requested_id)
);

-- Add indexes for friendships table
CREATE INDEX IF NOT EXISTS idx_friendships_requester_id ON public.friendships(requester_id);
CREATE INDEX IF NOT EXISTS idx_friendships_requested_id ON public.friendships(requested_id);
CREATE INDEX IF NOT EXISTS idx_friendships_status ON public.friendships(status);
CREATE INDEX IF NOT EXISTS idx_friendships_created_at ON public.friendships(created_at);

-- Add trigger to update updated_at timestamp
CREATE TRIGGER update_friendships_updated_at 
    BEFORE UPDATE ON public.friendships 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- CONVERSATIONS TABLE
-- Manages chat conversations between users
-- =====================================================

CREATE TABLE IF NOT EXISTS public.conversations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    type VARCHAR(20) DEFAULT 'direct' CHECK (type IN ('direct', 'group')),
    name VARCHAR(100), -- For group conversations
    description TEXT, -- For group conversations
    avatar_url TEXT, -- For group conversations
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT TRUE,
    last_message_id UUID, -- Will be set after messages table is created
    last_message_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for conversations table
CREATE INDEX IF NOT EXISTS idx_conversations_type ON public.conversations(type);
CREATE INDEX IF NOT EXISTS idx_conversations_created_by ON public.conversations(created_by);
CREATE INDEX IF NOT EXISTS idx_conversations_is_active ON public.conversations(is_active);
CREATE INDEX IF NOT EXISTS idx_conversations_last_message_at ON public.conversations(last_message_at);
CREATE INDEX IF NOT EXISTS idx_conversations_created_at ON public.conversations(created_at);

-- Add trigger to update updated_at timestamp
CREATE TRIGGER update_conversations_updated_at 
    BEFORE UPDATE ON public.conversations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- CONVERSATION_PARTICIPANTS TABLE
-- Manages participants in conversations
-- =====================================================

CREATE TABLE IF NOT EXISTS public.conversation_participants (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    role VARCHAR(20) DEFAULT 'member' CHECK (role IN ('admin', 'moderator', 'member')),
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    left_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT TRUE,
    last_read_message_id UUID, -- Will be set after messages table is created
    last_read_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    notification_settings JSONB DEFAULT '{}',
    
    -- Ensure unique participation per conversation
    CONSTRAINT unique_conversation_participant UNIQUE (conversation_id, user_id)
);

-- Add indexes for conversation_participants table
CREATE INDEX IF NOT EXISTS idx_conversation_participants_conversation_id ON public.conversation_participants(conversation_id);
CREATE INDEX IF NOT EXISTS idx_conversation_participants_user_id ON public.conversation_participants(user_id);
CREATE INDEX IF NOT EXISTS idx_conversation_participants_is_active ON public.conversation_participants(is_active);
CREATE INDEX IF NOT EXISTS idx_conversation_participants_last_read_at ON public.conversation_participants(last_read_at);

-- =====================================================
-- MESSAGES TABLE
-- Stores all chat messages
-- =====================================================

CREATE TABLE IF NOT EXISTS public.messages (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE NOT NULL,
    sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    receiver_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE, -- For direct messages
    content TEXT NOT NULL,
    type VARCHAR(20) DEFAULT 'text' CHECK (type IN ('text', 'image', 'video', 'audio', 'file', 'location', 'contact', 'system')),
    metadata JSONB DEFAULT '{}', -- Store file URLs, dimensions, etc.
    reply_to_id UUID REFERENCES public.messages(id) ON DELETE SET NULL,
    is_edited BOOLEAN DEFAULT FALSE,
    edited_at TIMESTAMP WITH TIME ZONE,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for messages table
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON public.messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON public.messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_receiver_id ON public.messages(receiver_id);
CREATE INDEX IF NOT EXISTS idx_messages_type ON public.messages(type);
CREATE INDEX IF NOT EXISTS idx_messages_reply_to_id ON public.messages(reply_to_id);
CREATE INDEX IF NOT EXISTS idx_messages_is_deleted ON public.messages(is_deleted);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages(created_at);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_created ON public.messages(conversation_id, created_at);

-- Add trigger to update updated_at timestamp
CREATE TRIGGER update_messages_updated_at 
    BEFORE UPDATE ON public.messages 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- MESSAGE_REACTIONS TABLE
-- Stores message reactions (emojis)
-- =====================================================

CREATE TABLE IF NOT EXISTS public.message_reactions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    message_id UUID REFERENCES public.messages(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    emoji VARCHAR(10) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure unique reaction per user per message
    CONSTRAINT unique_message_reaction UNIQUE (message_id, user_id, emoji)
);

-- Add indexes for message_reactions table
CREATE INDEX IF NOT EXISTS idx_message_reactions_message_id ON public.message_reactions(message_id);
CREATE INDEX IF NOT EXISTS idx_message_reactions_user_id ON public.message_reactions(user_id);
CREATE INDEX IF NOT EXISTS idx_message_reactions_emoji ON public.message_reactions(emoji);

-- =====================================================
-- MESSAGE_READ_RECEIPTS TABLE
-- Tracks when users read messages
-- =====================================================

CREATE TABLE IF NOT EXISTS public.message_read_receipts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    message_id UUID REFERENCES public.messages(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    read_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure unique read receipt per user per message
    CONSTRAINT unique_message_read_receipt UNIQUE (message_id, user_id)
);

-- Add indexes for message_read_receipts table
CREATE INDEX IF NOT EXISTS idx_message_read_receipts_message_id ON public.message_read_receipts(message_id);
CREATE INDEX IF NOT EXISTS idx_message_read_receipts_user_id ON public.message_read_receipts(user_id);
CREATE INDEX IF NOT EXISTS idx_message_read_receipts_read_at ON public.message_read_receipts(read_at);

-- =====================================================
-- CALLS TABLE
-- Stores call history and information
-- =====================================================

CREATE TABLE IF NOT EXISTS public.calls (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    caller_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    callee_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    type VARCHAR(20) DEFAULT 'audio' CHECK (type IN ('audio', 'video')),
    status VARCHAR(20) DEFAULT 'initiated' CHECK (status IN ('initiated', 'ringing', 'answered', 'ended', 'rejected', 'missed', 'failed')),
    duration INTEGER DEFAULT 0, -- Duration in seconds
    quality_rating INTEGER CHECK (quality_rating >= 1 AND quality_rating <= 5),
    end_reason VARCHAR(50), -- 'user_ended', 'connection_failed', 'rejected', etc.
    metadata JSONB DEFAULT '{}', -- Store call statistics, quality metrics, etc.
    started_at TIMESTAMP WITH TIME ZONE,
    answered_at TIMESTAMP WITH TIME ZONE,
    ended_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure users can't call themselves
    CONSTRAINT no_self_call CHECK (caller_id != callee_id)
);

-- Add indexes for calls table
CREATE INDEX IF NOT EXISTS idx_calls_caller_id ON public.calls(caller_id);
CREATE INDEX IF NOT EXISTS idx_calls_callee_id ON public.calls(callee_id);
CREATE INDEX IF NOT EXISTS idx_calls_type ON public.calls(type);
CREATE INDEX IF NOT EXISTS idx_calls_status ON public.calls(status);
CREATE INDEX IF NOT EXISTS idx_calls_created_at ON public.calls(created_at);
CREATE INDEX IF NOT EXISTS idx_calls_user_calls ON public.calls(caller_id, callee_id, created_at);

-- =====================================================
-- BLOCKED_USERS TABLE
-- Manages blocked user relationships
-- =====================================================

CREATE TABLE IF NOT EXISTS public.blocked_users (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    blocker_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    blocked_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure users can't block themselves and prevent duplicate blocks
    CONSTRAINT no_self_block CHECK (blocker_id != blocked_id),
    CONSTRAINT unique_block UNIQUE (blocker_id, blocked_id)
);

-- Add indexes for blocked_users table
CREATE INDEX IF NOT EXISTS idx_blocked_users_blocker_id ON public.blocked_users(blocker_id);
CREATE INDEX IF NOT EXISTS idx_blocked_users_blocked_id ON public.blocked_users(blocked_id);
CREATE INDEX IF NOT EXISTS idx_blocked_users_created_at ON public.blocked_users(created_at);

-- =====================================================
-- USER_SESSIONS TABLE
-- Tracks user sessions and device information
-- =====================================================

CREATE TABLE IF NOT EXISTS public.user_sessions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    device_info JSONB DEFAULT '{}', -- Store device type, browser, OS, etc.
    ip_address INET,
    user_agent TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for user_sessions table
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON public.user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_session_token ON public.user_sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_user_sessions_is_active ON public.user_sessions(is_active);
CREATE INDEX IF NOT EXISTS idx_user_sessions_last_activity ON public.user_sessions(last_activity);
CREATE INDEX IF NOT EXISTS idx_user_sessions_expires_at ON public.user_sessions(expires_at);

-- =====================================================
-- NOTIFICATIONS TABLE
-- Stores push notifications and in-app notifications
-- =====================================================

CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    type VARCHAR(50) NOT NULL, -- 'message', 'friend_request', 'call', 'system', etc.
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    data JSONB DEFAULT '{}', -- Additional notification data
    is_read BOOLEAN DEFAULT FALSE,
    is_sent BOOLEAN DEFAULT FALSE, -- For push notifications
    sent_at TIMESTAMP WITH TIME ZONE,
    read_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for notifications table
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON public.notifications(type);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON public.notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_is_sent ON public.notifications(is_sent);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON public.notifications(created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON public.notifications(user_id, is_read, created_at);

-- =====================================================
-- FILE_UPLOADS TABLE
-- Tracks file uploads and metadata
-- =====================================================

CREATE TABLE IF NOT EXISTS public.file_uploads (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    filename VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    file_path TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_hash VARCHAR(64), -- SHA-256 hash for deduplication
    category VARCHAR(50) DEFAULT 'general', -- 'avatar', 'message', 'document', etc.
    is_public BOOLEAN DEFAULT FALSE,
    metadata JSONB DEFAULT '{}', -- Store dimensions, duration, etc.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for file_uploads table
CREATE INDEX IF NOT EXISTS idx_file_uploads_user_id ON public.file_uploads(user_id);
CREATE INDEX IF NOT EXISTS idx_file_uploads_filename ON public.file_uploads(filename);
CREATE INDEX IF NOT EXISTS idx_file_uploads_mime_type ON public.file_uploads(mime_type);
CREATE INDEX IF NOT EXISTS idx_file_uploads_category ON public.file_uploads(category);
CREATE INDEX IF NOT EXISTS idx_file_uploads_file_hash ON public.file_uploads(file_hash);
CREATE INDEX IF NOT EXISTS idx_file_uploads_created_at ON public.file_uploads(created_at);

-- =====================================================
-- TYPING_INDICATORS TABLE
-- Manages real-time typing indicators
-- =====================================================

CREATE TABLE IF NOT EXISTS public.typing_indicators (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    is_typing BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure unique typing indicator per user per conversation
    CONSTRAINT unique_typing_indicator UNIQUE (conversation_id, user_id)
);

-- Add indexes for typing_indicators table
CREATE INDEX IF NOT EXISTS idx_typing_indicators_conversation_id ON public.typing_indicators(conversation_id);
CREATE INDEX IF NOT EXISTS idx_typing_indicators_user_id ON public.typing_indicators(user_id);
CREATE INDEX IF NOT EXISTS idx_typing_indicators_is_typing ON public.typing_indicators(is_typing);
CREATE INDEX IF NOT EXISTS idx_typing_indicators_updated_at ON public.typing_indicators(updated_at);

-- Add trigger to update updated_at timestamp
CREATE TRIGGER update_typing_indicators_updated_at 
    BEFORE UPDATE ON public.typing_indicators 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- USER_PREFERENCES TABLE
-- Stores user preferences and settings
-- =====================================================

CREATE TABLE IF NOT EXISTS public.user_preferences (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    preference_key VARCHAR(100) NOT NULL,
    preference_value JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure unique preference per user
    CONSTRAINT unique_user_preference UNIQUE (user_id, preference_key)
);

-- Add indexes for user_preferences table
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON public.user_preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_user_preferences_key ON public.user_preferences(preference_key);

-- Add trigger to update updated_at timestamp
CREATE TRIGGER update_user_preferences_updated_at 
    BEFORE UPDATE ON public.user_preferences 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- AUDIT_LOGS TABLE
-- Tracks important user actions for security and debugging
-- =====================================================

CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50), -- 'message', 'friendship', 'call', etc.
    resource_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for audit_logs table
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON public.audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource_type ON public.audit_logs(resource_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource_id ON public.audit_logs(resource_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at);

-- =====================================================
-- ADD FOREIGN KEY CONSTRAINTS THAT REFERENCE MESSAGES
-- =====================================================

-- Add foreign key constraint for conversations.last_message_id
ALTER TABLE public.conversations 
ADD CONSTRAINT fk_conversations_last_message 
FOREIGN KEY (last_message_id) REFERENCES public.messages(id) ON DELETE SET NULL;

-- Add foreign key constraint for conversation_participants.last_read_message_id
ALTER TABLE public.conversation_participants 
ADD CONSTRAINT fk_participants_last_read_message 
FOREIGN KEY (last_read_message_id) REFERENCES public.messages(id) ON DELETE SET NULL;

-- =====================================================
-- CREATE VIEWS FOR COMMON QUERIES
-- =====================================================

-- View for active friendships
CREATE OR REPLACE VIEW public.active_friendships AS
SELECT 
    f.id,
    f.requester_id,
    f.requested_id,
    f.created_at,
    f.updated_at,
    requester.username AS requester_username,
    requester.full_name AS requester_full_name,
    requester.avatar_url AS requester_avatar_url,
    requested.username AS requested_username,
    requested.full_name AS requested_full_name,
    requested.avatar_url AS requested_avatar_url
FROM public.friendships f
JOIN public.profiles requester ON f.requester_id = requester.id
JOIN public.profiles requested ON f.requested_id = requested.id
WHERE f.status = 'accepted';

-- View for pending friend requests
CREATE OR REPLACE VIEW public.pending_friend_requests AS
SELECT 
    f.id,
    f.requester_id,
    f.requested_id,
    f.created_at,
    requester.username AS requester_username,
    requester.full_name AS requester_full_name,
    requester.avatar_url AS requester_avatar_url,
    requested.username AS requested_username,
    requested.full_name AS requested_full_name,
    requested.avatar_url AS requested_avatar_url
FROM public.friendships f
JOIN public.profiles requester ON f.requester_id = requester.id
JOIN public.profiles requested ON f.requested_id = requested.id
WHERE f.status = 'pending';

-- View for conversation details with participant info
CREATE OR REPLACE VIEW public.conversation_details AS
SELECT 
    c.id,
    c.type,
    c.name,
    c.description,
    c.avatar_url,
    c.created_by,
    c.is_active,
    c.last_message_at,
    c.created_at,
    c.updated_at,
    creator.username AS creator_username,
    creator.full_name AS creator_full_name,
    (
        SELECT COUNT(*)
        FROM public.conversation_participants cp
        WHERE cp.conversation_id = c.id AND cp.is_active = true
    ) AS participant_count,
    (
        SELECT COUNT(*)
        FROM public.messages m
        WHERE m.conversation_id = c.id AND m.is_deleted = false
    ) AS message_count
FROM public.conversations c
LEFT JOIN public.profiles creator ON c.created_by = creator.id;

-- View for message details with sender info
CREATE OR REPLACE VIEW public.message_details AS
SELECT 
    m.id,
    m.conversation_id,
    m.sender_id,
    m.receiver_id,
    m.content,
    m.type,
    m.metadata,
    m.reply_to_id,
    m.is_edited,
    m.edited_at,
    m.is_deleted,
    m.deleted_at,
    m.created_at,
    m.updated_at,
    sender.username AS sender_username,
    sender.full_name AS sender_full_name,
    sender.avatar_url AS sender_avatar_url,
    receiver.username AS receiver_username,
    receiver.full_name AS receiver_full_name,
    receiver.avatar_url AS receiver_avatar_url,
    reply_to.content AS reply_to_content,
    reply_to_sender.username AS reply_to_sender_username
FROM public.messages m
JOIN public.profiles sender ON m.sender_id = sender.id
LEFT JOIN public.profiles receiver ON m.receiver_id = receiver.id
LEFT JOIN public.messages reply_to ON m.reply_to_id = reply_to.id
LEFT JOIN public.profiles reply_to_sender ON reply_to.sender_id = reply_to_sender.id;

-- =====================================================
-- CREATE FUNCTIONS FOR COMMON OPERATIONS
-- =====================================================

-- Function to get user's friends
CREATE OR REPLACE FUNCTION get_user_friends(user_uuid UUID)
RETURNS TABLE (
    friend_id UUID,
    username VARCHAR(50),
    full_name VARCHAR(100),
    avatar_url TEXT,
    status VARCHAR(20),
    is_online BOOLEAN,
    last_seen TIMESTAMP WITH TIME ZONE,
    friendship_created_at TIMESTAMP WITH TIME ZONE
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
        p.last_seen,
        f.created_at AS friendship_created_at
    FROM public.friendships f
    JOIN public.profiles p ON (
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

-- Function to get conversation messages with pagination
CREATE OR REPLACE FUNCTION get_conversation_messages(
    conversation_uuid UUID,
    user_uuid UUID,
    message_limit INTEGER DEFAULT 50,
    before_timestamp TIMESTAMP WITH TIME ZONE DEFAULT NULL
)
RETURNS TABLE (
    id UUID,
    sender_id UUID,
    sender_username VARCHAR(50),
    sender_full_name VARCHAR(100),
    sender_avatar_url TEXT,
    content TEXT,
    type VARCHAR(20),
    metadata JSONB,
    reply_to_id UUID,
    reply_to_content TEXT,
    reply_to_sender_username VARCHAR(50),
    is_edited BOOLEAN,
    edited_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE,
    is_read BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        m.id,
        m.sender_id,
        sender.username AS sender_username,
        sender.full_name AS sender_full_name,
        sender.avatar_url AS sender_avatar_url,
        m.content,
        m.type,
        m.metadata,
        m.reply_to_id,
        reply_to.content AS reply_to_content,
        reply_to_sender.username AS reply_to_sender_username,
        m.is_edited,
        m.edited_at,
        m.created_at,
        CASE 
            WHEN mrr.id IS NOT NULL THEN true
            ELSE false
        END AS is_read
    FROM public.messages m
    JOIN public.profiles sender ON m.sender_id = sender.id
    LEFT JOIN public.messages reply_to ON m.reply_to_id = reply_to.id
    LEFT JOIN public.profiles reply_to_sender ON reply_to.sender_id = reply_to_sender.id
    LEFT JOIN public.message_read_receipts mrr ON m.id = mrr.message_id AND mrr.user_id = user_uuid
    WHERE m.conversation_id = conversation_uuid
    AND m.is_deleted = false
    AND (before_timestamp IS NULL OR m.created_at < before_timestamp)
    ORDER BY m.created_at DESC
    LIMIT message_limit;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to mark messages as read
CREATE OR REPLACE FUNCTION mark_messages_as_read(
    conversation_uuid UUID,
    user_uuid UUID,
    up_to_message_id UUID DEFAULT NULL
)
RETURNS INTEGER AS $$
DECLARE
    affected_rows INTEGER;
BEGIN
    -- Insert read receipts for unread messages
    INSERT INTO public.message_read_receipts (message_id, user_id, read_at)
    SELECT m.id, user_uuid, NOW()
    FROM public.messages m
    LEFT JOIN public.message_read_receipts mrr ON m.id = mrr.message_id AND mrr.user_id = user_uuid
    WHERE m.conversation_id = conversation_uuid
    AND m.sender_id != user_uuid
    AND m.is_deleted = false
    AND mrr.id IS NULL
    AND (up_to_message_id IS NULL OR m.created_at <= (
        SELECT created_at FROM public.messages WHERE id = up_to_message_id
    ))
    ON CONFLICT (message_id, user_id) DO NOTHING;
    
    GET DIAGNOSTICS affected_rows = ROW_COUNT;
    
    -- Update last read message in conversation participants
    UPDATE public.conversation_participants
    SET 
        last_read_message_id = COALESCE(up_to_message_id, (
            SELECT id FROM public.messages 
            WHERE conversation_id = conversation_uuid 
            AND is_deleted = false 
            ORDER BY created_at DESC 
            LIMIT 1
        )),
        last_read_at = NOW()
    WHERE conversation_id = conversation_uuid AND user_id = user_uuid;
    
    RETURN affected_rows;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get unread message count for user
CREATE OR REPLACE FUNCTION get_unread_message_count(user_uuid UUID)
RETURNS TABLE (
    conversation_id UUID,
    unread_count BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        m.conversation_id,
        COUNT(*) AS unread_count
    FROM public.messages m
    LEFT JOIN public.message_read_receipts mrr ON m.id = mrr.message_id AND mrr.user_id = user_uuid
    JOIN public.conversation_participants cp ON m.conversation_id = cp.conversation_id
    WHERE cp.user_id = user_uuid
    AND cp.is_active = true
    AND m.sender_id != user_uuid
    AND m.is_deleted = false
    AND mrr.id IS NULL
    GROUP BY m.conversation_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- INITIAL DATA SETUP
-- =====================================================

-- Insert default user preferences
INSERT INTO public.user_preferences (user_id, preference_key, preference_value)
SELECT 
    id,
    'default_settings',
    '{
        "notifications": {
            "messages": true,
            "friend_requests": true,
            "calls": true,
            "sound": true,
            "vibration": true
        },
        "privacy": {
            "show_online_status": true,
            "show_last_seen": true,
            "allow_friend_requests": true
        },
        "appearance": {
            "theme": "auto",
            "language": "en",
            "font_size": "medium"
        }
    }'::jsonb
FROM public.profiles
WHERE NOT EXISTS (
    SELECT 1 FROM public.user_preferences up 
    WHERE up.user_id = profiles.id AND up.preference_key = 'default_settings'
);

-- =====================================================
-- PERFORMANCE OPTIMIZATIONS
-- =====================================================

-- Create partial indexes for better performance
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_messages_unread 
ON public.messages (conversation_id, created_at) 
WHERE is_deleted = false;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_profiles_online 
ON public.profiles (last_seen DESC) 
WHERE is_online = true;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_notifications_unread 
ON public.notifications (user_id, created_at DESC) 
WHERE is_read = false;

-- Create composite indexes for common query patterns
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_friendships_user_status 
ON public.friendships (requester_id, requested_id, status);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_conversation_participants_active 
ON public.conversation_participants (user_id, is_active, last_read_at);

-- =====================================================
-- CLEANUP AND MAINTENANCE FUNCTIONS
-- =====================================================

-- Function to clean up expired sessions
CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM public.user_sessions 
    WHERE expires_at < NOW() OR (is_active = false AND last_activity < NOW() - INTERVAL '30 days');
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to clean up old typing indicators
CREATE OR REPLACE FUNCTION cleanup_old_typing_indicators()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM public.typing_indicators 
    WHERE updated_at < NOW() - INTERVAL '5 minutes';
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to clean up old notifications
CREATE OR REPLACE FUNCTION cleanup_old_notifications()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM public.notifications 
    WHERE (expires_at IS NOT NULL AND expires_at < NOW())
    OR (is_read = true AND created_at < NOW() - INTERVAL '90 days')
    OR (is_read = false AND created_at < NOW() - INTERVAL '365 days');
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- MIGRATION COMPLETION
-- =====================================================

-- Log migration completion
DO $$
BEGIN
    RAISE NOTICE 'Community Z initial schema migration completed successfully';
    RAISE NOTICE 'Created % tables with indexes and constraints', (
        SELECT COUNT(*) 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name IN (
            'profiles', 'friendships', 'conversations', 'conversation_participants',
            'messages', 'message_reactions', 'message_read_receipts', 'calls',
            'blocked_users', 'user_sessions', 'notifications', 'file_uploads',
            'typing_indicators', 'user_preferences', 'audit_logs'
        )
    );
END $$;

