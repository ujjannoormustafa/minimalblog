import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { mapPostRow, POST_SELECT, SupabasePostRow } from '@/lib/supabase/posts';

// GET /api/posts — fetch all posts (optional ?category=X filter)
export async function GET(request: Request) {
    try {
        const supabase = await createClient();
        const { searchParams } = new URL(request.url);
        const category = searchParams.get('category');

        let query = supabase
            .from('posts')
            .select(POST_SELECT)
            .order('created_at', { ascending: false });

        if (category && category !== 'All') {
            query = query.eq('category', category);
        }

        const { data, error } = await query;

        if (error) {
            console.error('GET /api/posts error:', error);
            return NextResponse.json({ success: false, error: 'Failed to fetch posts' }, { status: 500 });
        }

        const posts = ((data ?? []) as unknown as SupabasePostRow[]).map(mapPostRow);
        return NextResponse.json({ success: true, data: posts });
    } catch (error) {
        console.error('GET /api/posts error:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch posts' }, { status: 500 });
    }
}

// POST /api/posts — create a new post
export async function POST(request: Request) {
    try {
        const supabase = await createClient();
        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();

        const { data, error } = await supabase
            .from('posts')
            .insert({
                title: body.title,
                description: body.description,
                content: body.content,
                image: body.image,
                category: body.category,
                date: body.date,
                read_time: body.readTime || '5 min read',
                author: body.author,
                author_avatar: body.authorAvatar || '',
                featured: Boolean(body.featured),
                user_id: user.id,
            })
            .select(POST_SELECT)
            .single();

        if (error || !data) {
            console.error('POST /api/posts error:', error);
            return NextResponse.json(
                { success: false, error: error?.message || 'Failed to create post' },
                { status: 500 }
            );
        }

        return NextResponse.json(
            { success: true, data: mapPostRow(data as unknown as SupabasePostRow) },
            { status: 201 }
        );
    } catch (error: unknown) {
        console.error('POST /api/posts error:', error);
        const message = error instanceof Error ? error.message : 'Failed to create post';
        return NextResponse.json({ success: false, error: message }, { status: 500 });
    }
}
