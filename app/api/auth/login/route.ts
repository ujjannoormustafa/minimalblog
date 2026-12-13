import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
    try {
        const { email, password } = await request.json();

        if (!email?.trim() || !password?.trim()) {
            return NextResponse.json({ success: false, error: 'Email/username and password are required.' }, { status: 400 });
        }

        const supabase = await createClient();
        const identifier = email.trim().toLowerCase();
        let resolvedEmail = identifier;

        if (!identifier.includes('@')) {
            const { data: matchedProfile } = await supabase
                .from('profiles')
                .select('email')
                .ilike('name', identifier)
                .maybeSingle();

            if (!matchedProfile?.email) {
                return NextResponse.json({ success: false, error: 'Invalid username or password.' }, { status: 401 });
            }
            resolvedEmail = matchedProfile.email;
        }

        const { data, error } = await supabase.auth.signInWithPassword({
            email: resolvedEmail,
            password,
        });

        if (error || !data.user) {
            return NextResponse.json(
                { success: false, error: error?.message || 'Invalid email or password.' },
                { status: 401 }
            );
        }

        const { data: profile } = await supabase
            .from('profiles')
            .select('id, name, email, avatar, bio')
            .eq('id', data.user.id)
            .maybeSingle();

        return NextResponse.json({
            success: true,
            user: {
                id: data.user.id,
                name: profile?.name ?? data.user.user_metadata?.name ?? data.user.email?.split('@')[0] ?? 'User',
                email: profile?.email ?? data.user.email ?? '',
                avatar: profile?.avatar ?? '',
                bio: profile?.bio ?? '',
            },
        });
    } catch (err) {
        console.error('POST /api/auth/login error:', err);
        return NextResponse.json({ success: false, error: 'Login failed. Please try again.' }, { status: 500 });
    }
}
