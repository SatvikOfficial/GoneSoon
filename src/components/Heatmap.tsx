"use client";

import React from 'react';

interface HeatmapProps {
    data: Array<{
        day: number; // 0-6 (Sunday-Saturday)
        hour: number; // 0-23
        clicks: number;
    }>;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

export default function Heatmap({ data }: HeatmapProps) {
    // Create a 2D array for the heatmap
    const heatmapData = Array.from({ length: 7 }, () => Array.from({ length: 24 }, () => 0));
    
    // Fill in the data
    data.forEach(({ day, hour, clicks }) => {
        if (day >= 0 && day < 7 && hour >= 0 && hour < 24) {
            heatmapData[day][hour] = clicks;
        }
    });

    // Find the maximum value for color intensity
    const maxClicks = Math.max(...data.map(d => d.clicks), 1);

    const getColor = (clicks: number) => {
        if (clicks === 0) return 'bg-gray-800';
        const intensity = clicks / maxClicks;
        if (intensity < 0.25) return 'bg-green-900';
        if (intensity < 0.5) return 'bg-green-700';
        if (intensity < 0.75) return 'bg-green-500';
        return 'bg-green-300';
    };

    return (
        <div className="bg-gray-900 p-6 rounded-2xl border border-gray-700/50">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-orange-500/20 rounded-lg">
                    <svg className="w-5 h-5 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 012-2h2a2 2 0 012 2v6m-6 0h6M9 12a5 5 0 015-5h0a5 5 0 015 5v6a2 2 0 01-2 2H6a2 2 0 01-2-2v-6a5 5 0 015-5h0z" />
                    </svg>
                </div>
                <h3 className="text-xl font-bold text-white">Activity Heatmap</h3>
            </div>
            
            <div className="overflow-x-auto">
                <div className="flex gap-2 min-w-max">
                    {/* Day labels */}
                    <div className="flex flex-col gap-2 pt-8">
                        {DAYS.map((day, index) => (
                            <div key={day} className="h-4 w-12 text-xs text-gray-400 text-center">
                                {day}
                            </div>
                        ))}
                    </div>
                    
                    {/* Heatmap grid */}
                    <div className="grid grid-cols-24 gap-1">
                        {/* Hour labels */}
                        <div className="col-span-24 grid grid-cols-24 gap-1 mb-2">
                            {HOURS.map(hour => (
                                <div key={hour} className="h-4 text-xs text-gray-400 text-center">
                                    {hour === 0 ? '12a' : hour === 12 ? '12p' : hour > 12 ? `${hour - 12}p` : `${hour}a`}
                                </div>
                            ))}
                        </div>
                        
                        {/* Heatmap cells */}
                        {heatmapData.map((dayData, dayIndex) => (
                            <React.Fragment key={dayIndex}>
                                {dayData.map((clicks, hourIndex) => (
                                    <div
                                        key={`${dayIndex}-${hourIndex}`}
                                        className={`w-4 h-4 rounded-sm transition-colors ${getColor(clicks)} hover:scale-110 cursor-pointer`}
                                        title={`${DAYS[dayIndex]} ${hourIndex}:00 - ${clicks} clicks`}
                                    />
                                ))}
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            </div>
            
            {/* Legend */}
            <div className="flex items-center justify-center gap-4 mt-6">
                <span className="text-xs text-gray-400">Less</span>
                <div className="flex gap-1">
                    <div className="w-3 h-3 bg-gray-800 rounded-sm"></div>
                    <div className="w-3 h-3 bg-green-900 rounded-sm"></div>
                    <div className="w-3 h-3 bg-green-700 rounded-sm"></div>
                    <div className="w-3 h-3 bg-green-500 rounded-sm"></div>
                    <div className="w-3 h-3 bg-green-300 rounded-sm"></div>
                </div>
                <span className="text-xs text-gray-400">More</span>
            </div>
        </div>
    );
}
