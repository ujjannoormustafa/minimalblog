import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { mapPostRow, POST_SELECT, SupabasePostRow } from '@/lib/supabase/posts';

// GET /api/posts/[id]
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const supabase = await createClient();
        const { id } = await params;

        const { data, error } = await supabase
            .from('posts')
            .select(POST_SELECT)
            .eq('id', id)
            .maybeSingle();

        if (error) {
            console.error('GET /api/posts/[id] error:', error);
            return NextResponse.json({ success: false, error: 'Post not found' }, { status: 404 });
        }

        if (!data) {
            return NextResponse.json({ success: false, error: 'Post not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, data: mapPostRow(data as unknown as SupabasePostRow) });
    } catch (error) {
        console.error('GET /api/posts/[id] error:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch post' }, { status: 500 });
    }
}

// DELETE /api/posts/[id]
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const supabase = await createClient();
        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        const { data: post } = await supabase
            .from('posts')
            .select('id, user_id')
            .eq('id', id)
            .maybeSingle();

        if (!post) {
            return NextResponse.json({ success: false, error: 'Post not found' }, { status: 404 });
        }

        if (post.user_id !== user.id) {
            return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }

        const { error } = await supabase.from('posts').delete().eq('id', id);

        if (error) {
            console.error('DELETE /api/posts/[id] error:', error);
            return NextResponse.json({ success: false, error: 'Failed to delete post' }, { status: 500 });
        }

        return NextResponse.json({ success: true, message: 'Post deleted' });
    } catch (error) {
        console.error('DELETE /api/posts/[id] error:', error);
        return NextResponse.json({ success: false, error: 'Failed to delete post' }, { status: 500 });
    }
}

// PATCH /api/posts/[id]
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const supabase = await createClient();
        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();

        const { data: post } = await supabase
            .from('posts')
            .select('id, user_id')
            .eq('id', id)
            .maybeSingle();

        if (!post) {
            return NextResponse.json({ success: false, error: 'Post not found' }, { status: 404 });
        }

        if (post.user_id !== user.id) {
            return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }

        const updates: Record<string, unknown> = {};
        if (body.title !== undefined) updates.title = body.title;
        if (body.description !== undefined) updates.description = body.description;
        if (body.content !== undefined) updates.content = body.content;
        if (body.image !== undefined) updates.image = body.image;
        if (body.category !== undefined) updates.category = body.category;
        if (body.date !== undefined) updates.date = body.date;
        if (body.readTime !== undefined) updates.read_time = body.readTime;
        if (body.author !== undefined) updates.author = body.author;
        if (body.authorAvatar !== undefined) updates.author_avatar = body.authorAvatar;
        if (body.featured !== undefined) updates.featured = Boolean(body.featured);

        const { data: updated, error } = await supabase
            .from('posts')
            .update(updates)
            .eq('id', id)
            .select(POST_SELECT)
            .single();

        if (error || !updated) {
            console.error('PATCH /api/posts/[id] error:', error);
            return NextResponse.json({ success: false, error: 'Failed to update post' }, { status: 500 });
        }

        return NextResponse.json({ success: true, data: mapPostRow(updated as unknown as SupabasePostRow) });
    } catch (error) {
        console.error('PATCH /api/posts/[id] error:', error);
        return NextResponse.json({ success: false, error: 'Failed to update post' }, { status: 500 });
    }
}
