import type { StockDataPoint } from '../api/stockService';

export interface AnalysisResult {
    rsi: number;
    sma20: number;
    recommendation: 'STRONG_BUY' | 'BUY' | 'HOLD' | 'SELL' | 'STRONG_SELL';
    reason: string;
}

export const calculateSMA = (data: StockDataPoint[], period: number): number | null => {
    if (data.length < period) return null;
    const slice = data.slice(data.length - period);
    const sum = slice.reduce((acc, val) => acc + val.price, 0);
    return sum / period;
};

export const calculateRSI = (data: StockDataPoint[], period: number = 14): number | null => {
    if (data.length < period + 1) return null;

    let gains = 0;
    let losses = 0;

    // Calculate initial average gain/loss
    for (let i = data.length - period; i < data.length; i++) {
        const change = data[i].price - data[i - 1].price;
        if (change >= 0) gains += change;
        else losses -= change;
    }

    let avgGain = gains / period;
    let avgLoss = losses / period;

    // Smooth with recent data (simplified relative to Wilders, but standard for basic apps)
    // Actually, for a small dataset, simple avg is okay, but let's do standard RSI if possible.
    // Given the data is just 30 days, we might not have enough for a perfect Wilder's smoothing from day 0.
    // We will stick to the standard averaging of the available window for robustness.

    if (avgLoss === 0) return 100;
    const rs = avgGain / avgLoss;
    return 100 - (100 / (1 + rs));
};

export const analyzeStock = (data: StockDataPoint[]): AnalysisResult | null => {
    if (data.length < 15) return null; // Need enough data

    const currentPrice = data[data.length - 1].price;
    const rsi = calculateRSI(data, 14) || 50;
    const sma20 = calculateSMA(data, 20) || currentPrice;

    let recommendation: AnalysisResult['recommendation'] = 'HOLD';
    let reason = '';

    if (rsi < 30) {
        recommendation = 'STRONG_BUY';
        reason = `RSI is oversold (${rsi.toFixed(1)}), suggesting a potential rebound.`;
    } else if (rsi < 45) {
        recommendation = 'BUY';
        reason = `RSI is in buy territory (${rsi.toFixed(1)}).`;
    } else if (rsi > 70) {
        recommendation = 'STRONG_SELL';
        reason = `RSI is overbought (${rsi.toFixed(1)}), price may correct.`;
    } else if (rsi > 55) {
        recommendation = 'SELL';
        reason = `RSI (${rsi.toFixed(1)}) indicates somewhat overbought conditions.`;
    } else {
        recommendation = 'HOLD';
        reason = `Market is neutral. RSI: ${rsi.toFixed(1)}.`;
    }

    // Adjust logic with SMA
    if (currentPrice > sma20 && (recommendation === 'BUY' || recommendation === 'HOLD')) {
        reason += ` Price is above 20-day SMA, confirming bullish trend.`;
        if (recommendation === 'HOLD') recommendation = 'BUY';
    } else if (currentPrice < sma20 && (recommendation === 'SELL' || recommendation === 'HOLD')) {
        reason += ` Price is below 20-day SMA, confirming bearish trend.`;
        if (recommendation === 'HOLD') recommendation = 'SELL';
    }

    return {
        rsi,
        sma20,
        recommendation,
        reason
    };
};
