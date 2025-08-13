"use client";

import { useState, useRef, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { Session } from '@supabase/supabase-js';
import Image from 'next/image';
import Modal from '@/components/Modal';


const PasteIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2m-4 0V3m0 2v2m0-2h.01M12 6h.01M12 12h.01M12 18h.01M12 9h.01M15 9h.01M15 6h.01M15 12h.01M15 15h.01M9 15h.01M9 18h.01" />
    </svg>
);

const RulesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.096 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

const GetLinkIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
    </svg>
);

const ExpiredIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
    </svg>
);

const MarketerIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 012-2h2a2 2 0 012 2v6m-6 0h6M9 12a5 5 0 015-5h0a5 5 0 015 5v6a2 2 0 01-2 2H6a2 2 0 01-2-2v-6a5 5 0 015-5h0z" />
    </svg>
);

const EventIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);

const ContentCreatorIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" />
    </svg>
);

const SecurityIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 20.955a11.955 11.955 0 018.618-3.04 11.955 11.955 0 018.618 3.04 12.02 12.02 0 00-3-14.969z" />
    </svg>
);

const countries = [
    // North America
    { name: 'United States', code: 'US' },
    { name: 'Canada', code: 'CA' },
    { name: 'Mexico', code: 'MX' },
    
    // Europe
    { name: 'United Kingdom', code: 'GB' },
    { name: 'Germany', code: 'DE' },
    { name: 'France', code: 'FR' },
    { name: 'Italy', code: 'IT' },
    { name: 'Spain', code: 'ES' },
    { name: 'Netherlands', code: 'NL' },
    { name: 'Sweden', code: 'SE' },
    { name: 'Norway', code: 'NO' },
    { name: 'Denmark', code: 'DK' },
    { name: 'Finland', code: 'FI' },
    { name: 'Ireland', code: 'IE' },
    { name: 'Portugal', code: 'PT' },
    { name: 'Switzerland', code: 'CH' },
    { name: 'Austria', code: 'AT' },
    { name: 'Belgium', code: 'BE' },
    { name: 'Greece', code: 'GR' },
    { name: 'Poland', code: 'PL' },
    
    // Asia Pacific
    { name: 'Japan', code: 'JP' },
    { name: 'South Korea', code: 'KR' },
    { name: 'China', code: 'CN' },
    { name: 'India', code: 'IN' },
    { name: 'Australia', code: 'AU' },
    { name: 'New Zealand', code: 'NZ' },
    { name: 'Singapore', code: 'SG' },
    { name: 'Hong Kong', code: 'HK' },
    { name: 'Taiwan', code: 'TW' },
    { name: 'Thailand', code: 'TH' },
    { name: 'Malaysia', code: 'MY' },
    { name: 'Indonesia', code: 'ID' },
    { name: 'Vietnam', code: 'VN' },
    { name: 'Philippines', code: 'PH' },
    
    // Middle East
    { name: 'United Arab Emirates', code: 'AE' },
    { name: 'Saudi Arabia', code: 'SA' },
    { name: 'Israel', code: 'IL' },
    { name: 'Qatar', code: 'QA' },
    { name: 'Turkey', code: 'TR' },
    
    // South America
    { name: 'Brazil', code: 'BR' },
    { name: 'Argentina', code: 'AR' },
    { name: 'Chile', code: 'CL' },
    { name: 'Colombia', code: 'CO' },
    { name: 'Peru', code: 'PE' },
    
    // Africa
    { name: 'South Africa', code: 'ZA' },
    { name: 'Nigeria', code: 'NG' },
    { name: 'Kenya', code: 'KE' },
    { name: 'Egypt', code: 'EG' },
    { name: 'Morocco', code: 'MA' }
];

export default function Home() {
  const [url, setUrl] = useState("");
  const [expiryType, setExpiryType] = useState("days");
  const [expiryValue, setExpiryValue] = useState<number>(7);
  const [clicksValue, setClicksValue] = useState<number>(100);
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("18:00");
  const [allowedCountries, setAllowedCountries] = useState<string[]>([]);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [enablePassword, setEnablePassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [shortLink, setShortLink] = useState("");
  const [session, setSession] = useState<Session | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [enableScheduling, setEnableScheduling] = useState(false);
  const [activationDate, setActivationDate] = useState("");
  const [activationTime, setActivationTime] = useState("00:00");
  const [deactivationDate, setDeactivationDate] = useState("");
  const [deactivationTime, setDeactivationTime] = useState("23:59");
  const generateSectionRef = useRef<HTMLDivElement>(null);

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

  const handleGenerate = async () => {
    if (!session) {
        setIsModalOpen(true);
        return;
    }

    if (enablePassword) {
        if (password !== confirmPassword) {
            setPasswordError("Passwords do not match");
            return;
        }
        if (password.length < 6) {
            setPasswordError("Password must be at least 6 characters long");
            return;
        }
    }

    // Validate scheduled dates
    if (expiryType === 'scheduled') {
        if (!activationDate || !deactivationDate) {
            alert("Please set both activation and deactivation dates");
            return;
        }
        
        const activationDateTime = new Date(`${activationDate}T${activationTime}`);
        const deactivationDateTime = new Date(`${deactivationDate}T${deactivationTime}`);
        
        if (deactivationDateTime <= activationDateTime) {
            alert("Deactivation date must be after activation date");
            return;
        }
        
        if (activationDateTime <= new Date()) {
            alert("Activation date must be in the future");
            return;
        }
    }

    setIsLoading(true);
    const res = await fetch("/api/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${session.access_token}`
      },
      body: JSON.stringify({
        original_url: url,
        expiry_type: expiryType,
        expiry_value: expiryValue,
        clicks_value: clicksValue,
        start_time: startTime,
        end_time: endTime,
        allowed_countries: allowedCountries,
        password: enablePassword ? password : null,
        activation_date: expiryType === 'scheduled' ? activationDate : null,
        activation_time: expiryType === 'scheduled' ? activationTime : null,
        deactivation_date: expiryType === 'scheduled' ? deactivationDate : null,
        deactivation_time: expiryType === 'scheduled' ? deactivationTime : null
      }),
    });
    const data = await res.json();
    setShortLink(data.short_code);
    setIsLoading(false);
  };

  const handleExpiryValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '') {
      setExpiryValue(0);
    } else {
      const numValue = parseInt(value, 10);
      setExpiryValue(isNaN(numValue) ? 0 : numValue);
    }
  };

  const handleClicksValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '') {
      setClicksValue(0);
    } else {
      const numValue = parseInt(value, 10);
      setClicksValue(isNaN(numValue) ? 0 : numValue);
    }
  };

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
    setAllowedCountries(selectedOptions);
  };

  const scrollToGenerate = () => {
    generateSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  }

  return (
    <div className="bg-black text-white min-h-screen font-sans relative overflow-hidden">
        {/* Dynamic Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black"></div>
        
        {/* Animated gradient orbs with slow movement */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-green-500/10 rounded-full blur-3xl animate-slow-float"></div>
        <div className="absolute top-1/4 right-0 w-96 h-96 bg-green-400/5 rounded-full blur-3xl animate-gentle-drift" style={{animationDelay: '3s'}}></div>
        <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-green-600/10 rounded-full blur-3xl animate-wave" style={{animationDelay: '6s'}}></div>
        
        {/* Additional floating elements with morphing */}
        <div className="absolute top-1/3 left-1/4 w-64 h-64 bg-green-300/5 rounded-full blur-2xl animate-morph"></div>
        <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-green-400/8 rounded-full blur-2xl animate-slow-float" style={{animationDelay: '4s'}}></div>
        
        {/* More dynamic elements */}
        <div className="absolute top-1/2 left-1/6 w-32 h-32 bg-green-200/10 rounded-full blur-xl animate-gentle-drift" style={{animationDelay: '2s'}}></div>
        <div className="absolute bottom-1/3 right-1/6 w-40 h-40 bg-green-500/6 rounded-full blur-xl animate-wave" style={{animationDelay: '8s'}}></div>
        <div className="absolute top-3/4 left-1/2 w-24 h-24 bg-green-300/8 rounded-full blur-lg animate-slow-float" style={{animationDelay: '5s'}}></div>
        
        {/* Geometric grid pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(34, 197, 94, 0.3) 1px, transparent 0)`,
            backgroundSize: '50px 50px'
          }}></div>
        </div>
        
        {/* Floating particles with dynamic movement */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-2 h-2 bg-green-400 rounded-full animate-slow-float" style={{animationDelay: '0s', animationDuration: '8s'}}></div>
          <div className="absolute top-40 right-20 w-1 h-1 bg-green-300 rounded-full animate-gentle-drift" style={{animationDelay: '2s', animationDuration: '12s'}}></div>
          <div className="absolute top-60 left-1/4 w-1.5 h-1.5 bg-green-500 rounded-full animate-wave" style={{animationDelay: '4s', animationDuration: '15s'}}></div>
          <div className="absolute top-80 right-1/3 w-1 h-1 bg-green-400 rounded-full animate-slow-float" style={{animationDelay: '1s', animationDuration: '10s'}}></div>
          <div className="absolute top-96 left-1/2 w-1 h-1 bg-green-300 rounded-full animate-gentle-drift" style={{animationDelay: '3s', animationDuration: '14s'}}></div>
          <div className="absolute top-32 right-1/4 w-1.5 h-1.5 bg-green-200 rounded-full animate-morph" style={{animationDelay: '5s', animationDuration: '18s'}}></div>
          <div className="absolute top-72 left-1/3 w-1 h-1 bg-green-600 rounded-full animate-wave" style={{animationDelay: '7s', animationDuration: '16s'}}></div>
          <div className="absolute top-48 right-1/2 w-2 h-2 bg-green-300 rounded-full animate-slow-float" style={{animationDelay: '2.5s', animationDuration: '11s'}}></div>
        </div>
        
        {/* Content wrapper with backdrop blur */}
        <div className="relative z-10">
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
            <h3 className="text-2xl font-bold mb-4">Login Required</h3>
            <p className="text-gray-400 mb-8">Please login to create a short link.</p>
            <a href="/login" className="bg-green-500 text-black font-bold py-3 px-6 rounded-full w-full block text-center hover:bg-green-600 transition-colors">Login</a>
        </Modal>
      

      <main className="max-w-7xl mx-auto">
        {/* Hero Section */}
        <section className="text-center py-32 px-4">
          <div className="max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-full px-4 py-2 mb-8">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-green-400 text-sm font-medium">Trusted by growing businesses worldwide</span>
            </div>
            <h1 className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent leading-tight">
              Links That
              <span className="block text-green-400">Expire on Demand</span>
            </h1>
            <p className="text-xl text-gray-400 mt-6 max-w-2xl mx-auto leading-relaxed">
              Create secure, time-limited links with advanced controls. Perfect for marketing campaigns, 
              exclusive content, and sensitive information sharing.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
              <button 
                onClick={scrollToGenerate}
                className="bg-gradient-to-r from-green-500 to-green-600 text-black font-bold py-4 px-8 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                Start Creating Links
              </button>
              <a 
                href="/pricing" 
                className="border border-gray-600 text-white font-bold py-4 px-8 rounded-xl hover:border-green-500 hover:text-green-400 transition-all duration-200"
              >
                View Pricing
              </a>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Why Choose GoneSoon?</h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Advanced link management with enterprise-grade security and analytics
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-2xl border border-gray-700/50 hover:border-green-500/50 transition-all duration-300 group">
              <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-green-500/30 transition-colors">
                <svg className="w-6 h-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-4">Secure & Private</h3>
              <p className="text-gray-400 leading-relaxed">
                Password protection, geo-restrictions, and automatic expiration ensure your links stay secure and private.
              </p>
            </div>
            
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-2xl border border-gray-700/50 hover:border-green-500/50 transition-all duration-300 group">
              <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-green-500/30 transition-colors">
                <svg className="w-6 h-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 012-2h2a2 2 0 012 2v6m-6 0h6M9 12a5 5 0 015-5h0a5 5 0 015 5v6a2 2 0 01-2 2H6a2 2 0 01-2-2v-6a5 5 0 015-5h0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-4">Advanced Analytics</h3>
              <p className="text-gray-400 leading-relaxed">
                Track clicks, locations, devices, and more with detailed analytics to optimize your campaigns.
              </p>
            </div>
            
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-2xl border border-gray-700/50 hover:border-green-500/50 transition-all duration-300 group">
              <div className="w-12 h-12 bg-green-500/20 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-green-500/30 transition-colors">
                <svg className="w-6 h-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-4">Lightning Fast</h3>
              <p className="text-gray-400 leading-relaxed">
                Global CDN ensures your links load instantly worldwide, providing the best user experience.
              </p>
            </div>
          </div>
        </section>

        {/* Link Generator Section */}
        <section className="py-20 px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Create Your First Expiring Link</h2>
            <p className="text-xl text-gray-400">Get started in seconds with our powerful link generator</p>
          </div>
          
          <div ref={generateSectionRef} className="max-w-4xl mx-auto bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-2xl shadow-2xl border border-gray-700/50">
            <div className="space-y-6">
              {/* URL Input */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Enter your long URL"
                  className="bg-gray-800/50 border border-gray-600 rounded-xl p-4 pl-12 text-white w-full focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 placeholder-gray-400"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
              </div>

              {/* Expiry Options */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                    <svg className="h-4 w-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Expiry Type
                  </label>
                  <select
                    className="bg-gray-800/50 border border-gray-600 rounded-xl p-4 text-white w-full focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 appearance-none cursor-pointer"
                    value={expiryType}
                    onChange={(e) => setExpiryType(e.target.value)}
                  >
                    <option value="days">⏰ Expire after days</option>
                    <option value="clicks">👆 Expire after clicks</option>
                    <option value="days_and_clicks">🔄 Expire after days and clicks</option>
                    <option value="time_of_day">🌅 Expire after time of day</option>
                    <option value="geo_restriction">🌍 Geo-restriction</option>
                    <option value="scheduled">📅 Scheduled activation/deactivation</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                    <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>

                {/* Dynamic Input Fields */}
                <div className="space-y-4">
                  {expiryType === 'days' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                        <svg className="h-4 w-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Number of Days
                      </label>
                      <input
                        type="number"
                        className="bg-gray-800/50 border border-gray-600 rounded-xl p-4 text-white w-full focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                        value={expiryValue}
                        onChange={handleExpiryValueChange}
                        min="1"
                      />
                    </div>
                  )}
                  
                  {expiryType === 'clicks' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                        <svg className="h-4 w-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.122 2.122" />
                        </svg>
                        Number of Clicks
                      </label>
                      <input
                        type="number"
                        className="bg-gray-800/50 border border-gray-600 rounded-xl p-4 text-white w-full focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                        value={clicksValue}
                        onChange={handleClicksValueChange}
                        min="1"
                      />
                    </div>
                  )}
                  
                  {expiryType === 'days_and_clicks' && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                          <svg className="h-4 w-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          Days
                        </label>
                        <input
                          type="number"
                          placeholder="Days"
                          className="bg-gray-800/50 border border-gray-600 rounded-xl p-4 text-white w-full focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                          value={expiryValue}
                          onChange={handleExpiryValueChange}
                          min="1"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                          <svg className="h-4 w-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.122 2.122" />
                          </svg>
                          Clicks
                        </label>
                        <input
                          type="number"
                          placeholder="Clicks"
                          className="bg-gray-800/50 border border-gray-600 rounded-xl p-4 text-white w-full focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                          value={clicksValue}
                          onChange={handleClicksValueChange}
                          min="1"
                        />
                      </div>
                    </div>
                  )}
                  
                  {expiryType === 'time_of_day' && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                          <svg className="h-4 w-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Start Time
                        </label>
                        <input
                          type="time"
                          className="bg-gray-800/50 border border-gray-600 rounded-xl p-4 text-white w-full focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                          value={startTime}
                          onChange={(e) => setStartTime(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                          <svg className="h-4 w-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          End Time
                        </label>
                        <input
                          type="time"
                          className="bg-gray-800/50 border border-gray-600 rounded-xl p-4 text-white w-full focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                          value={endTime}
                          onChange={(e) => setEndTime(e.target.value)}
                        />
                      </div>
                    </div>
                  )}
                  
                  {expiryType === 'geo_restriction' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                        <svg className="h-4 w-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Allowed Countries
                      </label>
                      <select
                        multiple
                        className="bg-gray-800/50 border border-gray-600 rounded-xl p-4 text-white w-full focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 min-h-[120px]"
                        value={allowedCountries}
                        onChange={handleCountryChange}
                      >
                        {countries.map(country => (
                          <option key={country.code} value={country.code} className="py-2">{country.name}</option>
                        ))}
                      </select>
                    </div>
                  )}
                  
                  {expiryType === 'scheduled' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                          <svg className="h-4 w-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          Activation Date & Time
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="date"
                            className="bg-gray-800/50 border border-gray-600 rounded-xl p-4 text-white w-full focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                            value={activationDate}
                            onChange={(e) => setActivationDate(e.target.value)}
                            min={new Date().toISOString().split('T')[0]}
                          />
                          <input
                            type="time"
                            className="bg-gray-800/50 border border-gray-600 rounded-xl p-4 text-white w-full focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                            value={activationTime}
                            onChange={(e) => setActivationTime(e.target.value)}
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                          <svg className="h-4 w-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                          </svg>
                          Deactivation Date & Time
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="date"
                            className="bg-gray-800/50 border border-gray-600 rounded-xl p-4 text-white w-full focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                            value={deactivationDate}
                            onChange={(e) => setDeactivationDate(e.target.value)}
                            min={activationDate || new Date().toISOString().split('T')[0]}
                          />
                          <input
                            type="time"
                            className="bg-gray-800/50 border border-gray-600 rounded-xl p-4 text-white w-full focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                            value={deactivationTime}
                            onChange={(e) => setDeactivationTime(e.target.value)}
                          />
                        </div>
                        <p className="text-xs text-gray-400 mt-2">
                          Link will be active from {activationDate} {activationTime} to {deactivationDate} {deactivationTime}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Password Protection */}
              <div className="bg-gray-800/30 rounded-xl p-6 border border-gray-700/50">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={enablePassword}
                      onChange={(e) => setEnablePassword(e.target.checked)}
                      className="sr-only"
                    />
                    <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all duration-200 ${
                      enablePassword 
                        ? 'bg-green-500 border-green-500' 
                        : 'border-gray-600 group-hover:border-gray-500'
                    }`}>
                      {enablePassword && (
                        <svg className="w-4 h-4 text-black" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg className="h-5 w-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <span className="text-white font-medium">Enable Password Protection</span>
                  </div>
                </label>
                
                {enablePassword && (
                  <div className="mt-6 space-y-4 animate-fadeIn">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                        <svg className="h-4 w-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                        Set Password
                      </label>
                      <input
                        type="password"
                        placeholder="Enter password"
                        className="bg-gray-800/50 border border-gray-600 rounded-xl p-4 text-white w-full focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                        <svg className="h-4 w-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                        Confirm Password
                      </label>
                      <input
                        type="password"
                        placeholder="Confirm password"
                        className="bg-gray-800/50 border border-gray-600 rounded-xl p-4 text-white w-full focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                    </div>
                    {passwordError && (
                      <div className="flex items-center gap-2 text-red-400 text-sm">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {passwordError}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Generate Button */}
              <button
                className="bg-gradient-to-r from-green-500 to-green-600 text-black font-bold py-4 px-8 rounded-xl w-full hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-[1.02] flex items-center justify-center gap-3 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                onClick={handleGenerate}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Generate Expiry Link
                  </>
                )}
              </button>
            </div>
            {shortLink && (
              <div className="mt-4 text-left">
                <p className="text-gray-400">Your short link:</p>
                <a
                  href={`/${shortLink}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-green-400 hover:underline"
                >
                  {typeof window !== 'undefined' && window.location.origin}/{shortLink}
                </a>
              </div>
            )}
          </div>
        </section>

        {/* How it Works Section */}
        <section className="py-20 px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Four simple steps to create powerful expiring links
            </p>
          </div>
          
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-4 gap-8">
              <div className="relative">
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-2xl border border-gray-700/50 hover:border-green-500/50 transition-all duration-300 text-center group">
                  <div className="w-16 h-16 bg-green-500/20 rounded-2xl flex items-center justify-center mb-6 mx-auto group-hover:bg-green-500/30 transition-colors">
                    <PasteIcon />
                  </div>
                  <h4 className="text-xl font-bold mb-4">1. Paste URL</h4>
                  <p className="text-gray-400">Start by pasting your long URL into our secure input field.</p>
                </div>
                <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                  <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </div>
              </div>
              
              <div className="relative">
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-2xl border border-gray-700/50 hover:border-green-500/50 transition-all duration-300 text-center group">
                  <div className="w-16 h-16 bg-green-500/20 rounded-2xl flex items-center justify-center mb-6 mx-auto group-hover:bg-green-500/30 transition-colors">
                    <RulesIcon />
                  </div>
                  <h4 className="text-xl font-bold mb-4">2. Set Rules</h4>
                  <p className="text-gray-400">Choose from multiple expiry options to control your link's lifespan.</p>
                </div>
                <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                  <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </div>
              </div>
              
              <div className="relative">
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-2xl border border-gray-700/50 hover:border-green-500/50 transition-all duration-300 text-center group">
                  <div className="w-16 h-16 bg-green-500/20 rounded-2xl flex items-center justify-center mb-6 mx-auto group-hover:bg-green-500/30 transition-colors">
                    <GetLinkIcon />
                  </div>
                  <h4 className="text-xl font-bold mb-4">3. Get Link</h4>
                  <p className="text-gray-400">Receive a short, secure link ready to share with your audience.</p>
                </div>
                <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                  <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </div>
              </div>
              
              <div>
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-2xl border border-gray-700/50 hover:border-green-500/50 transition-all duration-300 text-center group">
                  <div className="w-16 h-16 bg-green-500/20 rounded-2xl flex items-center justify-center mb-6 mx-auto group-hover:bg-green-500/30 transition-colors">
                    <ExpiredIcon />
                  </div>
                  <h4 className="text-xl font-bold mb-4">4. Link Expires</h4>
                  <p className="text-gray-400">The link automatically expires based on your rules, showing a custom page.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Use Cases Section */}
        <section className="py-20 px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">Who is GoneSoon for?</h2>
              <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                Perfect for professionals who need control over their link sharing
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-2xl border border-gray-700/50 hover:border-green-500/50 transition-all duration-300 flex items-center gap-6 group">
                    <div className="w-16 h-16 bg-green-500/20 rounded-2xl flex items-center justify-center group-hover:bg-green-500/30 transition-colors">
                        <MarketerIcon />
                    </div>
                    <div>
                        <h4 className="text-xl font-bold">For Marketers</h4>
                        <p className="text-gray-400 mt-2">Run limited-time promotions without manually disabling links.</p>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-2xl border border-gray-700/50 hover:border-green-500/50 transition-all duration-300 flex items-center gap-6 group">
                    <div className="w-16 h-16 bg-green-500/20 rounded-2xl flex items-center justify-center group-hover:bg-green-500/30 transition-colors">
                        <EventIcon />
                    </div>
                    <div>
                        <h4 className="text-xl font-bold">For Event Organizers</h4>
                        <p className="text-gray-400 mt-2">Sell tickets with expiry after the event date.</p>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-2xl border border-gray-700/50 hover:border-green-500/50 transition-all duration-300 flex items-center gap-6 group">
                    <div className="w-16 h-16 bg-green-500/20 rounded-2xl flex items-center justify-center group-hover:bg-green-500/30 transition-colors">
                        <ContentCreatorIcon />
                    </div>
                    <div>
                        <h4 className="text-xl font-bold">For Content Creators</h4>
                        <p className="text-gray-400 mt-2">Share exclusive downloads to a small audience.</p>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-2xl border border-gray-700/50 hover:border-green-500/50 transition-all duration-300 flex items-center gap-6 group">
                    <div className="w-16 h-16 bg-green-500/20 rounded-2xl flex items-center justify-center group-hover:bg-green-500/30 transition-colors">
                        <SecurityIcon />
                    </div>
                    <div>
                        <h4 className="text-xl font-bold">For Security</h4>
                        <p className="text-gray-400 mt-2">Share sensitive links that self-destruct.</p>
                    </div>
                </div>
            </div>
        </section>

        {/* Statistics Section */}
        <section className="py-20 px-4 bg-gradient-to-r from-gray-900 to-gray-800">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">Growing Fast</h2>
              <p className="text-xl text-gray-400">Join our community of satisfied customers</p>
            </div>
            
            <div className="grid md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="text-4xl font-bold text-green-400 mb-2">500+</div>
                <div className="text-gray-400">Active Users</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-green-400 mb-2">50K+</div>
                <div className="text-gray-400">Links Created</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-green-400 mb-2">99.9%</div>
                <div className="text-gray-400">Uptime</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-green-400 mb-2">24/7</div>
                <div className="text-gray-400">Support</div>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">What Our Customers Say</h2>
              <p className="text-xl text-gray-400">Don't just take our word for it</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-2xl border border-gray-700/50">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mr-4">
                    <span className="text-green-400 font-bold">JD</span>
                  </div>
                  <div>
                    <div className="font-bold">John Doe</div>
                    <div className="text-gray-400 text-sm">Marketing Director</div>
                  </div>
                </div>
                <p className="text-gray-300 mb-4">
                  "GoneSoon has improved our marketing campaigns. The ability to set expiry dates on promotional links helps us create urgency and track engagement effectively."
                </p>
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
              </div>
              
              <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-2xl border border-gray-700/50">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mr-4">
                    <span className="text-green-400 font-bold">SJ</span>
                  </div>
                  <div>
                    <div className="font-bold">Sarah Johnson</div>
                    <div className="text-gray-400 text-sm">Event Organizer</div>
                  </div>
                </div>
                <p className="text-gray-300 mb-4">
                  "Perfect for our events! We create time-limited ticket links that expire after the event, preventing unauthorized access to our exclusive content."
                </p>
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
              </div>
              
              <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-2xl border border-gray-700/50">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mr-4">
                    <span className="text-green-400 font-bold">MW</span>
                  </div>
                  <div>
                    <div className="font-bold">Mike Wilson</div>
                    <div className="text-gray-400 text-sm">Content Creator</div>
                  </div>
                </div>
                <p className="text-gray-300 mb-4">
                  "As a content creator, I love sharing exclusive downloads with my audience. The click-based expiry ensures only my subscribers get access."
                </p>
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-12 border border-gray-700">
              <h2 className="text-4xl font-bold mb-4">Ready to Get Started?</h2>
              <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
                Join innovative businesses using GoneSoon to control their link sharing and boost their marketing campaigns.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button 
                  onClick={scrollToGenerate}
                  className="bg-gradient-to-r from-green-500 to-green-600 text-black font-bold py-4 px-8 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200"
                >
                  Start Creating Links
                </button>
                <a 
                  href="/pricing" 
                  className="border border-gray-600 text-white font-bold py-4 px-8 rounded-xl hover:border-green-500 hover:text-green-400 transition-all duration-200"
                >
                  View Pricing
                </a>
              </div>
            </div>
          </div>
        </section>

      </main>

      <footer className="border-t border-gray-800 mt-20">
        <div className="max-w-7xl mx-auto py-16 px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <Image
                  src="/logo.png"
                  alt="Gone Soon Logo"
                  width={32}
                  height={32}
                  className="w-8 h-8"
                />
                <span className="text-xl font-bold text-white">Gone Soon</span>
              </div>
              <p className="text-gray-400 mb-4">
                Create secure, expiring links with advanced controls for your marketing campaigns, events, and content.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z"/>
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                </a>
              </div>
            </div>
            
            <div>
              <h3 className="text-white font-bold mb-4">Product</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Features</a></li>
                <li><a href="/pricing" className="text-gray-400 hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">API</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Integrations</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-white font-bold mb-4">Company</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-white font-bold mb-4">Support</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Status</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Contact Support</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8 text-center">
            <p className="text-gray-500">&copy; 2025 GoneSoon. All rights reserved.</p>
          </div>
        </div>
      </footer>
        </div>
    </div>
  );
}
