import React from 'react';
import type { FinancialData } from '../api/financialService';

interface FinancialSummaryProps {
    data: FinancialData | null;
    isLoading: boolean;
}

const FinancialSummary: React.FC<FinancialSummaryProps> = ({ data, isLoading }) => {
    if (isLoading) {
        return (
            <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 mt-6 animate-pulse">
                <div className="h-6 bg-gray-700 rounded w-1/3 mb-4"></div>
                <div className="h-4 bg-gray-700 rounded w-2/3"></div>
            </div>
        );
    }

    if (!data || data.error) {
        return null; // Don't show if no data or not Korean stock
    }

    const { revenue_estimate, analysis, profit_trend } = data;

    // Determine color based on trend
    let trendColor = "text-gray-300";
    if (profit_trend === "증가") trendColor = "text-red-400"; // Red is up in Korea stock market context usually, but global UI is green logic. let's stick to text description or global green.
    // Actually, in dashboard context: Green = Good, Red = Bad usually.
    // But Korean stock candles: Red = Up, Blue = Down.
    // Let's use neutral/global logic for text: Green for "Increasing", Red/Orange for "Decreasing".
    if (profit_trend === "증가") trendColor = "text-green-400";
    else if (profit_trend === "감소") trendColor = "text-orange-400";

    return (
        <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 mt-6">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                📊 FnGuide 기업 분석
                <span className="ml-2 text-xs text-gray-400 font-normal">Provided by FnGuide</span>
            </h3>

            <div className="space-y-4">
                <div className="flex items-start">
                    <div className="bg-gray-700 p-2 rounded-lg mr-3">
                        💰
                    </div>
                    <div>
                        <p className="text-sm text-gray-400">올해 예상 매출액</p>
                        <p className="text-lg font-semibold text-white">
                            {revenue_estimate !== "N/A" ? `${revenue_estimate} 억원` : "추정치 없음"}
                        </p>
                    </div>
                </div>

                <div className="flex items-start">
                    <div className="bg-gray-700 p-2 rounded-lg mr-3">
                        📈
                    </div>
                    <div>
                        <p className="text-sm text-gray-400">영업이익 추이 (최근 3년)</p>
                        <p className={`text-lg font-medium ${trendColor}`}>
                            {analysis}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                            수익성이 <span className={profit_trend === "증가" ? "text-green-400" : "text-orange-400"}>
                                {profit_trend === "증가" ? "개선" : profit_trend === "감소" ? "악화" : "유지"}
                            </span>되고 있습니다.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FinancialSummary;
