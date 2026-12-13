import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(
    _req: Request,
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

        const { id: postId } = await params;

        const { data: existingLike } = await supabase
            .from('post_likes')
            .select('user_id')
            .eq('post_id', postId)
            .eq('user_id', user.id)
            .maybeSingle();

        if (existingLike) {
            const { error } = await supabase
                .from('post_likes')
                .delete()
                .eq('post_id', postId)
                .eq('user_id', user.id);

            if (error) {
                console.error('Unlike error:', error);
                return NextResponse.json({ success: false, error: 'Failed to toggle like' }, { status: 500 });
            }
        } else {
            const { error } = await supabase
                .from('post_likes')
                .insert({ post_id: postId, user_id: user.id });

            if (error) {
                console.error('Like error:', error);
                return NextResponse.json({ success: false, error: 'Failed to toggle like' }, { status: 500 });
            }
        }

        const { data: allLikes } = await supabase
            .from('post_likes')
            .select('user_id')
            .eq('post_id', postId);

        const likes = (allLikes ?? []).map((l) => l.user_id);

        return NextResponse.json({
            success: true,
            likes,
            likeCount: likes.length,
            isLiked: likes.includes(user.id),
        });
    } catch (error) {
        console.error('POST /api/posts/[id]/like error:', error);
        return NextResponse.json({ success: false, error: 'Failed to toggle like' }, { status: 500 });
    }
}
