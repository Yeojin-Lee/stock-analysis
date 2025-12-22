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
        // Only for Korean stocks (digits + .KS or .KQ)
        // Basic check: if it contains .KS or .KQ
        if (!ticker.endsWith('.KS') && !ticker.endsWith('.KQ')) {
            return null;
        }

        const response = await axios.get(`/api/fnguide-proxy?symbol=${ticker}`);

        // Basic validation to ensure we didn't true html (Vite fallback)
        if (typeof response.data === 'string' && response.data.trim().startsWith('<')) {
            throw new Error("Invalid response (HTML)");
        }

        return response.data;
    } catch (error) {
        console.warn("FnGuide proxy failed, falling back to mock data:", error);

        // Mock Data Fallback for Demo/Local Dev
        if (ticker.startsWith("005930")) { // Samsung
            return {
                revenue_estimate: "3,278,271",
                profit_trend: "유지",
                analysis: "최근 3년 영업이익이 보합 추세에 있습니다."
            };
        }
        if (ticker.startsWith("228670")) { // Ray
            return {
                revenue_estimate: "1,500",
                profit_trend: "증가",
                analysis: "최근 3년 영업이익이 증가 추세에 있습니다."
            };
        }

        return null;
    }
};
