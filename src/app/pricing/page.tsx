"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { Session } from '@supabase/supabase-js';
import Image from 'next/image';

interface Currency {
    code: string;
    name: string;
    symbol: string;
    rate: number;
}

const currencies: Currency[] = [
    { code: 'USD', name: 'US Dollar', symbol: '$', rate: 1 },
    { code: 'EUR', name: 'Euro', symbol: '€', rate: 0.85 },
    { code: 'GBP', name: 'British Pound', symbol: '£', rate: 0.73 },
    { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', rate: 1.25 },
    { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', rate: 1.35 },
    { code: 'JPY', name: 'Japanese Yen', symbol: '¥', rate: 110 },
    { code: 'INR', name: 'Indian Rupee', symbol: '₹', rate: 75 },
    { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', rate: 5.5 },
];

const plans = [
    {
        name: "Starter",
        originalPrice: 5,
        features: [
            "50 links/month",
            "Basic expiry options",
            "Default subdomain",
            "Basic analytics",
            "Email support",
            "Standard redirects"
        ],
        popular: false,
        color: "from-blue-500 to-blue-600"
    },
    {
        name: "Professional",
        originalPrice: 10,
        features: [
            "Unlimited links",
            "Advanced expiry options",
            "Custom subdomain",
            "Advanced analytics",
            "Priority support",
            "Custom redirects",
            "Password protection",
            "Geo-restrictions"
        ],
        popular: true,
        color: "from-green-500 to-green-600"
    },
    {
        name: "Business",
        originalPrice: 20,
        features: [
            "Everything in Professional",
            "Custom domains",
            "Team collaboration",
            "API access",
            "White-label options",
            "Advanced integrations",
            "Dedicated support",
            "SLA guarantee"
        ],
        popular: false,
        color: "from-purple-500 to-purple-600"
    }
];

export default function PricingPage() {
    const [session, setSession] = useState<Session | null>(null);
    const [selectedCurrency, setSelectedCurrency] = useState<Currency>(currencies[0]);
    const [isAnnual, setIsAnnual] = useState(false);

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

    const handleLogout = async () => {
        await supabase.auth.signOut();
    }

    const formatPrice = (price: number) => {
        const convertedPrice = price * selectedCurrency.rate;
        if (selectedCurrency.code === 'JPY') {
            return `${selectedCurrency.symbol}${Math.round(convertedPrice)}`;
        }
        return `${selectedCurrency.symbol}${convertedPrice.toFixed(2)}`;
    };

    const getAnnualDiscount = (price: number) => {
        return price * 0.8; // 20% discount for annual
    };

    return (
        <div className="bg-black text-white min-h-screen font-sans">
            <main className="max-w-7xl mx-auto py-20 px-4">
                {/* Header */}
                <div className="text-center mb-16">
                    <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent">
                        Simple, Transparent Pricing
                    </h1>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
                        Choose the perfect plan for your needs. All plans include our core features with no hidden fees.
                    </p>
                    
                    {/* Currency Selector */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
                        <div className="flex items-center gap-2">
                            <span className="text-gray-400">Currency:</span>
                            <select
                                value={selectedCurrency.code}
                                onChange={(e) => {
                                    const currency = currencies.find(c => c.code === e.target.value);
                                    if (currency) setSelectedCurrency(currency);
                                }}
                                className="bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                            >
                                {currencies.map(currency => (
                                    <option key={currency.code} value={currency.code}>
                                        {currency.code} ({currency.symbol})
                                    </option>
                                ))}
                            </select>
                        </div>
                        
                        {/* Billing Toggle */}
                        <div className="flex items-center gap-3">
                            <span className={`text-sm ${!isAnnual ? 'text-white' : 'text-gray-400'}`}>Monthly</span>
                            <button
                                onClick={() => setIsAnnual(!isAnnual)}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                    isAnnual ? 'bg-green-500' : 'bg-gray-600'
                                }`}
                            >
                                <span
                                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                        isAnnual ? 'translate-x-6' : 'translate-x-1'
                                    }`}
                                />
                            </button>
                            <span className={`text-sm ${isAnnual ? 'text-white' : 'text-gray-400'}`}>
                                Annual <span className="text-green-400">(Save 20%)</span>
                            </span>
                        </div>
                    </div>
                </div>

                {/* Pricing Cards */}
                <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                    {plans.map((plan, index) => (
                        <div
                            key={plan.name}
                            className={`relative bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl border-2 p-8 transition-all duration-300 hover:scale-105 ${
                                plan.popular 
                                    ? 'border-green-500 shadow-2xl shadow-green-500/20' 
                                    : 'border-gray-700 hover:border-gray-600'
                            }`}
                        >
                            {plan.popular && (
                                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                                    <span className="bg-gradient-to-r from-green-500 to-green-600 text-black font-bold px-4 py-2 rounded-full text-sm">
                                        Most Popular
                                    </span>
                                </div>
                            )}
                            
                            <div className="text-center mb-8">
                                <h3 className="text-2xl font-bold mb-4">{plan.name}</h3>
                                <div className="mb-4">
                                    <span className="text-4xl font-bold">
                                        {formatPrice(isAnnual ? plan.originalPrice * 0.8 : plan.originalPrice)}
                                    </span>
                                    <span className="text-gray-400">/month</span>
                                </div>
                                {isAnnual && (
                                    <p className="text-green-400 text-sm">
                                        Billed annually ({formatPrice(plan.originalPrice * 0.8 * 12)}/year)
                                    </p>
                                )}
                            </div>
                            
                            <ul className="space-y-4 mb-8">
                                {plan.features.map((feature, featureIndex) => (
                                    <li key={featureIndex} className="flex items-center gap-3">
                                        <svg className="w-5 h-5 text-green-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                        <span className="text-gray-300">{feature}</span>
                                    </li>
                                ))}
                            </ul>
                            
                            <button
                                className={`w-full py-3 px-6 rounded-xl font-bold transition-all duration-200 ${
                                    plan.popular
                                        ? 'bg-gradient-to-r from-green-500 to-green-600 text-black hover:from-green-600 hover:to-green-700'
                                        : 'bg-gray-700 text-white hover:bg-gray-600'
                                }`}
                            >
                                {session ? 'Get Started' : 'Sign Up'}
                            </button>
                        </div>
                    ))}
                </div>

                {/* FAQ Section */}
                <div className="mt-20 max-w-4xl mx-auto">
                    <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="bg-gray-900 p-6 rounded-xl">
                            <h3 className="text-lg font-bold mb-3">Can I change my plan anytime?</h3>
                            <p className="text-gray-400">Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.</p>
                        </div>
                        <div className="bg-gray-900 p-6 rounded-xl">
                            <h3 className="text-lg font-bold mb-3">Is there a free trial?</h3>
                            <p className="text-gray-400">Yes, all paid plans come with a 14-day free trial. No credit card required to start.</p>
                        </div>
                        <div className="bg-gray-900 p-6 rounded-xl">
                            <h3 className="text-lg font-bold mb-3">What payment methods do you accept?</h3>
                            <p className="text-gray-400">We accept all major credit cards, PayPal, and bank transfers for annual plans.</p>
                        </div>
                        <div className="bg-gray-900 p-6 rounded-xl">
                            <h3 className="text-lg font-bold mb-3">Can I cancel anytime?</h3>
                            <p className="text-gray-400">Absolutely. You can cancel your subscription at any time with no cancellation fees.</p>
                        </div>
                    </div>
                </div>

                {/* CTA Section */}
                <div className="mt-20 text-center">
                    <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-12 border border-gray-700">
                        <h2 className="text-3xl font-bold mb-4">Ready to get started?</h2>
                        <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
                            Join thousands of businesses using GoneSoon to control their link sharing and boost their marketing campaigns.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <button className="bg-gradient-to-r from-green-500 to-green-600 text-black font-bold py-4 px-8 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200">
                                Start Free Trial
                            </button>
                            <button className="border border-gray-600 text-white font-bold py-4 px-8 rounded-xl hover:border-green-500 hover:text-green-400 transition-all duration-200">
                                Contact Sales
                            </button>
                        </div>
                    </div>
                </div>
            </main>
            
            <footer className="text-center py-10 border-t border-gray-800 mt-20">
                <p className="text-gray-500">&copy; 2025 GoneSoon. All rights reserved.</p>
            </footer>
        </div>
    );
}
