import type { Context, Config } from "@netlify/functions";

export default async (req: Request, context: Context) => {
    const url = new URL(req.url);
    const query = url.searchParams.get("q");
    const lang = url.searchParams.get("lang") || "en-US";
    const region = url.searchParams.get("region") || "US";

    if (!query) {
        return new Response(JSON.stringify({ error: "Query parameter 'q' is required" }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
        });
    }

    try {
        const yahooUrl = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(query)}&lang=${lang}&region=${region}&quotesCount=10&newsCount=0`;

        const response = await fetch(yahooUrl);
        const data = await response.json();

        return new Response(JSON.stringify(data), {
            headers: {
                "Content-Type": "application/json",
                // "Access-Control-Allow-Origin": "*", // Managed by Netlify usually, useful for local dev if needed
            },
        });
    } catch (error) {
        console.error("Search Proxy Error:", error);
        return new Response(JSON.stringify({ error: "Failed to fetch search results" }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
        });
    }
};

export const config: Config = {
    path: "/api/search-proxy",
};
