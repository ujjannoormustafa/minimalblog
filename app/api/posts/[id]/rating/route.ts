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

        const { rating } = await request.json();
        if (typeof rating !== 'number' || rating < 1 || rating > 5) {
            return NextResponse.json({ success: false, error: 'Invalid rating. Must be between 1 and 5.' }, { status: 400 });
        }

        const { id: postId } = await params;

        const { error } = await supabase
            .from('post_ratings')
            .upsert(
                { post_id: postId, user_id: user.id, rating },
                { onConflict: 'post_id,user_id' }
            );

        if (error) {
            console.error('POST /api/posts/[id]/rating error:', error);
            return NextResponse.json({ success: false, error: 'Failed to submit rating' }, { status: 500 });
        }

        const { data: allRatings } = await supabase
            .from('post_ratings')
            .select('user_id, rating')
            .eq('post_id', postId);

        const ratings = (allRatings ?? []).map((r) => ({
            userId: r.user_id,
            rating: r.rating,
        }));

        const totalRating = ratings.reduce((acc, r) => acc + r.rating, 0);
        const averageRating = ratings.length > 0 ? Number((totalRating / ratings.length).toFixed(1)) : 0;

        return NextResponse.json({
            success: true,
            ratings,
            ratingCount: ratings.length,
            averageRating,
        });
    } catch (error) {
        console.error('POST /api/posts/[id]/rating error:', error);
        return NextResponse.json({ success: false, error: 'Failed to submit rating' }, { status: 500 });
    }
}
