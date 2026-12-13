import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
    try {
        const supabase = await createClient();
        const { data: users, error } = await supabase
            .from('profiles')
            .select('id, name, email, avatar, bio')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching users:', error);
            return NextResponse.json({ success: false, users: [] }, { status: 500 });
        }

        return NextResponse.json({
            success: true,
            users: (users ?? []).map((u) => ({
                id: u.id,
                name: u.name,
                email: u.email,
                avatar: u.avatar,
                bio: u.bio,
                role: 'Writer',
            })),
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        return NextResponse.json({ success: false, users: [] }, { status: 500 });
    }
}
