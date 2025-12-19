import type { Context, Config } from "@netlify/functions";

export default async (req: Request, context: Context) => {
    const url = new URL(req.url);
    const symbol = url.searchParams.get("symbol");

    if (!symbol) {
        return new Response(JSON.stringify({ error: "Symbol required" }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
        });
    }

    try {
        // Yahoo Finance Search API for News
        const yahooUrl = `https://query2.finance.yahoo.com/v1/finance/search?q=${symbol}`;

        const response = await fetch(yahooUrl);
        const data = await response.json();

        if (!response.ok) {
            return new Response(JSON.stringify({ error: "Failed to fetch news" }), {
                status: response.status,
                headers: { "Content-Type": "application/json" }
            });
        }

        // Extract news items from the response
        const news = data.news || [];

        return new Response(JSON.stringify({ news }), {
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*",
            },
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: "Internal Server Error" }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
        });
    }
};

export const config: Config = {
    path: "/api/news-proxy",
};
