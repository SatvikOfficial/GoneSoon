
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';

function generateShortCode(length: number) {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

export async function POST(req: Request) {
    const { original_url, expiry_type, expiry_value } = await req.json();

    const short_code = generateShortCode(6);

    let expiry_at = null;
    let max_clicks = null;

    if (expiry_type === 'days') {
        const date = new Date();
        date.setDate(date.getDate() + expiry_value);
        expiry_at = date.toISOString();
    } else if (expiry_type === 'clicks') {
        max_clicks = expiry_value;
    }

    const { data, error } = await supabase
        .from('Links')
        .insert([
            { 
                short_code, 
                original_url, 
                expiry_at, 
                max_clicks,
            },
        ])
        .select();

    if (error) {
        console.error('Error inserting link:', error);
        return NextResponse.json({ error: 'Failed to create short link', details: error.message }, { status: 500 });
    }

    return NextResponse.json({ short_code });
}
