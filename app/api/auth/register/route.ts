import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
    try {
        const { name, email, password } = await request.json();

        if (!name?.trim() || !email?.trim() || !password?.trim()) {
            return NextResponse.json({ success: false, error: 'All fields are required.' }, { status: 400 });
        }
        if (password.length < 6) {
            return NextResponse.json({ success: false, error: 'Password must be at least 6 characters.' }, { status: 400 });
        }

        const supabase = await createClient();
        const normalizedEmail = email.trim().toLowerCase();
        const trimmedName = name.trim();

        const { data, error } = await supabase.auth.signUp({
            email: normalizedEmail,
            password,
            options: {
                data: {
                    name: trimmedName,
                    avatar: '',
                    bio: '',
                },
            },
        });

        if (error) {
            const isDuplicate = error.message.toLowerCase().includes('already registered');
            return NextResponse.json(
                { success: false, error: isDuplicate ? 'An account with this email already exists.' : error.message },
                { status: isDuplicate ? 409 : 400 }
            );
        }

        if (!data.user) {
            return NextResponse.json({ success: false, error: 'Registration failed. Please try again.' }, { status: 500 });
        }

        if (!data.session) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Account created! Please check your email to confirm your account, then sign in.',
                },
                { status: 200 }
            );
        }

        return NextResponse.json(
            {
                success: true,
                user: {
                    id: data.user.id,
                    name: trimmedName,
                    email: data.user.email ?? normalizedEmail,
                    avatar: '',
                    bio: '',
                },
            },
            { status: 201 }
        );
    } catch (err) {
        console.error('POST /api/auth/register error:', err);
        return NextResponse.json({ success: false, error: 'Registration failed. Please try again.' }, { status: 500 });
    }
}
