"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { Session } from '@supabase/supabase-js';
import Image from 'next/image';

export default function LoginPage() {
    const [session, setSession] = useState<Session | null>(null);

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session)
        })

        const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session)
        })

        return () => {
            authListener.subscription.unsubscribe()
        }
    }, [])

    const handleGoogleLogin = async () => {
        await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: `${window.location.origin}`
            }
        });
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
    }

    return (
        <div className="bg-black text-white min-h-screen font-sans">
            
            <main className="flex items-center justify-center" style={{minHeight: 'calc(100vh - 100px)'}}>
                <div className="text-center bg-gray-900 p-12 rounded-lg">
                    <h1 className="text-4xl font-bold">Login or Sign up</h1>
                    <p className="text-lg text-gray-400 mt-4">Create and manage your expiring links with a free account.</p>
                    <button 
                        onClick={handleGoogleLogin}
                        className="bg-green-500 text-black font-bold py-3 px-6 rounded-full mt-8 flex items-center justify-center w-full hover:bg-green-600 transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/><path d="M12 22V12"/></svg>
                        Continue with Google
                    </button>
                </div>
            </main>
            <footer className="text-center py-10 border-t border-gray-800 mt-20">
                <p className="text-gray-500">&copy; 2025 GoneSoon. All rights reserved.</p>
            </footer>
        </div>
    );
}