import { supabase } from "@/lib/supabaseClient";
import AnalyticsDashboard from "@/components/AnalyticsDashboard";

interface Link {
    id: number;
    short_code: string;
    original_url: string;
    created_at: string;
    user_id: string;
    is_disabled: boolean;
}

interface PageProps {
    params: Promise<{ shortcode: string }>;
}

export default async function AnalyticsPage({ params }: PageProps) {
    const { shortcode } = await params;
    

    try {
        // Get the link data
        const { data } = await supabase
            .from("Links")
            .select("id, short_code, original_url, created_at, user_id, is_disabled")
            .eq("short_code", shortcode)
            .single();

        // Return the analytics dashboard with the full link data
        return <AnalyticsDashboard shortcode={shortcode} linkId={data?.id ?? null} linkData={data} />;
    } catch (error) {
        // If anything fails, return with default link and empty analytics
        return <AnalyticsDashboard shortcode={shortcode} linkId={null} linkData={null} />;
    }
}