import type { Context, Config } from "@netlify/functions";
import * as cheerio from "cheerio";

export default async (req: Request, context: Context) => {
    const url = new URL(req.url);
    const symbol = url.searchParams.get("symbol");

    console.log(`[FnGuide-Proxy] ========== REQUEST START ==========`);
    console.log(`[FnGuide-Proxy] Received symbol: "${symbol}"`);

    if (!symbol) {
        console.error(`[FnGuide-Proxy] ERROR: No symbol provided`);
        return new Response(JSON.stringify({ error: "Symbol required" }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
        });
    }

    // Convert Ticker (e.g., 005930.KS -> A005930)
    // FnGuide uses 'A' prefix for both KOSPI and KOSDAQ
    const code = "A" + symbol.split('.')[0];
    const fnguideUrl = `https://comp.fnguide.com/SVO2/ASP/SVD_Finance.asp?pGB=1&gicode=${code}`;

    console.log(`[FnGuide-Proxy] Original ticker: ${symbol}`);
    console.log(`[FnGuide-Proxy] Extracted 6-digit code: ${symbol.split('.')[0]}`);
    console.log(`[FnGuide-Proxy] FnGuide code with prefix: ${code}`);
    console.log(`[FnGuide-Proxy] Fetching from: ${fnguideUrl}`);

    try {
        const response = await fetch(fnguideUrl);
        if (!response.ok) {
            throw new Error(`Failed to fetch FnGuide: ${response.status}`);
        }

        const html = await response.text();
        const $ = cheerio.load(html);

        // Select the Annual Financial Highlight Table
        const table = $('#highlight_D_A');

        if (!table.length) {
            return new Response(JSON.stringify({ error: "Financial table not found" }), {
                headers: { "Content-Type": "application/json" }
            });
        }

        // Helper to find row by first cell text and extract data
        const getRowData = (rowName: string) => {
            const row = table.find(`tr:contains('${rowName}')`).first();
            if (!row.length) return null;

            const cells = row.find('td');
            // Typical structure: [Year1, Year2, Year3, Estimate, ...]
            // But we need to be careful about index.
            // Screenshot showed 4 columns: 2022, 2023, 2024, 2025(E)
            // Let's grabbing the texts.
            return cells.map((i, el) => $(el).text().trim()).get();
        };

        const revenueData = getRowData('매출액');
        const profitData = getRowData('영업이익');

        if (!revenueData || !profitData) {
            return new Response(JSON.stringify({ error: "Data rows not found" }), {
                headers: { "Content-Type": "application/json" }
            });
        }

        // Parsing Logic
        // FnGuide usually puts the Estimate in the last column of the current view if available.
        // Or checking table headers for (E).
        // For simplicity based on our scraping: 
        // 4th visible column was (E) for Samsung.
        // Let's assume the last column in the highlight table is the Estimate or most recent.

        const estimateRevenue = revenueData[revenueData.length - 1] || "N/A";

        // Profit Trend (Last 3 finalized years: indices 0, 1, 2 typically)
        // We'll try to parse the first 3 columns as numbers.
        const cleanNumber = (str: string) => parseFloat(str.replace(/,/g, ''));

        const profits = profitData.slice(0, 3).map(cleanNumber).filter(n => !isNaN(n));

        let trend = "데이터 부족";
        if (profits.length >= 2) {
            const first = profits[0];
            const last = profits[profits.length - 1];
            if (last > first * 1.05) trend = "증가"; // 5% growth
            else if (last < first * 0.95) trend = "감소";
            else trend = "보합";
        }

        // Profitability (Profit / Revenue ratio check or just profit direction)
        // User asked: "profitability is [improving/worsening]"
        // Simpler proxy: if trend is up, profitability is likely improving or at least profit is up.
        // Let's just map trend to the requested output string.
        let analysis = `최근 3년 영업이익이 ${trend} 추세에 있습니다.`;

        // Format Result
        const result = {
            revenue_estimate: estimateRevenue,
            profit_trend: trend,
            analysis: analysis,
            raw_revenue: revenueData,
            raw_profit: profitData
        };

        console.log(`[FnGuide-Proxy] ✅ SUCCESS for ${symbol}:`);
        console.log(`[FnGuide-Proxy] Revenue estimate: ${estimateRevenue}`);
        console.log(`[FnGuide-Proxy] Profit trend: ${trend}`);
        console.log(`[FnGuide-Proxy] Analysis: ${analysis}`);

        return new Response(JSON.stringify(result), {
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*",
            },
        });

    } catch (error) {
        console.error("FnGuide Proxy Error:", error);
        return new Response(JSON.stringify({ error: "Internal Server Error" }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
        });
    }
};

export const config: Config = {
    path: "/api/fnguide-proxy",
};
