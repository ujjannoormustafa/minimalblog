import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST() {
    try {
        const supabase = await createClient();
        await supabase.auth.signOut();
    } catch (err) {
        console.error('POST /api/auth/logout error:', err);
    }

    const res = NextResponse.json({ success: true });
    res.cookies.set('mb_token', '', { maxAge: 0, path: '/' });
    return res;
}
