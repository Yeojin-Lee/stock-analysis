import React from 'react';
import type { FinancialData } from '../api/financialService';

interface FinancialSummaryProps {
    data: FinancialData | null;
    isLoading: boolean;
    ticker?: string;
}

const FinancialSummary: React.FC<FinancialSummaryProps> = ({ data, isLoading, ticker }) => {
    console.log('[FinancialSummary] Render called with:', { ticker, isLoading, hasData: !!data, data });

    // Only show for Korean stocks
    if (!ticker || (!ticker.endsWith('.KS') && !ticker.endsWith('.KQ'))) {
        console.log('[FinancialSummary] Not a Korean stock, returning null');
        return null;
    }

    // Extract 6-digit stock code from ticker (remove .KS or .KQ)
    const stockCode = ticker.replace(/\.(KS|KQ)$/, '');
    const fnguideUrl = `https://comp.fnguide.com/SVO2/asp/SVD_Main.asp?gicode=A${stockCode}`;
    const dartUrl = `https://dart.fss.or.kr/dsbo001/main.do?keyword=${stockCode}`;

    console.log('[FinancialSummary] Stock code:', stockCode);
    console.log('[FinancialSummary] FnGuide URL:', fnguideUrl);

    if (isLoading) {
        console.log('[FinancialSummary] Showing loading state');
        return (
            <div className="bg-gray-800 p-6 rounded-lg shadow-lg mt-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-300">기업분석</h3>
                <div className="text-gray-500">데이터를 불러오는 중...</div>
            </div>
        );
    }

    if (!data) {
        console.log('[FinancialSummary] No data, returning null');
        return null;
    }

    if (data.error) {
        console.log('[FinancialSummary] Data has error:', data.error);
        return null;
    }

    console.log('[FinancialSummary] Rendering financial data successfully');

    return (
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg mt-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-300">📊 기업분석</h3>
                <div className="flex gap-3">
                    <a
                        href={fnguideUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1"
                    >
                        FnGuide →
                    </a>
                    <a
                        href={dartUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1"
                    >
                        DART →
                    </a>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Revenue */}
                <div className="bg-gray-700 p-4 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">올해 예상 매출액</div>
                    <div className="text-2xl font-bold text-blue-400">
                        {data.revenue_estimate !== "N/A" ? `${data.revenue_estimate} 억원` : "추정치 없음"}
                    </div>
                </div>

                {/* Operating Profit Trend */}
                <div className="bg-gray-700 p-4 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">최근 3년 영업이익</div>
                    <div className="text-lg font-semibold text-gray-200 mb-2">{data.analysis}</div>
                    <div className={`text-sm flex items-center gap-1 ${data.profit_trend === '증가' ? 'text-green-400' :
                        data.profit_trend === '감소' ? 'text-red-400' :
                            'text-gray-400'
                        }`}>
                        {data.profit_trend === '증가' && '📈'}
                        {data.profit_trend === '감소' && '📉'}
                        {data.profit_trend === '보합' && '➡️'}
                        <span>
                            {data.profit_trend === '증가' ? '개선' :
                                data.profit_trend === '감소' ? '악화' : '유지'}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FinancialSummary;
