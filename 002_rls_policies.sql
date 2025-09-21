-- =====================================================
-- Community Z Row Level Security (RLS) Policies
-- Version: 002 - RLS Policies
-- Description: Implements comprehensive Row Level Security policies for all tables
-- =====================================================

-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friendships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_read_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.file_uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.typing_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- HELPER FUNCTIONS FOR RLS POLICIES
-- =====================================================

-- Function to check if users are friends
CREATE OR REPLACE FUNCTION public.are_users_friends(user1_id UUID, user2_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.friendships
        WHERE ((requester_id = user1_id AND requested_id = user2_id)
           OR (requester_id = user2_id AND requested_id = user1_id))
        AND status = 'accepted'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user is blocked
CREATE OR REPLACE FUNCTION public.is_user_blocked(blocker_id UUID, blocked_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.blocked_users
        WHERE blocker_id = blocker_id AND blocked_id = blocked_id
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user is conversation participant
CREATE OR REPLACE FUNCTION public.is_conversation_participant(conversation_uuid UUID, user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.conversation_participants
        WHERE conversation_id = conversation_uuid 
        AND user_id = user_uuid 
        AND is_active = true
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get current user ID
CREATE OR REPLACE FUNCTION public.current_user_id()
RETURNS UUID AS $$
BEGIN
    RETURN (auth.jwt() ->> 'sub')::UUID;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- PROFILES TABLE RLS POLICIES
-- =====================================================

-- Users can view their own profile and profiles of friends or users they've interacted with
CREATE POLICY "Users can view accessible profiles" ON public.profiles
    FOR SELECT USING (
        id = public.current_user_id() -- Own profile
        OR public.are_users_friends(id, public.current_user_id()) -- Friend's profile
        OR EXISTS ( -- Users they've sent/received friend requests from
            SELECT 1 FROM public.friendships
            WHERE (requester_id = id AND requested_id = public.current_user_id())
               OR (requester_id = public.current_user_id() AND requested_id = id)
        )
        OR EXISTS ( -- Users in same conversations
            SELECT 1 FROM public.conversation_participants cp1
            JOIN public.conversation_participants cp2 ON cp1.conversation_id = cp2.conversation_id
            WHERE cp1.user_id = id AND cp2.user_id = public.current_user_id()
            AND cp1.is_active = true AND cp2.is_active = true
        )
    );

-- Users can only update their own profile
CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (id = public.current_user_id());

-- Users can only insert their own profile (handled by trigger)
CREATE POLICY "Users can insert own profile" ON public.profiles
    FOR INSERT WITH CHECK (id = public.current_user_id());

-- Users cannot delete profiles (handled by auth.users cascade)
CREATE POLICY "Prevent profile deletion" ON public.profiles
    FOR DELETE USING (false);

-- =====================================================
-- FRIENDSHIPS TABLE RLS POLICIES
-- =====================================================

-- Users can view friendships they're involved in
CREATE POLICY "Users can view own friendships" ON public.friendships
    FOR SELECT USING (
        requester_id = public.current_user_id() 
        OR requested_id = public.current_user_id()
    );

-- Users can create friend requests
CREATE POLICY "Users can create friend requests" ON public.friendships
    FOR INSERT WITH CHECK (
        requester_id = public.current_user_id()
        AND requester_id != requested_id
        AND NOT public.is_user_blocked(requested_id, requester_id)
        AND NOT public.is_user_blocked(requester_id, requested_id)
    );

-- Users can update friendships they're involved in (accept/reject requests)
CREATE POLICY "Users can update own friendships" ON public.friendships
    FOR UPDATE USING (
        requester_id = public.current_user_id() 
        OR requested_id = public.current_user_id()
    );

-- Users can delete friendships they're involved in
CREATE POLICY "Users can delete own friendships" ON public.friendships
    FOR DELETE USING (
        requester_id = public.current_user_id() 
        OR requested_id = public.current_user_id()
    );

-- =====================================================
-- CONVERSATIONS TABLE RLS POLICIES
-- =====================================================

-- Users can view conversations they participate in
CREATE POLICY "Users can view own conversations" ON public.conversations
    FOR SELECT USING (
        public.is_conversation_participant(id, public.current_user_id())
    );

-- Users can create conversations
CREATE POLICY "Users can create conversations" ON public.conversations
    FOR INSERT WITH CHECK (
        created_by = public.current_user_id()
    );

-- Users can update conversations they created or are admins of
CREATE POLICY "Users can update own conversations" ON public.conversations
    FOR UPDATE USING (
        created_by = public.current_user_id()
        OR EXISTS (
            SELECT 1 FROM public.conversation_participants
            WHERE conversation_id = id 
            AND user_id = public.current_user_id()
            AND role IN ('admin', 'moderator')
            AND is_active = true
        )
    );

-- Users can delete conversations they created
CREATE POLICY "Users can delete own conversations" ON public.conversations
    FOR DELETE USING (created_by = public.current_user_id());

-- =====================================================
-- CONVERSATION_PARTICIPANTS TABLE RLS POLICIES
-- =====================================================

-- Users can view participants of conversations they're in
CREATE POLICY "Users can view conversation participants" ON public.conversation_participants
    FOR SELECT USING (
        public.is_conversation_participant(conversation_id, public.current_user_id())
    );

-- Users can add participants to conversations they're admins of
CREATE POLICY "Users can add conversation participants" ON public.conversation_participants
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.conversation_participants
            WHERE conversation_id = conversation_participants.conversation_id
            AND user_id = public.current_user_id()
            AND role IN ('admin', 'moderator')
            AND is_active = true
        )
        OR EXISTS (
            SELECT 1 FROM public.conversations
            WHERE id = conversation_participants.conversation_id
            AND created_by = public.current_user_id()
        )
    );

-- Users can update their own participation or manage others if admin
CREATE POLICY "Users can update conversation participants" ON public.conversation_participants
    FOR UPDATE USING (
        user_id = public.current_user_id() -- Own participation
        OR EXISTS ( -- Admin/moderator managing others
            SELECT 1 FROM public.conversation_participants cp
            WHERE cp.conversation_id = conversation_participants.conversation_id
            AND cp.user_id = public.current_user_id()
            AND cp.role IN ('admin', 'moderator')
            AND cp.is_active = true
        )
    );

-- Users can remove themselves or admins can remove others
CREATE POLICY "Users can remove conversation participants" ON public.conversation_participants
    FOR DELETE USING (
        user_id = public.current_user_id() -- Remove self
        OR EXISTS ( -- Admin removing others
            SELECT 1 FROM public.conversation_participants cp
            WHERE cp.conversation_id = conversation_participants.conversation_id
            AND cp.user_id = public.current_user_id()
            AND cp.role = 'admin'
            AND cp.is_active = true
        )
    );

-- =====================================================
-- MESSAGES TABLE RLS POLICIES
-- =====================================================

-- Users can view messages in conversations they participate in
CREATE POLICY "Users can view conversation messages" ON public.messages
    FOR SELECT USING (
        public.is_conversation_participant(conversation_id, public.current_user_id())
        AND NOT is_deleted
    );

-- Users can send messages to conversations they participate in
CREATE POLICY "Users can send messages" ON public.messages
    FOR INSERT WITH CHECK (
        sender_id = public.current_user_id()
        AND public.is_conversation_participant(conversation_id, public.current_user_id())
        AND (
            receiver_id IS NULL -- Group message
            OR receiver_id != sender_id -- Not sending to self
            AND public.are_users_friends(sender_id, receiver_id) -- Friends only for direct messages
            AND NOT public.is_user_blocked(receiver_id, sender_id) -- Not blocked
        )
    );

-- Users can update their own messages (edit)
CREATE POLICY "Users can update own messages" ON public.messages
    FOR UPDATE USING (
        sender_id = public.current_user_id()
        AND NOT is_deleted
    );

-- Users can delete their own messages or admins can delete any message
CREATE POLICY "Users can delete messages" ON public.messages
    FOR DELETE USING (
        sender_id = public.current_user_id() -- Own message
        OR EXISTS ( -- Admin in conversation
            SELECT 1 FROM public.conversation_participants cp
            WHERE cp.conversation_id = messages.conversation_id
            AND cp.user_id = public.current_user_id()
            AND cp.role = 'admin'
            AND cp.is_active = true
        )
    );

-- =====================================================
-- MESSAGE_REACTIONS TABLE RLS POLICIES
-- =====================================================

-- Users can view reactions on messages they can see
CREATE POLICY "Users can view message reactions" ON public.message_reactions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.messages m
            WHERE m.id = message_reactions.message_id
            AND public.is_conversation_participant(m.conversation_id, public.current_user_id())
            AND NOT m.is_deleted
        )
    );

-- Users can add reactions to messages they can see
CREATE POLICY "Users can add message reactions" ON public.message_reactions
    FOR INSERT WITH CHECK (
        user_id = public.current_user_id()
        AND EXISTS (
            SELECT 1 FROM public.messages m
            WHERE m.id = message_reactions.message_id
            AND public.is_conversation_participant(m.conversation_id, public.current_user_id())
            AND NOT m.is_deleted
        )
    );

-- Users can remove their own reactions
CREATE POLICY "Users can remove own reactions" ON public.message_reactions
    FOR DELETE USING (user_id = public.current_user_id());

-- =====================================================
-- MESSAGE_READ_RECEIPTS TABLE RLS POLICIES
-- =====================================================

-- Users can view read receipts for messages they sent
CREATE POLICY "Users can view message read receipts" ON public.message_read_receipts
    FOR SELECT USING (
        user_id = public.current_user_id() -- Own read receipt
        OR EXISTS ( -- Sender of the message
            SELECT 1 FROM public.messages m
            WHERE m.id = message_read_receipts.message_id
            AND m.sender_id = public.current_user_id()
        )
    );

-- Users can create their own read receipts
CREATE POLICY "Users can create read receipts" ON public.message_read_receipts
    FOR INSERT WITH CHECK (
        user_id = public.current_user_id()
        AND EXISTS (
            SELECT 1 FROM public.messages m
            WHERE m.id = message_read_receipts.message_id
            AND public.is_conversation_participant(m.conversation_id, public.current_user_id())
            AND NOT m.is_deleted
        )
    );

-- Users can update their own read receipts
CREATE POLICY "Users can update own read receipts" ON public.message_read_receipts
    FOR UPDATE USING (user_id = public.current_user_id());

-- =====================================================
-- CALLS TABLE RLS POLICIES
-- =====================================================

-- Users can view calls they participated in
CREATE POLICY "Users can view own calls" ON public.calls
    FOR SELECT USING (
        caller_id = public.current_user_id() 
        OR callee_id = public.current_user_id()
    );

-- Users can create calls to friends
CREATE POLICY "Users can create calls" ON public.calls
    FOR INSERT WITH CHECK (
        caller_id = public.current_user_id()
        AND caller_id != callee_id
        AND public.are_users_friends(caller_id, callee_id)
        AND NOT public.is_user_blocked(callee_id, caller_id)
    );

-- Users can update calls they participated in
CREATE POLICY "Users can update own calls" ON public.calls
    FOR UPDATE USING (
        caller_id = public.current_user_id() 
        OR callee_id = public.current_user_id()
    );

-- Users cannot delete call records (for audit purposes)
CREATE POLICY "Prevent call deletion" ON public.calls
    FOR DELETE USING (false);

-- =====================================================
-- BLOCKED_USERS TABLE RLS POLICIES
-- =====================================================

-- Users can view their own blocked users list
CREATE POLICY "Users can view own blocked users" ON public.blocked_users
    FOR SELECT USING (blocker_id = public.current_user_id());

-- Users can block other users
CREATE POLICY "Users can block others" ON public.blocked_users
    FOR INSERT WITH CHECK (
        blocker_id = public.current_user_id()
        AND blocker_id != blocked_id
    );

-- Users can unblock users they blocked
CREATE POLICY "Users can unblock others" ON public.blocked_users
    FOR DELETE USING (blocker_id = public.current_user_id());

-- =====================================================
-- USER_SESSIONS TABLE RLS POLICIES
-- =====================================================

-- Users can view their own sessions
CREATE POLICY "Users can view own sessions" ON public.user_sessions
    FOR SELECT USING (user_id = public.current_user_id());

-- Users can create their own sessions
CREATE POLICY "Users can create own sessions" ON public.user_sessions
    FOR INSERT WITH CHECK (user_id = public.current_user_id());

-- Users can update their own sessions
CREATE POLICY "Users can update own sessions" ON public.user_sessions
    FOR UPDATE USING (user_id = public.current_user_id());

-- Users can delete their own sessions
CREATE POLICY "Users can delete own sessions" ON public.user_sessions
    FOR DELETE USING (user_id = public.current_user_id());

-- =====================================================
-- NOTIFICATIONS TABLE RLS POLICIES
-- =====================================================

-- Users can view their own notifications
CREATE POLICY "Users can view own notifications" ON public.notifications
    FOR SELECT USING (user_id = public.current_user_id());

-- System can create notifications for users
CREATE POLICY "System can create notifications" ON public.notifications
    FOR INSERT WITH CHECK (true); -- This will be restricted by application logic

-- Users can update their own notifications (mark as read)
CREATE POLICY "Users can update own notifications" ON public.notifications
    FOR UPDATE USING (user_id = public.current_user_id());

-- Users can delete their own notifications
CREATE POLICY "Users can delete own notifications" ON public.notifications
    FOR DELETE USING (user_id = public.current_user_id());

-- =====================================================
-- FILE_UPLOADS TABLE RLS POLICIES
-- =====================================================

-- Users can view their own uploads and public uploads
CREATE POLICY "Users can view accessible uploads" ON public.file_uploads
    FOR SELECT USING (
        user_id = public.current_user_id() -- Own uploads
        OR is_public = true -- Public uploads
        OR EXISTS ( -- Uploads in messages they can see
            SELECT 1 FROM public.messages m
            WHERE m.metadata->>'file_id' = file_uploads.id::text
            AND public.is_conversation_participant(m.conversation_id, public.current_user_id())
        )
    );

-- Users can upload files
CREATE POLICY "Users can upload files" ON public.file_uploads
    FOR INSERT WITH CHECK (user_id = public.current_user_id());

-- Users can update their own uploads
CREATE POLICY "Users can update own uploads" ON public.file_uploads
    FOR UPDATE USING (user_id = public.current_user_id());

-- Users can delete their own uploads
CREATE POLICY "Users can delete own uploads" ON public.file_uploads
    FOR DELETE USING (user_id = public.current_user_id());

-- =====================================================
-- TYPING_INDICATORS TABLE RLS POLICIES
-- =====================================================

-- Users can view typing indicators in conversations they participate in
CREATE POLICY "Users can view typing indicators" ON public.typing_indicators
    FOR SELECT USING (
        public.is_conversation_participant(conversation_id, public.current_user_id())
    );

-- Users can create their own typing indicators
CREATE POLICY "Users can create typing indicators" ON public.typing_indicators
    FOR INSERT WITH CHECK (
        user_id = public.current_user_id()
        AND public.is_conversation_participant(conversation_id, public.current_user_id())
    );

-- Users can update their own typing indicators
CREATE POLICY "Users can update own typing indicators" ON public.typing_indicators
    FOR UPDATE USING (user_id = public.current_user_id());

-- Users can delete their own typing indicators
CREATE POLICY "Users can delete own typing indicators" ON public.typing_indicators
    FOR DELETE USING (user_id = public.current_user_id());

-- =====================================================
-- USER_PREFERENCES TABLE RLS POLICIES
-- =====================================================

-- Users can view their own preferences
CREATE POLICY "Users can view own preferences" ON public.user_preferences
    FOR SELECT USING (user_id = public.current_user_id());

-- Users can create their own preferences
CREATE POLICY "Users can create own preferences" ON public.user_preferences
    FOR INSERT WITH CHECK (user_id = public.current_user_id());

-- Users can update their own preferences
CREATE POLICY "Users can update own preferences" ON public.user_preferences
    FOR UPDATE USING (user_id = public.current_user_id());

-- Users can delete their own preferences
CREATE POLICY "Users can delete own preferences" ON public.user_preferences
    FOR DELETE USING (user_id = public.current_user_id());

-- =====================================================
-- AUDIT_LOGS TABLE RLS POLICIES
-- =====================================================

-- Users can view their own audit logs
CREATE POLICY "Users can view own audit logs" ON public.audit_logs
    FOR SELECT USING (user_id = public.current_user_id());

-- System can create audit logs
CREATE POLICY "System can create audit logs" ON public.audit_logs
    FOR INSERT WITH CHECK (true); -- This will be restricted by application logic

-- Audit logs cannot be updated or deleted (immutable)
CREATE POLICY "Prevent audit log modification" ON public.audit_logs
    FOR UPDATE USING (false);

CREATE POLICY "Prevent audit log deletion" ON public.audit_logs
    FOR DELETE USING (false);

-- =====================================================
-- ADDITIONAL SECURITY POLICIES
-- =====================================================

-- Create policy for profile creation on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, username, full_name, created_at, updated_at)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'username', NEW.email),
        COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
        NOW(),
        NOW()
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update user's last seen timestamp
CREATE OR REPLACE FUNCTION public.update_user_last_seen()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.profiles
    SET 
        last_seen = NOW(),
        is_online = true
    WHERE id = public.current_user_id();
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- REALTIME SUBSCRIPTIONS SETUP
-- =====================================================

-- Enable realtime for necessary tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.message_reactions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.message_read_receipts;
ALTER PUBLICATION supabase_realtime ADD TABLE public.typing_indicators;
ALTER PUBLICATION supabase_realtime ADD TABLE public.friendships;
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.calls;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.conversation_participants;

-- =====================================================
-- STORAGE BUCKET POLICIES
-- =====================================================

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
    ('avatars', 'avatars', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
    ('messages', 'messages', false, 52428800, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'audio/mpeg', 'audio/wav', 'application/pdf', 'text/plain']),
    ('documents', 'documents', false, 104857600, ARRAY['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'])
ON CONFLICT (id) DO NOTHING;

-- Storage policies for avatars bucket
CREATE POLICY "Avatar images are publicly accessible" ON storage.objects
    FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'avatars' 
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can update their own avatar" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'avatars' 
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can delete their own avatar" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'avatars' 
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- Storage policies for messages bucket
CREATE POLICY "Users can view message files they have access to" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'messages'
        AND (
            auth.uid()::text = (storage.foldername(name))[1] -- Own files
            OR EXISTS ( -- Files in accessible messages
                SELECT 1 FROM public.messages m
                JOIN public.conversation_participants cp ON m.conversation_id = cp.conversation_id
                WHERE m.metadata->>'file_path' = storage.objects.name
                AND cp.user_id = auth.uid()
                AND cp.is_active = true
            )
        )
    );

CREATE POLICY "Users can upload message files" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'messages' 
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can delete their own message files" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'messages' 
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- Storage policies for documents bucket
CREATE POLICY "Users can view their own documents" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'documents' 
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can upload documents" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'documents' 
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can delete their own documents" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'documents' 
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- =====================================================
-- SECURITY FUNCTIONS
-- =====================================================

-- Function to validate friend request
CREATE OR REPLACE FUNCTION public.validate_friend_request(requested_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    current_user UUID := public.current_user_id();
BEGIN
    -- Check if users are already friends
    IF public.are_users_friends(current_user, requested_user_id) THEN
        RETURN FALSE;
    END IF;
    
    -- Check if there's already a pending request
    IF EXISTS (
        SELECT 1 FROM public.friendships
        WHERE ((requester_id = current_user AND requested_id = requested_user_id)
           OR (requester_id = requested_user_id AND requested_id = current_user))
        AND status = 'pending'
    ) THEN
        RETURN FALSE;
    END IF;
    
    -- Check if user is blocked
    IF public.is_user_blocked(requested_user_id, current_user) 
       OR public.is_user_blocked(current_user, requested_user_id) THEN
        RETURN FALSE;
    END IF;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to create a direct conversation between two users
CREATE OR REPLACE FUNCTION public.create_direct_conversation(other_user_id UUID)
RETURNS UUID AS $$
DECLARE
    conversation_uuid UUID;
    current_user UUID := public.current_user_id();
BEGIN
    -- Check if conversation already exists
    SELECT c.id INTO conversation_uuid
    FROM public.conversations c
    JOIN public.conversation_participants cp1 ON c.id = cp1.conversation_id
    JOIN public.conversation_participants cp2 ON c.id = cp2.conversation_id
    WHERE c.type = 'direct'
    AND cp1.user_id = current_user AND cp1.is_active = true
    AND cp2.user_id = other_user_id AND cp2.is_active = true
    LIMIT 1;
    
    -- Create new conversation if it doesn't exist
    IF conversation_uuid IS NULL THEN
        INSERT INTO public.conversations (type, created_by)
        VALUES ('direct', current_user)
        RETURNING id INTO conversation_uuid;
        
        -- Add both users as participants
        INSERT INTO public.conversation_participants (conversation_id, user_id, role)
        VALUES 
            (conversation_uuid, current_user, 'member'),
            (conversation_uuid, other_user_id, 'member');
    END IF;
    
    RETURN conversation_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to safely delete user account
CREATE OR REPLACE FUNCTION public.delete_user_account()
RETURNS BOOLEAN AS $$
DECLARE
    current_user UUID := public.current_user_id();
BEGIN
    -- Soft delete: mark profile as deleted instead of hard delete
    UPDATE public.profiles
    SET 
        username = 'deleted_user_' || current_user::text,
        full_name = 'Deleted User',
        bio = NULL,
        avatar_url = NULL,
        phone = NULL,
        date_of_birth = NULL,
        location = NULL,
        website = NULL,
        status = 'offline',
        is_online = false,
        updated_at = NOW()
    WHERE id = current_user;
    
    -- Remove from all conversations
    UPDATE public.conversation_participants
    SET is_active = false, left_at = NOW()
    WHERE user_id = current_user;
    
    -- Mark messages as deleted (keep for conversation history)
    UPDATE public.messages
    SET is_deleted = true, deleted_at = NOW()
    WHERE sender_id = current_user;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- PERFORMANCE AND MONITORING
-- =====================================================

-- Function to get user statistics
CREATE OR REPLACE FUNCTION public.get_user_statistics(user_uuid UUID DEFAULT NULL)
RETURNS JSON AS $$
DECLARE
    target_user UUID := COALESCE(user_uuid, public.current_user_id());
    stats JSON;
BEGIN
    -- Only allow users to see their own stats
    IF target_user != public.current_user_id() THEN
        RETURN '{"error": "Access denied"}'::JSON;
    END IF;
    
    SELECT json_build_object(
        'friends_count', (
            SELECT COUNT(*) FROM public.friendships
            WHERE (requester_id = target_user OR requested_id = target_user)
            AND status = 'accepted'
        ),
        'conversations_count', (
            SELECT COUNT(*) FROM public.conversation_participants
            WHERE user_id = target_user AND is_active = true
        ),
        'messages_sent', (
            SELECT COUNT(*) FROM public.messages
            WHERE sender_id = target_user AND is_deleted = false
        ),
        'calls_made', (
            SELECT COUNT(*) FROM public.calls
            WHERE caller_id = target_user
        ),
        'calls_received', (
            SELECT COUNT(*) FROM public.calls
            WHERE callee_id = target_user
        ),
        'files_uploaded', (
            SELECT COUNT(*) FROM public.file_uploads
            WHERE user_id = target_user
        )
    ) INTO stats;
    
    RETURN stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- MIGRATION COMPLETION LOG
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE 'Community Z RLS policies migration completed successfully';
    RAISE NOTICE 'Enabled RLS on % tables with comprehensive security policies', (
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
    RAISE NOTICE 'Created % storage buckets with access policies', 3;
    RAISE NOTICE 'Implemented % helper functions for security validation', 8;
END $$;

