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

        // ALWAYS use Korean name from tickers.ts for Korean stocks
        const stockName = isKoreanStock ? getTickerDisplayName(ticker) : ticker;

        console.log('=== NEWS FETCH DEBUG ===');
        console.log(`Ticker: ${ticker}`);
        console.log(`Is Korean Stock: ${isKoreanStock}`);
        console.log(`Stock Name (from tickers.ts): ${stockName}`);
        console.log(`Searching news for: "${stockName}"`);
        console.log(`Encoded query: "${encodeURIComponent(stockName)}"`);

        const response = await axios.get('/api/news-proxy', {
            params: {
                symbol: stockName, // Korean name for Korean stocks, ticker for others
                isKorean: isKoreanStock ? 'true' : 'false',
                originalTicker: ticker
            }
        });

        console.log(`Response status: ${response.status}`);
        console.log(`Response data keys:`, Object.keys(response.data || {}));

        if (response.data && response.data.news && response.data.news.length > 0) {
            const news = response.data.news;
            console.log(`✅ SUCCESS: Received ${news.length} real news items`);
            console.log(`First article title: ${news[0].title}`);
            return news;
        }

        console.warn(`⚠️ No news found for "${stockName}"`);
        console.warn('Response data:', JSON.stringify(response.data).substring(0, 200));
        return [];

    } catch (error) {
        console.error("❌ Failed to fetch news:", error);
        if (axios.isAxiosError(error)) {
            console.error('Error details:', error.message);
            console.error('Error response:', error.response?.data);
        }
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
