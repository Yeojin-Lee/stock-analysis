import axios from 'axios';

export interface FinancialData {
    revenue_estimate: string;
    profit_trend: string;
    analysis: string;
    raw_revenue?: string[];
    raw_profit?: string[];
    error?: string;
}

export const fetchFinancialData = async (ticker: string): Promise<FinancialData | null> => {
    try {
        // Only for Korean stocks
        if (!ticker.endsWith('.KS') && !ticker.endsWith('.KQ')) {
            console.log(`[FinancialService] Skipping non-Korean stock: ${ticker}`);
            return null;
        }

        console.log(`[FinancialService] Fetching FnGuide data for: ${ticker}`);

        const response = await axios.get(`/api/fnguide-proxy?symbol=${ticker}`);

        // Basic validation to ensure we didn't get html (Vite fallback)
        if (typeof response.data === 'string' && response.data.trim().startsWith('<')) {
            throw new Error("Invalid response (HTML)");
        }

        console.log(`[FinancialService] ✅ Received data:`, response.data);
        return response.data;
    } catch (error) {
        console.error(`[FinancialService] ❌ Failed to fetch FnGuide data for ${ticker}:`, error);
        return null;
    }
};
