import axios from 'axios';
import { getTickerDisplayName } from '../utils/tickerUtils';

export interface StockDataPoint {
    date: string;
    price: number;
}

export interface StockDataResult {
    data: StockDataPoint[];
    source: 'api' | 'mock';
    error?: string;
}

export const fetchStockData = async (ticker: string): Promise<StockDataResult> => {
    try {
        // Call our local proxy (redirects to Yahoo via Vite in Dev, Netlify Function in Prod)
        const response = await axios.get('/api/stock-proxy', {
            params: { symbol: ticker }
        });

        const result = response.data?.chart?.result?.[0];

        if (!result) {
            console.warn("No data found from Yahoo Finance proxy.");
            return {
                data: generateMockData(ticker),
                source: 'mock',
                error: "Symbol not found or data unavailable."
            };
        }

        const timestamps = result.timestamp;
        const prices = result.indicators.quote[0].close;

        if (!timestamps || !prices || timestamps.length === 0) {
            return {
                data: generateMockData(ticker),
                source: 'mock',
                error: "No historical data available."
            };
        }

        const formattedData: StockDataPoint[] = timestamps.map((ts: number, index: number) => {
            if (prices[index] === null) return null; // Skip days with no trade
            return {
                date: new Date(ts * 1000).toISOString().split('T')[0],
                price: prices[index]
            };
        })
            .filter((item: StockDataPoint | null) => item !== null) as StockDataPoint[];

        return {
            data: formattedData, // already in chronological order usually, but let's double check
            source: 'api'
        };

    } catch (error) {
        console.error("Failed to fetch stock data:", error);
        return {
            data: generateMockData(ticker),
            source: 'mock',
            error: error instanceof Error ? error.message : "Network error"
        };
    }
};

export interface NewsItem {
    uuid: string;
    title: string;
    publisher: string;
    link: string;
    providerPublishTime: number;
    thumbnail?: {
        resolutions: { url: string }[];
    };
}

export const fetchStockNews = async (ticker: string): Promise<NewsItem[]> => {
    try {
        // Detect if this is a Korean stock
        const isKoreanStock = ticker.endsWith('.KS') || ticker.endsWith('.KQ');

        // Get Korean name for better search results
        const stockName = isKoreanStock ? getTickerDisplayName(ticker) : ticker;

        console.log('=== NEWS FETCH DEBUG ===');
        console.log(`Ticker: ${ticker}`);
        console.log(`Is Korean: ${isKoreanStock}`);
        console.log(`Stock Name: ${stockName}`);

        const response = await axios.get('/api/news-proxy', {
            params: {
                symbol: stockName,
                isKorean: isKoreanStock ? 'true' : 'false',
                originalTicker: ticker
            }
        });

        console.log(`Response status: ${response.status}`);

        if (response.data && response.data.news && response.data.news.length > 0) {
            const news = response.data.news;
            console.log(`✅ SUCCESS: Received ${news.length} real news items`);
            return news;
        }

        console.warn('⚠️ No news found in API response');
        return [];

    } catch (error) {
        console.error("❌ Failed to fetch news:", error);
        return [];
    }
};

const generateMockData = (_ticker: string): StockDataPoint[] => {
    const data: StockDataPoint[] = [];
    const today = new Date();
    let price = 70000; // Base price for simulation

    for (let i = 30; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);

        const change = (Math.random() - 0.5) * 2000;
        price += change;

        data.push({
            date: date.toISOString().split('T')[0],
            price: Math.round(price)
        });
    }
    return data;
};
