import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { mapPostRow, POST_SELECT, SupabasePostRow } from '@/lib/supabase/posts';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const supabase = await createClient();
        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }

        const { data, error } = await supabase
            .from('posts')
            .select(POST_SELECT)
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('GET /api/posts/mine error:', error);
            return NextResponse.json({ success: false, error: error.message || 'Failed to fetch posts' }, { status: 500 });
        }

        const posts = ((data ?? []) as unknown as SupabasePostRow[]).map(mapPostRow);
        return NextResponse.json({ success: true, data: posts });
    } catch (error: unknown) {
        console.error('GET /api/posts/mine error:', error);
        const message = error instanceof Error ? error.message : 'Failed to fetch posts';
        return NextResponse.json({ success: false, error: message }, { status: 500 });
    }
}
