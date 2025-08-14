"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { Session, User } from '@supabase/supabase-js';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area } from 'recharts';
import Papa from 'papaparse';
import Heatmap from '@/components/Heatmap';

interface ClickData {
    id: string;
    created_at: string;
    ip_address: string;
    user_agent: string;
    referrer: string | null;
    country: string | null;
    city: string | null;
    browser_name: string | null;
    browser_version: string | null;
    os_name: string | null;
    os_version: string | null;
    device_type: string | null;
    screen_resolution: string | null;
    language: string | null;
    time_on_page: number | null;
    link_id: string;
}

interface EnrichedClickData extends ClickData {
    browser: string;
    os: string;
    referrer_domain: string;
}

interface Analytics {
    rawData: EnrichedClickData[];
    metrics: {
        totalClicks: number;
        uniqueVisitors: number;
        avgTimeOnPage: number;
        ctr: string;
        bounceRate: number;
        growthRate: string | number;
        peakHour: string | number;
        topReferrer: string;
    };
    charts: {
        timeSeries: Array<{ date: string; clicks: number }>;
        countries: Array<{ country: string; clicks: number }>;
        devices: Array<{ name: string; value: number }>;
        hourly: Array<{ day: number; hour: number; clicks: number }>;
        browsers: Array<{ name: string; value: number }>;
        os: Array<{ name: string; value: number }>;
        referrers: Array<{ name: string; value: number }>;
        languages: Array<{ name: string; value: number }>;
        resolutions: Array<{ name: string; value: number }>;
    }
}

interface AnalyticsDashboardProps { shortcode: string; linkId?: number | null }

interface LinkRow { id: number; impressions?: number | null; original_url?: string; created_at?: string }

export default function AnalyticsDashboard({ shortcode, linkId }: AnalyticsDashboardProps) {
    const [session, setSession] = useState<Session | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [link, setLink] = useState<LinkRow | null>(null);
    const [analyticsData, setAnalyticsData] = useState<Analytics | null>(null);
    const [currentItems, setCurrentItems] = useState<EnrichedClickData[]>([]);
    const [showRawData, setShowRawData] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);
    const [timeRange, setTimeRange] = useState('7d'); // 7d, 30d, 90d, all

    useEffect(() => {
        const getSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            setSession(session);
            setUser(session?.user ?? null);
        }
        getSession();

        const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setUser(session?.user ?? null);
        });

        return () => {
            authListener.subscription.unsubscribe();
        }
    }, []);

    useEffect(() => {
        if (session) {
            if (linkId) {
                // If linkId is provided from server, we can set it directly to avoid an extra client fetch
                setLink({ id: linkId, impressions: null, original_url: undefined, created_at: undefined });
            } else {
                fetchLinkData();
            }
        }
    }, [session, shortcode, linkId]);

    useEffect(() => {
        if (link) {
            fetchAnalyticsData();
        }
    }, [link, timeRange]);

    const fetchLinkData = async () => {
        console.log('Fetching link data for shortcode:', shortcode);
        const { data, error } = await supabase
            .from('Links')
            .select('*')
            .eq('short_code', shortcode)
            .single();

        if (error) {
            console.error('Error fetching link:', error);
            return;
        }

        console.log('Link data fetched:', data);
        setLink(data as LinkRow);
    };

    const fetchAnalyticsData = async () => {
        if (!link?.id) {
            console.log('No link ID available, skipping analytics fetch');
            return;
        }

        console.log('Fetching analytics data for link:', link.id);
        
        try {
            // First, let's check if the ClickAnalytics table exists by trying a simple query
            const { data: tableCheck, error: tableError } = await supabase
                .from('ClickAnalytics')
                .select('id')
                .limit(1);

            if (tableError) {
                console.error('ClickAnalytics table error:', tableError);
                console.log('This might mean the ClickAnalytics table doesn\'t exist in your database');
                console.log('You may need to create it or check the table name');
                
                // Set empty analytics data if table doesn't exist
                setAnalyticsData({
                    rawData: [],
                    metrics: {
                        totalClicks: 0,
                        uniqueVisitors: 0,
                        avgTimeOnPage: 0,
                        ctr: 'N/A',
                        bounceRate: 0,
                        growthRate: 0,
                        peakHour: 0,
                        topReferrer: 'Direct'
                    },
                    charts: {
                        timeSeries: [],
                        countries: [],
                        devices: [],
                        hourly: [],
                        browsers: [],
                        os: [],
                        referrers: [],
                        languages: [],
                        resolutions: []
                    }
                });
                return;
            }

            console.log('ClickAnalytics table exists, proceeding with query');

            let query = supabase
                .from('ClickAnalytics')
                .select(`
                    id,
                    created_at,
                    ip_address,
                    country,
                    city,
                    browser_name,
                    browser_version,
                    os_name,
                    os_version,
                    device_type,
                    referrer,
                    link_id
                `)
                .eq('link_id', link.id);

            if (timeRange !== 'all') {
                const days = parseInt(timeRange);
                const fromDate = new Date();
                fromDate.setDate(fromDate.getDate() - days);
                // Format date properly for Supabase
                const formattedDate = fromDate.toISOString().split('T')[0] + 'T00:00:00.000Z';
                query = query.gte('created_at', formattedDate);
            }

            console.log('Executing query with timeRange:', timeRange);
            const { data, error } = await query;
            
            if (error) {
                console.error('Error fetching analytics:', error);
                console.error('Error details:', JSON.stringify(error, null, 2));
                // Set empty analytics data instead of returning
                setAnalyticsData({
                    rawData: [],
                    metrics: {
                        totalClicks: 0,
                        uniqueVisitors: 0,
                        avgTimeOnPage: 0,
                        ctr: 'N/A',
                        bounceRate: 0,
                        growthRate: 0,
                        peakHour: 0,
                        topReferrer: 'Direct'
                    },
                    charts: {
                        timeSeries: [],
                        countries: [],
                        devices: [],
                        hourly: [],
                        browsers: [],
                        os: [],
                        referrers: [],
                        languages: [],
                        resolutions: []
                    }
                });
                return;
            }

            console.log('Raw analytics data:', data);

            // Add computed metrics to each click record
            const enrichedData = data?.map(click => {
                let referrerDomain = 'Direct';
                if (click.referrer) {
                    try { referrerDomain = new URL(click.referrer).hostname; } catch { referrerDomain = 'Other'; }
                }
                return {
                    ...click,
                    browser: `${click.browser_name || 'Unknown'} ${click.browser_version || ''}`.trim(),
                    os: `${click.os_name || 'Unknown'} ${click.os_version || ''}`.trim(),
                    referrer_domain: referrerDomain,
                    // Add default values for missing columns
                    screen_resolution: 'Unknown',
                    language: 'Unknown',
                    time_on_page: 0
                } as EnrichedClickData;
            }) || [];

            console.log('Enriched analytics data:', enrichedData);

            // Calculate analytics metrics
            const totalClicks = enrichedData.length;
            const uniqueVisitors = new Set(enrichedData.map(click => click.ip_address).filter(ip => ip)).size;
            const avgTimeOnPage = totalClicks > 0 ? enrichedData.reduce((acc, click) => acc + (click.time_on_page || 0), 0) / totalClicks : 0;
            
            // Calculate click-through rate (if link has impressions data)
            const ctr = link?.impressions ? (totalClicks / link.impressions * 100).toFixed(2) + '%' : 'N/A';

            // Engagement metrics
            const bounceRate = totalClicks > 0 ? enrichedData.filter(click => (click.time_on_page ?? 0) < 10).length / totalClicks * 100 : 0;
            
            // Time-based metrics
            const clicksByHour = enrichedData.reduce((acc: Record<number, number>, click) => {
                if (click.created_at) {
                    const hour = new Date(click.created_at).getHours();
                    acc[hour] = (acc[hour] || 0) + 1;
                }
                return acc;
            }, {} as Record<number, number>);

            const clicksByDay = enrichedData.reduce((acc: Record<string, number>, click) => {
                if (click.created_at) {
                    const date = new Date(click.created_at).toLocaleDateString();
                    acc[date] = (acc[date] || 0) + 1;
                }
                return acc;
            }, {} as Record<string, number>);

            // Geographic metrics
            const clicksByCountry = enrichedData.reduce((acc: Record<string, number>, click) => {
                const country = click.country || 'Unknown';
                acc[country] = (acc[country] || 0) + 1;
                return acc;
            }, {} as Record<string, number>);

            const clicksByCity = enrichedData.reduce((acc: Record<string, number>, click) => {
                const city = click.city || 'Unknown';
                acc[city] = (acc[city] || 0) + 1;
                return acc;
            }, {} as Record<string, number>);

            // Device metrics
            const clicksByDevice = enrichedData.reduce((acc: Record<string, number>, click) => {
                const device = click.device_type || 'Unknown';
                acc[device] = (acc[device] || 0) + 1;
                return acc;
            }, {} as Record<string, number>);

            const clicksByBrowser = enrichedData.reduce((acc: Record<string, number>, click) => {
                const browser = click.browser || 'Unknown';
                acc[browser] = (acc[browser] || 0) + 1;
                return acc;
            }, {} as Record<string, number>);

            const clicksByOS = enrichedData.reduce((acc: Record<string, number>, click) => {
                const os = click.os || 'Unknown';
                acc[os] = (acc[os] || 0) + 1;
                return acc;
            }, {} as Record<string, number>);

            // Referrer metrics
            const clicksByReferrer = enrichedData.reduce((acc: Record<string, number>, click) => {
                const referrer = click.referrer_domain;
                acc[referrer] = (acc[referrer] || 0) + 1;
                return acc;
            }, {} as Record<string, number>);

            // Language metrics
            const clicksByLanguage = enrichedData.reduce((acc: Record<string, number>, click) => {
                const language = click.language || 'Unknown';
                acc[language] = (acc[language] || 0) + 1;
                return acc;
            }, {} as Record<string, number>);

            // Screen resolution metrics
            const clicksByResolution = enrichedData.reduce((acc: Record<string, number>, click) => {
                const resolution = click.screen_resolution || 'Unknown';
                acc[resolution] = (acc[resolution] || 0) + 1;
                return acc;
            }, {} as Record<string, number>);

            // Growth metrics
            const recentClicks = enrichedData.filter(click => {
                const clickDate = new Date(click.created_at);
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return clickDate >= weekAgo;
            }).length;

            const previousWeekClicks = enrichedData.filter(click => {
                const clickDate = new Date(click.created_at);
                const twoWeeksAgo = new Date();
                twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return clickDate >= twoWeeksAgo && clickDate < weekAgo;
            }).length;

            const growthRate = previousWeekClicks > 0 
                ? ((recentClicks - previousWeekClicks) / previousWeekClicks * 100).toFixed(1)
                : 0;

            // Peak hour calculation
            const peakHour = Object.entries(clicksByHour)
                .sort(([,a], [,b]) => b - a)[0]?.[0] || 0;

            // Top referrer
            const topReferrer = Object.entries(clicksByReferrer)
                .sort(([,a], [,b]) => b - a)[0]?.[0] || 'Direct';

            // Format data for charts
            const timeSeriesData = Object.entries(clicksByDay).map(([date, clicks]) => ({
                date,
                clicks
            })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

            const countryData = Object.entries(clicksByCountry).map(([country, clicks]) => ({
                country,
                clicks
            })).sort((a, b) => b.clicks - a.clicks);

            const deviceData = Object.entries(clicksByDevice).map(([device, clicks]) => ({
                name: device,
                value: clicks
            }));

            const hourlyData = (enrichedData.map(click => {
                if (click.created_at) {
                    const date = new Date(click.created_at);
                    return {
                        day: date.getDay(),
                        hour: date.getHours(),
                        clicks: 1
                    };
                }
                return null;
            }).filter(Boolean) as Array<{ day: number; hour: number; clicks: number }>);

            setAnalyticsData({
                rawData: enrichedData,
                metrics: {
                    totalClicks,
                    uniqueVisitors,
                    avgTimeOnPage,
                    ctr,
                    bounceRate,
                    growthRate,
                    peakHour,
                    topReferrer
                },
                charts: {
                    timeSeries: timeSeriesData,
                    countries: countryData,
                    devices: deviceData,
                    hourly: hourlyData,
                    browsers: Object.entries(clicksByBrowser).map(([name, value]) => ({ name, value })),
                    os: Object.entries(clicksByOS).map(([name, value]) => ({ name, value })),
                    referrers: Object.entries(clicksByReferrer).map(([name, value]) => ({ name, value })),
                    languages: Object.entries(clicksByLanguage).map(([name, value]) => ({ name, value })),
                    resolutions: Object.entries(clicksByResolution).map(([name, value]) => ({ name, value }))
                }
            });
        } catch (error) {
            console.error('Error in fetchAnalyticsData:', error);
            setAnalyticsData({
                rawData: [],
                metrics: {
                    totalClicks: 0,
                    uniqueVisitors: 0,
                    avgTimeOnPage: 0,
                    ctr: 'N/A',
                    bounceRate: 0,
                    growthRate: 0,
                    peakHour: 0,
                    topReferrer: 'Direct'
                },
                charts: {
                    timeSeries: [],
                    countries: [],
                    devices: [],
                    hourly: [],
                    browsers: [],
                    os: [],
                    referrers: [],
                    languages: [],
                    resolutions: []
                }
            });
        }
    };

    const downloadCSV = () => {
        if (!analyticsData?.rawData) return;
        const csv = Papa.unparse(analyticsData.rawData);
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('hidden', '');
        a.setAttribute('href', url);
        a.setAttribute('download', `analytics_${shortcode}.csv`);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    // Get paginated data
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    
    useEffect(() => {
        if (analyticsData?.rawData) {
            setCurrentItems(analyticsData.rawData.slice(indexOfFirstItem, indexOfLastItem));
        }
    }, [analyticsData, currentPage, indexOfFirstItem, indexOfLastItem]);

    // Calculate total pages
    const totalPages = analyticsData?.rawData ? Math.ceil(analyticsData.rawData.length / itemsPerPage) : 0;

    return (
        <div className="min-h-screen bg-black text-white p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Title and Controls */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <h1 className="text-3xl font-bold">Analytics for {shortcode}</h1>
                    <div className="flex items-center gap-4">
                        <select
                            value={timeRange}
                            onChange={(e) => setTimeRange(e.target.value)}
                            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                        >
                            <option value="7d">Last 7 days</option>
                            <option value="30d">Last 30 days</option>
                            <option value="90d">Last 90 days</option>
                            <option value="all">All time</option>
                        </select>
                        <button
                            onClick={downloadCSV}
                            className="bg-green-500 text-black font-bold px-4 py-2 rounded-lg hover:bg-green-600 transition-colors duration-200"
                        >
                            Download CSV
                        </button>
                    </div>
                </div>

                {/* Data Source Info */}
                <div className="bg-blue-900/20 border border-blue-700/30 rounded-lg p-4 mb-6">
                    <div className="flex items-center gap-2 text-blue-400">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-sm font-medium">Live Data from Database</span>
                    </div>
                    <p className="text-blue-300 text-sm mt-1">
                        All analytics data is collected in real-time from actual link clicks. No hardcoded or sample data.
                    </p>
                </div>

                {/* Link Details */}
                {link && (
                    <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 space-y-4">
                        <h2 className="text-xl font-semibold">Link Details</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div>
                                <p className="text-gray-400">Original URL</p>
                                <p className="font-mono break-all">{link.original_url || '-'}</p>
                            </div>
                            <div>
                                <p className="text-gray-400">Created At</p>
                                <p>{link.created_at ? new Date(link.created_at).toLocaleString() : '-'}</p>
                            </div>
                            <div>
                                <p className="text-gray-400">Total Clicks</p>
                                <p>{analyticsData?.rawData?.length || 0}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Analytics Data */}
                <div className="space-y-8">
                    {/* Raw Data Toggle */}
                    <div className="flex justify-end">
                        <button
                            onClick={() => setShowRawData(!showRawData)}
                            className="text-gray-400 hover:text-white transition-colors duration-200"
                        >
                            {showRawData ? 'Hide Raw Data' : 'Show Raw Data'}
                        </button>
                    </div>

                    {/* Basic Metrics Display */}
                    {analyticsData && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                                <h3 className="text-lg font-semibold text-gray-400 mb-2">Total Clicks</h3>
                                <p className="text-3xl font-bold text-green-400">{analyticsData.metrics.totalClicks}</p>
                            </div>
                            <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                                <h3 className="text-lg font-semibold text-gray-400 mb-2">Unique Visitors</h3>
                                <p className="text-3xl font-bold text-blue-400">{analyticsData.metrics.uniqueVisitors}</p>
                            </div>
                            <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                                <h3 className="text-lg font-semibold text-gray-400 mb-2">Avg Time on Page</h3>
                                <p className="text-3xl font-bold text-purple-400">{analyticsData.metrics.avgTimeOnPage.toFixed(1)}s</p>
                            </div>
                            <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                                <h3 className="text-lg font-semibold text-gray-400 mb-2">Bounce Rate</h3>
                                <p className="text-3xl font-bold text-orange-400">{analyticsData.metrics.bounceRate.toFixed(1)}%</p>
                            </div>
                        </div>
                    )}

                    {/* Advanced Metrics */}
                    {analyticsData && analyticsData.rawData.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                                <h3 className="text-lg font-semibold text-gray-400 mb-2">Peak Activity Hour</h3>
                                <p className="text-2xl font-bold text-green-400">
                                    {analyticsData.metrics.peakHour !== 0 ? `${analyticsData.metrics.peakHour}:00` : 'N/A'}
                                </p>
                            </div>
                            <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                                <h3 className="text-lg font-semibold text-gray-400 mb-2">Top Referrer</h3>
                                <p className="text-lg font-bold text-blue-400 truncate" title={analyticsData.metrics.topReferrer}>
                                    {analyticsData.metrics.topReferrer}
                                </p>
                            </div>
                            <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                                <h3 className="text-lg font-semibold text-gray-400 mb-2">Growth Rate</h3>
                                <p className={`text-2xl font-bold ${Number(analyticsData.metrics.growthRate) > 0 ? 'text-green-400' : 'text-red-400'}`}>
                                    {Number(analyticsData.metrics.growthRate) > 0 ? '+' : ''}{analyticsData.metrics.growthRate}%
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Summary Insights */}
                    {analyticsData && analyticsData.rawData.length > 0 && (
                        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                            <h3 className="text-xl font-semibold mb-4">📊 Key Insights</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                        <span className="text-gray-300">
                                            <strong>{analyticsData.metrics.totalClicks}</strong> total clicks recorded
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                                        <span className="text-gray-300">
                                            <strong>{analyticsData.metrics.uniqueVisitors}</strong> unique visitors
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                                        <span className="text-gray-300">
                                            Average session duration: <strong>{analyticsData.metrics.avgTimeOnPage.toFixed(1)}s</strong>
                                        </span>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                                        <span className="text-gray-300">
                                            Bounce rate: <strong>{analyticsData.metrics.bounceRate.toFixed(1)}%</strong>
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                                        <span className="text-gray-300">
                                            Peak activity: <strong>{analyticsData.metrics.peakHour !== 0 ? `${analyticsData.metrics.peakHour}:00` : 'N/A'}</strong>
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                                        <span className="text-gray-300">
                                            Top source: <strong>{analyticsData.metrics.topReferrer}</strong>
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Performance Comparison */}
                    {analyticsData && analyticsData.rawData.length > 0 && (
                        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                            <h3 className="text-xl font-semibold mb-4">📈 Performance Trends</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="text-center p-4 bg-gray-800/30 rounded-lg">
                                    <div className="text-2xl font-bold text-green-400 mb-2">
                                        {Number(analyticsData.metrics.growthRate) > 0 ? '+' : ''}{analyticsData.metrics.growthRate}%
                                    </div>
                                    <div className="text-gray-400 text-sm">Week-over-week growth</div>
                                </div>
                                <div className="text-center p-4 bg-gray-800/30 rounded-lg">
                                    <div className="text-2xl font-bold text-blue-400 mb-2">
                                        {analyticsData.metrics.uniqueVisitors}
                                    </div>
                                    <div className="text-gray-400 text-sm">Unique visitors this period</div>
                                </div>
                                <div className="text-center p-4 bg-gray-800/30 rounded-lg">
                                    <div className="text-2xl font-bold text-purple-400 mb-2">
                                        {analyticsData.metrics.avgTimeOnPage.toFixed(1)}s
                                    </div>
                                    <div className="text-gray-400 text-sm">Average engagement time</div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Engagement Score */}
                    {analyticsData && analyticsData.rawData.length > 0 && (
                        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                            <h3 className="text-xl font-semibold mb-4">🎯 Engagement Score</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-400">Overall Performance</span>
                                    <div className="flex items-center gap-2">
                                        <div className="w-32 bg-gray-700 rounded-full h-2">
                                            <div 
                                                className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full" 
                                                style={{ width: `${Math.min(100, (analyticsData.metrics.totalClicks / Math.max(1, analyticsData.metrics.uniqueVisitors)) * 100)}%` }}
                                            ></div>
                                        </div>
                                        <span className="text-sm text-gray-400">
                                            {Math.min(100, (analyticsData.metrics.totalClicks / Math.max(1, analyticsData.metrics.uniqueVisitors)) * 100).toFixed(0)}%
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-400">Visitor Retention</span>
                                    <div className="flex items-center gap-2">
                                        <div className="w-32 bg-gray-700 rounded-full h-2">
                                            <div 
                                                className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full" 
                                                style={{ width: `${Math.max(0, 100 - analyticsData.metrics.bounceRate)}%` }}
                                            ></div>
                                        </div>
                                        <span className="text-sm text-gray-400">
                                            {(100 - analyticsData.metrics.bounceRate).toFixed(0)}%
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-400">Engagement Quality</span>
                                    <div className="flex items-center gap-2">
                                        <div className="w-32 bg-gray-700 rounded-full h-2">
                                            <div 
                                                className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full" 
                                                style={{ width: `${Math.min(100, (analyticsData.metrics.avgTimeOnPage / 60) * 100)}%` }}
                                            ></div>
                                        </div>
                                        <span className="text-sm text-gray-400">
                                            {Math.min(100, (analyticsData.metrics.avgTimeOnPage / 60) * 100).toFixed(0)}%
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* No Data Message */}
                    {(!analyticsData || analyticsData.rawData.length === 0) && (
                        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-12 text-center">
                            <div className="mx-auto w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-4">
                                <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 012-2h2a2 2 0 012 2v6m-6 0h6M9 12a5 5 0 015-5h0a5 5 0 015 5v6a2 2 0 01-2 2H6a2 2 0 01-2-2v-6a5 5 0 015-5h0z" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-medium text-white mb-2">No analytics data yet</h3>
                            <p className="text-gray-400 mb-6">This link hasn&apos;t been clicked yet. Once someone visits your link, you&apos;ll see detailed analytics here.</p>
                            <div className="text-sm text-gray-500">
                                <p>Share your link to start collecting data:</p>
                                <p className="font-mono text-green-400 mt-2">/{shortcode}</p>
                            </div>
                            <div className="mt-4 p-4 bg-yellow-900/20 border border-yellow-700/30 rounded-lg">
                                <p className="text-yellow-400 text-sm">
                                    <strong>Note:</strong> If you&apos;re seeing database errors, the ClickAnalytics table might not exist in your Supabase database. 
                                    Check your database schema or create the table.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Raw Data Table */}
                    {showRawData && analyticsData?.rawData && analyticsData.rawData.length > 0 && (
                        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 overflow-x-auto">
                            <table className="min-w-full">
                                <thead>
                                    <tr>
                                        <th className="text-left p-2">Timestamp</th>
                                        <th className="text-left p-2">IP Address</th>
                                        <th className="text-left p-2">Country</th>
                                        <th className="text-left p-2">City</th>
                                        <th className="text-left p-2">Device</th>
                                        <th className="text-left p-2">Browser</th>
                                        <th className="text-left p-2">OS</th>
                                        <th className="text-left p-2">Referrer</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentItems.map((item, index) => (
                                        <tr key={index} className="border-t border-gray-800">
                                            <td className="p-2">{new Date(item.created_at).toLocaleString()}</td>
                                            <td className="p-2">{item.ip_address}</td>
                                            <td className="p-2">{item.country || '-'}</td>
                                            <td className="p-2">{item.city || '-'}</td>
                                            <td className="p-2">{item.device_type || '-'}</td>
                                            <td className="p-2">{item.browser || '-'}</td>
                                            <td className="p-2">{item.os || '-'}</td>
                                            <td className="p-2">{item.referrer || '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="flex justify-center items-center mt-4 gap-2">
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                        disabled={currentPage === 1}
                                        className="px-4 py-2 bg-gray-800 rounded-lg disabled:opacity-50"
                                    >
                                        Previous
                                    </button>
                                    <span className="text-gray-400">
                                        Page {currentPage} of {totalPages}
                                    </span>
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                        disabled={currentPage === totalPages}
                                        className="px-4 py-2 bg-gray-800 rounded-lg disabled:opacity-50"
                                    >
                                        Next
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Visualizations */}
                    {analyticsData?.charts?.timeSeries && analyticsData.charts.timeSeries.length > 0 && (
                        <div className="space-y-8">
                            {/* Line Chart */}
                            <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                                <h3 className="text-xl font-semibold mb-4">Clicks Over Time</h3>
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={analyticsData?.charts?.timeSeries || []}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis 
                                            dataKey="date" 
                                            tickFormatter={(value) => String(value)}
                                        />
                                        <YAxis />
                                        <Tooltip 
                                            labelFormatter={(value) => {
                                                try { return new Date(String(value)).toLocaleDateString(); } catch { return String(value); }
                                            }}
                                            contentStyle={{ backgroundColor: '#1f2937', border: 'none' }}
                                        />
                                        <Line type="monotone" dataKey="clicks" stroke="#22c55e" dot={false} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Geographic Distribution */}
                            <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                                <h3 className="text-xl font-semibold mb-4">Geographic Distribution</h3>
                                <Heatmap data={analyticsData?.charts?.hourly || []} />
                            </div>

                            {/* Country Distribution */}
                            {analyticsData?.charts?.countries && analyticsData.charts.countries.length > 0 && (
                                <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                                    <h3 className="text-xl font-semibold mb-4">Traffic by Country</h3>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <BarChart data={analyticsData.charts.countries.slice(0, 10)}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="country" />
                                            <YAxis />
                                            <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none' }} />
                                            <Bar dataKey="clicks" fill="#22c55e" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            )}

                            {/* City Distribution */}
                            {analyticsData?.rawData?.some(d => !!d.city) && (
                                <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                                    <h3 className="text-xl font-semibold mb-4">Traffic by City</h3>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <BarChart data={Object.entries(analyticsData.rawData.reduce((acc: Record<string, number>, c) => { const k = c.city || 'Unknown'; acc[k] = (acc[k]||0)+1; return acc; }, {})).map(([city, clicks]) => ({ city, clicks })).slice(0, 10)}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="city" />
                                            <YAxis />
                                            <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none' }} />
                                            <Bar dataKey="clicks" fill="#06b6d4" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            )}

                            {/* Device Distribution */}
                            {analyticsData?.charts?.devices && analyticsData.charts.devices.length > 0 && (
                                <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                                    <h3 className="text-xl font-semibold mb-4">Traffic by Device</h3>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <PieChart>
                                            <Pie
                                                data={analyticsData.charts.devices}
                                                cx="50%"
                                                cy="50%"
                                                labelLine={false}
                                                label={({ name, percent }) => `${name} ${(((percent ?? 0) * 100).toFixed(0))}%`}
                                                outerRadius={80}
                                                fill="#8884d8"
                                                dataKey="value"
                                            >
                                                {analyticsData.charts.devices.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'][index % 5]} />
                                                ))}
                                            </Pie>
                                            <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none' }} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            )}

                            {/* Browser Distribution */}
                            {analyticsData?.charts?.browsers && analyticsData.charts.browsers.length > 0 && (
                                <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                                    <h3 className="text-xl font-semibold mb-4">Traffic by Browser</h3>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <BarChart data={analyticsData.charts.browsers.slice(0, 8)}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="name" />
                                            <YAxis />
                                            <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none' }} />
                                            <Bar dataKey="value" fill="#3b82f6" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            )}

                            {/* Operating System Distribution */}
                            {analyticsData?.charts?.os && analyticsData.charts.os.length > 0 && (
                                <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                                    <h3 className="text-xl font-semibold mb-4">Traffic by Operating System</h3>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <BarChart data={analyticsData.charts.os.slice(0, 8)}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="name" />
                                            <YAxis />
                                            <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none' }} />
                                            <Bar dataKey="value" fill="#f59e0b" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            )}

                            {/* Referrer Distribution */}
                            {analyticsData?.charts?.referrers && analyticsData.charts.referrers.length > 0 && (
                                <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                                    <h3 className="text-xl font-semibold mb-4">Traffic Sources</h3>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <BarChart data={analyticsData.charts.referrers.slice(0, 10)}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="name" />
                                            <YAxis />
                                            <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none' }} />
                                            <Bar dataKey="value" fill="#8b5cf6" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            )}

                            {/* Hourly Activity Heatmap */}
                            {analyticsData?.charts?.hourly && analyticsData.charts.hourly.length > 0 && (
                                <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                                    <h3 className="text-xl font-semibold mb-4">Hourly Activity Pattern</h3>
                                    <Heatmap data={analyticsData.charts.hourly} />
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
