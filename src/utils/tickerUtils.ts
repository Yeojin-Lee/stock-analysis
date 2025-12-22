import { GLOBAL_TICKERS } from '../constants/tickers';

/**
 * Get the display name for a ticker code.
 * Returns the company name if found in GLOBAL_TICKERS, otherwise returns the ticker code itself.
 * 
 * @param ticker - The ticker code (e.g., "005930.KS", "AAPL")
 * @returns The company name or ticker code
 */
export function getTickerDisplayName(ticker: string): string {
    const tickerInfo = GLOBAL_TICKERS.find(t => t.code === ticker);
    return tickerInfo ? tickerInfo.name : ticker;
}
