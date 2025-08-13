
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { link_id, referrer } = body;

        if (!link_id) {
            return NextResponse.json({ 
                success: false, 
                error: "Missing required field: link_id" 
            }, { status: 400 });
        }

        let country = null;
        let city = null;
        let ip_address = null;

        // Get client IP from headers (more reliable than client-side)
        const forwarded = req.headers.get('x-forwarded-for');
        const realIp = req.headers.get('x-real-ip');
        ip_address = forwarded ? forwarded.split(',')[0] : realIp;

        // If no IP in headers, try to get from request
        if (!ip_address && body.ip_address && body.ip_address !== 'unknown') {
            ip_address = body.ip_address;
        }

        // Only try to get geo data if we have a valid IP address
        if (ip_address && ip_address !== 'unknown' && ip_address !== '127.0.0.1' && ip_address !== '::1') {
            try {
                // Use a more reliable geolocation service
                const response = await fetch(`http://ip-api.com/json/${ip_address}?fields=status,message,country,countryCode,city,region,regionName,zip,lat,lon,timezone,isp,org,as,mobile,proxy,hosting,query`, {
                    headers: {
                        'User-Agent': 'GoneSoon-Analytics/1.0'
                    }
                });
                
                if (response.ok) {
                    const geoData = await response.json();
                    if (geoData.status === 'success') {
                        country = geoData.country;
                        city = geoData.city;
                        console.log(`Geo data for ${ip_address}: ${city}, ${country}`);
                    }
                }
            } catch (error) {
                console.error("Error fetching geo data:", error);
            }
        }

        const analyticsData = {
            link_id,
            ip_address: ip_address || null,
            country: country || 'Unknown',
            city: city || 'Unknown',
            device_type: 'desktop',
            browser_name: 'Unknown',
            browser_version: '',
            os_name: 'Unknown',
            os_version: '',
            referrer: referrer || null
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
