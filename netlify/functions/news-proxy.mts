import type { Context, Config } from "@netlify/functions";

export default async (req: Request, context: Context) => {
    const url = new URL(req.url);
    const symbol = url.searchParams.get("symbol");

    if (!symbol) {
        return new Response(JSON.stringify({ error: "Symbol required", news: [] }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
        });
    }

    try {
        // Simple Yahoo Finance search
        const yahooUrl = `https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(symbol)}`;

        const response = await fetch(yahooUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Accept': 'application/json',
            }
        });

        if (!response.ok) {
            return new Response(JSON.stringify({ error: "API error", news: [] }), {
                status: 200,
                headers: {
                    "Content-Type": "application/json",
                    "Access-Control-Allow-Origin": "*",
                }
            });
        }

        const data = await response.json();
        const news = data.news || [];

        return new Response(JSON.stringify({ news }), {
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*",
            },
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: "Internal error", news: [] }), {
            status: 200,
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*",
            },
        });
    }
};

export const config: Config = {
    path: "/api/news-proxy",
};
