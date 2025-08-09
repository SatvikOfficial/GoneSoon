
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function ShortCodePage({ params }: { params: { shortcode: string } }) {
    const [message, setMessage] = useState("Redirecting...");

    useEffect(() => {
        const fetchLink = async () => {
            const { data, error } = await supabase
                .from("Links")
                .select("*")
                .eq("short_code", params.shortcode)
                .single();

            if (error || !data) {
                setMessage("Link not found");
                return;
            }

            const { original_url, expiry_at, max_clicks, clicks } = data;

            if (expiry_at) {
                const expiryDate = new Date(expiry_at);
                if (expiryDate < new Date()) {
                    setMessage("Link expired");
                    return;
                }
            }

            if (max_clicks && clicks >= max_clicks) {
                setMessage("Link expired");
                return;
            }

            // Increment clicks
            await supabase
                .from("Links")
                .update({ clicks: clicks + 1 })
                .eq("short_code", params.shortcode);

            window.location.href = original_url;
        };

        fetchLink();
    }, [params.shortcode]);

    return (
        <div className="bg-black text-white min-h-screen font-sans flex items-center justify-center">
            <main className="text-center">
                <h1 className="text-4xl font-bold">GoneSoon</h1>
                <p className="text-lg text-gray-400 mt-4">{message}</p>
            </main>
        </div>
    );
}
