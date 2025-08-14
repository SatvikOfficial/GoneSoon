
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';
import crypto from 'crypto';

function generateShortCode(length: number) {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

function hashPassword(password: string): string {
    return crypto.createHash('sha256').update(password).digest('hex');
}

export async function POST(req: Request) {
    const { original_url, expiry_type, expiry_value, clicks_value, start_time, end_time, allowed_countries, password } = await req.json();
    const authHeader = req.headers.get('Authorization');

    if (!authHeader) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const short_code = generateShortCode(6);

    let expiry_at = null;
    let max_clicks = null;
    let start_time_db = null;
    let end_time_db = null;
    let allowed_countries_db = null;
    let password_hash = null;

    if (expiry_type === 'days') {
        const date = new Date();
        date.setDate(date.getDate() + expiry_value);
        expiry_at = date.toISOString();
    } else if (expiry_type === 'clicks') {
        max_clicks = clicks_value || null;
    } else if (expiry_type === 'days_and_clicks') {
        const date = new Date();
        date.setDate(date.getDate() + expiry_value);
        expiry_at = date.toISOString();
        max_clicks = clicks_value || null;
    } else if (expiry_type === 'time_of_day') {
        start_time_db = start_time || null;
        end_time_db = end_time || null;
    } else if (expiry_type === 'geo_restriction') {
        allowed_countries_db = allowed_countries || null;
    }

    if (password) {
        password_hash = hashPassword(password);
    }

    const { error } = await supabase
        .from('Links')
        .insert([
            { 
                short_code, 
                original_url, 
                expiry_at, 
                max_clicks,
                user_id: user.id,
                start_time: start_time_db,
                end_time: end_time_db,
                allowed_countries: allowed_countries_db,
                password_hash,
                created_at: new Date().toISOString()
            },
        ])
        .select();

    if (error) {
        console.error('Error inserting link:', error);
        return NextResponse.json({ error: 'Failed to create short link', details: error.message }, { status: 500 });
    }

    return NextResponse.json({ short_code });
}
