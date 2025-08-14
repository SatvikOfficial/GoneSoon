
import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';
import { UAParser } from 'ua-parser-js';

export const runtime = 'edge';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { link_id, referrer: referrerFromBody, ip: ipFromBody } = body as { link_id?: number; referrer?: string | null; ip?: string | null };

        if (!link_id) {
            return NextResponse.json({ 
                success: false, 
                error: "Missing required field: link_id" 
            }, { status: 400 });
        }

        const headers = req.headers;

        // Prefer platform-provided headers when available (e.g., Vercel)
        const vercelCountry = headers.get('x-vercel-ip-country'); // ISO code
        const vercelCity = headers.get('x-vercel-ip-city');
        const refererHeader = headers.get('referer');
        const userAgent = headers.get('user-agent') || '';

        // Best-effort client IP extraction through proxy headers
        const xForwardedFor = headers.get('x-forwarded-for');
        const xRealIp = headers.get('x-real-ip');
        const cfConnectingIp = headers.get('cf-connecting-ip');
        const xClientIp = headers.get('x-client-ip');
        const forwardedIp = xForwardedFor?.split(',').map(ip => ip.trim()).find(Boolean) || null;
        const ip_address = forwardedIp || xRealIp || cfConnectingIp || xClientIp || ipFromBody || null;

        // Prefer header-provided geo (Edge on Vercel). Avoid accessing untyped fields.
        let country: string | undefined = vercelCountry || undefined;
        let city: string | undefined = vercelCity || undefined;

        // Fallback to external IP geolocation if needed and we have an IP
        if ((!country || !city) && ip_address) {
            try {
                const geoRes = await fetch(`https://ipapi.co/${ip_address}/json/`, { cache: 'no-store' });
                if (geoRes.ok) {
                    const geoJson = await geoRes.json();
                    country = country || geoJson.country_name || geoJson.country || undefined;
                    city = city || geoJson.city || undefined;
                }
            } catch {
                // Ignore failures and fall back to Unknown
            }
        }

        // Parse device/browser/OS from user-agent
        const parser = new UAParser(userAgent);
        const browser = parser.getBrowser();
        const os = parser.getOS();
        const device = parser.getDevice();
        const device_type = device.type ? device.type : 'desktop';

        const browser_name = browser.name || 'Unknown';
        const browser_version = browser.version || '';
        const os_name = os.name || 'Unknown';
        const os_version = os.version || '';

        // Normalize country codes to display names when possible
        const normalizedCountry = (() => {
            if (!country) return undefined;
            const trimmed = country.trim();
            // If a 2-letter region code, try to resolve to display name
            if (/^[A-Za-z]{2}$/.test(trimmed)) {
                try {
                    const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });
                    const display = regionNames.of(trimmed.toUpperCase());
                    return display || trimmed.toUpperCase();
                } catch {
                    return trimmed.toUpperCase();
                }
            }
            return trimmed;
        })();

        const analyticsData = {
            link_id,
            ip_address: ip_address,
            country: normalizedCountry || 'Unknown',
            city: city || 'Unknown',
            device_type: device_type,
            browser_name: browser_name,
            browser_version: browser_version,
            os_name: os_name,
            os_version: os_version,
            referrer: (referrerFromBody || refererHeader) || null
        };

        const { error } = await supabase.from('ClickAnalytics').insert([analyticsData]);

        if (error) {
            console.error("Error inserting analytics:", error);
            return NextResponse.json({ 
                success: false, 
                error: error.message 
            }, { status: 500 });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error in analytics API:", error);
        return NextResponse.json({ 
            success: false, 
            error: "Internal server error" 
        }, { status: 500 });
    }
}
