import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { mapPostRow, POST_SELECT, SupabasePostRow } from '@/lib/supabase/posts';

// GET /api/seed — returns current seeded posts count in Supabase
export async function GET() {
    try {
        const supabase = await createClient();
        const { data, error } = await supabase
            .from('posts')
            .select(POST_SELECT)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Seed check error:', error);
            return NextResponse.json({ success: false, error: error.message }, { status: 500 });
        }

        const posts = ((data ?? []) as unknown as SupabasePostRow[]).map(mapPostRow);
        return NextResponse.json({
            success: true,
            message: `Found ${posts.length} posts in Supabase.`,
            data: posts,
        });
    } catch (error) {
        console.error('Seed error:', error);
        return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
    }
}
