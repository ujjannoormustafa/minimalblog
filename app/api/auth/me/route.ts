import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
    try {
        const supabase = await createClient();
        const {
            data: { user },
            error,
        } = await supabase.auth.getUser();

        if (error || !user) {
            return NextResponse.json({ success: false, user: null });
        }

        const { data: profile } = await supabase
            .from('profiles')
            .select('id, name, email, avatar, bio')
            .eq('id', user.id)
            .maybeSingle();

        return NextResponse.json({
            success: true,
            user: {
                id: user.id,
                name: profile?.name ?? user.user_metadata?.name ?? user.email?.split('@')[0] ?? 'User',
                email: profile?.email ?? user.email ?? '',
                avatar: profile?.avatar ?? '',
                bio: profile?.bio ?? '',
            },
        });
    } catch {
        return NextResponse.json({ success: false, user: null });
    }
}

export async function PATCH(request: Request) {
    try {
        const supabase = await createClient();
        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }

        const { name, avatar, bio } = await request.json();
        const updates: Record<string, string> = {};
        if (name !== undefined) updates.name = String(name);
        if (avatar !== undefined) updates.avatar = String(avatar);
        if (bio !== undefined) updates.bio = String(bio);

        const { data: updated, error } = await supabase
            .from('profiles')
            .update(updates)
            .eq('id', user.id)
            .select('id, name, email, avatar, bio')
            .single();

        if (error || !updated) {
            console.error('Update profile error:', error);
            return NextResponse.json({ success: false, error: 'Failed to update profile' }, { status: 500 });
        }

        return NextResponse.json({
            success: true,
            user: {
                id: updated.id,
                name: updated.name,
                email: updated.email,
                avatar: updated.avatar,
                bio: updated.bio,
            },
        });
    } catch (error) {
        console.error('Update profile error:', error);
        return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
