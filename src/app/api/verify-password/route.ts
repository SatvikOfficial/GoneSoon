
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';
import crypto from 'crypto';

function hashPassword(password: string): string {
    return crypto.createHash('sha256').update(password).digest('hex');
}

export async function POST(req: Request) {
    const { short_code, password } = await req.json();

    const { data, error } = await supabase
        .from('Links')
        .select('password_hash')
        .eq('short_code', short_code)
        .single();

    if (error || !data) {
        return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    const storedHash = data.password_hash;
    const enteredHash = hashPassword(password);

    if (storedHash === enteredHash) {
        return NextResponse.json({ success: true });
    } else {
        return NextResponse.json({ error: 'Incorrect password' }, { status: 401 });
    }
}
