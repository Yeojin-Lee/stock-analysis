import type { Context, Config } from "@netlify/functions";

export default async (req: Request, context: Context) => {
    const url = new URL(req.url);
    const symbol = url.searchParams.get("symbol");
    const isKorean = url.searchParams.get("isKorean") === "true";

    console.log(`[NEWS-PROXY] ========== REQUEST START ==========`);
    console.log(`[NEWS-PROXY] Received symbol: "${symbol}"`);
    console.log(`[NEWS-PROXY] Is Korean: ${isKorean}`);
    console.log(`[NEWS-PROXY] Symbol type: ${typeof symbol}`);
    console.log(`[NEWS-PROXY] Symbol length: ${symbol?.length}`);

    if (!symbol) {
        console.error(`[NEWS-PROXY] ERROR: No symbol provided`);
        return new Response(JSON.stringify({ error: "Symbol required", news: [] }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
        });
    }

    try {
        // Use the symbol as-is (it should already be the Korean name from client)
        const searchQuery = symbol;

        console.log(`[NEWS-PROXY] 🔍 Searching news for: "${searchQuery}"`);
        console.log(`[NEWS-PROXY] Encoded query: "${encodeURIComponent(searchQuery)}"`);

        // Yahoo Finance Search API
        const yahooUrl = `https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(searchQuery)}`;

        console.log(`[NEWS-PROXY] API URL: ${yahooUrl}`);

        const response = await fetch(yahooUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'application/json',
                'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
            }
        });

        console.log(`[NEWS-PROXY] Response status: ${response.status}`);
        console.log(`[NEWS-PROXY] Response ok: ${response.ok}`);

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`[NEWS-PROXY] ❌ API Error: ${response.status} ${response.statusText}`);
            console.error(`[NEWS-PROXY] Error body: ${errorText.substring(0, 300)}`);

            return new Response(JSON.stringify({
                error: `Yahoo Finance returned ${response.status}`,
                news: []
            }), {
                status: 200,
                headers: {
                    "Content-Type": "application/json",
                    "Access-Control-Allow-Origin": "*",
                }
            });
        }

        const data = await response.json();
        const news = data.news || [];

        console.log(`[NEWS-PROXY] ✅ Found ${news.length} news articles`);
        if (news.length > 0) {
            console.log(`[NEWS-PROXY] First article: "${news[0].title}"`);
            console.log(`[NEWS-PROXY] Publisher: ${news[0].publisher}`);
        } else {
            console.warn(`[NEWS-PROXY] ⚠️ No news found for query: "${searchQuery}"`);
        }

        return new Response(JSON.stringify({ news }), {
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*",
            },
        });
    } catch (error) {
        console.error("[NEWS-PROXY] ❌ EXCEPTION:", error);
        console.error("[NEWS-PROXY] Error type:", error instanceof Error ? error.constructor.name : typeof error);
        console.error("[NEWS-PROXY] Error message:", error instanceof Error ? error.message : String(error));

        return new Response(JSON.stringify({
            error: error instanceof Error ? error.message : "Internal Server Error",
            news: []
        }), {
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
