import React, { useMemo } from 'react';
import type { StockDataPoint } from '../api/stockService';
import { analyzeStock } from '../utils/technicalAnalysis';

interface RecommendationWidgetProps {
    data: StockDataPoint[];
    ticker: string;
}

const RecommendationWidget: React.FC<RecommendationWidgetProps> = ({ data, ticker }) => {
    const analysis = useMemo(() => analyzeStock(data), [data]);

    if (!analysis) {
        return (
            <div className="bg-gray-800 p-6 rounded-lg shadow-lg h-96 flex items-center justify-center">
                <div className="text-gray-500">Not enough data for analysis</div>
            </div>
        );
    }

    const { recommendation, rsi, sma20, reason } = analysis;

    const colorMap = {
        'STRONG_BUY': 'text-green-400 border-green-500 bg-green-500/10',
        'BUY': 'text-teal-400 border-teal-500 bg-teal-500/10',
        'HOLD': 'text-yellow-400 border-yellow-500 bg-yellow-500/10',
        'SELL': 'text-orange-400 border-orange-500 bg-orange-500/10',
        'STRONG_SELL': 'text-red-400 border-red-500 bg-red-500/10',
    };

    return (
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg h-96 flex flex-col">
            <h3 className="text-lg font-semibold mb-2 text-gray-300">AI Analysis ({ticker})</h3>

            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                <div className={`text-3xl font-bold px-6 py-3 rounded-full border-2 ${colorMap[recommendation]}`}>
                    {recommendation.replace('_', ' ')}
                </div>

                <p className="text-gray-300 text-sm px-4">
                    "{reason}"
                </p>

                <div className="grid grid-cols-2 gap-4 w-full mt-4">
                    <div className="bg-gray-700/50 p-3 rounded">
                        <div className="text-xs text-gray-400">RSI (14)</div>
                        <div className="text-xl font-mono text-white">{rsi.toFixed(1)}</div>
                    </div>
                    <div className="bg-gray-700/50 p-3 rounded">
                        <div className="text-xs text-gray-400">SMA (20)</div>
                        <div className="text-xl font-mono text-white">{sma20.toLocaleString()}</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RecommendationWidget;
