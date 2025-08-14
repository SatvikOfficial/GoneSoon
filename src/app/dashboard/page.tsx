"use client"; // ←←← THIS MUST BE THE VERY FIRST LINE

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { Session, User } from '@supabase/supabase-js';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import ConfirmationModal from '@/components/ConfirmationModal';
import QRCodeDisplay from '@/components/QRCodeDisplay';
import Modal from '@/components/Modal';

interface ClickAnalytics {
    id: number;
    link_id: number;
    created_at: string;
}

interface Link {
    id: number;
    created_at: string;
    short_code: string;
    original_url: string;
    is_disabled: boolean;
    ClickAnalytics: ClickAnalytics[];
}

export default function DashboardPage() {
    const [session, setSession] = useState<Session | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [links, setLinks] = useState<Link[]>([]);
    const [sortedLinks, setSortedLinks] = useState<Link[]>([]);
    const [showDisableModal, setShowDisableModal] = useState(false);
    const [showQRModal, setShowQRModal] = useState(false);
    const [selectedLink, setSelectedLink] = useState<Link | null>(null);
    const [sortOption, setSortOption] = useState('created_at');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const getSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            setSession(session);
            setUser(session?.user ?? null);
        };
        getSession();

        const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setUser(session?.user ?? null);
        });

        return () => {
            authListener.subscription.unsubscribe();
        };
    }, []);

    useEffect(() => {
        const getLinks = async () => {
            if (user) {
                const { data, error } = await supabase
                    .from("Links")
                    .select("*, ClickAnalytics(*)")
                    .eq("user_id", user.id);
                if (error) {
                    console.error("Error fetching links:", error);
                } else {
                    setLinks(data);
                    setSortedLinks(data);
                }
            }
        };
        getLinks();
    }, [user]);

    const handleDisableLink = async (linkId: number, isDisabled: boolean) => {
        setIsLoading(true);
        const { error } = await supabase
            .from("Links")
            .update({ is_disabled: !isDisabled })
            .eq("id", linkId);

        if (error) {
            console.error("Error updating link:", error);
        } else {
            setLinks(links.map(link => link.id === linkId ? { ...link, is_disabled: !isDisabled } : link));
        }
        setIsLoading(false);
    };

    const handleDisableClick = (link: Link) => {
        setSelectedLink(link);
        setShowDisableModal(true);
    };

    useEffect(() => {
        const sorted = [...links];
        if (sortOption === 'created_at') {
            sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        } else if (sortOption === 'clicks') {
            sorted.sort((a, b) => b.ClickAnalytics.length - a.ClickAnalytics.length);
        }
        setSortedLinks(sorted);
    }, [sortOption, links]);

    if (!session) {
        return (
            <div className="bg-black text-white min-h-screen font-sans flex items-center justify-center">
                <main className="text-center">
                    <p className="text-lg text-gray-400 mt-4">Please login to view your dashboard.</p>
                    <Link href="/login" className="mt-8 inline-block bg-green-500 text-black font-bold py-3 px-6 rounded-full hover:bg-green-600 transition-colors">Login</Link>
                </main>
            </div>
        );
    }

    return (
        <div className="bg-black text-white min-h-screen font-sans">
            <main className="max-w-7xl mx-auto py-20 px-4 sm:px-6 lg:px-8">
                {/* Header Section */}
                <div className="mb-8 sm:mb-12">
                    <div className="flex flex-col sm:flex-row items-center gap-4 mb-6 text-center sm:text-left">
                        <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl">
                            <svg className="w-8 h-8 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 012-2h2a2 2 0 012 2v6m-6 0h6M9 12a5 5 0 015-5h0a5 5 0 015 5v6a2 2 0 01-2 2H6a2 2 0 01-2-2v-6a5 5 0 015-5h0z" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-3xl sm:text-4xl font-bold">Dashboard</h1>
                            <p className="text-gray-400 mt-2 text-sm sm:text-base">Manage your short links and track their performance</p>
                        </div>
                    </div>
                    
                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
                        <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-4 sm:p-6 rounded-2xl border border-gray-700/50">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-400 text-sm font-medium">Total Links</p>
                                    <p className="text-2xl sm:text-3xl font-bold text-white mt-1">{links.length}</p>
                                </div>
                                <div className="p-2 sm:p-3 bg-blue-500/20 rounded-xl">
                                    <svg className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                        
                        <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-2xl border border-gray-700/50">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-400 text-sm font-medium">Active Links</p>
                                    <p className="text-3xl font-bold text-white mt-1">{links.filter(link => !link.is_disabled).length}</p>
                                </div>
                                <div className="p-3 bg-green-500/20 rounded-xl">
                                    <svg className="w-6 h-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                        
                        <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-2xl border border-gray-700/50">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-400 text-sm font-medium">Disabled Links</p>
                                    <p className="text-3xl font-bold text-white mt-1">{links.filter(link => link.is_disabled).length}</p>
                                </div>
                                <div className="p-3 bg-red-500/20 rounded-xl">
                                    <svg className="w-6 h-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Links Table */}
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl border border-gray-700/50 overflow-hidden shadow-2xl">
                    <div className="px-6 py-4 border-b border-gray-700/50">
                        <h2 className="text-xl font-bold text-white">Your Links</h2>
                        <div className="relative">
                            <select 
                                value={sortOption}
                                onChange={(e) => setSortOption(e.target.value)}
                                className="bg-gray-800 text-white border border-gray-700 rounded-md px-3 py-2"
                            >
                                <option value="created_at">Most recent</option>
                                <option value="clicks">Most popular</option>
                            </select>
                        </div>
                        <p className="text-gray-400 text-sm mt-1">Manage and monitor your short links</p>
                    </div>
                    
                    {links.length === 0 ? (
                        <div className="p-12 text-center">
                            <div className="mx-auto w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-4">
                                <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-medium text-white mb-2">No links yet</h3>
                            <p className="text-gray-400 mb-6">Create your first short link to get started</p>
                            <Link 
                                href="/" 
                                className="inline-flex items-center gap-2 bg-green-500 text-black font-bold py-3 px-6 rounded-xl hover:bg-green-600 transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                Create First Link
                            </Link>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[768px]">
                                <thead>
                                    <tr className="border-b border-gray-700/50">
                                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300">Short Code</th>
                                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300">Original URL</th>
                                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300">Date</th>
                                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300">Status</th>
                                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sortedLinks.map(link => (
                                        <tr key={link.id} className={`border-b border-gray-700/30 hover:bg-gray-800/30 transition-colors ${link.is_disabled ? 'opacity-60' : ''}`}>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 bg-gray-800 rounded-lg">
                                                        <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                                        </svg>
                                                    </div>
                                                    <a 
                                                        href={`/${link.short_code}`} 
                                                        target="_blank" 
                                                        rel="noopener noreferrer" 
                                                        className="text-green-400 hover:text-green-300 transition-colors font-medium whitespace-nowrap"
                                                    >
                                                        {link.short_code}
                                                    </a>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="max-w-[200px] sm:max-w-xs truncate text-gray-300" title={link.original_url}>
                                                    {link.original_url}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-gray-300">{formatDistanceToNow(new Date(link.created_at))} ago</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${
                                                    link.is_disabled 
                                                        ? 'bg-red-500/20 text-red-400' 
                                                        : 'bg-green-500/20 text-green-400'
                                                }`}>
                                                    <div className={`w-2 h-2 rounded-full ${
                                                        link.is_disabled ? 'bg-red-400' : 'bg-green-400'
                                                    }`}></div>
                                                    {link.is_disabled ? 'Disabled' : 'Active'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                                                    <Link 
                                                        href={`/dashboard/${link.short_code}`} 
                                                        className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors text-sm font-medium"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 012-2h2a2 2 0 012 2v6m-6 0h6M9 12a5 5 0 015-5h0a5 5 0 015 5v6a2 2 0 01-2 2H6a2 2 0 01-2-2v-6a5 5 0 015-5h0z" />
                                                        </svg>
                                                        <span className="hidden sm:inline">Analytics</span>
                                                    </Link>
                                                    <button 
                                                        onClick={() => handleDisableClick(link)}
                                                        disabled={isLoading}
                                                        className={`inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
                                                            link.is_disabled
                                                                ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                                                                : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                                                        } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                    >
                                                        {isLoading ? (
                                                            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={link.is_disabled ? "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" : "M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"} />
                                                            </svg>
                                                        )}
                                                        <span className="hidden sm:inline">{link.is_disabled ? 'Enable' : 'Disable'}</span>
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setSelectedLink(link);
                                                            setShowQRModal(true);
                                                        }}
                                                        className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 bg-gray-700/50 text-gray-300 rounded-lg hover:bg-gray-700/70 transition-colors text-sm font-medium"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v-4m6 6v4m-6-4h6m-6 4h6M4 12h4m12 0h4M4 4h4m12 0h4M4 20h4m12 0h4" />
                                                        </svg>
                                                        <span className="hidden sm:inline">QR Code</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>

            {/* QR Code Modal */}
            <Modal
                isOpen={showQRModal}
                onClose={() => setShowQRModal(false)}
                title="QR Code"
            >
                {selectedLink && (
                    <QRCodeDisplay
                        url={`${window.location.origin}/${selectedLink.short_code}`}
                        shortcode={selectedLink.short_code}
                    />
                )}
            </Modal>

            {/* Disable Link Confirmation Modal */}
            <ConfirmationModal
                isOpen={showDisableModal}
                onClose={() => setShowDisableModal(false)}
                onConfirm={() => selectedLink && handleDisableLink(selectedLink.id, selectedLink.is_disabled)}
                title={selectedLink?.is_disabled ? "Enable Link" : "Disable Link"}
                message={selectedLink?.is_disabled 
                    ? `Are you sure you want to enable the link "${selectedLink?.short_code}"? It will become active again.`
                    : `Are you sure you want to disable the link "${selectedLink?.short_code}"? It will no longer be accessible.`
                }
                confirmText={selectedLink?.is_disabled ? "Enable" : "Disable"}
                cancelText="Cancel"
                type={selectedLink?.is_disabled ? "info" : "warning"}
            />
        </div>
    );
}
