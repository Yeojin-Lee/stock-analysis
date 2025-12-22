import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { StockDataPoint } from '../api/stockService';
import { getTickerDisplayName } from '../utils/tickerUtils';

interface StockChartProps {
    data: StockDataPoint[];
    ticker: string;
    loading: boolean;
    source: 'api' | 'mock';
}

const StockChart: React.FC<StockChartProps> = ({ data, ticker, loading, source }) => {
    if (loading) {
        return <div className="h-96 flex items-center justify-center text-gray-400">Loading data...</div>;
    }

    if (data.length === 0) {
        return <div className="h-96 flex items-center justify-center text-gray-400">No data available</div>;
    }

    return (
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold mb-4 text-white flex justify-between items-center">
                <span>{getTickerDisplayName(ticker)} 주가 추이 (30일)</span>
                <span className={`text-xs px-2 py-1 rounded ${source === 'api' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                    {source === 'api' ? 'Real-Time Data' : 'Simulated Data'}
                </span>
            </h3>
            <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis
                            dataKey="date"
                            stroke="#9CA3AF"
                            tick={{ fill: '#9CA3AF' }}
                            tickLine={{ stroke: '#9CA3AF' }}
                        />
                        <YAxis
                            stroke="#9CA3AF"
                            tick={{ fill: '#9CA3AF' }}
                            tickLine={{ stroke: '#9CA3AF' }}
                            domain={['auto', 'auto']}
                        />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '0.5rem', color: '#fff' }}
                            itemStyle={{ color: '#60A5FA' }}
                        />
                        <Line
                            type="monotone"
                            dataKey="price"
                            stroke="#3B82F6"
                            strokeWidth={2}
                            dot={false}
                            activeDot={{ r: 8 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
            <p className="text-xs text-center text-gray-500 mt-2">
                {source === 'api' ? '* Data provided by Alpha Vantage' : '* Displaying simulated data due to API limit or error'}
            </p>
        </div>
    );
};

export default StockChart;
