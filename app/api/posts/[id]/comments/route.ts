import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const supabase = await createClient();
        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }

        const { text } = await request.json();
        if (!text || text.trim().length === 0) {
            return NextResponse.json({ success: false, error: 'Comment text is required' }, { status: 400 });
        }

        const { id: postId } = await params;

        const { data: profile } = await supabase
            .from('profiles')
            .select('name, avatar')
            .eq('id', user.id)
            .maybeSingle();

        const { error } = await supabase.from('post_comments').insert({
            post_id: postId,
            user_id: user.id,
            user_name: profile?.name || user.user_metadata?.name || 'User',
            user_avatar: profile?.avatar || '',
            text: text.trim(),
        });

        if (error) {
            console.error('POST /api/posts/[id]/comments error:', error);
            return NextResponse.json({ success: false, error: 'Failed to add comment' }, { status: 500 });
        }

        const { data: allComments } = await supabase
            .from('post_comments')
            .select('id, user_id, user_name, user_avatar, text, created_at')
            .eq('post_id', postId)
            .order('created_at', { ascending: true });

        const comments = (allComments ?? []).map((c) => ({
            id: c.id,
            userId: c.user_id,
            userName: c.user_name,
            userAvatar: c.user_avatar,
            text: c.text,
            createdAt: c.created_at,
        }));

        return NextResponse.json({
            success: true,
            comments,
        });
    } catch (error) {
        console.error('POST /api/posts/[id]/comments error:', error);
        return NextResponse.json({ success: false, error: 'Failed to add comment' }, { status: 500 });
    }
}
