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
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl border border-gray-700/50 overflow-hidden p-6">
                    <Heatmap data={heatmapData} />
                </div>
            </div>
        </div>
    );
}
