import type { Context, Config } from "@netlify/functions";

export default async (req: Request, context: Context) => {
    const url = new URL(req.url);
    const query = url.searchParams.get("q");

    if (!query) {
        return new Response(JSON.stringify({ error: "Query required", videos: [] }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
        });
    }

    try {
        // YouTube search using RSS feed (no API key needed)
        const searchQuery = encodeURIComponent(`${query} 주식`);
        const youtubeUrl = `https://www.youtube.com/results?search_query=${searchQuery}`;

        // For now, return a simple structure
        // In production, you'd use YouTube Data API v3 with an API key
        // or scrape the results page

        return new Response(JSON.stringify({
            videos: [],
            searchUrl: youtubeUrl
        }), {
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*",
            },
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: "Internal error", videos: [] }), {
            status: 200,
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*",
            },
        });
    }
};

export const config: Config = {
    path: "/api/youtube-proxy",
};
