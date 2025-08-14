
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import Image from "next/image";

interface Link {
    id: number;
    original_url: string;
    short_code: string;
    expiry_at: string;
    max_clicks: number;
    clicks: number;
    start_time: string;
    end_time: string;
    allowed_countries: string[];
    is_disabled: boolean;
    password_hash: string;
}

interface PageProps {
    params: Promise<{ shortcode: string }>;
}

export default function ShortCodePage({ params }: PageProps) {
    const [message, setMessage] = useState("Redirecting...");
    const [password, setPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [showPasswordInput, setShowPasswordInput] = useState(false);
    const [shortcode, setShortcode] = useState<string>("");
    const [link, setLink] = useState<Link | null>(null);
    const [clientIp, setClientIp] = useState<string | null>(null);

    useEffect(() => {
        // Pre-fetch client public IP to include in analytics beacons
        (async () => {
            try {
                const ipRes = await fetch('https://api.ipify.org?format=json', { cache: 'no-store' });
                if (ipRes.ok) {
                    const ipJson = await ipRes.json();
                    setClientIp(ipJson.ip || null);
                }
            } catch {}
        })();
    }, []);

    useEffect(() => {
        // Extract shortcode from params
        params.then(({ shortcode: code }) => {
            setShortcode(code);
        });
    }, [params]);

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const res = await fetch("/api/verify-password", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ short_code: shortcode, password }),
        });
        const data = await res.json();

        if (data.success) {
            // If password is correct, proceed with link checks and redirection
            fetchLinkAndRedirect();
        } else {
            setPasswordError(data.error);
        }
    };

    const fetchLinkAndRedirect = async () => {
        if (!shortcode) return;
        
        const { data, error } = await supabase
            .from("Links")
            .select("*")
            .eq("short_code", shortcode)
            .single();

        if (error || !data) {
            setMessage("Link not found");
            return;
        }

        // Set the link data
        setLink(data);

        const { original_url, expiry_at, max_clicks, clicks, start_time, end_time, is_disabled, password_hash } = data;

        if (password_hash && !showPasswordInput) {
            setShowPasswordInput(true);
            setMessage("Please enter password to access this link.");
            return;
        }

        if (is_disabled) {
            setMessage("Link has been disabled by the creator");
            return;
        }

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

        if (start_time && end_time) {
            const now = new Date();
            const startTime = new Date(now.toDateString() + ' ' + start_time);
            const endTime = new Date(now.toDateString() + ' ' + end_time);

            if (now < startTime || now > endTime) {
                setMessage("Link is not active at this time");
                return;
            }
        }

        // Increment clicks
        await supabase
            .from("Links")
            .update({ clicks: clicks + 1 })
            .eq("short_code", shortcode);

        // Redirect
        window.location.href = original_url;
    };

    // Collect analytics in a separate useEffect to avoid hydration issues
    useEffect(() => {
        if (link && !showPasswordInput && clientIp !== null) {
            try {
                // Try to discover public IP from a lightweight service (fallback only).
                const sendBeacon = () => {
                    const analyticsData = {
                        link_id: link.id,
                        referrer: document.referrer || null,
                        ip: clientIp
                    };

                    const dataToSend = new Blob([JSON.stringify(analyticsData)], { type: 'application/json' });
                    navigator.sendBeacon("/api/analytics", dataToSend);
                };

                // Fire and forget
                sendBeacon();
            } catch (error) {
                console.error("Error sending analytics:", error);
            }
        }
    }, [link, showPasswordInput, clientIp]);

    useEffect(() => {
        if (shortcode) {
            fetchLinkAndRedirect();
        }
    }, [shortcode, fetchLinkAndRedirect]);

    useEffect(() => {
        // Disable scrolling
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, []);

    if (showPasswordInput) {
        return (
            <div className="fixed inset-0 bg-black text-white font-sans flex items-center justify-center overflow-hidden">
                {/* Dynamic Background */}
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-black to-green-900 opacity-50"></div>
                    <div className="absolute inset-0 bg-[url('/globe.svg')] bg-repeat opacity-5 animate-drift"></div>
                </div>
                
                {/* Content */}
                <div className="relative z-10 max-w-md w-full mx-4">
                    <div className="bg-gray-900/50 backdrop-blur-xl p-8 rounded-2xl border border-gray-700/30 shadow-2xl">
                        {/* Logo and Security Badge */}
                        <div className="flex items-center justify-center gap-3 mb-6">
                            <Image src="/logo.png" alt="GoneSoon" width={48} height={48} className="w-12 h-12" />
                            <div className="h-8 w-[1px] bg-gray-700/50"></div>
                            <div className="flex items-center gap-2 bg-gray-800/50 px-3 py-1.5 rounded-full border border-gray-700/30">
                                <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                                <span className="text-sm font-medium text-green-500">Secure Link</span>
                            </div>
                        </div>

                        {/* Main Content */}
                        <div className="space-y-6">
                            <div className="text-center">
                                <h1 className="text-2xl font-bold mb-2">Protected Link</h1>
                                <p className="text-gray-400">{message}</p>
                            </div>

                            {/* Security Info */}
                            <div className="bg-gray-800/30 rounded-xl p-4 border border-gray-700/30">
                                <div className="flex items-start gap-3">
                                    <div className="p-2 bg-gray-800 rounded-lg shrink-0">
                                        <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-300">Why is this link protected?</h3>
                                        <p className="mt-1 text-sm text-gray-400">This link is password-protected by its creator to ensure only authorized users can access it. Enter the correct password to proceed.</p>
                                    </div>
                                </div>
                            </div>

                            {/* Password Form */}
                            <form onSubmit={handlePasswordSubmit} className="space-y-4">
                                <div>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8V7a4 4 0 00-8 0v4h8z" />
                                            </svg>
                                        </div>
                                        <input
                                            type="password"
                                            placeholder="Enter Password"
                                            className="w-full bg-gray-800/50 border border-gray-700/50 rounded-xl pl-12 p-4 text-white placeholder-gray-500 focus:outline-none focus:border-green-500/50 focus:ring-1 focus:ring-green-500/50 transition-all"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                        />
                                    </div>
                                    {passwordError && (
                                        <div className="mt-2 flex items-center gap-2 text-red-400 text-sm">
                                            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                            </svg>
                                            <span>{passwordError}</span>
                                        </div>
                                    )}
                                </div>
                                <button
                                    type="submit"
                                    className="w-full bg-gradient-to-r from-green-500 to-green-600 text-black font-bold py-4 px-6 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                                >
                                    Continue to Link
                                </button>
                            </form>

                            {/* Trust Indicators */}
                            <div className="pt-4 border-t border-gray-700/30">
                                <div className="flex items-center justify-center gap-4 text-sm text-gray-400">
                                    <div className="flex items-center gap-1.5">
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8V7a4 4 0 00-8 0v4h8z" />
                                        </svg>
                                        <span>Encrypted</span>
                                    </div>
                                    <div className="h-4 w-[1px] bg-gray-700/30"></div>
                                    <div className="flex items-center gap-1.5">
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                        </svg>
                                        <span>Secure</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black text-white font-sans flex items-center justify-center overflow-hidden">
            {/* Dynamic Background */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-black to-green-900 opacity-50"></div>
                <div className="absolute inset-0 bg-[url('/globe.svg')] bg-repeat opacity-5 animate-drift"></div>
            </div>
            
            {/* Content */}
            <div className="relative z-10 text-center space-y-6">
                <div className="flex items-center justify-center mb-2">
                    <Image src="/logo.png" alt="GoneSoon" width={48} height={48} className="w-12 h-12" />
                </div>
                <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
                    GoneSoon
                </h1>
                <div className="flex items-center justify-center gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <p className="text-lg text-gray-400">{message}</p>
                </div>
                <div className="animate-spin-slow w-6 h-6 mx-auto mt-4">
                    <svg className="text-green-500" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                </div>
            </div>
        </div>
    );
}
