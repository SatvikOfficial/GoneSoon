"use client";

import { useState } from 'react';
import Heatmap from './Heatmap';

interface Link {
    id: number;
    short_code: string;
    original_url: string;
    user_id: string;
    is_disabled: boolean;
    created_at: string;
}

interface Analytics {
    created_at: string;
    browser: string;
    os: string;
    device: string;
    location: string;
    referrer: string;
}

interface HeatmapData {
    day: number;
    hour: number;
    clicks: number;
}

interface AnalyticsViewProps {
    link: Link;
    analytics: Analytics[];
}

export default function AnalyticsView({ link, analytics }: AnalyticsViewProps) {
    if (!link || !link.original_url || !link.created_at) {
        return null; // Don't render if we don't have the required data
    }

    // Transform analytics data for the heatmap
    const heatmapData = analytics.reduce<HeatmapData[]>((acc, visit) => {
        const date = new Date(visit.created_at);
        const existingEntry = acc.find(entry => entry.day === date.getDay() && entry.hour === date.getHours());
        
        if (existingEntry) {
            existingEntry.clicks++;
        } else {
            acc.push({ day: date.getDay(), hour: date.getHours(), clicks: 1 });
        }
        return acc;
    }, []);

    return (
        <div className="bg-black text-white min-h-screen font-sans p-8">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold mb-8">Analytics for {link.original_url}</h1>
                
                {/* Link Details */}
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl border border-gray-700/50 overflow-hidden p-6 mb-8">
                    <h2 className="text-xl font-semibold mb-4">Link Details</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-gray-400">Original URL</p>
                            <p className="text-white break-all">{link.original_url || '-'}</p>
                        </div>
                        <div>
                            <p className="text-gray-400">Created At</p>
                            <p className="text-white">{new Date(link.created_at).toLocaleString() || '-'}</p>
                        </div>
                    </div>
                </div>

                {/* Traffic by Location */}
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl border border-gray-700/50 overflow-hidden p-6 mb-8">
                    <h2 className="text-xl font-semibold mb-4">Traffic by Location</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <h3 className="text-lg font-medium mb-2">By Country</h3>
                            {Object.entries(
                                analytics.reduce((acc, curr) => {
                                    const country = curr.location?.split(', ')[1] || 'Unknown';
                                    acc[country] = (acc[country] || 0) + 1;
                                    return acc;
                                }, {} as Record<string, number>)
                            )
                                .sort(([,a], [,b]) => b - a)
                                .map(([country, count]) => (
                                    <div key={country} className="flex justify-between items-center mb-2">
                                        <span>{country}</span>
                                        <span className="text-gray-400">{count} visits</span>
                                    </div>
                                ))
                            }
                        </div>
                        <div>
                            <h3 className="text-lg font-medium mb-2">By City</h3>
                            {Object.entries(
                                analytics.reduce((acc, curr) => {
                                    const city = curr.location?.split(', ')[0] || 'Unknown';
                                    acc[city] = (acc[city] || 0) + 1;
                                    return acc;
                                }, {} as Record<string, number>)
                            )
                                .sort(([,a], [,b]) => b - a)
                                .map(([city, count]) => (
                                    <div key={city} className="flex justify-between items-center mb-2">
                                        <span>{city}</span>
                                        <span className="text-gray-400">{count} visits</span>
                                    </div>
                                ))
                            }
                        </div>
                    </div>
                </div>

                {/* Heatmap */}
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl border border-gray-700/50 overflow-hidden p-6">
                    <h2 className="text-xl font-semibold mb-4">Traffic Heatmap</h2>
                    <Heatmap data={heatmapData} />
                </div>
            </div>
        </div>
    );
}
